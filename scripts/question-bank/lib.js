'use strict';

const fs = require('fs');
const path = require('path');

const root = process.cwd();
const SRC = path.join(root, 'content', 'source', 'supplied-bank');
const STAGING = path.join(root, 'content', 'question-bank', 'staging');

const CATEGORIES = ['correct', 'partial', 'ambiguous', 'incorrect', 'needs-verification'];
const NUM_OFFSET = 1000; // staged questions are numbered 1000+n so they never collide with live 1..134

function readJson(file, fallback) {
  if (!fs.existsSync(file)) {
    if (fallback !== undefined) return fallback;
    throw new Error(`Missing file: ${file}`);
  }
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

/** Entries whose key starts with "_" (comments) are ignored. */
function dataEntries(obj) {
  return Object.entries(obj || {}).filter(([k]) => !k.startsWith('_'));
}

function loadSource() {
  const decisions = readJson(path.join(SRC, 'decisions.json'));
  const register = readJson(path.join(SRC, 'register.json')).map((r) => ({ ...r }));
  for (const [num, o] of dataEntries(decisions.assessmentOverrides)) {
    const r = register.find((x) => x.num === Number(num));
    if (r) { r.assessmentSource = r.assessment; r.assessment = o.assessment; }
  }
  return {
    bank: readJson(path.join(SRC, 'bank.json')),
    register,
    decisions,
    topics: readJson(path.join(SRC, 'topics.json'), {}),
    structured: Object.fromEntries(dataEntries(readJson(path.join(SRC, 'structured-items.json'), {}))),
    explanations: Object.fromEntries(dataEntries(readJson(path.join(SRC, 'explanations.json'), {}))),
    caseStudies: readJson(path.join(SRC, 'case-studies.json'), {}),
  };
}

module.exports = { root, SRC, STAGING, CATEGORIES, NUM_OFFSET, readJson, dataEntries, loadSource };
