#!/usr/bin/env python3
"""Import Socrative AI-102 practice quiz (Excel) into AI-103 practice bank modules."""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
from pathlib import Path

try:
    import openpyxl
except ImportError as exc:  # pragma: no cover
    print('openpyxl is required: pip install openpyxl', file=sys.stderr)
    raise SystemExit(1) from exc

REPO = Path(__file__).resolve().parents[1]
DEFAULT_XLSX = Path(r'e:\DOWNLOADS\socrativeQuiz_AI-102.xlsx')
OUT_BANK = REPO / 'scripts' / 'content-generator' / 'practice-bank-socrative.js'
OUT_EXPL = REPO / 'scripts' / 'content-generator' / 'practice-explanations-socrative.js'

# Fine-grained topics (remapped to 5 AI-103 domains in content.js)
FP = 'Foundry Platform & Models'
DS = 'Deployment, Security & Cost'
RAI = 'Responsible AI'
GR = 'Generative AI & RAG'
AG = 'Agents & Orchestration'
CV = 'Computer Vision'
TS = 'Text, Speech & Language'
IE = 'Information Extraction & Search'

DOMAIN_OF = {
    FP: 'Plan & Manage AI Solutions',
    DS: 'Plan & Manage AI Solutions',
    RAI: 'Plan & Manage AI Solutions',
    GR: 'Generative AI & Agents',
    AG: 'Generative AI & Agents',
    CV: 'Computer Vision',
    TS: 'Text Analysis & Speech',
    IE: 'Information Extraction',
}

TOPIC_RULES: list[tuple[str, list[str]]] = [
    (CV, [
        r'computer vision', r'custom vision', r'face api', r'face detection', r'image analysis',
        r'video analyzer', r'spatial analysis', r'object detection', r'image classification',
        r'visual question', r'caption', r'prebuilt-image', r'video indexing', r'video api',
        r'image api', r'content moderator.*image', r'inpainting', r'alt.?text',
    ]),
    (TS, [
        r'text analytics', r'language understanding', r'\bluis\b', r'\bclu\b',
        r'conversation language', r'sentiment', r'key phrase', r'entity recognition',
        r'\bner\b', r'speech', r'text-to-speech', r'speech-to-text', r'translator',
        r'language detection', r'personal voice', r'pronunciation', r'diarization',
        r'language service', r'azure ai language', r'text analysis',
    ]),
    (IE, [
        r'cognitive search', r'azure ai search', r'search index', r'\bindexer\b', r'skillset',
        r'semantic ranker', r'synonym map', r'suggester', r'knowledge store', r'knowledge mining',
        r'document intelligence', r'form recognizer', r'content understanding', r'field extraction',
        r'azure ai document', r'prebuilt-document', r'vector search', r'\bhnsw\b',
        r'integrated vectorization', r'enrichment skill', r'custom analyzer', r'ocr',
        r'read api', r'layout model', r'invoice model', r'receipt model',
    ]),
    (AG, [
        r'bot framework', r'chatbot', r'qna maker', r'qnamaker', r'\bdialog\b', r'skill',
        r'orchestrator', r'composer', r'adaptive dialog', r'direct line', r'copilot',
        r'function calling', r'multi-agent', r'handoff', r'\ba2a\b', r'bot service',
        r'qna dialog', r'luisrecognizer', r'activity handler',
    ]),
    (GR, [
        r'openai', r'\bgpt', r'chat completion', r'\bcompletion\b', r'\bprompt\b', r'\brag\b',
        r'retrieval augmented', r'\bembedding\b', r'grounding', r'generative', r'dall-?e',
        r'fine-?tun', r'azure openai', r'foundry', r'responses api', r'temperature', r'\btoken\b',
        r'chatgpt', r'assistant api',
    ]),
    (RAI, [
        r'content safety', r'responsible ai', r'content filter', r'jailbreak', r'prompt injection',
        r'harm categor', r'groundedness', r'protected material', r'\brai\b', r'fairness',
        r'\bbias\b', r'content moderator', r'blocklist', r'prompt shield',
    ]),
    (DS, [
        r'managed identity', r'private endpoint', r'virtual network', r'\brbac\b', r'key vault',
        r'quota', r'rate limit', r'\b429\b', r'monitor', r'application insights', r'ci/cd',
        r'deploy', r'scaling', r'\bcost\b', r'network isolation', r'security', r'entra',
        r'azure ad', r'customer-managed key', r'encryption key',
    ]),
    (FP, [
        r'microsoft foundry', r'foundry project', r'model deployment', r'ai services resource',
        r'cognitive services', r'azure ai services', r'resource group', r'\bregion\b',
        r'pricing tier', r'azure ai studio', r'ai hub', r'azure ml', r'machine learning workspace',
    ]),
]

