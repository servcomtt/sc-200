#!/usr/bin/env node
'use strict';

/**
 * Assigns each supplied question to one of the app's three exam domains using keyword scoring
 * over the stem and options, then writes topics.json. Heuristic only: low-confidence items are
 * listed so a person can set decisions.topicOverrides. Run: npm run qbank:topics
 */

const fs = require('fs');
const path = require('path');
const { SRC, readJson, dataEntries } = require('./lib');

const DOMAINS = {
  d1: 'Manage a Security Operations Environment',
  d2: 'Respond to Security Incidents',
  d3: 'Perform Threat Hunting',
};

const RULES = {
  d1: ['data connector', 'connector', 'data collection', 'dcr', 'retention', 'workspace', 'log analytics', 'permission', 'rbac', 'least privilege', 'onboard', 'azure arc', 'defender for cloud', 'defender for endpoint advanced', 'device group', 'automation rule', 'playbook', 'logic app', 'managed identity', 'analytics rule', 'scheduled rule', 'nrt', 'content hub', 'workbook template', 'asim', 'parser', 'watchlist', 'data lake', 'basic logs', 'initiative', 'secure score', 'regulatory compliance', 'cspm', 'aws', 'gcp', 'auto-provision', 'email notification', 'alert tuning', 'suppression', 'rbac', 'unified rbac', 'azure policy', 'defender xdr settings', 'advanced features', ],
  d2: ['incident', 'alert', 'investigat', 'isolate', 'contain', 'live response', 'remediat', 'quarantine', 'action center', 'automated investigation', 'risky user', 'identity protection', 'compromised', 'phishing', 'ransomware', 'malware', 'device timeline', 'collect investigation package', 'attack disruption', 'purview', 'dlp', 'insider risk', 'ediscovery', 'audit', 'compliance', 'mailbox', 'user risk', 'sign-in risk', 'conditional access', 'revoke', 'reset password', 'incident response', 'triage', 'false positive', 'suppress', 'defender for office', 'defender for identity', 'defender for cloud apps', 'oauth', 'teams', 'sharepoint', 'secure score', 'recommendation', 'exposure'],
  d3: ['kql', 'query', 'hunt', 'advanced hunting', 'summarize', 'join', 'project', 'extend', 'where', 'let ', 'parse', 'mv-expand', 'make-series', 'bin(', 'render', 'bookmark', 'livestream', 'notebook', 'jupyter', 'threat intelligence', 'indicator', 'ioc', 'ueba', 'behavior', 'anomal', 'mitre', 'hypothesis', 'search job', 'summary rule', 'kql job', 'table', 'column', 'devicenetworkevents', 'deviceprocessevents', 'securityevent', 'signinlogs', 'azureactivity', 'workbook', 'visualiz', 'hunting graph', 'blast radius', 'custom detection'],
};

function score(text) {
  const t = ` ${text.toLowerCase()} `;
  const s = {};
  for (const [d, words] of Object.entries(RULES)) {
    s[d] = words.reduce((n, w) => n + (t.includes(w) ? 1 : 0), 0);
  }
  return s;
}

function assign({ bank, decisions }) {
  const overrides = Object.fromEntries(dataEntries(decisions.topicOverrides));
  const out = {};
  for (const q of bank) {
    const ov = overrides[String(q.num)];
    if (ov) { out[q.num] = { domain: ov, topic: DOMAINS[ov], method: 'override', confidence: 'manual' }; continue; }
    const text = [q.stem, ...(q.options || []).map((o) => o.text)].join(' ');
    const s = score(text);
    const ranked = Object.entries(s).sort((a, b) => b[1] - a[1]);
    const [best, second] = ranked;
    const margin = best[1] - second[1];
    out[q.num] = {
      domain: best[0],
      topic: DOMAINS[best[0]],
      method: 'keyword',
      confidence: best[1] === 0 ? 'none' : margin >= 3 ? 'high' : margin >= 1 ? 'medium' : 'low',
      scores: s,
    };
  }
  return out;
}

if (require.main === module) {
  const bank = readJson(path.join(SRC, 'bank.json'));
  const decisions = readJson(path.join(SRC, 'decisions.json'));
  const topics = assign({ bank, decisions });
  fs.writeFileSync(path.join(SRC, 'topics.json'), JSON.stringify(topics, null, 1) + '\n');
  const byConf = {}; const byDomain = {};
  Object.values(topics).forEach((t) => { byConf[t.confidence] = (byConf[t.confidence] || 0) + 1; byDomain[t.domain] = (byDomain[t.domain] || 0) + 1; });
  console.log('By domain:', byDomain);
  console.log('By confidence:', byConf);
  console.log('Review low/none confidence items and set decisions.topicOverrides ({"<num>":"d1|d2|d3"}).');
}

module.exports = { assign, DOMAINS };
