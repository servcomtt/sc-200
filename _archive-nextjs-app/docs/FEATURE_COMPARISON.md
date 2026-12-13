# Feature comparison: AI-103 reference app and SC-200 Study

The AI-103 column is from the read-only inspection recorded in `ARCHITECTURE_ASSESSMENT.md`. The AI-103 project was not modified; a file-by-file comparison (159 files, size and modified time) against the baseline taken before work started shows no differences.

| Feature | AI-103 | SC-200 Study | Notes |
|---|---|---|---|
| Stack | Express API serving a static single-page app, plain JavaScript | Next.js App Router, React, strict TypeScript, static output | Changed deliberately to meet the repository standard |
| Course hierarchy | Chapter > topic | Domain > objective group > bullet > lesson > topic | Follows the SC-200 study guide order |
| Chapter workspace tabs | Topics, Scenarios, Labs, Flashcards, Quiz, Summary | Overview, Topics, Hands-on, Scenarios, Labs, Flashcards, Practice questions, Summary, References | Equivalent, plus Overview, Hands-on and References |
| Dashboard with resume and weak areas | Yes | Yes | Per-domain progress, recent activity, weak objectives |
| Deep-linkable routes | Query-string routes | Path routes with hash for tab and topic | |
| Flashcards | Flip cards, fullscreen, acronym deck | Flip cards per lesson with known/again marking | No fullscreen mode or separate acronym deck |
| Knowledge checks with remediation | Yes | Yes | Each result links to the lesson topic and objective |
| Practice exam | Topic filter, count, study and timed modes, single and multi answer | Same, plus matching, ordering, exhibits, case studies, domain quizzes, weighted mock exam, flagging, confidence, review queue, score history | |
| Explanations | Structured | Per-option rationale, explanation, objective, Microsoft Learn links | |
| Labs | Click-match, click-order, fill-blank, Python code lab (browser or Docker) | Step-by-step live labs with expected results, validation, troubleshooting, cleanup; simulation labs driven by KQL exercises | Matching and ordering exist as question types, not as lab widgets; no fill-blank widget |
| Code environment | Python (Skulpt, optional Docker runner) | KQL simulator with syntax highlighting, datasets, exercises, validation, bookmarks | Different language by design |
| Notes | One free-text box per chapter | Passage-linked notes, edit, delete, search, Markdown export | |
| Highlighting | None | Four colours, anchored to stable block ids | New |
| Bookmarks | None | Lessons, topics, labs, KQL queries | New |
| Search | Topics and terms, match highlighting | Lessons, objectives, labs, KQL, notes; domain and type filters | |
| Source traceability | Informal | Source registry, generated coverage matrix and source map, link check | New |
| Progress storage | `localStorage`, optional sync to Express and SQLite | `localStorage` only, versioned, with backup and restore | No server sync |
| Accounts and authentication | JWT auth, SQLite or PostgreSQL | None | Not required for a single-learner app |
| Question import (PDF, DOCX) | Yes | No | Content is authored as JSON |
| Docker lab orchestrator | Yes | No | Not relevant to KQL |
| AI assistant | Study Buddy and per-question tutor through Ollama | Optional lesson assistant through an Ollama-compatible endpoint | No per-question tutor |
| Settings | Theme, text size | Theme, text size, reduced-distraction reading mode, assistant endpoint and model | Equivalent |
| Tests | Node test runner for server, security, question bank, routing; no browser tests | Vitest unit and content tests, Playwright browser tests, generated validation reports | |

## Not carried over, and why

- **Server, database, authentication, importer, orchestrator.** SC-200 has no multi-user or import requirement, and removing the server removes its attack surface.
- **Python runtime.** Replaced by the KQL simulator, which is the skill the exam measures.
- **Fullscreen flashcards, acronym deck, per-question AI tutor.** Not required by the SC-200 brief. They are candidates for later work.
