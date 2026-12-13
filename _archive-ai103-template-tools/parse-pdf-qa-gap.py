#!/usr/bin/env python3
"""Parse AI-102 Q&A PDF (QUESTION N format) and find AI-103-aligned items missing from the practice bank."""
from __future__ import annotations

import argparse
import importlib.util
import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
DEFAULT_PDF = Path(
    r'f:\OneDrive\School Stuff\MICROSOFT TRAINING\AZURE AI-103 Azure AI Apps and Agents Developer Associate\Q&A\Q&A-AI-102.pdf'
)
DEFAULT_TEXT = REPO / '.tmp-pdf-extract' / 'qa-ai-102.txt'
REPORT_PATH = REPO / 'content' / 'question-bank' / 'missing-from-pdf-report.json'

_spec = importlib.util.spec_from_file_location(
    'import_socrative_practice', REPO / 'scripts' / 'import-socrative-practice.py'
)
_isp = importlib.util.module_from_spec(_spec)
assert _spec.loader is not None
_spec.loader.exec_module(_isp)

aligns_with_ai103 = _isp.aligns_with_ai103
build_explanation = _isp.build_explanation
classify_topic = _isp.classify_topic
DOMAIN_OF = _isp.DOMAIN_OF

RE_QUESTION = re.compile(r'^QUESTION\s+(\d+)\s*$', re.MULTILINE | re.IGNORECASE)
RE_OPTION = re.compile(r'^([A-F])\.\s+(.+)$', re.MULTILINE)
RE_ANSWER = re.compile(r'^Correct Answer:\s*([A-F,\s]*)\s*$', re.MULTILINE | re.IGNORECASE)
RE_EXPLANATION = re.compile(r'^Explanation(?:/Reference)?:?\s*$', re.MULTILINE | re.IGNORECASE)


def normalize_stem(text: str) -> str:
    t = re.sub(r'[^a-z0-9]+', ' ', text.lower())
    return re.sub(r'\s+', ' ', t).strip()


def stem_tokens(text: str) -> set[str]:
    return {t for t in normalize_stem(text).split() if len(t) > 3}


def jaccard(a: str, b: str) -> float:
    sa, sb = stem_tokens(a), stem_tokens(b)
    if not sa or not sb:
        return 0.0
    inter = len(sa & sb)
    return inter / len(sa | sb)


def is_duplicate(candidate: dict, bank: list[dict], threshold: float = 0.72) -> bool:
    nc = normalize_stem(candidate['q'])
    for existing in bank:
        ne = normalize_stem(existing['q'])
        if nc == ne:
            return True
        if len(nc) > 40 and len(ne) > 40 and (nc[:80] in ne or ne[:80] in nc):
            return True
        if jaccard(candidate['q'], existing['q']) >= threshold:
            return True
    return False


def parse_answer(raw: str) -> str:
    letters: list[str] = []
    for ch in re.sub(r'[^A-Fa-f]', '', raw or '').upper():
        if ch not in letters:
            letters.append(ch)
    return ''.join(sorted(letters))


def parse_questions(text: str) -> list[dict]:
    matches = list(RE_QUESTION.finditer(text))
    out: list[dict] = []
    for i, match in enumerate(matches):
        start = match.end()
        end = matches[i + 1].start() if i + 1 < len(matches) else len(text)
        block = text[start:end].strip()

        ans_match = RE_ANSWER.search(block)
        if not ans_match:
            continue
        ans = parse_answer(ans_match.group(1) or '')
        stem_block = block[:ans_match.start()].strip()

        expl_match = RE_EXPLANATION.search(block, ans_match.end())
        explanation = ''
        if expl_match:
            explanation = block[expl_match.end():].strip()
            explanation = re.split(r'\nQUESTION\s+\d+\s*\n', explanation, maxsplit=1)[0].strip()

        opts: list[tuple[str, str]] = []
        opt_spans = list(RE_OPTION.finditer(stem_block))
        if opt_spans:
            first_opt = opt_spans[0].start()
            stem = stem_block[:first_opt].strip()
            for j, om in enumerate(opt_spans):
                oend = opt_spans[j + 1].start() if j + 1 < len(opt_spans) else len(stem_block)
                chunk = stem_block[om.start():oend].strip()
                opt_text = re.sub(r'^[A-F]\.\s*', '', chunk, count=1, flags=re.IGNORECASE)
                opt_text = re.sub(r'\s+', ' ', opt_text).strip()
                opts.append((om.group(1).upper(), opt_text))
        else:
            stem = stem_block

        stem = re.sub(r'\s+', ' ', stem).strip()
        if len(stem) < 20 or len(opts) < 2 or not ans:
            continue
        opt_letters = {letter for letter, _ in opts}
        if any(ch not in opt_letters for ch in ans):
            continue

        out.append({
            'pdfQuestionNumber': int(match.group(1)),
            'q': stem,
            'opts': opts,
            'ans': ans,
            '_raw_exp': explanation,
        })
    return out


def extract_pdf_text(pdf_path: Path, text_cache: Path) -> str:
    if text_cache.is_file() and text_cache.stat().st_mtime >= pdf_path.stat().st_mtime:
        return text_cache.read_text(encoding='utf-8')
    try:
        import fitz  # pymupdf
    except ImportError as exc:
        raise SystemExit('pymupdf required: pip install pymupdf') from exc
    doc = fitz.open(pdf_path)
    text = '\n'.join(page.get_text() for page in doc)
    doc.close()
    text_cache.parent.mkdir(parents=True, exist_ok=True)
    text_cache.write_text(text, encoding='utf-8')
    return text


