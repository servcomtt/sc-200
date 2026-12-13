/* Bakes the beginner-friendly explanations from explain-source.js into the
   SOURCE file practice-explanations-socrative.js (the file content.js requires and
   build.js writes out). This keeps `node build.js` safe and reproducible — it will
   regenerate explanations.js with these same beginner explanations.

   For each question it sets `correct` = "✓ Correct answer: <answer>" + authored body,
   pulling the answer text from practice-bank-socrative.js, and preserves `wrong`/`domain`.
   Run: node scripts/content-generator/explain-apply.js   (then re-run build.js)
*/
'use strict';
const fs = require('fs');
const path = require('path');

const bank = require('./practice-bank-socrative.js');                 // array of {num,q,opts,ans,topic}
const { CORRECT } = require('./explain-source.js');                   // {num -> authored body}
const E = require('./practice-explanations-socrative.js');            // {num -> {correct,wrong,domain}}
const byNum = Object.fromEntries(bank.map(q => [String(q.num), q]));

const answerLine = q => {
  const letters = String(q.ans).split('');
  return q.opts.filter(([l]) => letters.includes(l)).map(([l, t]) => `${l}) ${t}`).join('  ·  ');
};

let n = 0;
for (const num of Object.keys(CORRECT)) {
  const q = byNum[num];
  const header = q
    ? `<strong>✓ Correct answer: ${answerLine(q)}</strong><br>`
    : '<strong>✓ Correct answer</strong><br>';
  if (!E[num]) E[num] = { correct: '', wrong: '', domain: q ? q.topic : '' };
  E[num].correct = header + CORRECT[num];
  n++;
}

const out =
  "'use strict';\n" +
  '/** Beginner-friendly, Microsoft Learn-grounded explanations.\n' +
  '    `correct` is authored in explain-source.js and applied here by explain-apply.js;\n' +
  '    `wrong` and `domain` are preserved. Do not hand-edit `correct`. */\n' +
  'module.exports = ' + JSON.stringify(E, null, 2) + ';\n';
fs.writeFileSync(path.join(__dirname, 'practice-explanations-socrative.js'), out);

console.log(`OK: applied ${n} beginner explanations into practice-explanations-socrative.js (total ${Object.keys(E).length}).`);
