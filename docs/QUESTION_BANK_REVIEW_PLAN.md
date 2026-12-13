# SC-200 Question Bank: Plan to Finish (updated 2026-11-29)

Source: third-party bank (538 items) reviewed against Microsoft Learn (`SC-200_Review_FINAL_Summary.md`). Not official Microsoft content; keep that notice in the app.

## 1. Where things stand

| Measure | Now |
|---|---|
| Published reviewed questions | **464 of 538** (166 interactive); all have original explanations. Updated at c21 |
| Held | 74 (see `staging/queues.md` for live counts) |
| Key corrections applied | 14 (9 supplied-key fixes + 5 from stem rewrites) |
| Tests | 51 pass (`npm run qbank:release` runs everything) |
| Live bank (`quiz_data.js`, `questions.json`) | untouched (hash d2916612…, Nov 15) |
| Revert | remove the `quiz_data_reviewed.js` script tag in `index.html` |

Engine (hotspot/drag-drop validation, scoring, player, DB migration) is done.

## 2. How to run this with minimal intervention

Everything is driven by files under `content/source/supplied-bank/` and checked by scripts. The loop for any batch is:

1. `npm run qbank:queues` : lists held items by queue with PDF pages (`staging/queues.md`).
2. Work a queue (section 3), editing only `structured-items.json`, `explanations.json`, `decisions.json`.
3. `npm run qbank:release` : check register → stage → publish → integrity → queues → all tests. **Green = safe to ship. Red = fix before committing.**

Rules a run follows without asking (pre-approved):
- Publish only when `qbank:release` is green; never edit `bank.json`, `register.json`, `quiz_data.js` or `questions.json`.
- If an item cannot be verified from the PDF image or Microsoft Learn, **hold it**; never guess a key.
- Every published item needs an original-wording explanation; cite a Learn page by title only when it was actually read.
- Changed key or rewritten stem → add it to `decisions.json` (`answerOverrides` / `stemOverrides`) so it is auditable, and note it in `CHANGELOG.md`.
- Commit changed files to the device after each queue and re-run the device tests.

### Copy-paste prompts (one per queue)
- **Queue A:** "Run queue A of the SC-200 question-bank plan: extract the case-study text, attach it, publish what becomes answerable, then run `qbank:release` and commit."
- **Queue B:** "Run queue B of the SC-200 plan in batches of 20, starting with the standalone-looking items; transcribe from the PDF pages, add explanations, run `qbank:release` after each batch, commit, and report counts only."
- **Queue C/D/E:** "Run queue C (or D, E) of the SC-200 plan using Microsoft Learn; hold anything unverifiable."
- **Everything:** "Work the SC-200 plan in order A → B → C → D → E and stop only when a queue is empty or blocked."

## 3. Queues (counts at plan time; run `npm run qbank:queues` for live numbers)

Progress 2026-11-29: Queue A done for the 20 case-study questions (case studies attached via `case-studies.json`, panel in the player); Queue B done for hotspots Q7-Q454 except those held below. Remaining B: hotspots 455-499 (~40) and all drag-drop items 502-538 (28). Held with reason: Q418 (two options identical in the image), Q423 (option text cut off). Tool: `scripts/question-bank/expl/addh.py` (`addh`, `adde`) and `stage_commit.sh`; PDF images are mapped to questions with PyMuPDF (bbox between question headings).

| Queue | Items | What | Expected yield | Effort |
|---|---|---|---|---|
| **A** Case study / exhibit missing | 37 | The four case studies are text pages in the PDF (pp. 1, 7, 20, 33) but are not attached to their questions | up to ~30 publish | **Highest leverage.** Build once, unlocks many |
| **B** HOTSPOT / DRAG DROP to transcribe | 151 | Answer areas exist only as page images | ~100 (about 65 look standalone by stem; ~86 name entities and need checking) | Slow: view image → transcribe → explain |
| **C** Stem needs rewrite | 36 | 11 MC + 18 hotspot + 7 drag-drop; rest already done | ~10 MC; hotspots need B first | Medium (Learn lookups) |
| **D** Key unconfirmed | 18 | Learn lacks the supporting page (deception rules, IoC entity types, UEBA) | few (~0–5) | Low; mostly stays held |
| **E** Held by review result | 22 | Ambiguous / partial / incorrect / needs-verification | ~5 where a key or stem fix is clear | Medium |
| **F** Structural | 4 | Q251 image options, 2 duplicates, Q426 date-dependent | 0–1 | Skip unless wanted |

