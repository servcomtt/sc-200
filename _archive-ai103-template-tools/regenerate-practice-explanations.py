#!/usr/bin/env python3
"""Regenerate practice explanations from the current bank using Learn-aligned plain text."""
from __future__ import annotations

import importlib.util
import json
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
BANK_PATH = REPO / 'content' / 'question-bank' / 'questions.json'
OUT_EXPL = REPO / 'scripts' / 'content-generator' / 'practice-explanations-socrative.js'

_spec = importlib.util.spec_from_file_location(
    'import_socrative_practice', REPO / 'scripts' / 'import-socrative-practice.py'
)
_isp = importlib.util.module_from_spec(_spec)
assert _spec.loader is not None
_spec.loader.exec_module(_isp)

build_explanation = _isp.build_explanation


def main() -> None:
    bank = json.loads(BANK_PATH.read_text(encoding='utf-8'))
    expl = {}
    for q in bank:
        expl[str(q['num'])] = build_explanation(
            q['num'],
            q['q'],
            [tuple(o) for o in q['opts']],
            q['ans'],
            '',
            q.get('topic', 'Foundry Platform & Models'),
        )
    body = json.dumps(expl, ensure_ascii=False, indent=2)
    OUT_EXPL.write_text(
        "'use strict';\n"
        '/** Learn-aligned plain-text explanations — npm run content:regenerate-explanations */\n'
        f'module.exports = {body};\n',
        encoding='utf-8',
    )
    print(f'Regenerated {len(expl)} explanations -> {OUT_EXPL.relative_to(REPO)}')


if __name__ == '__main__':
    main()