def load_bank() -> list[dict]:
    bank_path = REPO / 'content' / 'question-bank' / 'questions.json'
    return json.loads(bank_path.read_text(encoding='utf-8'))


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--pdf', type=Path, default=DEFAULT_PDF)
    parser.add_argument('--text-cache', type=Path, default=DEFAULT_TEXT)
    parser.add_argument('--write-aligned', type=Path, help='Write missing aligned questions as JSON')
    parser.add_argument('--merge', action='store_true', help='Append missing aligned questions to practice bank')
    args = parser.parse_args()

    pdf = args.pdf.expanduser().resolve()
    if not pdf.is_file():
        raise SystemExit(f'PDF not found: {pdf}')

    text = extract_pdf_text(pdf, args.text_cache)
    parsed = parse_questions(text)
    bank = load_bank()

    aligned = [q for q in parsed if aligns_with_ai103(q['q'], q['opts'])]
    legacy = [q for q in parsed if not aligns_with_ai103(q['q'], q['opts'])]
    missing = [q for q in aligned if not is_duplicate(q, bank)]
    present = [q for q in aligned if is_duplicate(q, bank)]

    domain_counts: dict[str, int] = {}
    for q in missing:
        topic = classify_topic(q['q'], q['opts'])
        domain = DOMAIN_OF.get(topic, topic)
        domain_counts[domain] = domain_counts.get(domain, 0) + 1

    report = {
        'generatedAt': datetime.now(timezone.utc).isoformat(),
        'pdfPath': str(pdf),
        'stats': {
            'pdfQuestionsParsed': len(parsed),
            'alignedWithAi103': len(aligned),
            'legacyOrOutOfScope': len(legacy),
            'alreadyInPracticeBank': len(present),
            'missingAligned': len(missing),
            'currentBankSize': len(bank),
        },
        'missingByDomain': domain_counts,
        'missing': [
            {
                'pdfQuestionNumber': q['pdfQuestionNumber'],
                'q': q['q'],
                'opts': q['opts'],
                'ans': q['ans'],
                'topic': classify_topic(q['q'], q['opts']),
                'domain': DOMAIN_OF.get(classify_topic(q['q'], q['opts']), ''),
                'explanationPreview': (q.get('_raw_exp') or '')[:240],
            }
            for q in missing
        ],
    }

    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(json.dumps(report, indent=2, ensure_ascii=False), encoding='utf-8')

    if args.write_aligned:
        aligned_export = []
        for q in missing:
            topic = classify_topic(q['q'], q['opts'])
            aligned_export.append({
                'q': q['q'],
                'opts': q['opts'],
                'ans': q['ans'],
                'topic': topic,
                '_raw_exp': q.get('_raw_exp', ''),
            })
        args.write_aligned.write_text(json.dumps(aligned_export, ensure_ascii=False, indent=2), encoding='utf-8')

    print(json.dumps(report['stats'], indent=2))
    print('Missing by domain:', domain_counts)
    print('\nFirst 15 missing aligned questions:')
    for item in report['missing'][:15]:
        print(f"  [{item['ans']}] ({item['domain']}) {item['q'][:95]}...")
    print(f'\nFull report: {REPORT_PATH}')

    if args.merge and missing:
        merge_missing(missing, pdf.name)


def merge_missing(missing: list[dict], source_name: str) -> None:
    bank = load_bank()
    kept = [dict(q) for q in bank if aligns_with_ai103(q['q'], q['opts'])]
    removed = len(bank) - len(kept)
    if removed:
        print(f'Removed {removed} misaligned question(s) already in bank')

    for item in missing:
        q = {
            'q': item['q'],
            'opts': list(item['opts']),
            'ans': item['ans'],
            'topic': classify_topic(item['q'], item['opts']),
            '_raw_exp': item.get('_raw_exp', ''),
        }
        if not is_duplicate(q, kept):
            kept.append(q)

    for i, q in enumerate(kept, start=1):
        q['num'] = i

    out_bank = REPO / 'scripts' / 'content-generator' / 'practice-bank-socrative.js'
    out_expl = REPO / 'scripts' / 'content-generator' / 'practice-explanations-socrative.js'

    lines = [
        "'use strict';",
        f'/** Auto-generated from Socrative + PDF gap merge ({source_name}) */',
        'module.exports = [',
    ]
    expl: dict[str, dict] = {}
    for q in kept:
        opts_js = ', '.join(f'[{json.dumps(a, ensure_ascii=False)}, {json.dumps(t, ensure_ascii=False)}]' for a, t in q['opts'])
        lines.append(
            f"  {{ num: {q['num']}, q: {json.dumps(q['q'], ensure_ascii=False)}, "
            f"opts: [{opts_js}], ans: {json.dumps(q['ans'], ensure_ascii=False)}, "
            f"topic: {json.dumps(q['topic'], ensure_ascii=False)} }},"
        )
        raw_exp = q.pop('_raw_exp', '')
        expl[str(q['num'])] = build_explanation(
            q['num'], q['q'], q['opts'], q['ans'], raw_exp, q['topic']
        )
    lines.append('];')
    lines.append('')
    out_bank.write_text('\n'.join(lines), encoding='utf-8')

    body = json.dumps(expl, ensure_ascii=False, indent=2)
    out_expl.write_text(
        "'use strict';\n"
        f'/** Auto-generated from Socrative + PDF gap merge ({source_name}) */\n'
        f'module.exports = {body};\n',
        encoding='utf-8',
    )
    print(f'Merged practice bank: {len(kept)} questions -> {out_bank.relative_to(REPO)}')


if __name__ == '__main__':
    main()
