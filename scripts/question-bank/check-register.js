#!/usr/bin/env node
'use strict';

/**
 * Integrity check for the supplied SC-200 bank, its review register and the
 * decisions file. Exits 1 on any problem. Run: npm run qbank:check
 */

const { loadSource, CATEGORIES, dataEntries } = require('./lib');

function check({ bank, register, decisions }) {
  const problems = [];
  const nums = bank.map((q) => q.num);

  if (bank.length === 0) problems.push('bank.json is empty.');
  nums.forEach((n, i) => {
    if (n !== i + 1) problems.push(`bank.json numbering is not contiguous at index ${i} (found ${n}).`);
  });

  const regByNum = new Map(register.map((r) => [r.num, r]));
  if (regByNum.size !== register.length) problems.push('register.json has duplicate question numbers.');
  for (const n of nums) {
    const r = regByNum.get(n);
    if (!r) problems.push(`Q${n}: no entry in register.json.`);
    else if (!CATEGORIES.includes(r.assessment)) problems.push(`Q${n}: unknown assessment "${r.assessment}".`);
  }
  for (const r of register) {
    if (!nums.includes(r.num)) problems.push(`register.json has Q${r.num}, which is not in bank.json.`);
  }

  for (const q of bank) {
    if (q.type === 'MC') {
      const keys = q.options.map((o) => o.key);
      if (keys.length < 2) problems.push(`Q${q.num}: fewer than 2 options parsed.`);
      if (new Set(keys).size !== keys.length) problems.push(`Q${q.num}: duplicate option letters.`);
      const ans = String(q.suppliedAnswer || '').split('');
      if (!ans.length || ans.some((a) => !keys.includes(a))) {
        problems.push(`Q${q.num}: supplied answer "${q.suppliedAnswer}" does not match option letters.`);
      }
    }
  }

  for (const [num, o] of dataEntries(decisions.answerOverrides)) {
    const q = bank.find((b) => b.num === Number(num));
    if (!q) problems.push(`Override for Q${num}: question not found.`);
    else if (q.type !== 'MC') problems.push(`Override for Q${num}: only multiple-choice items can be overridden here.`);
    else {
      const keys = q.options.map((x) => x.key);
      if (!o.ans || o.ans.split('').some((a) => !keys.includes(a))) {
        problems.push(`Override for Q${num}: "${o.ans}" is not a valid option set.`);
      }
    }
  }
  for (const list of ['stemRewrite', 'unconfirmedKeys', 'legacyTooling', 'dateDependent', 'contextMissing']) {
    for (const n of decisions[list] || []) {
      if (!nums.includes(n)) problems.push(`decisions.${list}: Q${n} not in bank.`);
    }
  }

  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
  for (const r of register) if (counts[r.assessment] !== undefined) counts[r.assessment] += 1;
  if (decisions.ledger) {
    for (const c of CATEGORIES) {
      if (counts[c] !== decisions.ledger[c]) problems.push(`register ${c}=${counts[c]} differs from ledger ${decisions.ledger[c]}.`);
    }
  }
  return { problems, counts, total: bank.length };
}

if (require.main === module) {
  const { problems, counts, total } = check(loadSource());
  console.log(`Questions: ${total}`);
  console.log('Register:', JSON.stringify(counts));
  if (problems.length) {
    console.error(`Found ${problems.length} problem(s):`);
    problems.slice(0, 50).forEach((p) => console.error(`  - ${p}`));
    process.exit(1);
  }
  console.log('Supplied bank, register and decisions are consistent.');
}

module.exports = { check };
