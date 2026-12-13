#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { parsePdf } = require('../question-importer/parsers/pdf-parser');
const { detectQuestions } = require('../question-importer/parsers/question-detector');
const { alignsWithAi103 } = require('./content-generator/practice-alignment');
const C = require('./content-generator/content.js');

const DEFAULT_PDF = String.raw`f:\OneDrive\School Stuff\MICROSOFT TRAINING\AZURE AI-103 Azure AI Apps and Agents Developer Associate\Q&A\Q&A-AI-102.pdf`;
const REPORT_PATH = path.join(__dirname, '..', 'content', 'question-bank', 'missing-from-pdf-report.json');

function normalizeStem(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemTokens(text) {
  return normalizeStem(text).split(' ').filter((t) => t.length > 3);
}

function jaccard(a, b) {
  const sa = new Set(stemTokens(a));
  const sb = new Set(stemTokens(b));
  if (!sa.size || !sb.size) return 0;
  let inter = 0;
  for (const t of sa) if (sb.has(t)) inter += 1;
  return inter / (sa.size + sb.size - inter);
}

function toBankQuestion(detected, index) {
  const opts = (detected.options || [])
    .slice(0, 5)
    .map((o) => [String(o.key).toUpperCase(), String(o.text || '').trim()])
    .filter(([, t]) => t);
  const ans = [...new Set((detected.correctAnswers || []).map((x) => String(x).toUpperCase()))]
    .filter((x) => /^[A-E]$/.test(x))
    .sort()
    .join('');
  return {
    num: index,
    q: String(detected.stem || '').replace(/\s+/g, ' ').trim(),
    opts,
    ans,
    topic: '',
    explanation: detected.explanation || null,
    confidence: detected.confidence,
    questionType: detected.questionType,
    sourceQuestionNumber: detected.questionNumber,
  };
}

function isDuplicate(candidate, bank, threshold = 0.72) {
  const nc = normalizeStem(candidate.q);
  for (const existing of bank) {
    const ne = normalizeStem(existing.q);
    if (nc === ne) return true;
    if (nc.length > 40 && ne.length > 40 && (nc.includes(ne.slice(0, 80)) || ne.includes(nc.slice(0, 80)))) {
      return true;
    }
    if (jaccard(candidate.q, existing.q) >= threshold) return true;
  }
  return false;
}

async function main() {
  const pdfPath = path.resolve(process.argv[2] || DEFAULT_PDF);
  if (!fs.existsSync(pdfPath)) {
    console.error('PDF not found:', pdfPath);
    process.exit(1);
  }

  const tmpDir = path.join(__dirname, '..', '.tmp-pdf-extract');
  fs.mkdirSync(tmpDir, { recursive: true });

  console.error('Parsing PDF:', pdfPath);
  const parsed = await parsePdf(pdfPath, tmpDir);
  console.error(`Pages: ${parsed.pageCount}, OCR: ${parsed.ocrUsed}, chars: ${parsed.text.length}`);

  const detected = detectQuestions(parsed.text);
  console.error(`Detected ${detected.questions.length} raw questions (confidence avg ${detected.stats.avgConfidence})`);

  const bank = C.QUIZ_BANK;
  const rawConverted = detected.questions
    .map((d, i) => toBankQuestion(d, i + 1))
    .filter((q) => q.q.length > 20 && q.opts.length >= 2 && q.ans.length >= 1);

  const aligned = rawConverted.filter(alignsWithAi103);
  const legacy = rawConverted.filter((q) => !alignsWithAi103(q));
  const missingAligned = aligned.filter((q) => !isDuplicate(q, bank));
  const alreadyInBank = aligned.filter((q) => isDuplicate(q, bank));

  const report = {
    generatedAt: new Date().toISOString(),
    pdfPath,
    pdfPages: parsed.pageCount,
    pdfOcrUsed: parsed.ocrUsed,
    stats: {
      rawDetected: detected.questions.length,
      parsedValid: rawConverted.length,
      alignedWithAi103: aligned.length,
      legacyOrOutOfScope: legacy.length,
      alreadyInPracticeBank: alreadyInBank.length,
      missingAligned: missingAligned.length,
      currentBankSize: bank.length,
    },
    missing: missingAligned.map((q, i) => ({
      id: i + 1,
      sourceQuestionNumber: q.sourceQuestionNumber,
      confidence: q.confidence,
      questionType: q.questionType,
      q: q.q,
      opts: q.opts,
      ans: q.ans,
      explanation: q.explanation,
    })),
  };

  fs.writeFileSync(REPORT_PATH, JSON.stringify(report, null, 2), 'utf8');

  console.log(JSON.stringify(report.stats, null, 2));
  console.log('\nMissing aligned questions (first 10):');
  for (const q of report.missing.slice(0, 10)) {
    console.log(`- [${q.ans}] ${q.q.slice(0, 100)}...`);
  }
  console.log(`\nFull report: ${REPORT_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
