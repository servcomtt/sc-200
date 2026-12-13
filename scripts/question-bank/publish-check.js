#!/usr/bin/env node
'use strict';

/**
 * Publish gate. Exits 1 while anything blocks publishing the staged bank to the live files.
 * Run: npm run qbank:publish-check
 */

const { loadSource } = require('./lib');
const { stage } = require('./stage-bank');
const { check } = require('./check-register');

function gate(src) {
  const blockers = [];
  const { problems } = check(src);
  problems.forEach((p) => blockers.push(`integrity: ${p}`));
  const { staged, report } = stage(src);
  if (!staged.length) blockers.push('nothing is staged.');
  if (report.unassignedTopic) blockers.push(`${report.unassignedTopic} staged question(s) have no topic.`);
  const noExp = staged.filter((s) => !s.hasExplanation).map((s) => s.origNum);
  if (noExp.length && !src.decisions.allowMissingExplanations) blockers.push(`${noExp.length} staged question(s) have no original explanation (e.g. Q${noExp.slice(0, 8).join(', Q')}).`);
  const lowConf = staged.filter((s) => { const t = src.topics[s.origNum]; return t && (t.confidence === 'low' || t.confidence === 'none'); });
  if (lowConf.length && !src.decisions.acceptLowConfidenceTopics) blockers.push(`${lowConf.length} staged question(s) have an unreviewed low-confidence topic (set topicOverrides or accept).`);
  if (!src.decisions.publishApproved) blockers.push('decisions.publishApproved is not true (copyright/publishing decision pending).');
  return { blockers, staged: staged.length };
}

if (require.main === module) {
  const { blockers, staged } = gate(loadSource());
  console.log(`Staged questions: ${staged}`);
  if (blockers.length) {
    console.error(`Publish blocked by ${blockers.length} item(s):`);
    blockers.forEach((b) => console.error(`  - ${b}`));
    process.exit(1);
  }
  console.log('Publish gate passed.');
}

module.exports = { gate };