### Queue A: steps (do first)
1. `pdftotext` pages 1–6, 7–19, 20–32, 33–45 → `content/source/supplied-bank/case-studies.json` `{cs1..cs4: {title, text, pages, questions:[nums]}}`. Tables embedded as images: transcribe them into the text (view pages once).
2. Engine: add optional `caseStudy` (id) to staged items; runtime renders a collapsible "Case study" panel above the question; `stage-bank.js` attaches it; extend `integrity.js` to require the reference resolves.
3. For items 121, 158, 182, 201, 202, 203, 204, 206, 230, 234, 246, 316 (exhibit images, not case studies): view the exhibit page, transcribe into the stem as text via `stemOverrides`, or leave held if it is a screenshot of settings.
4. Remove resolved numbers from `contextMissing`, add explanations, `qbank:release`.

### Queue B: batching rules
- Order: standalone-looking items first (`queues.json`, type + page), then entity-named items.
- 20 per batch; render pages at ~60 dpi in 3-up montages to read quickly; HOTSPOT → `kind:hotspot` with `prompts/choices/ans`; DRAG DROP → `items/slots/ans` (ordered steps = one slot per step).
- Anything whose choices depend on case-study text goes to queue A, not guessed.
- Items whose register result is not "correct" stay held (queue E) until fixed.

## 4. Release and quality tasks (not question content)

| # | Task | Who | Notes |
|---|---|---|---|
| R1 | Run `npm run db:migrate:question-types` on the real SQLite DB (back up `sc200.db` first) or apply `db/migrations/20261129_question_types.pg.sql` | **You, once** | Needed only if the API stores hotspot/drag-drop questions |
| R2 | Browser smoke test: practice session with a hotspot and a drag-drop item; exam mode; results review; keyboard-only | **You, ~10 min** (or ask me to drive the built-in browser) | Only jsdom-tested so far |
| R3 | `npm run check:question-sync` fails ("must define QUIZ_BANK as an array"); pre-existing | Me (done) | Inspect `scripts/check-question-sync.js`; make it understand `const QUIZ_BANK` and the reviewed file |
| R4 | Topic accuracy: 135 of 538 topics are low/none confidence (keyword heuristic) | Me (done) | Review published low-confidence items against the study guide; use `decisions.topicOverrides` |
| R5 | Live-bank merge step: the 134 base questions and 270 reviewed ones co-exist at runtime only; no build step writes them to `questions.json` | Decide | Option: leave as-is (safe), or write a build step after all queues finish |
| R6 | Keep the "third-party, not official Microsoft content" notice visible in the player | Me | Notice added to practice setup; confirm visually in R2 |
| R7 | Re-run the review for Learn changes before any future exam-version update | Later | Study guide dated Oct 21 2026 |

## 5. Risks and how the process handles them

| Risk | Control |
|---|---|
| Wrong transcription from an image | Prefer the PDF's own explanation text on the next page as a cross-check; hold on mismatch |
| Key flips from rewritten stems | Recorded in `stemOverrides`; explanation names the Learn page; changelog entry |
| Learn pages contradict each other (e.g. Q241) | Note the conflict in the explanation; keep the item only if one source covers the product in the stem |
| Regression in the live bank | `integrity.js` + hash check; publisher writes only two generated files |
| Context loss in long runs | State lives in files and `queues.md`; each run starts with `qbank:queues` |

## 6. What only you need to do

1. R1 (database migration), once, if you use the API store.
2. R2 browser smoke test (or tell me to run it).
3. Decide R5 (merge step) when the queues are done.
4. Say **"run the plan"**: I'll work queues A → E, committing after each batch.

## 7. Reference

- Commands: `qbank:check`, `qbank:topics`, `qbank:stage`, `qbank:queues`, `qbank:publish`, `qbank:integrity`, `qbank:release`, `db:migrate:question-types`.
- Decision keys: `answerOverrides`, `stemOverrides {stem, opts, ans}`, `stemRewrite`, `unconfirmedKeys`, `contextMissing`, `duplicateOf`, `dateDependent`, `assessmentOverrides`, `topicOverrides`, publish flags.
- Data format for hotspot/drag-drop: see `content/source/supplied-bank/structured-items.json`.
