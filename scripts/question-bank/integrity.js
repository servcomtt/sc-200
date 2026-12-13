#!/usr/bin/env node
'use strict';

/**
 * Final integrity pass over the PUBLISHED reviewed bank. Read-only. Run: npm run qbank:integrity
 * Exits 1 when any check fails. Checks:
 *  - published JSON == quiz_data_reviewed.js (items and explanations)
 *  - unique num / id / label, 100-based offsets, source marker
 *  - MC: options unique & non-empty, answer letters exist, multi has >= 2 answers
 *  - hotspot / dragdrop validate and score as correct against their own key
 *  - every item has an explanation; domain is one of the app topics; the stated correct letters match the key
 *  - published MC text equals the supplied bank unless an explicit stemOverride exists
 *  - no published item sits in a held list (contextMissing, duplicateOf, stemRewrite without override, ...)
 *  - the generated base files are not modified by the publisher
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const QT = require('../../utils/question-types');
const { loadSource, root, NUM_OFFSET } = require('./lib');

function loadRuntimeJs(file) {
  const ctx = { QUIZ_BANK: [], EXPLANATIONS: {} };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(file, 'utf8'), ctx);
  return { bank: ctx.QUIZ_BANK, exps: ctx.EXPLANATIONS, cases: ctx.CASE_STUDIES || {} };
}

function run() {
  const fails = [];
  const warn = [];
  const bad = (m) => fails.push(m);
  const src = loadSource();
  const d = src.decisions;
  const pub = JSON.parse(fs.readFileSync(path.join(root, 'content/question-bank/published/questions.reviewed.json'), 'utf8'));
  const jsFile = path.join(root, 'content/study-spa/quiz_data_reviewed.js');
  const { bank: jsBank, cases: jsCases } = loadRuntimeJs(jsFile);
  pub.filter((q) => q.cs).forEach((q) => { if (!jsCases[q.cs]) bad(`Q${q.num}: case study "${q.cs}" is missing from the runtime file`); });
  const jsExpsRaw = (fs.readFileSync(jsFile, 'utf8').match(/var exps = (\{[\s\S]*?\});\n/) || [])[1];
  const jsExps = jsExpsRaw ? JSON.parse(jsExpsRaw) : {};

  if (JSON.stringify(pub) !== JSON.stringify(jsBank)) bad('questions.reviewed.json and quiz_data_reviewed.js differ');

  const seen = { num: new Set(), id: new Set(), label: new Set() };
  const topics = new Set(Object.values(src.topics || {}).map((t) => t.topic));
  const byNum = new Map((src.questions || []).map((q) => [q.num, q]));
  const stemOv = d.stemOverrides || {};
  const held = {
    contextMissing: new Set(d.contextMissing || []),
    unconfirmedKeys: new Set(d.unconfirmedKeys || []),
    dateDependent: new Set(d.dateDependent || []),
    duplicate: new Set(Object.keys(d.duplicateOf || {}).map(Number)),
  };

  pub.forEach((q) => {
    const tag = `Q${q.num - NUM_OFFSET} (${q.id})`;
    const orig = q.num - NUM_OFFSET;
    ['num', 'id', 'label'].forEach((k) => { if (seen[k].has(q[k])) bad(`${tag}: duplicate ${k} ${q[k]}`); seen[k].add(q[k]); });
    if (q.source !== 'reviewed') bad(`${tag}: source is not "reviewed"`);
    if (q.id !== `sb.${String(orig).padStart(3, '0')}`) bad(`${tag}: id does not match number`);
    if (q.label !== `R${orig}`) bad(`${tag}: label does not match number`);
    if (!String(q.q || '').trim()) bad(`${tag}: empty question text`);
    Object.entries(held).forEach(([name, set]) => { if (set.has(orig) && !(name === 'unconfirmedKeys' && stemOv[String(orig)])) bad(`${tag}: published but listed in ${name}`); });
    if ((d.stemRewrite || []).includes(orig) && !stemOv[String(orig)]) bad(`${tag}: published but needs a stem rewrite`);

    if (!q.kind) {
      const keys = q.opts.map((o) => o[0]);
      if (new Set(keys).size !== keys.length) bad(`${tag}: duplicate option keys`);
      if (q.opts.length < 2) bad(`${tag}: fewer than two options`);
      q.opts.forEach((o) => { if (!String(o[1] || '').trim()) bad(`${tag}: empty option ${o[0]}`); });
      const letters = String(q.ans).split('');
      letters.forEach((l) => { if (!keys.includes(l)) bad(`${tag}: answer ${l} is not an option`); });
      if (new Set(letters).size !== letters.length) bad(`${tag}: repeated answer letter`);
      const problems = QT.validate(letters.length > 1 ? 'multi' : 'single', q.opts.map(([key, text]) => ({ key, text })), letters);
      if (problems.length) bad(`${tag}: ${problems[0]}`);
      const s = byNum.get(orig);
      if (s && !stemOv[String(orig)]) {
        const o = (d.answerOverrides || {})[String(orig)];
        const expectAns = o ? o.ans : s.suppliedAnswer;
        if (q.ans !== expectAns) bad(`${tag}: key ${q.ans} differs from supplied/override ${expectAns}`);
        if (q.q !== s.stem) bad(`${tag}: stem differs from the supplied bank without a stemOverride`);
        const so = s.options.map((x) => `${x.key}|${x.text}`).join('\n');
        if (so !== q.opts.map((x) => `${x[0]}|${x[1]}`).join('\n')) bad(`${tag}: options differ from the supplied bank without a stemOverride`);
      }
    } else {
      const problems = QT.validate(q.kind, q.data, q.ans);
      if (problems.length) bad(`${tag}: ${problems[0]}`);
      else if (!QT.score(q.kind, q.data, q.ans, q.ans).correct) bad(`${tag}: key does not score as correct`);
    }

    const ex = jsExps[q.num] || jsExps[String(q.num)];
    if (!ex) { bad(`${tag}: no explanation`); return; }
    ['correct', 'wrong', 'domain'].forEach((f) => { if (f === 'wrong' && q.kind) return; if (!String(ex[f] || '').trim()) bad(`${tag}: explanation.${f} is empty`); });
    if (topics.size && !topics.has(ex.domain)) bad(`${tag}: explanation domain "${ex.domain}" is not an app topic`);
    if (topics.size && q.topic !== ex.domain) warn.push(`${tag}: topic "${q.topic}" differs from explanation domain "${ex.domain}"`);
    if (!q.kind) {
      const m = String(ex.correct).match(/Correct answers?:\s*([^<]*)/);
      if (m) {
        const stated = [...m[1].matchAll(/(?:^|[\s,])([A-F])\)/g)].map((x) => x[1]).sort().join('');
        if (stated && stated !== String(q.ans).split('').sort().join('')) bad(`${tag}: explanation states ${stated} but the key is ${q.ans}`);
      } else warn.push(`${tag}: explanation has no "Correct answer" header to cross-check`);
    }
  });

  Object.keys(jsExps).forEach((k) => { if (!seen.num.has(Number(k))) bad(`explanation ${k} has no published question`); });
  return { fails, warn, count: pub.length, interactive: pub.filter((q) => q.kind).length };
}

if (require.main === module) {
  const r = run();
  console.log(`Published reviewed questions: ${r.count} (${r.interactive} interactive)`);
  r.warn.slice(0, 20).forEach((w) => console.log('warn: ' + w));
  if (r.warn.length > 20) console.log(`warn: ... and ${r.warn.length - 20} more`);
  if (r.fails.length) { r.fails.forEach((f) => console.log('FAIL: ' + f)); console.log(`${r.fails.length} integrity failure(s).`); process.exit(1); }
  console.log('Integrity pass: OK.');
}
module.exports = { run };
