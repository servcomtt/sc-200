'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { loadSource } = require('../../scripts/question-bank/lib');
const { check } = require('../../scripts/question-bank/check-register');
const { stage } = require('../../scripts/question-bank/stage-bank');

const src = loadSource();

test('supplied bank, register and decisions are consistent', () => {
  const { problems } = check(src);
  assert.deepStrictEqual(problems, []);
});

test('register covers all 538 questions', () => {
  assert.strictEqual(src.bank.length, 538);
  assert.strictEqual(src.register.length, 538);
});

test('staging never includes held or unsupported items', () => {
  const { staged, report } = stage(src);
  assert.strictEqual(staged.length + report.held, src.bank.length);
  const held = new Set(report.heldItems.map((h) => h.num));
  for (const q of staged) {
    assert.ok(!held.has(q.origNum), `Q${q.origNum} is both staged and held`);
    assert.ok(q.num >= 1000);
    if (q.kind) continue;
    assert.ok(q.opts.length >= 2);
    assert.ok(q.ans.split('').every((a) => q.opts.some((o) => o[0] === a)));
  }
});

test('Q142 is held pending re-check and counts reconcile with the ledger', () => {
  const r = src.register.find((x) => x.num === 142);
  assert.strictEqual(r.assessment, 'needs-verification');
  assert.strictEqual(check(src).counts['needs-verification'], 25);
});

test('structured HOTSPOT/DRAG DROP items stage only when valid', () => {
  const hs = src.bank.find((q) => q.type === 'HOTSPOT');
  const good = { kind: 'hotspot', data: { prompts: [{ id: 'p1', label: 'S', choices: ['Yes', 'No'] }] }, ans: { p1: 0 } };
  const r = src.register.find((x) => x.num === hs.num);
  const mk = (s, assessment) => stage({ ...src, register: src.register.map((x) => (x.num === hs.num ? { ...r, assessment } : x)), structured: { [hs.num]: s }, decisions: { ...src.decisions, stemRewrite: [], unconfirmedKeys: [], dateDependent: [] } });
  const ok = mk(good, 'correct').staged.find((q) => q.origNum === hs.num);
  assert.ok(ok && ok.kind === 'hotspot');
  assert.ok(!mk({ ...good, ans: { p1: 7 } }, 'correct').staged.find((q) => q.origNum === hs.num));
  assert.ok(!mk(good, 'ambiguous').staged.find((q) => q.origNum === hs.num));
});

test('publish gate passes when approved and blocks when approvals are withdrawn', () => {
  const { gate } = require('../../scripts/question-bank/publish-check');
  assert.deepStrictEqual(gate(src).blockers, []);
  const withdrawn = { ...src, decisions: { ...src.decisions, publishApproved: false, allowMissingExplanations: false } };
  const { blockers } = gate(withdrawn);
  assert.ok(blockers.some((b) => /publishApproved/.test(b)));
});

test('key overrides are applied and recorded', () => {
  const { staged } = stage(src);
  const q78 = staged.find((q) => q.origNum === 78);
  assert.ok(q78);
  {
    assert.strictEqual(q78.ans, 'A');
    assert.strictEqual(q78.review.supplied, 'B');
    assert.strictEqual(q78.review.keyCorrected, true);
  }
});

test('authored HOTSPOT items are valid and stage', () => {
  const { staged } = stage(src);
  const hs = staged.filter((q) => q.kind === 'hotspot');
  assert.ok(hs.length >= 8);
  hs.forEach((q) => {
    assert.deepStrictEqual(require('../../utils/question-types').validate('hotspot', q.data, q.ans), []);
    assert.ok(q.q.length > 40);
  });
  assert.ok(!staged.find((q) => q.origNum === 359), 'Q359 duplicate of Q365 must stay held');
});

test('publish build appends to QUIZ_BANK without duplicating and keeps interactive items', () => {
  const { build } = require('../../scripts/question-bank/publish');
  const { items, js } = build(src);
  assert.ok(items.every((q) => q.num >= 1000 && q.label.startsWith('R') && q.topic !== 'Unassigned'));
  const ctx = { QUIZ_BANK: [{ id: 'live.1' }], EXPLANATIONS: {} };
  new Function('QUIZ_BANK', 'EXPLANATIONS', js)(ctx.QUIZ_BANK, ctx.EXPLANATIONS);
  new Function('QUIZ_BANK', 'EXPLANATIONS', js)(ctx.QUIZ_BANK, ctx.EXPLANATIONS);
  assert.strictEqual(ctx.QUIZ_BANK.length, 1 + items.length);
  assert.ok(ctx.QUIZ_BANK.some((q) => q.kind === 'hotspot'));
});

test('duplicate-scenario items agree by option text (Q319 vs Q335)', () => {
  const textsFor = (num, ans) => {
    const q = src.bank.find((b) => b.num === num);
    const letters = (src.decisions.answerOverrides[String(num)] || { ans }).ans.split('');
    return letters.map((l) => q.options.find((o) => o.key === l).text.trim()).sort();
  };
  const q335 = src.bank.find((b) => b.num === 335).suppliedAnswer;
  assert.deepStrictEqual(textsFor(319), textsFor(335, q335));
});
