#!/usr/bin/env node
'use strict';

/**
 * Builds the STAGED question set from the supplied bank + review register + decisions.
 * Output goes to content/question-bank/staging/; the live bank is never touched.
 * Run: npm run qbank:stage
 *
 * Item kinds: MC (text options) -> single|multi; HOTSPOT / DRAG DROP -> only when authored in
 * structured-items.json (their answers are images in the source); MC_IMAGE -> held.
 */

const fs = require('fs');
const path = require('path');
const QT = require('../../utils/question-types');
const { loadSource, STAGING, NUM_OFFSET } = require('./lib');

function reviewGate(num, reg, d) {
  const has = (list) => (d[list] || []).includes(num);
  if (has('contextMissing')) return 'case study or exhibit missing from the item';
  if ((d.stemOverrides || {})[String(num)]) return '';
  if (false) return 'case study or exhibit missing from the item';
  if (has('stemRewrite')) return 'stem needs rewrite';
  if (has('unconfirmedKeys')) return 'answer key unconfirmed';
  if (has('dateDependent')) return 'date-dependent';
  if (reg.assessment === 'correct') return '';
  if (reg.assessment === 'incorrect' && (d.answerOverrides || {})[String(num)]) return '';
  return `review result: ${reg.assessment}`;
}

function build(q, reg, src) {
  const d = src.decisions;
  const dup = (d.duplicateOf || {})[String(q.num)];
  if (dup) return { held: `duplicate of Q${dup}` };
  const gate = reviewGate(q.num, reg, d);
  if (gate) return { held: gate };

  const topic = src.topics[q.num];
  const base = {
    origNum: q.num,
    num: NUM_OFFSET + q.num,
    id: `sb.${String(q.num).padStart(3, '0')}`,
    topic: topic ? topic.topic : 'Unassigned',
  };
  const csId = Object.keys(src.caseStudies || {}).find((k) => src.caseStudies[k].questions.includes(q.num));
  if (csId && (d.caseStudyUnlocked || []).includes(q.num)) base.cs = csId;
  const review = { assessment: reg.assessment, flags: reg.flags, supplied: q.suppliedAnswer || null };

  if (q.type === 'MC') {
    const so = (d.stemOverrides || {})[String(q.num)] || {};
    const override = (d.answerOverrides || {})[String(q.num)];
    const ans = so.ans || (override ? override.ans : q.suppliedAnswer);
    const type = ans.length > 1 ? 'multi' : 'single';
    const options = (so.opts || q.options.map((o) => [o.key, o.text])).map(([key, text]) => ({ key, text }));
    const problems = QT.validate(type, options, ans.split(''));
    if (problems.length) return { held: `invalid MC: ${problems[0]}` };
    return { item: { ...base, kind: undefined, type, q: (((d.stemOverrides || {})[String(q.num)] || {}).stem) || q.stem, opts: options.map((o) => [o.key, o.text]), ans, review: { ...review, keyCorrected: Boolean(override || so.ans), stemRevised: Boolean((d.stemOverrides || {})[String(q.num)]) } } };
  }

  if (q.type === 'HOTSPOT' || q.type === 'DRAG DROP') {
    const s = src.structured[String(q.num)];
    if (!s) return { held: `${q.type}: not yet authored in structured-items.json` };
    const kind = q.type === 'HOTSPOT' ? 'hotspot' : 'dragdrop';
    if (s.kind !== kind) return { held: `${q.type}: structured item has kind "${s.kind}"` };
    const problems = QT.validate(kind, s.data, s.ans);
    if (problems.length) return { held: `${q.type}: invalid structured item (${problems[0]})` };
    return { item: { ...base, kind, type: kind, q: s.stem || q.stem, opts: [], data: s.data, ans: s.ans, review: { ...review, keyCorrected: false } } };
  }
  return { held: `unsupported item type (${q.type})` };
}

function stage(src) {
  const regByNum = new Map(src.register.map((r) => [r.num, r]));
  const staged = []; const held = [];
  for (const q of src.bank) {
    const r = build(q, regByNum.get(q.num), src);
    if (r.held) { held.push({ num: q.num, type: q.type, reason: r.held, page: q.page }); continue; }
    const exp = src.explanations[String(q.num)];
    r.item.hasExplanation = Boolean(exp && exp.correct);
    if (r.item.kind === undefined) delete r.item.kind;
    staged.push(r.item);
  }
  const heldByReason = {};
  held.forEach((h) => { heldByReason[h.reason] = (heldByReason[h.reason] || 0) + 1; });
  const explanations = {};
  staged.forEach((s) => { const e = src.explanations[String(s.origNum)]; if (e && e.correct) explanations[s.num] = { ...e, domain: s.topic }; });
  return {
    staged, explanations, held,
    report: {
      total: src.bank.length, staged: staged.length,
      byType: staged.reduce((a, s) => { a[s.type] = (a[s.type] || 0) + 1; return a; }, {}),
      keyCorrected: staged.filter((s) => s.review.keyCorrected).length,
      withExplanation: staged.filter((s) => s.hasExplanation).length,
      unassignedTopic: staged.filter((s) => s.topic === 'Unassigned').length,
      held: held.length, heldByReason, heldItems: held,
    },
  };
}

if (require.main === module) {
  const { staged, explanations, report } = stage(loadSource());
  fs.mkdirSync(STAGING, { recursive: true });
  fs.writeFileSync(path.join(STAGING, 'questions.staged.json'), JSON.stringify(staged, null, 2) + '\n');
  fs.writeFileSync(path.join(STAGING, 'explanations.staged.json'), JSON.stringify(explanations, null, 2) + '\n');
  fs.writeFileSync(path.join(STAGING, 'staging-report.json'), JSON.stringify(report, null, 2) + '\n');
  const { heldItems, ...summary } = report;
  console.log(JSON.stringify(summary, null, 2));
  console.log('Live bank untouched. Output: content/question-bank/staging/');
}

module.exports = { stage, reviewGate };
