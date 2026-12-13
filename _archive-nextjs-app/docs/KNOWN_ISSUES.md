# Known issues, limitations and exceptions

## Content verification status

- **Study guide.** No study-guide file was supplied. The skills outline was retrieved from Microsoft Learn through the Microsoft Learn MCP connector on 2026-11-13 ("Skills measured as of October 21, 2026"). If Microsoft revises the guide, update `course.json` and rerun the reports.
- **Lesson claims.** All 202 registered sources are marked `mcp`: their content was retrieved through the Microsoft Learn connector and the course text written or checked against it. For most lesson sources, retrieval was by search excerpts and page sections, not always the full page, so a statement elsewhere on a page could qualify something written here. The 24 Kusto reference and advanced hunting table pages cited by the KQL lab were fetched in full on 2026-11-14; three explanations were corrected as a result (`dcount()` is an estimate; prefer case-sensitive `in` where case is consistent; filter on datetime columns first).
- **No second reviewer.** Lessons, labs and questions have not been reviewed by another subject matter expert or tested with learners.
- **Preview features.** Hunting graph, blast radius analysis, Sentinel custom graphs and GQL, hunts, unified device timeline, threat analytics Indicators tab, and KQL jobs writing to System tables were documented as preview when verified. Details may change.
- **Dated facts.** Several facts are time-bound, for example the Microsoft Sentinel Azure portal retirement date (31 March 2027) and data lake eligibility wording. Each lesson shows its verification date.

## Labs

- **Live labs were not executed.** The ten live labs are procedures assembled from Microsoft Learn documentation. None was run in a tenant while building this app, so portal labels and step order may differ from what you see. Treat expected results as what the documentation describes.
- **The app cannot verify a live lab.** Step check-off is self-reported.
- **Cost.** Live labs create billable Azure resources. Each lab has a cleanup section; follow it.
- **Lab coverage.** 20 of 54 bullets have a dedicated lab. The other 34 are taught through the lesson's hands-on steps only; they are listed at the end of `docs/COVERAGE_MATRIX.md`.
- **Live response syntax.** The device investigation lab gives `getfile` and `remediate` examples; confirm exact syntax with `help` in the session for your platform.

## KQL simulator

- It is a teaching simulator, not Kusto. It supports the documented subset and rejects the rest. Performance characteristics, `render`, `search`, `externaldata`, user-defined functions, most plugins, time-series functions and many scalar functions are absent.
- The dataset is small and synthetic. Queries shown in lessons against tables that are not in the dataset (for example `MicrosoftGraphActivityLogs`, `IdentityLogonEvents`, `CommonSecurityLog`) cannot be run in the simulator.
- String comparison and `has` term-splitting approximate Kusto behaviour and may differ on edge cases.

## Assessment

- All questions are original. The mock exam uses the midpoints of the published domain weight ranges and a 100-second-per-question timer chosen for practice; it does not reproduce the live exam's length, item types, timing or scoring.
- Five bullets have only one question (d1.c.3, d1.c.5, d1.d.5, d2.a.7, d2.a.9). Follow-up: add items.
- Authored correct options are concentrated in the first position; options are shuffled at delivery so this does not reach the learner, but it should be varied when the bank is next edited.
- Case-study and exhibit items are text-based. There are no drag-and-drop hot-area or portal-screenshot items.

## Application

- **Single device.** State is in `localStorage`. There is no account, sync or multi-user support. Clearing site data removes progress unless a backup was exported.
- **Annotations.** Highlights re-anchor by block id, offsets and quoted text. If a lesson paragraph is rewritten, a highlight on it may be dropped or shown as detached in Notes.
- **Assistant.** Requires a self-hosted Ollama-compatible endpoint; none is bundled. Its answers are not checked against sources. It is not connected to the Microsoft Sentinel MCP server.
- **Diagrams** are original step diagrams rendered from data, not Microsoft diagrams, and are labelled as such.
- **Accessibility.** Built to WCAG 2.2 AA intent with keyboard tests, but not audited with an automated scanner or a screen reader in this session.
- **Content-Security-Policy.** Not configured. The app renders no HTML from content or user input, but a CSP should be added; it needs care because the optional assistant calls a user-chosen endpoint.
- **Browsers.** End-to-end tests ran on Microsoft Edge (Chromium) only.
- **Left menu on small screens.** Below 56rem the left menu is hidden; the bottom bar and the More menu are used, and the domain and lesson list is reached from Learn.
- **Phone layout** is usable (tested at 360 px) but the KQL editor and wide tables are more comfortable on tablet and desktop.

## Exceptions to the repository standard

| Exception | Reason | Follow-up |
|---|---|---|
| Four destinations beyond the five standard labels (Labs, KQL lab, Search, Notes) | The master prompt requires labs, a KQL environment, search and notes as first-class areas | Confirm placement against `STUDY_APP_STANDARD.md` when the shared shell is extracted |
| Left menu follows the AI-103 layout (search box, Overview, numbered domains with progress, lettered study tools, settings footer) | Requested by the course owner on 2026-11-15; standard labels and semantic tokens are kept | Confirm against `STUDY_APP_STANDARD.md` when the shared shell is extracted |
| Stack differs from the AI-103 reference (Next.js instead of Express and a static SPA) | Required by `AGENTS.md`; recorded in `ARCHITECTURE_ASSESSMENT.md` | None |
| No shared component package | No shared package exists yet in the repository; components are local | Migrate when a shared package is published |

## Data formats, routes and saved state

New application: no existing routes, data formats or learner state were changed. Storage key `sc200-study-state-v1` is new and does not collide with the AI-103 keys (`ai103_state`, `dsb_settings`).