LETTER_RE = re.compile(r'^[A-E]$')

# AI-103 alignment: drop legacy AI-102 bot/QnA/LUIS stacks and non-AI exam trivia.
LEGACY_EXCLUDE: list[str] = [
    r'qna\s*maker', r'qnamaker', r'qnadialog', r'qnadto', r'createkbdto', r'qnamakerclient',
    r'qnamakeroptions', r'provision the qna',
    r'bot framework', r'botframework', r'azure bot service', r'bot channels registration',
    r'bot builder', r'bot composer', r'bot emulator', r'bot framework cli', r'microsoft bot framework',
    r'\bdispatch\b', r'chatdown', r'activity handler', r'adaptive dialog', r'\bngrok\b',
    r'\bluis\b', r'language understanding portal', r'language understanding model',
    r'language understanding service', r'luisrecognizer', r'\.lu file',
    r'conversational language understanding',
    r'question answering in azure cognitive service', r'custom question answering',
    r'question answering project',
    r'\bcortana\b', r'video indexer', r'video analyzer for media', r'azure video analyzer',
    r'anomaly detector', r'identify anomalies', r'\banomalies\b', r'personalizer',
    r'immersive reader', r'ink recognizer', r'iot hub', r'predictive maintenance',
    r'engine sensor', r'sensor data', r'timeseries', r'time series',
    r'text moderation api', r'azure bot resource', r'deploy the bot to azure',
    r'data warehouse', r'stream analytics', r'azure blob storage', r'key/value model',
    r'data manipulation language', r'\bdml\b', r'shared folder on a windows server',
    r'orchestrator workflow',
    r'show-all-intents',
    r'prediction endpoint query',
]

LEGACY_BOT_CONTEXT: list[str] = [
    r'bot framework', r'azure bot', r'qna', r'question answering', r'language understanding',
    r'dispatch', r'direct line', r'bot emulator', r'bot composer',
]

AI103_INCLUDE: list[str] = [
    r'microsoft foundry', r'foundry project', r'foundry agent', r'\bfoundry\b',
    r'responses api', r'azure openai', r'\bgpt', r'openai',
    r'content safety', r'content understanding', r'document intelligence',
    r'form recognizer', r'azure ai search', r'cognitive search', r'semantic ranker',
    r'vector search', r'hybrid search', r'\brag\b', r'embedding',
    r'managed identity', r'private endpoint', r'\brbac\b', r'prompt shield',
    r'jailbreak', r'prompt injection', r'responsible ai',
    r'computer vision', r'custom vision', r'face api', r'face detection', r'detect faces',
    r'speech', r'translator', r'text analytics', r'sentiment', r'entity',
    r'key phrase', r'\bocr\b', r'function calling', r'\bmcp\b', r'multi-agent',
    r'groundedness', r'key vault', r'application insights',
    r'deployment', r'quota', r'rate limit', r'fine-tun', r'dall-?e',
    r'azure ai language', r'language service', r'cognitive services', r'ai services',
    r'content filter', r'harm categor', r'prebuilt-', r'\bindexer\b', r'skillset',
    r'synonym map', r'suggester', r'knowledge mining', r'knowledge store',
    r'neural voice', r'custom voice', r'video analysis',
]

