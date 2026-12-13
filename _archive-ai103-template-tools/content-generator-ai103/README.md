# AI-103 content generator

These two files generate the course content into the SPA so you can expand it without hand-editing the 8,000-line `index.html`.

- **`content.js`** — the single source of truth for course content: `CHAPTERS` (hero, objectives, scenarios, lab cards), `TOPICS`, `QUIZZES` (in-chapter), `LABS`, `acronymsList`, the practice `QUIZ_BANK`, the `PQ_TOPICS` domains, and the Exam Domains page.
- **`lesson-flashcards.js`** — one flashcard per Microsoft Learn module with `lesson`, `term`, `def`, `knowledge`, and optional `code` (Python). Consumed by `content.js` as `FLASHCARDS`.
- **`build.js`** — reads `content.js` and rewrites:
  - `content/study-spa/index.html` — the 8 chapter sections, sidebar nav, dashboard chapter cards, Exam Domains page, branding, and the inline data objects (`TOPICS`, `flashcards`, `quizzes`, `termGroups`, `acronymsList`, `PQ_TOPICS`, `PQ_TOPIC_COLORS`, `CH_TOPIC_COUNTS`).
  - `content/study-spa/quiz_data.js` and `content/question-bank/questions.json` — the practice bank (kept in sync).
  - `content/study-spa/question_images.js` — image map (empty by default).
  - the `LABS` object inside `content/study-spa/labs.js`.

## Regenerate

```bash
node scripts/content-generator/build.js
```

It is **idempotent** — safe to re-run after editing `content.js`. It uses marker strings and brace-matching to replace regions/objects, so it does not disturb the rest of the SPA engine.

## Add content

1. Edit `content.js` (e.g., append questions to `QUIZ_BANK`, add topics to `TOPICS`, add flashcards).
2. Run the generator.
3. If you changed topic/flashcard counts, also update `db/seeds.sql` (`topic_count` / `flashcard_count` / `quiz_question_count`) and any new lab `activity_id`s.
4. Run `npm run check:question-sync` to confirm `quiz_data.js` and `questions.json` match.

> Grounding: content is based on the official [AI-103 study guide](https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103) (skills measured as of April 16, 2026), the Microsoft Learn path modules in `Azure AI Apps and Agents Developer Associate-Topics.docx`, and Microsoft Learn docs (Microsoft Foundry, Agent Service, Azure AI Search, Content Understanding, Content Safety, Speech).
