#!/usr/bin/env python3
"""Sync lesson-docx-objectives.js from Azure AI Apps and Agents Developer Associate-Topics.docx."""
from __future__ import annotations

import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCX = ROOT / "Azure AI Apps and Agents Developer Associate-Topics.docx"
OUT = ROOT / "scripts" / "content-generator" / "lesson-docx-objectives.js"

SKIP = {
    "Introduction",
    "Summary",
    "Knowledge check",
    "Module assessment",
    "Module Assessment",
}
# Learning-path unit titles that sometimes appear as trailing lines in a module block.
UNIT_TITLES = {
    "Develop generative AI apps in Azure",
    "Develop AI agents on Azure",
    "Develop natural language solutions in Azure",
    "Extract insights from visual data on Azure",
}


def read_paragraphs(path: Path) -> list[str]:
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
        if line in UNIT_TITLES:
            continue
        if i + 1 < len(paras) and paras[i + 1] == "Introduction":
            continue
        if line != current:
            modules[current].append(line)
    return modules


def js_string(value: str) -> str:
    return "'" + value.replace("\\", "\\\\").replace("'", "\\'") + "'"


def main() -> None:
    modules = parse_modules(read_paragraphs(DOCX))
    lines = [
        "/** Auto-synced from Azure AI Apps and Agents Developer Associate-Topics.docx */",
        "'use strict';",
        "",
        "module.exports = {",
    ]
    for mod, objectives in modules.items():
        lines.append(f"  {js_string(mod)}: [")
        for obj in objectives:
            lines.append(f"    {js_string(obj)},")
        lines.append("  ],")
    lines.append("};")
    lines.append("")
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"OK: {len(modules)} modules -> {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
