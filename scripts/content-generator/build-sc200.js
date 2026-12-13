#!/usr/bin/env node
/**
 * SC-200 content generator.
 *
 * Reads the structured SC-200 course content under content/source/ and writes the
 * data files and index.html used by the AI-103-derived study SPA in content/study-spa/.
 * The unmodified AI-103 shell is kept in scripts/content-generator/base/ and is
 * patched here, so the build is repeatable: `npm run content:build`.
 *
 * Rules: wording of lessons, questions, options and explanations is preserved;
 * only the SPA's data structures and chapter markup are generated.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const SRC = path.join(ROOT, 'content', 'source');
const SPA = path.join(ROOT, 'content', 'study-spa');
const BASE = path.join(__dirname, 'base');
const readJson = (f) => JSON.parse(fs.readFileSync(path.join(SRC, f), 'utf8'));

const course = readJson('course.json');
const sources = readJson('sources.json');
const labs = readJson('labs.json');
const exam = readJson('exam-bank.json');
const imagesManifest = fs.existsSync(path.join(SRC, 'images.json')) ? readJson('images.json') : [];
const imgById = Object.fromEntries(imagesManifest.map((i) => [i.id, i]));
const srcById = Object.fromEntries(sources.map((s) => [s.id, s]));
const bulletText = {};
course.domains.forEach((d) => d.groups.forEach((g) => g.bullets.forEach((b) => { bulletText[b.id] = b.text; })));

const lessonFiles = fs.readdirSync(path.join(SRC, 'lessons')).filter((f) => f.endsWith('.json'));
const lessonsAll = lessonFiles.map((f) => JSON.parse(fs.readFileSync(path.join(SRC, 'lessons', f), 'utf8')));
const groupOrder = [];
course.domains.forEach((d) => d.groups.forEach((g) => groupOrder.push(g.id)));
const firstBullet = (l) => l.bullets[0] || '';
lessonsAll.sort((a, b) => groupOrder.indexOf(a.groupId) - groupOrder.indexOf(b.groupId) || firstBullet(a).localeCompare(firstBullet(b), 'en', { numeric: true }));

/* ---------- helpers ---------- */
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const plain = (s) => String(s == null ? '' : s).replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');
const jsLit = (v) => JSON.stringify(v).replace(/<\/script/gi, '<\\/script').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

