# SC-200 Study

A self-contained learning application for **Exam SC-200: Microsoft Security Operations Analyst**, aligned to the study guide "Skills measured as of October 21, 2026".

It is an independent study aid. It is not a Microsoft product, contains no Microsoft examination questions, and its practice scores do not predict an exam result.

## What is in it

| Area | Content |
|---|---|
| Curriculum | 3 domains, 9 objective groups, 54 study-guide bullets, 20 lessons. Every bullet has a topic and at least one question (see `docs/COVERAGE_MATRIX.md`). |
| Lesson format | Overview, objectives, prerequisites, detailed topics, hands-on implementation, SOC example, original diagram, mistakes and troubleshooting, exam considerations, scenarios, flashcards, practice questions, summary, Microsoft Learn references. |
| Assessment | 164 original questions: single answer, multiple answer, matching, ordering, scenario, configuration and KQL exhibits, and two case studies. Study and timed modes, domain quizzes, weighted mock exam, review queue, score history, weak-area report. |
| Labs | 14 labs: 10 live-tenant procedures (performed by you in your own test tenant) and 4 simulations that run in the browser. Each is labelled. |
| KQL lab | A KQL **simulator** over a synthetic dataset, with 18 validated exercises and 12 operator examples. It never contacts Microsoft Sentinel or Defender XDR. |
| Study tools | Highlighting in four colours, passage notes, bookmarks, search with domain and type filters, notes export to Markdown, resume, progress, backup and restore. |
| Optional assistant | Off by default. Talks only to an Ollama-compatible endpoint that you configure. The app works fully without it. |

## Requirements

- Node.js 20.9 or later, npm.
- A current desktop or tablet browser. No account, database or cloud service is needed.

## Install and run

```bash
npm install
```

Development (http://localhost:3210):

```bash
npm run dev
```

Production build and start:

```bash
npm run build
```

```bash
npm run start
```

## Checks

| Command | What it does |
|---|---|
| `npm run verify` | ESLint, strict TypeScript, unit and content tests, production build |
| `npm run test` | 238 Vitest tests: KQL simulator, scoring, exam assembly, storage, annotations, search, and content validation |
| `npm run test:e2e` | 19 Playwright tests. Set `PW_CHANNEL=msedge` or `chrome` to use an installed browser. The tests reuse any server already on port 3210, so stop it first or set `PW_PORT=3211` to build and test on another port |
| `npm run content:reports` | Regenerates `docs/COVERAGE_MATRIX.md`, `docs/SOURCE_MAP.md`, `docs/ASSESSMENT_VALIDATION.md` and fails if a bullet is uncovered or a question is malformed |
| `npm run content:links` | Requests every registered Microsoft Learn URL and writes `docs/LINK_CHECK.md` (needs internet) |

## Where your data lives

Everything you do (progress, answers, highlights, notes, bookmarks, KQL drafts, settings) is stored in this browser's `localStorage` under the key `sc200-study-state-v1`; the theme uses `sc200-theme`. Nothing is sent to a server.

- Clearing site data, or using a different browser or profile, starts from empty.
- Use **Progress > Backup and reset** to download a JSON backup and to restore it. Restores are validated and sanitised before use.
- The state format is versioned. A future change must add a migration in `src/lib/storage.ts`.

## Safety boundaries built into the app

- Simulated KQL results are labelled as simulated on every surface. Nothing is presented as having run in a tenant.
- Live labs are instructions only. The app does not connect to any tenant, hold credentials, or verify a live step.
- The assistant sends only the on-screen lesson text and your typed question, and only to the endpoint you set. Do not paste incident records, credentials or personal data into it.
- Responses carry `X-Content-Type-Options`, `X-Frame-Options: DENY` and `Referrer-Policy: no-referrer` headers (`next.config.mjs`). No Content-Security-Policy is set yet; see `docs/KNOWN_ISSUES.md`.

## Editing content

Content is JSON under `src/content/`. Add or change a lesson in `src/content/lessons/`, register its sources in `sources.json`, import it in `src/content/index.ts`, then run `npm run verify` and `npm run content:reports`. The content tests reject placeholders, unknown objectives, uncited topics, malformed questions and unlabelled simulations. Lesson topics may cite only sources whose `method` is `mcp`.

## Documentation

| File | Purpose |
|---|---|
| `docs/ARCHITECTURE_ASSESSMENT.md` | Inspection of the AI-103 reference app and the stack decision |
| `docs/ARCHITECTURE.md` | How this app is built |
| `docs/COVERAGE_MATRIX.md` | Objective coverage (generated) |
| `docs/SOURCE_MAP.md` | Domain > objective > lesson > topic > Microsoft Learn source, with audit (generated) |
| `docs/ASSESSMENT_VALIDATION.md` | Question statistics and structural checks (generated) |
| `docs/LINK_CHECK.md` | Result of the last link check (generated) |
| `docs/TEST_REPORT.md` | Test execution report |
| `docs/KNOWN_ISSUES.md` | Limitations, unverified items, exceptions to the repository standard |
| `docs/FEATURE_COMPARISON.md` | Feature comparison with the AI-103 app |

## Repository standard

Built to `H:\COURSES\AGENTS.md` and `STUDY_APP_STANDARD.md`: Next.js App Router, React, strict TypeScript, plain CSS with semantic tokens, standard navigation labels, WCAG 2.2 AA intent, course identity in data. Exceptions are listed in `docs/KNOWN_ISSUES.md`.