MODERN_CHATBOT_SIGNALS: list[str] = [
    r'azure openai', r'openai', r'\bgpt', r'foundry', r'\brag\b', r'embedding',
]


def question_blob(question: str, opts: list[tuple[str, str]]) -> str:
    return question + ' ' + ' '.join(t for _, t in opts)


def is_legacy_ai102(blob: str) -> bool:
    lower = blob.lower()
    for pat in LEGACY_EXCLUDE:
        if re.search(pat, lower):
            return True
    if re.search(r'chatbot|\bbot\b', lower):
        if any(re.search(p, lower) for p in LEGACY_BOT_CONTEXT):
            return True
        if not any(re.search(p, lower) for p in MODERN_CHATBOT_SIGNALS):
            return True
    return False


def aligns_with_ai103(question: str, opts: list[tuple[str, str]]) -> bool:
    blob = question_blob(question, opts).lower()
    if is_legacy_ai102(blob):
        return False
    return any(re.search(p, blob) for p in AI103_INCLUDE)


def filter_aligned(questions: list[dict]) -> tuple[list[dict], list[dict]]:
    kept: list[dict] = []
    removed: list[dict] = []
    for q in questions:
        if aligns_with_ai103(q['q'], q['opts']):
            kept.append(q)
        else:
            removed.append(q)
    for i, q in enumerate(kept, start=1):
        q['num'] = i
    return kept, removed


def esc(text: str) -> str:
    return html.escape(text or '', quote=False)


def cell_str(value) -> str:
    if value is None:
        return ''
    return str(value).strip()


def parse_correct(row) -> str:
    letters: list[str] = []
    for j in range(7, 12):
        if j >= len(row):
            break
        raw = cell_str(row[j])
        if not raw:
            continue
        chunk = re.sub(r'[^A-Ea-e]', '', raw.upper())
        for ch in chunk:
            if LETTER_RE.match(ch) and ch not in letters:
                letters.append(ch)
    return ''.join(sorted(letters))


def parse_options(row) -> list[tuple[str, str]]:
    opts: list[tuple[str, str]] = []
    for i, letter in enumerate('ABCDE'):
        text = cell_str(row[2 + i]) if 2 + i < len(row) else ''
        if text:
            opts.append((letter, text))
    return opts


def classify_topic(question: str, opts: list[tuple[str, str]]) -> str:
    blob = (question + ' ' + ' '.join(t for _, t in opts)).lower()
    scores = {topic: 0 for topic, _ in TOPIC_RULES}
    for topic, patterns in TOPIC_RULES:
        for pat in patterns:
            if re.search(pat, blob):
                scores[topic] += 1
    best = max(scores.values())
    if best == 0:
        if re.search(r'bot|qna|dialog|luis|chatbot', blob):
            return AG
        if re.search(r'search|index|skillset|document intelligence|form recognizer', blob):
            return IE
        if re.search(r'speech|translator|language|sentiment|text analytics', blob):
            return TS
        if re.search(r'vision|image|video|face', blob):
            return CV
        return FP
    winners = [t for t, s in scores.items() if s == best]
    priority = [AG, IE, GR, TS, CV, DS, RAI, FP]
    for topic in priority:
        if topic in winners:
            return topic
    return winners[0]


def build_explanation(num: int, question: str, opts: list[tuple[str, str]], ans: str, raw_exp: str, topic: str) -> dict:
    import importlib.util
    kb_path = Path(__file__).resolve().parent / 'content-generator' / 'practice-explain-kb.py'
    spec = importlib.util.spec_from_file_location('practice_explain_kb', kb_path)
    kb = importlib.util.module_from_spec(spec)
    assert spec.loader is not None
    spec.loader.exec_module(kb)
    return kb.build_learn_explanation(question, opts, ans, raw_exp, topic, esc)


