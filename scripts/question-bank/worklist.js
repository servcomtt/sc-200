#!/usr/bin/env node
'use strict';

/** Writes staging/held-worklist.md: every held question grouped by reason. Run: npm run qbank:worklist */

const fs = require('fs');
const path = require('path');
const { loadSource, STAGING } = require('./lib');
const { stage } = require('./stage-bank');

function build(src) {
  const { held } = stage(src);
  const regBy = new Map(src.register.map((r) => [r.num, r]));
  const groups = new Map();
  held.forEach((h) => {
    const key = h.reason.replace(/\(.*\)$/, '').trim();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(h);
  });
  const lines = ['# Held questions', '', `${held.length} of ${src.bank.length} questions are not staged. Resolve each by editing \`content/source/supplied-bank/\` (decisions.json, structured-items.json), then run \`npm run qbank:stage\`.`, ''];
  [...groups.entries()].sort((a, b) => b[1].length - a[1].length).forEach(([reason, items]) => {
    lines.push(`## ${reason} (${items.length})`, '');
    lines.push('| Q | Type | PDF page | Supplied | Review recommendation |', '|---|---|---|---|---|');
    items.forEach((h) => {
      const r = regBy.get(h.num) || {};
      const cell = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').slice(0, 90);
      lines.push(`| ${h.num} | ${h.type} | ${h.page || ''} | ${cell(r.supplied)} | ${cell(r.recommended)} |`);
    });
    lines.push('');
  });
  return lines.join('\n');
}

if (require.main === module) {
  fs.mkdirSync(STAGING, { recursive: true });
  fs.writeFileSync(path.join(STAGING, 'held-worklist.md'), build(loadSource()));
  console.log('Wrote content/question-bank/staging/held-worklist.md');
}

module.exports = { build };
