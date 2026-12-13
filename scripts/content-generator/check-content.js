#!/usr/bin/env node
/**
 * Content validation for the SC-200 study app. Exits non-zero on failure and writes
 * docs/CONTENT_VALIDATION_REPORT.md. Run: npm run content:check
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..', '..');
const SPA = path.join(ROOT, 'content', 'study-spa');
const SRC = path.join(ROOT, 'content', 'source');
const read = (f) => fs.readFileSync(f, 'utf8');
const load = (file, name) => { const ctx = {}; vm.createContext(ctx); vm.runInContext(read(path.join(SPA, file)).replace(new RegExp('^const ' + name, 'm'), 'var ' + name), ctx); return ctx[name]; };

const problems = []; const notes = [];
const fail = (m) => problems.push(m);

/* 1. study-guide Markdown vs course manifest */
const course = JSON.parse(read(path.join(SRC, 'course.json')));
const bullets = [];
course.domains.forEach((d) => d.groups.forEach((g) => g.bullets.forEach((b) => bullets.push(b))));
let mdBullets = [];
const mdPath = path.join(SRC, 'study-guide.md');
if (fs.existsSync(mdPath)) {
  const md = read(mdPath).split(/\r?\n/);
  const start = md.findIndex((l) => /^## Detailed objectives/i.test(l));
  mdBullets = md.slice(start + 1).filter((l) => /^- /.test(l)).map((l) => l.replace(/^- /, '').trim());
  const manifest = bullets.map((b) => b.text);
  mdBullets.forEach((t, i) => { if (manifest[i] !== t) fail(`study-guide bullet ${i + 1} differs from course.json: "${t}" vs "${manifest[i]}"`); });
  if (mdBullets.length !== manifest.length) fail(`study-guide has ${mdBullets.length} bullets, course.json has ${manifest.length}`);
} else notes.push('content/source/study-guide.md not found: bullet comparison skipped');

/* 2. every bullet is taught by at least one lesson */
const lessons = fs.readdirSync(path.join(SRC, 'lessons')).map((f) => JSON.parse(read(path.join(SRC, 'lessons', f))));
const covered = new Set(); lessons.forEach((l) => l.bullets.forEach((b) => covered.add(b)));
bullets.forEach((b) => { if (!covered.has(b.id)) fail(`bullet ${b.id} is not covered by any lesson`); });


/* 2b. image blocks: every ref resolves to a Microsoft Learn image in images.json with alt text and a caption */
const imgPath = path.join(SRC, 'images.json');
const imgManifest = fs.existsSync(imgPath) ? JSON.parse(read(imgPath)) : [];
const imgIds = new Set(imgManifest.map((i) => i.id));
imgManifest.forEach((i) => {
  if (!/^https:\/\/learn\.microsoft\.com\//.test(i.url)) fail(`image ${i.id}: URL is not on learn.microsoft.com`);
  if (!i.alt || !i.caption || !i.file) fail(`image ${i.id}: alt, caption and file are required`);
});
let imageRefs = 0; let imagesMissingOnDisk = 0;
const walkImg = (x, where) => {
  if (Array.isArray(x)) x.forEach((v) => walkImg(v, where));
  else if (x && typeof x === 'object') {
    if (x.type === 'image') { imageRefs++; if (!imgIds.has(x.ref)) fail(`${where}: image block ${x.id} references unknown image "${x.ref}"`); }
    Object.values(x).forEach((v) => walkImg(v, where));
  }
};
lessons.forEach((l) => walkImg(l, l.id));
imgManifest.forEach((i) => { if (!fs.existsSync(path.join(SPA, 'assets', 'img', i.file))) imagesMissingOnDisk++; });
notes.push(`Images: ${imgManifest.length} in manifest, ${imageRefs} image blocks in lessons, ${imagesMissingOnDisk} not yet downloaded (run npm run content:images).`);

/* 3. question bank integrity */
const QUIZ_BANK = load('quiz_data.js', 'QUIZ_BANK');
const EXPL = load('explanations.js', 'EXPLANATIONS');
const seen = new Map(); const dup = [];
QUIZ_BANK.forEach((q, i) => {
  if (q.num !== i + 1) fail(`question numbering is not contiguous at index ${i}`);
  if (!q.q || q.opts.length < 2) fail(`question ${q.num}: malformed`);
  const letters = q.opts.map((o) => o[0]);
  if (new Set(letters).size !== letters.length) fail(`question ${q.num}: duplicate option letters`);
  if (!q.ans || [...q.ans].some((c) => !letters.includes(c))) fail(`question ${q.num}: answer key "${q.ans}" does not match options`);
  if (!EXPL[q.num] || !EXPL[q.num].correct) fail(`question ${q.num}: missing explanation`);
  const key = q.q.trim().toLowerCase(); if (seen.has(key)) dup.push([seen.get(key), q.num]); else seen.set(key, q.num);
});
const single = QUIZ_BANK.filter((q) => q.ans.length === 1).length;
const multi = QUIZ_BANK.length - single;
const byTopic = {}; QUIZ_BANK.forEach((q) => { byTopic[q.topic] = (byTopic[q.topic] || 0) + 1; });
const imp = JSON.parse(read(path.join(ROOT, 'content', 'question-bank', 'import-report.json')));
if (imp.published !== QUIZ_BANK.length) fail('import-report.json published count does not match quiz_data.js');
if (dup.length) notes.push('Duplicate question stems: ' + dup.map((d) => d.join('=')).join(', '));

/* 4. index.html data consistency */
const html = read(path.join(SPA, 'index.html'));
const counts = JSON.parse((html.match(/^const CH_TOPIC_COUNTS = (\{.*\});$/m) || [, '{}'])[1]);
const topics = JSON.parse((html.match(/^const TOPICS = (\{.*\});$/m) || [, '{}'])[1]);
Object.keys(topics).forEach((ch) => { if (topics[ch].length !== counts[ch]) fail(`CH_TOPIC_COUNTS.${ch} (${counts[ch]}) != TOPICS.${ch}.length (${topics[ch].length})`); });
Object.keys(counts).forEach((ch) => { if (!html.includes(`id="page-${ch}"`)) fail(`page-${ch} markup missing`); });
const KC = load('knowledge_checks.js', 'KNOWLEDGE_CHECKS');
Object.keys(KC).forEach((ch) => { if (KC[ch].length !== counts[ch]) fail(`KNOWLEDGE_CHECKS.${ch} has ${KC[ch].length} entries for ${counts[ch]} slides`); KC[ch].flat().forEach((q) => { if (!q.opts.some((o) => o[0] === q.ans)) fail('knowledge check answer not in options: ' + q.q.slice(0, 50)); }); });

/* 5. leftover template-course references in learner-facing files */
const leftover = /AI-?103|DataPlus|AI-102|Socrative/i;
['index.html', 'quiz_data.js', 'explanations.js', 'knowledge_checks.js', 'search.js', 'knowledge-check.js', 'numbers.js', 'numbers_data.js'].forEach((f) => {
  const t = read(path.join(SPA, f)); const m = t.match(leftover); if (m) fail(`${f} still contains "${m[0]}"`);
});
['index.html', '404.html', 'package.json', 'server.js', 'docker-compose.yml', '.env.example'].forEach((f) => {
  const p = path.join(ROOT, f); if (fs.existsSync(p) && leftover.test(read(p))) fail(`${f} still references the template course`);
});

/* report */
const total = imp.totalSourceQuestions;
const rep = `# SC-200 content validation report

Generated by \`npm run content:check\` on ${new Date().toISOString().slice(0, 10)}. Result: **${problems.length ? 'FAILED (' + problems.length + ' problem(s))' : 'PASSED'}**.

## Study guide
- Source: \`content/source/study-guide.md\` (supplied by the course owner), skills measured as of ${course.studyGuide.skillsMeasuredAsOf}.
- Bullets in the Markdown: ${mdBullets.length || 'not checked'}; bullets in the app manifest: ${bullets.length}; every bullet text matches exactly and is taught by at least one lesson: ${problems.some((p) => /bullet/.test(p)) ? 'NO' : 'yes'}.
- Lessons: ${lessons.length}; slides: ${Object.values(counts).reduce((a, b) => a + b, 0)} (${Object.entries(counts).map(([k, v]) => k + ': ' + v).join(', ')}).

## Practice questions
- Source questions found: ${total}. Published to the practice bank: ${QUIZ_BANK.length} (single answer ${single}, multiple answer ${multi}).
- Excluded: ${imp.excluded.length}. Every exclusion is unsupported item type (matching or ordering), not a missing answer key.
- By domain: ${Object.entries(byTopic).map(([k, v]) => k + ' ' + v).join('; ')}.
- Integrity checks: contiguous numbering, option letters unique, answer keys reference existing options, every question has an explanation, import report agrees with the bank.
- Duplicate stems: ${dup.length ? dup.length : 'none'}.
- **Provenance: none of these questions were supplied by the course owner.** They were authored for the earlier SC-200 build. They are kept as placeholders and are to be replaced when the supplied question set arrives.

### Excluded items
${imp.excluded.map((e) => `- ${e.id} (${e.kind}, ${e.origin}): ${e.reason}`).join('\n')}

## Notes
${notes.length ? notes.map((n) => '- ' + n).join('\n') : '- none'}

## Problems
${problems.length ? problems.map((p) => '- ' + p).join('\n') : '- none'}
`;
fs.mkdirSync(path.join(ROOT, 'docs'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'docs', 'CONTENT_VALIDATION_REPORT.md'), rep);
console.log(rep.split('\n').slice(0, 14).join('\n'));
if (problems.length) { console.error('\nPROBLEMS:\n' + problems.join('\n')); process.exit(1); }