def load_questions(xlsx_path: Path) -> list[dict]:
    wb = openpyxl.load_workbook(xlsx_path, read_only=True, data_only=True)
    if 'Quick Quiz' not in wb.sheetnames:
        raise SystemExit(f'Sheet "Quick Quiz" not found in {xlsx_path}')
    ws = wb['Quick Quiz']
    out: list[dict] = []
    num = 0
    for row in ws.iter_rows(min_row=7, values_only=True):
        qtype = cell_str(row[0] if row else '')
        question = cell_str(row[1] if row else '')
        if not qtype or not question:
            continue
        opts = parse_options(row)
        if len(opts) < 2:
            continue
        ans = parse_correct(row)
        if not ans:
            raise SystemExit(f'Question {num + 1} missing correct answer: {question[:80]}')
        opt_letters = {letter for letter, _ in opts}
        for ch in ans:
            if ch not in opt_letters:
                raise SystemExit(f'Question {num + 1} answer {ch} not in options')
        num += 1
        raw_exp = cell_str(row[12]) if len(row) > 12 else ''
        topic = classify_topic(question, opts)
        out.append({
            'num': num,
            'q': question,
            'opts': opts,
            'ans': ans,
            'topic': topic,
            '_raw_exp': raw_exp,
        })
    wb.close()
    return out


def js_string(value: str) -> str:
    return json.dumps(value, ensure_ascii=False)


def write_bank(questions: list[dict], source: Path) -> None:
    lines = [
        "'use strict';",
        f'/** Auto-generated from {source.name} — re-run: npm run content:import-practice */',
        'module.exports = [',
    ]
    for q in questions:
        opts_js = ', '.join(f"[{js_string(a)}, {js_string(t)}]" for a, t in q['opts'])
        lines.append(
            f"  {{ num: {q['num']}, q: {js_string(q['q'])}, "
            f"opts: [{opts_js}], ans: {js_string(q['ans'])}, topic: {js_string(q['topic'])} }},"
        )
    lines.append('];')
    lines.append('')
    OUT_BANK.write_text('\n'.join(lines), encoding='utf-8')


def write_explanations(questions: list[dict], source: Path) -> None:
    expl: dict[str, dict] = {}
    for q in questions:
        expl[str(q['num'])] = build_explanation(
            q['num'], q['q'], q['opts'], q['ans'], q.pop('_raw_exp', ''), q['topic']
        )
    body = json.dumps(expl, ensure_ascii=False, indent=2)
    text = (
        "'use strict';\n"
        f'/** Auto-generated from {source.name} — re-run: npm run content:import-practice */\n'
        f'module.exports = {body};\n'
    )
    OUT_EXPL.write_text(text, encoding='utf-8')


def main() -> None:
    parser = argparse.ArgumentParser(description='Import Socrative AI-102 quiz into AI-103 practice bank')
    parser.add_argument('--xlsx', type=Path, default=DEFAULT_XLSX, help='Path to socrativeQuiz_AI-102.xlsx')
    args = parser.parse_args()
    xlsx = args.xlsx.expanduser().resolve()
    if not xlsx.is_file():
        raise SystemExit(f'Excel file not found: {xlsx}')

    questions = load_questions(xlsx)
    if not questions:
        raise SystemExit('No questions parsed from workbook')

    raw_count = len(questions)
    questions, removed = filter_aligned(questions)
    if not questions:
        raise SystemExit('No AI-103-aligned questions remained after filtering')

    write_bank(questions, xlsx)
    write_explanations(questions, xlsx)

    multi = sum(1 for q in questions if len(q['ans']) > 1)
    topics: dict[str, int] = {}
    for q in questions:
        d = DOMAIN_OF.get(q['topic'], q['topic'])
        topics[d] = topics.get(d, 0) + 1

    print(f'Parsed {raw_count} questions; kept {len(questions)} AI-103-aligned ({multi} multi-select)')
    if removed:
        print(f'Removed {len(removed)} non-aligned legacy / out-of-scope items')
    print('Domain distribution:')
    for name, count in sorted(topics.items()):
        print(f'  {name}: {count}')
    print(f'Wrote {OUT_BANK.relative_to(REPO)}')
    print(f'Wrote {OUT_EXPL.relative_to(REPO)}')


if __name__ == '__main__':
    main()