function blocksHtml(blocks) {
  return (blocks || []).map((b) => {
    switch (b.type) {
      case 'p': return `<p class="topic-text">${inline(b.text)}</p>`;
      case 'h': return `<p class="topic-text"><strong>${inline(b.text)}</strong></p>`;
      case 'list': {
        const tag = b.ordered ? 'ol' : 'ul';
        return `<${tag} class="${b.ordered ? 'topic-steps' : 'topic-bullets'}">${b.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${tag}>`;
      }
      case 'code': return `<div class="sc-code-block">${b.caption ? `<div class="sc-code-cap">${inline(b.caption)}</div>` : ''}<pre class="sc-code"><code>${esc(b.code)}</code></pre></div>`;
      case 'table': return `<div class="sc-table-wrap"><table class="sc-table"><thead><tr>${b.headers.map((h) => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      case 'note': {
        const label = { info: 'Note', warning: 'Warning', exam: 'Exam tip' }[b.tone] || 'Note';
        return `<div class="topic-example"><div class="topic-example-label">${label}</div><p class="topic-text">${inline(b.text)}</p></div>`;
      }
      case 'image': {
        const im = imgById[b.ref]; if (!im) return '';
        const src = srcById[im.sourceId];
        return `<figure class="sc-figure"><img src="assets/img/${esc(im.file)}" alt="${esc(im.alt)}" loading="lazy" onerror="this.parentNode.style.display='none'"><figcaption>${esc(im.caption)}${src ? ` Image: Microsoft Learn, <a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.title)}</a>.` : ''}</figcaption></figure>`;
      }
      default: return '';
    }
  }).join('');
}
const listHtml = (items, ordered) => `<${ordered ? 'ol' : 'ul'} class="${ordered ? 'topic-steps' : 'topic-bullets'}">${items.map((i) => `<li>${inline(i)}</li>`).join('')}</${ordered ? 'ol' : 'ul'}>`;
const refLinks = (ids) => ids.map((id) => srcById[id]).filter(Boolean)
  .map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)} ↗</a></li>`).join('');

/* deterministic seeded shuffle (so correct answers are not always option A) */
function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } return () => { h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; }
function shuffled(arr, key) { const r = seeded(key); const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const LET = 'ABCDEFGH';

/* ---------- chapters = exam domains ---------- */
const chapters = course.domains.map((d, i) => ({
  id: `ch${i + 1}`, n: i + 1, domain: d,
  lessons: lessonsAll.filter((l) => l.groupId.startsWith(d.id + '.')),
}));
const domainOfBullet = (b) => chapters.find((c) => b.startsWith(c.domain.id + '.'));
const SHORT = { d1: 'Manage a Security Operations Environment', d2: 'Respond to Security Incidents', d3: 'Perform Threat Hunting' };
const topicLabel = (dId) => SHORT[dId] || course.domains.find((d) => d.id === dId).title;

/* ---------- TOPICS (slides) ---------- */
const TOPICS = {}; const KC = {}; const counts = {}; const lessonSlides = {};
chapters.forEach((ch) => {
  const slides = []; const kc = [];
  ch.lessons.forEach((l) => {
    const start = slides.length;
    const push = (title, paragraphs, extra) => { slides.push(Object.assign({ lesson: l.title, title, paragraphs, objectives: [] }, extra || {})); kc.push([]); };
    push('Overview', [blocksHtml(l.overview), '<p class="topic-text"><strong>Learning objectives</strong></p>' + listHtml(l.objectives), '<p class="topic-text"><strong>Prerequisites</strong></p>' + listHtml(l.prerequisites)],
      { objectives: l.bullets.map((b) => bulletText[b]).filter(Boolean), keypoint: l.summary[0] ? plain(l.summary[0]) : '' });
    l.topics.forEach((t) => {
      const blocks = t.blocks.slice(); let code = '';
      const ci = blocks.findIndex((b) => b.type === 'code' && b.lang === 'kql');
      if (ci >= 0) { code = blocks[ci].code; blocks.splice(ci, 1); }
      push(t.title, [blocksHtml(blocks)], { code, objectives: (t.bullets || []).map((b) => bulletText[b]).filter(Boolean) });
    });
    if (l.implementation && l.implementation.length) push('Hands-on implementation', [blocksHtml(l.implementation)]);
    push('SOC example', [blocksHtml(l.socExample),
      `<p class="topic-text"><strong>${inline(l.diagram.title)}</strong></p><p class="topic-text">${inline(l.diagram.caption)}</p>` +
      `<ol class="topic-steps">${l.diagram.steps.map((s) => `<li><strong>${inline(s.label)}</strong> — ${inline(s.detail)}</li>`).join('')}</ol>`]);
    push('Common mistakes and troubleshooting', [`<div class="sc-table-wrap"><table class="sc-table"><thead><tr><th>Problem</th><th>Cause</th><th>Fix</th></tr></thead><tbody>${l.mistakes.map((m) => `<tr><td>${inline(m.problem)}</td><td>${inline(m.cause)}</td><td>${inline(m.fix)}</td></tr>`).join('')}</tbody></table></div>`]);
    const last = [
      '<p class="topic-text"><strong>Exam considerations</strong></p>' + listHtml(l.examConsiderations),
      '<p class="topic-text"><strong>Summary</strong></p>' + listHtml(l.summary),
    ];
    if (l.laterChanges && l.laterChanges.length) last.push('<p class="topic-text"><strong>Changes newer than the study guide</strong></p>' + listHtml(l.laterChanges));
    last.push(`<p class="topic-text"><strong>Microsoft Learn references</strong> (verified ${esc(l.verifiedOn)})</p><ul class="topic-bullets">${refLinks(l.references)}</ul>`);
    push('Exam considerations, summary and references', last, { keypoint: '' });
    // knowledge check: single-answer items only (the template's check is single-select)
    const singles = (l.knowledgeCheck || []).filter((q) => q.kind === 'single');
    kc[kc.length - 1] = singles.map((q) => {
      const opts = shuffled(q.options, q.id);
      const ans = LET[opts.findIndex((o) => o.id === q.correct[0])];
      return { q: plain(q.stem), opts: opts.map((o, i) => [LET[i], plain(o.text)]), ans, explain: plain(q.explanation) };
    });
    lessonSlides[l.id] = [start, slides.length - 1];
  });
  TOPICS[ch.id] = slides; KC[ch.id] = kc; counts[ch.id] = slides.length;
});

/* ---------- flashcards ("Key terms") ---------- */
const flashcards = {};
chapters.forEach((ch) => {
  flashcards[ch.id] = [];
  ch.lessons.forEach((l) => l.flashcards.forEach((f) => flashcards[ch.id].push({
    lesson: l.title, term: plain(f.front), def: plain(f.back), knowledge: '', knowledgeFormatted: '', code: '',
  })));
});

/* ---------- question bank ---------- */
const report = { total: 0, included: 0, excluded: [], multi: 0, single: 0 };
const bankSrc = [];
exam.forEach((q) => bankSrc.push({ q, origin: 'exam-bank' }));
lessonsAll.forEach((l) => (l.knowledgeCheck || []).forEach((q) => bankSrc.push({ q, origin: 'lesson:' + l.id })));
const QUIZ_BANK = []; const EXPLANATIONS = {}; const chapterQuiz = {};
chapters.forEach((c) => { chapterQuiz[c.id] = []; });
bankSrc.forEach(({ q, origin }) => {
  report.total++;
  if (q.kind !== 'single' && q.kind !== 'multi') { report.excluded.push({ id: q.id, kind: q.kind, origin, reason: 'unsupported by the template practice engine (single/multi only)' }); return; }
  if (!q.correct || !q.correct.length || !q.options || q.options.length < 2) { report.excluded.push({ id: q.id, kind: q.kind, origin, reason: 'missing verified answer key' }); return; }
  const ch = domainOfBullet(q.bullet); if (!ch) { report.excluded.push({ id: q.id, kind: q.kind, origin, reason: 'bullet not mapped to a domain' }); return; }
  const num = QUIZ_BANK.length + 1;
  const stem = q.exhibit ? `${plain(q.stem)}\n\n${q.exhibit.code}` : plain(q.stem);
  const opts = shuffled(q.options, q.id);
  const letters = opts.map((o, i) => LET[i]);
  const ansLetters = opts.map((o, i) => (q.correct.includes(o.id) ? LET[i] : '')).join('');
  QUIZ_BANK.push({ num, id: q.id, q: stem, opts: opts.map((o, i) => [letters[i], plain(o.text)]), ans: ansLetters, topic: topicLabel(ch.domain.id) });
  if (q.kind === 'multi') report.multi++; else report.single++;
  const right = opts.map((o, i) => [o, LET[i]]).filter(([o]) => q.correct.includes(o.id));
  EXPLANATIONS[num] = {
    correct: `<strong>✓ Correct answer: ${right.map(([o, l]) => `${l}) ${inline(o.text)}`).join('; ')}</strong><br>${inline(q.explanation)}`,
    wrong: opts.map((o, i) => [o, LET[i]]).filter(([o]) => !q.correct.includes(o.id)).map(([o, l]) => `<strong>${l})</strong> ${inline(o.text)} — ${inline(o.why)}`).join('<br>'),
    domain: topicLabel(ch.domain.id),
  };
  if (q.kind === 'single' && origin === 'exam-bank' && !q.exhibit) {
    chapterQuiz[ch.id].push({ q: plain(q.stem), opts: opts.map((o) => plain(o.text)), ans: opts.findIndex((o) => o.id === q.correct[0]), exp: inline(q.explanation) });
  }
});
report.included = QUIZ_BANK.length;

/* ---------- terminology + acronyms (derived from the content only) ---------- */
const termGroups = chapters.map((ch, i) => ({
  id: 'tg' + (i + 1), label: `${ch.n}.0 ${ch.domain.title}`, badge: 'Ch' + ch.n, color: ['#0969a8', '#107c10', '#8764b8'][i], bg: ['rgba(9,105,168,0.08)', 'rgba(16,124,16,0.08)', 'rgba(135,100,184,0.08)'][i],
  terms: flashcards[ch.id].map((f) => ({ name: f.term, def: f.def, subtypes: [] })),
}));
const acro = new Map();
const re = /((?:[A-Za-z][A-Za-z0-9\-/]*\s){1,6}[A-Za-z][A-Za-z0-9\-/]*)\s\(([A-Z][A-Z0-9]{1,7})\)/g;
const collect = (txt) => { let m; re.lastIndex = 0; while ((m = re.exec(txt))) { const a = m[2]; const words = m[1].split(/\s+/); const initials = words.map((w) => w[0].toUpperCase()).join(''); let phrase = null; for (let k = 0; k < words.length; k++) { const cand = words.slice(k); if (cand.map((w) => w[0].toUpperCase()).join('').replace(/[^A-Z0-9]/g, '') === a) { phrase = cand.join(' '); break; } } if (phrase && !acro.has(a)) acro.set(a, phrase); } };
lessonsAll.forEach((l) => { const all = JSON.stringify(l.overview) + JSON.stringify(l.topics) + JSON.stringify(l.implementation) + JSON.stringify(l.summary); collect(plain(all.replace(/\\"/g, '"'))); });
const acronymsList = [...acro.entries()].sort((x, y) => x[0].localeCompare(y[0])).map(([a, d]) => ({ a, d, e: 'Expanded form as written in the course lessons.' }));
const acronymQuiz = acronymsList.slice(0, 40).map((x, i) => {
  const wrong = shuffled(acronymsList.filter((y) => y.a !== x.a), 'aq' + i).slice(0, 3).map((y) => y.d);
  const opts = shuffled([x.d, ...wrong], 'ao' + i); return { q: `What does ${x.a} stand for?`, opts, ans: opts.indexOf(x.d) };
});

/* ---------- chapter markup ---------- */
const tabLabels = ['Lessons', 'Scenarios', 'Labs', 'Key terms', 'Assessment', 'Overview'];
const chLabs = (ch) => labs.filter((lb) => (lb.bullets || []).some((b) => b.startsWith(ch.domain.id + '.')));
function labCard(lb) {
  const badge = lb.mode === 'live' ? 'Live tenant lab' : 'Simulation';
  const steps = (lb.steps || []).map((s) => `<li><strong>${inline(s.title)}</strong>${blocksHtml(s.blocks)}${s.expected ? `<p class="topic-text"><em>Expected:</em> ${inline(s.expected)}</p>` : ''}</li>`).join('');
  const setup = blocksHtml(lb.setup);
  return `<div class="lab-card" id="lab-card-${esc(lb.id)}"><div class="lab-card-header"><h3>${inline(lb.title)}</h3><span class="lab-type-badge badge-code">${badge} · ${lb.minutes} min</span></div>
<p class="lab-instructions">${inline(lb.objective)}</p>
<details class="sc-lab-details"><summary>Open lab procedure</summary>
<p class="topic-text"><strong>Scenario.</strong> ${inline(lb.scenario)}</p>
<p class="topic-text"><strong>Prerequisites</strong></p>${listHtml(lb.prerequisites || [])}
<p class="topic-text"><strong>Licensing and permissions</strong></p>${listHtml(lb.licensing || [])}
${setup}<p class="topic-text"><strong>Steps</strong></p><ol class="topic-steps">${steps}</ol>
<p class="topic-text"><strong>Validation</strong></p>${listHtml(lb.validation || [])}
<p class="topic-text"><strong>Troubleshooting</strong></p><ul class="topic-bullets">${(lb.troubleshooting || []).map((t) => `<li><strong>${inline(t.problem)}</strong> Cause: ${inline(t.cause)} Fix: ${inline(t.fix)}</li>`).join('')}</ul>
<p class="topic-text"><strong>Cleanup</strong></p>${listHtml(lb.cleanup || [])}
<p class="topic-text"><strong>References</strong></p><ul class="topic-bullets">${refLinks(lb.refs || [])}</ul></details></div>`;
}
function chapterPage(ch, isLast) {
  const id = ch.id; const n = ch.n; const d = ch.domain;
  const objectives = d.groups.map((g) => `<li><strong>${g.id.toUpperCase().replace('D', '')}</strong> — ${esc(g.title)} <span style="color:var(--text-muted)">(${g.bullets.length} skills)</span></li>`).join('');
  const scen = ch.lessons.flatMap((l) => l.scenarios).map((s) => `<div class="scenario-item"><div class="scenario-q" onclick="toggleScenario(this)"><span class="scenario-toggle-icon" aria-hidden="true"></span><span class="sq-text">${inline(s.situation)} ${inline(s.question)}</span></div><div class="scenario-a"><span class="sa-label">Answer</span><div class="scenario-a-body"><p class="readable-text">${inline(s.answer)}</p>${s.bullets && s.bullets.length ? `<ul class="topic-bullets">${s.bullets.map((b) => `<li>${inline(b)}</li>`).join('')}</ul>` : ''}</div></div></div>`).join('');
  const first = flashcards[id][0] || { lesson: '', term: '', def: '' };
  const labsHtml = chLabs(ch).map(labCard).join('\n') || '<p class="lab-instructions">No labs are mapped to this domain.</p>';
  return `    <div id="page-${id}" class="page">
      <div class="chapter-hero">
        <div class="ch-num-big">Module ${n}</div>
        <h2>${esc(d.title)}</h2>
        <p>Exam weight ${esc(d.weight)}. ${d.groups.length} objective groups, ${d.groups.reduce((a, g) => a + g.bullets.length, 0)} study-guide skills, ${ch.lessons.length} lessons.</p>
      </div>
      <div class="card">
        <h3>Learning objectives</h3>
        <ul class="topic-list">${objectives}
          <li class="sub">Skills measured as of ${esc(course.studyGuide.skillsMeasuredAsOf)}.</li>
        </ul>
      </div>
      <div class="card">
        <div class="topic-viewer-header">
          <h3>Lessons</h3>
          <span class="topic-counter" id="tc-${id}">Lesson 1 of ${counts[id]}</span>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin:-6px 0 12px">Each lesson follows the SC-200 study guide and cites Microsoft Learn. Slides cover the overview, each topic, hands-on steps, a SOC example, mistakes, and exam considerations.</p>
        <div class="topic-dots" id="tdots-${id}"></div>
        <div class="topic-viewer" id="topic-viewer-${id}"><div style="text-align:center;padding:30px;color:var(--text-muted)">Loading lessons…</div></div>
        <div class="topic-progress-row" style="display:flex;align-items:center;gap:10px;margin:12px 0 6px">
          <span style="font-size:12px;color:var(--text-muted)" id="tp-label-${id}">0 of ${counts[id]} lessons completed</span>
          <div style="flex:1;height:6px;background:var(--border);border-radius:3px;overflow:hidden">
            <div id="tp-bar-${id}" style="height:100%;background:var(--accent);border-radius:3px;width:0%;transition:width 0.4s"></div>
          </div>
        </div>
        <div class="topic-nav-bar">
          <button class="btn btn-outline" id="tp-prev-${id}" onclick="prevTopic('${id}')" disabled>← Previous</button>
          <button class="btn btn-primary" id="tp-next-${id}" onclick="nextTopic('${id}')">Next lesson</button>
        </div>
      </div>
      <div class="card">
        <h3>Scenario exercises</h3>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px">Select a scenario to view the recommended approach.</p>
        <div class="scenarios-list">${scen}</div>
      </div>
      <!-- PRACTICE LABS -->
      <div id="lab-section-${id}" class="lab-section">
        <h3 style="font-size:16px;font-weight:600;margin-bottom:14px">Hands-on labs</h3>
        ${labsHtml}
      </div>
      <div class="card flashcard-section">
        <h3>Key terms</h3>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px">Review key points from each lesson. Select a card to view the answer.</p>
        <div class="flashcard-controls">
          <button class="btn btn-outline" onclick="prevCard('${id}')">Previous</button>
          <span class="flashcard-counter" id="fc-${id}-counter">1 / ${flashcards[id].length}</span>
          <button class="btn btn-outline" onclick="nextCard('${id}')">Next</button>
        </div>
        <div class="flashcard-wrap" id="fc-wrap-${id}" onclick="flipCard('${id}')">
          <div class="flashcard" id="fc-${id}">
            <div class="flashcard-front">
              <div class="hint">Lesson</div>
              <div class="fc-lesson-front" id="fc-${id}-lesson-front">${esc(first.lesson)}</div>
              <div class="term" id="fc-${id}-term">${esc(first.term)}</div>
            </div>
            <div class="flashcard-back">
              <div class="hint">Answer</div>
              <div class="fc-lesson-back" id="fc-${id}-lesson"></div>
              <div class="definition" id="fc-${id}-def">${esc(first.def)}</div>
              <div class="fc-knowledge" id="fc-${id}-know"></div>
              <div class="fc-code-toolbar" id="fc-${id}-code-toolbar" style="display:none">
                <button type="button" class="btn-py-walkthrough" onclick="event.stopPropagation(); openFlashcardCodeWalkthrough('${id}')">Line-by-line guide</button>
              </div>
              <pre class="fc-code" id="fc-${id}-code"></pre>
            </div>
          </div>
        </div>
      </div>
      <div class="card" style="margin-bottom:20px">
        <h3>Knowledge check</h3>
        <p class="quiz-inchapter-hint">After each attempt you can review recommended lessons below your score and retake the assessment.</p>
        <div id="quiz-${id}"></div>
        <div id="quiz-remediation-${id}"></div>
      </div>
      <div class="card">
        <h3>Notes</h3>
        <textarea class="notes-area" id="notes-${id}" placeholder="Notes for module ${n}…"></textarea>
        <div class="notes-save"><button class="btn btn-primary" onclick="saveNotes('${id}')">Save Notes</button> <span id="notes-${id}-status" style="font-size:13px;color:var(--accent);margin-left:8px"></span></div>
      </div>
      <div style="margin-top:20px;text-align:right">
        ${isLast ? `<button class="btn btn-primary" onclick="markComplete('${id}')">Mark module complete</button>` : `<button class="btn btn-primary" onclick="markComplete('${id}');showPage('ch${n + 1}',null)">Complete module and continue</button>`}
      </div>
    </div>
`;
}

const navGroups = chapters.map((ch) => `
    <div class="nav-ch-group" id="nav-group-${ch.id}">
      <a href="#" id="nav-${ch.id}" onclick="showPage('${ch.id}', this); return false;">
        <span class="ch-num">${ch.n}</span> ${esc(ch.domain.title)}
        <span class="ch-progress" id="prog-${ch.id}">0%</span>
        <span class="nav-ch-arrow">›</span>
      </a>
      <div class="nav-ch-sub" id="nav-sub-${ch.id}">
${tabLabels.map((t, i) => `        <a href="#" class="nav-sub-item" onclick="navChTab('${ch.id}',${i}); return false;">${t}</a>`).join('\n')}
      </div>
    </div>
`).join('');

const lessonTotal = lessonsAll.length;
const bulletTotal = Object.keys(bulletText).length;
const tags = { ch1: ['Defender XDR', 'Sentinel automation', 'Data connectors', 'Detections'], ch2: ['Incident response', 'Defender for Cloud', 'Entra ID', 'Purview'], ch3: ['KQL', 'Advanced hunting', 'Threat analytics', 'Sentinel data lake'] };
const dashHero = `<div class="dashboard-hero">
        <h2>${esc(course.title.replace(/^SC-200:\s*/, ''))}</h2>
        <p>Structured learning path for Exam SC-200 (skills measured as of ${esc(course.studyGuide.skillsMeasuredAsOf)}). Complete ${lessonTotal} lessons across ${chapters.length} modules, mapped one-to-one to the three exam skill domains, then take the practice assessment. This is an independent study aid; practice scores do not predict an exam result.</p>
      </div>
      <div class="stats-row">
        <div class="stat-card"><div class="stat-val">${chapters.length}</div><div class="stat-label">Modules</div></div>
        <div class="stat-card"><div class="stat-val" id="stat-cards">${Object.values(flashcards).reduce((a, b) => a + b.length, 0)}</div><div class="stat-label">Key terms</div></div>
        <div class="stat-card"><div class="stat-val" id="stat-complete">0</div><div class="stat-label">Modules completed</div></div>
        <div class="stat-card"><div class="stat-val" id="stat-score">—</div><div class="stat-label">Assessment score</div></div>
      </div>
      <div class="section-title">Course modules</div>
      <div class="chapters-grid">
${chapters.map((ch) => `        <div class="chapter-card" onclick="showPage('${ch.id}', null)">
          <div class="ch-header"><span class="ch-badge">Ch ${ch.n}</span><span class="ch-title">${esc(ch.domain.title)}</span></div>
          <div class="ch-desc">Exam weight ${esc(ch.domain.weight)} · ${ch.lessons.length} lessons · ${ch.domain.groups.reduce((a, g) => a + g.bullets.length, 0)} skills measured.</div>
          <div class="ch-topics">
            ${(tags[ch.id] || []).map((t, i) => `<span class="tag${i === 0 ? ' primary' : ''}">${esc(t)}</span>`).join('')}
          </div>
          <div class="ch-footer"><div class="progress-bar-wrap"><div class="progress-bar" id="bar-${ch.id}" style="width:0%"></div></div><span class="progress-label" id="lbl-${ch.id}">0%</span></div>
          <div class="ch-actions" onclick="event.stopPropagation()">
            <button id="dash-btn-${ch.id}" class="btn btn-primary" onclick="dashChAction('${ch.id}')">Continue</button>
            <button class="btn btn-notes" onclick="openChNotes('${ch.id}','Module ${ch.n} — ${esc(ch.domain.title).replace(/'/g, "\\'")}')">Notes</button>
          </div>
        </div>`).join('\n')}
      </div>
    </div>
    `;

const domainsPage = `<div id="page-domains" class="page">
      <div class="chapter-hero">
        <div class="ch-num-big">Exam SC-200</div>
        <h2>Skills measured</h2>
        <p>${esc(course.studyGuide.title)} (skills measured as of ${esc(course.studyGuide.skillsMeasuredAsOf)}). The three skill domains map one-to-one to the three course modules. The study guide does not publish a passing threshold in this app and none is invented here.</p>
      </div>
${chapters.map((ch) => `      <div class="card">
        <h3>Domain ${ch.n} — ${esc(ch.domain.title)} (${esc(ch.domain.weight)})</h3>
        <ul class="topic-list">
${ch.domain.groups.map((g) => `          <li><strong>${esc(g.title)}</strong><ul class="topic-list">${g.bullets.map((b) => `<li>${esc(b.text)}</li>`).join('')}</ul></li>`).join('\n')}
          <li class="sub">Covered in Module ${ch.n}</li>
        </ul>
      </div>`).join('\n')}
      <div style="margin-top:20px;text-align:right">
        <button class="btn btn-primary" onclick="showPage('ch1', null)">Start with Module 1</button>
      </div>
    </div>
    `;

/* ---------- patch index.html ---------- */
let html = fs.readFileSync(path.join(BASE, 'index.base.html'), 'utf8');
const cut = (startMarker, endMarker, replacement, from = 0) => {
  const s = html.indexOf(startMarker, from); if (s < 0) throw new Error('marker not found: ' + startMarker.slice(0, 60));
  const e = html.indexOf(endMarker, s + startMarker.length); if (e < 0) throw new Error('end marker not found: ' + endMarker.slice(0, 60));
  html = html.slice(0, s) + replacement + html.slice(e);
};
const rep = (a, b) => { if (!html.includes(a)) throw new Error('text not found: ' + a.slice(0, 70)); html = html.split(a).join(b); };
const repRe = (re, b) => { if (!re.test(html)) throw new Error('regex not found: ' + re); html = html.replace(re, b); };
const shortTitle = course.title.replace(/^SC-200:\s*/, '');

repRe(/<title>[^<]*<\/title>/, `<title>SC-200 Study Buddy — ${esc(shortTitle)}</title>`);
cut('<div class="book-badge">AI-103</div>', '</div>\n  <nav>', `<div class="book-badge">SC-200</div>\n    <h1>${esc(shortTitle)}</h1>\n    <p>Microsoft Learn aligned · Exam SC-200</p>\n  `);
cut('<div class="nav-section">Modules</div>', `<a href="#" onclick="showPage('acronyms', this)">`, `<div class="nav-section">Modules</div>\n${navGroups}    `);
rep('<span class="ch-num">Py</span> Python examples', '<span class="ch-num">KQL</span> KQL examples');
cut('<div class="dashboard-hero">', '<!-- ===== EXAM DOMAINS ===== -->', dashHero, html.indexOf('<div id="page-dashboard"'));
cut('<div id="page-domains" class="page">', '<!-- ===== CHAPTER 1 ===== -->', domainsPage);
cut('<div id="page-ch1" class="page">', '\n  <div id="page-admin-qbank-dashboard"', chapters.map((c, i) => chapterPage(c, i === chapters.length - 1)).join('    <!-- ===== NEXT MODULE ===== -->\n') + '\n');
// the cut above removed the leading indentation of ch1; restore balance
rep('<div id="page-ch1" class="page">', '<div id="page-ch1" class="page">'); // no-op guard

// data constants (each is a single physical line in the base file)
const setLine = (prefix, value) => { const re = new RegExp('^' + prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '.*$', 'm'); if (!re.test(html)) throw new Error('line not found: ' + prefix); html = html.replace(re, () => prefix + value + ';'); };
const chapterTitles = { dashboard: 'Course home', domains: 'Skills measured', acronyms: 'Acronym reference', terminology: 'Glossary', practiceQuiz: 'Practice assessment', pyexamples: 'KQL examples', chNotes: 'Notes' };
chapters.forEach((c) => { chapterTitles[c.id] = `Module ${c.n}: ${c.domain.title}`; });
const baseTitles = (html.match(/^const chapterTitles = (\{.*\});$/m) || [])[1];
if (baseTitles) { const bt = JSON.parse(baseTitles); Object.keys(bt).forEach((k) => { if (!/^ch\d+$/.test(k) && !(k in chapterTitles)) chapterTitles[k] = bt[k]; }); }
setLine('const chapterTitles = ', jsLit(chapterTitles));
setLine('const flashcards = ', jsLit(flashcards));
setLine('const quizzes = ', jsLit(chapterQuiz));
setLine('const termGroups = ', jsLit(termGroups));
setLine('const acronymsList = ', jsLit(acronymsList));
setLine('const TOPICS = ', jsLit(TOPICS));
setLine('const CH_TOPIC_COUNTS = ', jsLit(counts));
setLine('const APP_CHAPTER_IDS = ', jsLit(chapters.map((c) => c.id)));
setLine('const PQ_TOPICS = ', jsLit([...new Set(QUIZ_BANK.map((q) => q.topic))]));
repRe(/const acronymQuiz = \[[\s\S]*?\n\];/, 'const acronymQuiz = ' + jsLit(acronymQuiz) + ';');
repRe(/const chs = \['ch1','ch2','ch3','ch4','ch5'\];/, `const chs = ${jsLit(chapters.map((c) => c.id))};`);
rep("localStorage.getItem('ai103_state')", "localStorage.getItem('sc200_state')");
rep("localStorage.setItem('ai103_state'", "localStorage.setItem('sc200_state'");
rep("window.SB_COURSE = 'ai-103';", "window.SB_COURSE = 'sc-200';");
rep("const SETTINGS_KEY = 'dsb_settings';", "const SETTINGS_KEY = 'sc200_settings';");
rep('AI103KnowledgeCheck', 'SC200KnowledgeCheck');

// practice page numbers
const nQ = QUIZ_BANK.length; const nMulti = QUIZ_BANK.filter((q) => q.ans.length > 1).length; const nTopics = new Set(QUIZ_BANK.map((q) => q.topic)).size;
repRe(/118 exam-style practice questions across the five AI-103 exam domains\./, `${nQ} practice questions across the three SC-200 exam domains.`);
repRe(/<div class="label">Questions<\/div><div class="value">118<\/div>/, `<div class="label">Questions</div><div class="value">${nQ}</div>`);
repRe(/<div class="label">Topics<\/div><div class="value">5<\/div>/, `<div class="label">Topics</div><div class="value">${nTopics}</div>`);
repRe(/<div class="label">Multi-Answer<\/div><div class="value">16<\/div>/, `<div class="label">Multi-Answer</div><div class="value">${nMulti}</div>`);
repRe(/max="118" placeholder="90"/, `max="${nQ}" placeholder="90"`);
repRe(/<span id="pq-max-label">118<\/span>/, `<span id="pq-max-label">${nQ}</span>`);
repRe(/parseInt\(inp\.value\)\|\|90, 118\)/, `parseInt(inp.value)||90, ${nQ})`);

// KQL in place of Python for code panels
rep('Python example</span>', 'Code example</span>');
rep("title || 'Python example'", "title || 'Code example'");
rep("t.title || t.lesson || 'Python example'", "t.title || t.lesson || 'Code example'");
rep("c.term || 'Python example'", "c.term || 'Code example'");
rep('function highlightPython(raw) {', 'function highlightPythonLegacy(raw) {');
rep('function explainPythonLines(code) {', 'function explainPythonLegacy(code) {');
const kqlRuntime = fs.readFileSync(path.join(__dirname, 'kql-runtime.js'), 'utf8');
rep('let _pyWalk = {', kqlRuntime + '\nlet _pyWalk = {');
const extraCss = fs.readFileSync(path.join(__dirname, 'sc200-extras.css'), 'utf8');
rep('<style id="lms-search-css">', `<style id="sc200-extras">\n${extraCss}\n</style>\n<style id="lms-search-css">`);
// skulpt (Python-in-browser) is not used by SC-200
repRe(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/skulpt@1\.2\.0\/dist\/skulpt\.min\.js"><\/script>\s*/, '');
repRe(/<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/skulpt@1\.2\.0\/dist\/skulpt-stdlib\.js"><\/script>\s*/, '');

// ---- remove the template's Python-only helpers (replaced by the KQL runtime above) ----
{
  const a = html.indexOf('const PY_KEYWORDS = new Set(');
  const b = html.indexOf('// ===== KQL code panels');
  if (a < 0 || b < 0 || b < a) throw new Error('python helper block not found');
  html = html.slice(0, a) + html.slice(b);
  const c = html.indexOf('function explainPythonLegacy(code) {');
  const d = html.indexOf('function attachCodeExplanations(items) {');
  if (c < 0 || d < 0 || d < c) throw new Error('legacy explainer block not found');
  html = html.slice(0, c) + html.slice(d);
}
// ---- course-specific wording in assistant, prompts and labels ----
rep('placeholder="Ask about course content — Foundry, agents, RAG, vision, or study strategy…"', 'placeholder="Ask about course content — Defender XDR, Sentinel, KQL, or study strategy…"');
rep('Microsoft AI-103 (Developing AI Apps and Agents on Azure)', 'Microsoft SC-200 (Security Operations Analyst)');
rep('Azure AI and Foundry concepts', 'Microsoft Defender XDR, Microsoft Sentinel, Microsoft Entra, Microsoft Purview and KQL concepts');
rep('Python walkthrough', 'KQL walkthrough');
rep("chapterTitles.pyexamples = 'Python examples';", "chapterTitles.pyexamples = 'KQL examples';");
rep('Python examples page init', 'KQL examples page init');
rep('PYTHON EXAMPLES PAGE', 'KQL EXAMPLES PAGE');
rep('Microsoft Foundry assistant', 'AI assistant');
rep('Microsoft Foundry is unavailable', 'The AI assistant is unavailable');
rep('Unable to contact Microsoft Foundry', 'Unable to contact the AI assistant');
rep('powered by Microsoft Foundry through', 'powered by an Azure AI model endpoint (configured with the FOUNDRY_* variables) through');
rep('Resolves Ollama /api/tags and /api/chat URLs for Microsoft Foundry + practice quiz.', 'Resolves Ollama /api/tags and /api/chat URLs for the study assistant + practice quiz.');
rep('Ask Microsoft Foundry (Ollama popup)', 'Study assistant (Ollama popup)');
rep('/* PYTHON SYNTAX (VS Code Dark+ token colors) */', '/* CODE SYNTAX (VS Code Dark+ token colors; used for KQL) */');
rep('/* Python examples page */', '/* KQL examples page */');
rep('<h2>Python examples</h2>', '<h2>KQL examples</h2>');
rep('Every Python script from the course lessons in one place', 'Every KQL example from the course lessons in one place');
rep('<div class="value" id="py-count">30</div>', `<div class="value" id="py-count">${Object.values(TOPICS).flat().filter((t) => t.code).length}</div>`);
html = html.split('AI103').join('SC200').split('AI-103').join('SC-200');
fs.writeFileSync(path.join(SPA, 'index.html'), html);

/* ---------- data files ---------- */
const hdr = '// Generated by scripts/content-generator/build-sc200.js from content/source/. Do not edit by hand.\n';
fs.writeFileSync(path.join(SPA, 'quiz_data.js'), hdr + 'const QUIZ_BANK = ' + jsLit(QUIZ_BANK) + ';\nif (typeof module !== \'undefined\') module.exports = { QUIZ_BANK };\n');
fs.writeFileSync(path.join(SPA, 'explanations.js'), hdr + 'const EXPLANATIONS = ' + jsLit(EXPLANATIONS) + ';\nif (typeof module !== \'undefined\') module.exports = { EXPLANATIONS };\n');
fs.writeFileSync(path.join(SPA, 'knowledge_checks.js'), hdr + 'const KNOWLEDGE_CHECKS = ' + jsLit(KC) + ';\n');
fs.writeFileSync(path.join(SPA, 'numbers_data.js'), hdr + 'const NUMBERS_TO_KNOW = ' + jsLit({ chapters: Object.fromEntries(chapters.map((c) => [c.id, []])) }) + ';\n');
fs.writeFileSync(path.join(SPA, 'question_images.js'), 'const QUESTION_IMAGES = {};\nif (typeof module !== \'undefined\') module.exports = { QUESTION_IMAGES };\n');
let labsJs = fs.readFileSync(path.join(BASE, 'labs.base.js'), 'utf8');
const li = labsJs.indexOf('var LABS = {');
labsJs = labsJs.slice(0, li) + '// SC-200 labs are rendered as procedures in the chapter pages (content/source/labs.json).\nvar LABS = {};\n';
labsJs = labsJs.replace('DataPlus Study Buddy', 'SC-200 Study Buddy');
fs.writeFileSync(path.join(SPA, 'labs.js'), labsJs);
// question bank mirror (source of truth is content/source; this is the flattened published bank)
fs.writeFileSync(path.join(ROOT, 'content', 'question-bank', 'questions.json'), JSON.stringify(QUIZ_BANK, null, 2));
fs.writeFileSync(path.join(ROOT, 'content', 'question-bank', 'import-report.json'), JSON.stringify({
  generatedFrom: 'content/source (exam-bank.json + lesson knowledge checks)', totalSourceQuestions: report.total, published: report.included,
  single: report.single, multi: report.multi, excluded: report.excluded,
  note: 'Questions were authored for the previous SC-200 app, not supplied by the course owner. Excluded items are kept in content/source and listed here.',
}, null, 2));

/* ---------- database seed (users, course, modules, enrollments) ---------- */
{
  const q = (v) => "'" + String(v).replace(/'/g, "''") + "'";
  const cid = 'c-sc200-0000-0000-000000000001';
  const modRows = chapters.map((c) => `  ('m-ch${c.n}-0000-0000-00000000000${c.n}', '${cid}', 'ch${c.n}', ${q(c.domain.title)}, ${c.n}, ${counts[c.id]}, ${flashcards[c.id].length}, ${chapterQuiz[c.id].length}, 1)`).join(',\n');
  const sql = `-- =============================================================
-- SC-200 Study Buddy — Seed Data (generated by scripts/content-generator/build-sc200.js)
-- Works with both PostgreSQL and SQLite. Run AFTER schema creation.
--
-- Provides: 1 admin user, 1 demo student, the SC-200 course, 3 modules
-- (ch1 … ch3, one per exam domain) and 2 enrollments.
-- SC-200 labs are procedures rendered from content/source/labs.json, so no
-- interactive lab records are seeded.
--
-- IMPORTANT: Replace password hashes before production use.
-- Hashes below are bcrypt rounds=10 of "changeme123".
-- =============================================================

INSERT INTO users (id, email, display_name, password_hash, role, is_active, settings_json)
VALUES
  ('u-admin-0000-0000-000000000001', 'admin@sc200.local', 'SC-200 Admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 1, '{}'),
  ('u-demo-0000-0000-000000000002', 'student@sc200.local', 'Demo Student', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 1,
   '{"fontSize":"15","fontFamily":"system","lineHeight":"1.6","theme":"default","reduceMotion":"0","boldText":"0","underlineLinks":"0"}');

INSERT INTO courses (id, slug, exam_code, title, description, vendor, version, chapter_count, passing_score, is_active)
VALUES (${q(cid)}, 'sc200', 'SC-200', ${q(shortTitle)}, ${q(course.description)}, 'Microsoft', ${q(course.contentVersion)}, ${chapters.length}, 70.00, 1);

INSERT INTO modules (id, course_id, slug, title, sort_order, topic_count, flashcard_count, quiz_question_count, is_active)
VALUES
${modRows};

INSERT INTO course_enrollments (id, user_id, course_id, enrolled_by, is_active)
VALUES
  ('e-admin-sc200-00000000001', 'u-admin-0000-0000-000000000001', ${q(cid)}, 'u-admin-0000-0000-000000000001', 1),
  ('e-demo-sc200-000000000001', 'u-demo-0000-0000-000000000002', ${q(cid)}, 'u-admin-0000-0000-000000000001', 1);
`;
  fs.writeFileSync(path.join(ROOT, 'db', 'seeds.sql'), sql);
}
console.log(JSON.stringify({ chapters: chapters.map((c) => ({ id: c.id, lessons: c.lessons.length, slides: counts[c.id], flashcards: flashcards[c.id].length, quiz: chapterQuiz[c.id].length })), bank: report.included, single: report.single, multi: report.multi, excluded: report.excluded.length, acronyms: acronymsList.length, bytes: html.length }, null, 1));
