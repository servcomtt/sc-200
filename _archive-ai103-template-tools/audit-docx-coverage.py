#!/usr/bin/env python3
"""Compare Topics.docx module subtopics against lesson-topics.js coverage."""
from __future__ import annotations

import re
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCX = ROOT / "Azure AI Apps and Agents Developer Associate-Topics.docx"
LESSON_TOPICS = ROOT / "scripts" / "content-generator" / "lesson-topics.js"

SKIP = {
    "Introduction",
    "Summary",
    "Knowledge check",
    "Module assessment",
    "Module Assessment",
}


def read_docx_paragraphs(path: Path) -> list[str]:
    with zipfile.ZipFile(path) as z:
        root = ET.fromstring(z.read("word/document.xml"))
    w = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
    paras: list[str] = []
    for para in root.iter(w + "p"):
        texts = [t.text for t in para.iter(w + "t") if t.text]
        if texts:
            paras.append("".join(texts))
    return paras


def parse_modules(paras: list[str]) -> dict[str, list[str]]:
    modules: dict[str, list[str]] = {}
    current: str | None = None
    for i, line in enumerate(paras):
        if i + 1 < len(paras) and paras[i + 1] == "Introduction":
            current = line
            modules[current] = []
            continue
        if not current:
            continue
        if line in SKIP or line.startswith("Exercise -") or line.startswith("Advanced -"):
            continue
        if i + 1 < len(paras) and paras[i + 1] == "Introduction":
            continue
        if line != current:
            modules[current].append(line)
    return modules


def lesson_names_and_bodies(path: Path) -> dict[str, str]:
    text = path.read_text(encoding="utf-8")
    names = re.findall(r"TP\(\s*\n\s*'([^']+)'", text)
    bodies: dict[str, str] = {}
    for name in names:
        esc = re.escape(name)
        m = re.search(
            rf"TP\(\s*\n\s*'{esc}'[\s\S]*?keypoint,\s*(?:`[\s\S]*?`|'[^']*')\s*\)",
            text,
        )
        bodies[name] = m.group(0).lower() if m else ""
    return bodies


def topic_hits(body: str, subtopic: str) -> bool:
    tokens = [
        t
        for t in re.findall(r"[a-z0-9]+", subtopic.lower())
        if len(t) > 3
        and t
        not in {
            "with",
            "using",
            "your",
            "what",
            "understand",
            "explore",
            "introduction",
            "microsoft",
            "azure",
            "foundry",
            "agent",
            "agents",
            "tools",
            "develop",
            "create",
            "build",
        }
    ]
    if not tokens:
        return True
    hits = sum(1 for t in tokens if t in body)
    return hits >= max(1, len(tokens) // 2)


def main() -> None:
    paras = read_docx_paragraphs(DOCX)
    modules = parse_modules(paras)
    bodies = lesson_names_and_bodies(LESSON_TOPICS)

    print(f"DOCX modules: {len(modules)}")
    print(f"lesson-topics modules: {len(bodies)}")
    missing_modules = set(modules) - set(bodies)
    extra_modules = set(bodies) - set(modules)
    if missing_modules:
        print("Missing modules:", *sorted(missing_modules), sep="\n  ")
    if extra_modules:
        print("Extra modules:", *sorted(extra_modules), sep="\n  ")

    gaps: list[tuple[str, list[str]]] = []
    for mod, subs in modules.items():
        body = bodies.get(mod, "")
        missing = [s for s in subs if not topic_hits(body, s)]
        if missing:
            gaps.append((mod, missing))

    print(f"\nModules with uncovered subtopics: {len(gaps)}")
    for mod, missing in gaps:
        print(f"\n## {mod}")
        for item in missing:
            print(f"  - {item}")


if __name__ == "__main__":
    main()
