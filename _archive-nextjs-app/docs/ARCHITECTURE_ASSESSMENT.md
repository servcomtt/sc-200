# Architectural assessment — AI-103 reference app and SC-200 plan

Assessed on 2026-11-13 by reading the AI-103 project at
`H:\COURSES\Microsoft\Courses\AI-103-Developing-AI-Apps-and-Agents-on-Azure` (read-only; nothing in it was changed).

## 1. What the AI-103 application is

| Area | Finding (from inspection) |
|---|---|
| Stack | Node + Express 4 API (`server.js`, 76 KB) serving a static single-page app. No build step, no TypeScript, no front-end framework. |
| Front end | One 568 KB `content/study-spa/index.html` holding markup, CSS, content objects (`TOPICS`, `flashcards`, `quizzes`) and about 230 global functions, plus sidecar scripts (`labs.js`, `quiz_data.js`, `knowledge_checks.js`, `explanations.js`, `search.js`, `db-client.js`). |
| Routing | In-page `showPage()` with query-string routes (`buildRouteUrl` / `parseRouteUrl`); sidebar navigation that can collapse. |
| Course structure | 5 chapters (one per exam domain), each with six tabs: Topics, Scenarios, Labs, Flashcards, Quiz, Summary. |
| Content storage | JavaScript objects embedded in `index.html` and sidecar `.js` files; a generator under `scripts/content-generator/` rebuilds them. Practice bank mirrored in `content/question-bank/questions.json`. |
| Labs | `labs.js`: click-match, click-order, fill-blank and a Python "IDE" lab that runs in-browser (Skulpt) or in Docker through `lab-orchestrator/`. |
| Flashcards | Flip cards per chapter, fullscreen mode, acronym deck with shuffle. |
| Knowledge checks | Per-chapter quiz with remediation links back to the topic that was missed. |
| Practice exam | `pq*` functions: topic filter, question count, study/timed mode, single and multi-answer, results, answer review, structured explanations. |
| Progress | `ai103_state` in `localStorage` (topics seen, quiz results, notes, completion), optional sync to the Express/SQLite API through `db-client.js`; dashboard with resume target and weak chapters. |
| Notes | A free-text notes box per chapter. **No passage highlighting and no passage-linked notes exist.** |
| Search | `search.js`: client-side search over topics and terms with match highlighting. No domain/content-type filters. |
| AI assistant | Optional "Study Buddy" chat and per-question AI tutor that call a self-hosted Ollama endpoint (`sb-ollama-config.js`). Not required for the app to work. |
| Settings | Theme, text size, and similar preferences in `dsb_settings`. |
| Backup | A backup/reset control on the progress page. |
| Back end extras | JWT auth, SQLite/PostgreSQL schemas, question importer (PDF/DOCX), Docker lab orchestrator, OWASP middleware. |
| Tests | Node test runner: server, security regression, question bank, knowledge checks, routing. No browser end-to-end tests. |

## 2. Reusable versus not reusable

Reusable as **patterns and behavior** (re-implemented, not copied, because the source is untyped global-function code inside one HTML file):

- Chapter workspace with Topics / Scenarios / Labs / Flashcards / Quiz / Summary tabs.
- Dashboard resume card, weak-area list, and per-domain progress.
- Practice engine flow: setup, one-question focus, submit, explanation, results, review.
- Knowledge-check remediation that links a missed question to its topic.
- Lab interaction types: match, order, fill-in, and a code lab.
- Optional, separately configured local-model assistant.
- Deep-linkable routes and "resume where you left off".

Not carried over:

- Express/SQLite/JWT server, question importer and Docker orchestrator. SC-200 has no multi-user or import requirement, and the Python lab runner is irrelevant to KQL.
- The Python code walkthrough and Skulpt runtime. Replaced by a KQL simulator.

## 3. Missing in AI-103, required for SC-200

| Requirement | AI-103 | SC-200 approach |
|---|---|---|
| Text highlighting, multiple colors, passage notes, note search/export | Absent | New annotation layer anchored to stable block IDs plus quoted text |
| Bookmarks | Absent | Lessons, topics, labs and KQL queries can be bookmarked |
| Search filters (domain, content type), search over notes and KQL | Partial | New index over lessons, objectives, KQL, labs and notes |
| KQL editor, datasets, validation | Absent | In-browser KQL simulator over synthetic data, clearly labeled |
| Matching, sequencing, case-study, KQL-analysis exam items | Only single/multi | Typed question model with all formats |
| Source traceability (objective to claim to Learn URL) | Informal | Source registry, generated coverage matrix and source map |
| Domain → Objective → Lesson → Topic hierarchy | Chapter → Topic | Typed course manifest |

## 4. Stack decision

The prompt asks to reuse the AI-103 stack "unless inspection reveals a justified technical reason to change it". Inspection found one:
`H:\COURSES\AGENTS.md` and `STUDY_APP_STANDARD.md` make **Next.js App Router + React + strict TypeScript + plain CSS semantic tokens** non-negotiable for learner-facing apps, list the Express + static SPA family (AI-103 by name) as a migration source, and say to freeze new UI work in that family. Building a second 500 KB global-script SPA would create an app that is already scheduled for migration.

SC-200 therefore uses the standard stack, with the sibling `sc300-study` app as the toolchain baseline (same Next/React/TypeScript/Vitest/Playwright versions). AI-103 remains the reference for features and learner flow. No new framework, CSS library, state library or paid dependency is introduced; runtime dependencies are `next`, `react`, `react-dom` only.

## 5. Implementation approach

- `src/content/` — course manifest, lessons, labs, question bank, KQL datasets, source registry (all JSON, versioned).
- `src/lib/` — pure TypeScript domain logic: storage adapter, scoring, exam assembly, annotations, search, KQL simulator, content validation.
- `src/components/` and `src/app/` — shell and routes: Dashboard, Learn, Practice, Review, Progress, Labs, KQL, Search, Notes.
- Learner state is kept in `localStorage` behind one versioned adapter, with JSON export/import for backup.
- Reports (`docs/COVERAGE_MATRIX.md`, `docs/SOURCE_MAP.md`) are generated from content by `npm run content:reports`.

## 6. Risks

| Risk | Mitigation |
|---|---|
| Study guide was not attached as a file | Retrieved from Microsoft Learn through the MCP connector on 2026-11-13; version "Skills measured as of October 21, 2026" matches the prompt. |
| Microsoft security products change quickly (portal names, preview features) | Each lesson records its verification date and sources; newer product changes are noted without altering the study-guide objective text. |
| KQL simulator is not Kusto | Supported subset is documented in the UI and tested; nothing is presented as having run on Sentinel or Defender XDR. |
| Browser-only persistence can be cleared | Export/import backup; documented in the README. |
| No saved AI-103 learner state applies | SC-200 is a new app with its own storage key; no migration needed. |
