# Architecture

## Overview

A statically generated Next.js (App Router) application. All content ships as JSON, all logic runs in the browser, and learner state is kept in `localStorage`. There is no server-side API, database or authentication.

```
src/
  content/        course manifest, lessons, labs, question bank, case studies, KQL data, source registry (JSON)
  lib/            pure TypeScript domain logic, no React
  components/     shell, lesson view, question card, annotations, assistant
  app/            routes
  styles/         semantic tokens and global CSS
tests/            Vitest unit and content tests
e2e/              Playwright browser tests
scripts/          report generation and link check
docs/             assessment, architecture, generated reports
```

Runtime dependencies are `next`, `react` and `react-dom` only.

## Content model

`src/lib/types.ts` defines the model; `src/content/index.ts` imports the JSON and casts it.

- **Course manifest** (`course.json`): domains with weights, objective groups, and bullets with stable ids such as `d2.b.1`. The bullet text and order are those of the study guide.
- **Lesson**: belongs to one group, lists the bullets it teaches, and contains topics. Each topic lists its bullets and the sources its claims were written against. Blocks (`p`, `h`, `list`, `code`, `table`, `note`) have stable ids, which annotations anchor to.
- **Question**: `single`, `multi`, `match` or `order`, with a bullet, explanation, references, optional exhibit, format tags and optional case study.
- **Lab**: `live` or `simulation`, with objective, scenario, prerequisites, licensing, setup, steps with expected results, validation, troubleshooting, cleanup and references.
- **Source registry** (`sources.json`): id, title, Microsoft Learn URL, verification date, and `method` (`mcp` or `link`).

Traceability is therefore data, not prose: domain > group > bullet > lesson > topic > source. `scripts/build-reports.mjs` renders it.

## Domain logic (`src/lib`)

| Module | Responsibility |
|---|---|
| `storage.ts` | Versioned state, sanitising loader, pure state transitions, backup export and validated import |
| `scoring.ts` | Marks each question kind; domain breakdown |
| `exam.ts` | Assembles sessions; allocates mock-exam questions by the midpoints of the published domain weight ranges; keeps case-study questions together; shuffles options |
| `inline.ts` | Inline marks, highlight application, annotation re-anchoring by block id, offsets and quoted text; Markdown export |
| `search.ts` | Index over lessons, objectives, labs, KQL exercises and notes, with filters |
| `course.ts` | Lookup helpers |
| `kql/engine.ts` | KQL simulator: tokenizer, recursive-descent parser, evaluator |
| `kql/highlight.ts` | Syntax highlighting tokens |

## KQL simulator

Implements the subset listed in `SUPPORTED` in `kql/engine.ts` and shown in the UI: `where`, `project`, `project-away`, `project-rename`, `extend`, `summarize`, `join` (seven kinds), `union`, `sort`, `take`, `top`, `distinct`, `count`, `parse`, `mv-expand`, `let`, with common comparison operators, aggregations and scalar functions. Anything else fails with an explicit error. The clock is fixed at 2026-11-10T12:00:00Z so that `ago()` is deterministic. The dataset in `content/kql/dataset.json` is synthetic and uses documentation address ranges and `.example` domains.

Exercises are validated by running the learner's query and the reference solution and comparing result sets.

## Routes

`/` Dashboard, `/learn/` and `/learn/[lessonId]/`, `/practice/`, `/review/`, `/progress/`, `/labs/` and `/labs/[labId]/`, `/kql/`, `/search/`, `/notes/`. Lesson and lab pages are statically generated from content. Lesson tabs are deep-linkable through the URL hash (`#topics/<topicId>`).

## State and persistence

One React context (`StudyProvider`) loads state after mount, applies pure transitions and writes back. Keys: `sc200-study-state-v1` and `sc200-theme`. Imported backups are size-limited, parsed, sanitised field by field and tagged with the content version.

## Assistant boundary

`components/Assistant.tsx` is isolated from content and core features. It is disabled until an endpoint and model are entered in settings, calls `<endpoint>/api/chat` only, and sends the visible lesson text plus the typed question. No assistant configuration is stored in content files.

## Security

- No secrets, credentials or tenant connections exist in the app.
- `X-Content-Type-Options`, `X-Frame-Options` and `Referrer-Policy` headers are set in `next.config.mjs`. A Content-Security-Policy is not yet configured.
- Lesson text is rendered through a small inline parser that produces React nodes; no HTML from content or user input is injected.
- External links open Microsoft Learn with `rel="noopener noreferrer"`.

## Accessibility

Semantic landmarks, skip link, one `h1` per page, labelled controls, keyboard-operable tabs (arrow keys, Home, End), visible focus, status messages through live regions, reduced-motion support, and verdicts conveyed by icon and text as well as colour. Navigation uses text labels with icons, never icons alone.
