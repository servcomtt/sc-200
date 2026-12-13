# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).


### Question bank: integrity pass
- New `npm run qbank:integrity` (read-only): published JSON and JS agree; unique ids; answer keys valid and consistent with each explanation; interactive items score correct against their key; no published item is in a held list; every question has an explanation. Explanation domain now follows the item topic. Revised questions carry a note.

### Question bank: stem revisions
- New `stemOverrides` decision: 8 ambiguous items (Q123, 134, 144, 145, 178, 189, 218, 263) republished with clarified stems and unchanged keys; 6 more (Q80, 140, 217, 241, 245, 317) rewritten for the current product model, with new options and/or keys checked against Microsoft Learn (Q241 and Q245 keys changed; Q241 notes a Learn conflict), flagged `stemRevised`. Original stems stay in the source bank.

### Question bank: explanations and context-missing hold
- Original-wording explanations written for all 252 published reviewed questions.
- 33 items whose case study or exhibit is not in the supplied text are held (`contextMissing`) instead of being published unanswerable.

### Question bank: Queue B hotspots / drag-drop and Queue C fixes
- Transcribed ~60 HOTSPOT and DRAG DROP items (Q455-538) into structured-items.json with original-wording explanations.
- Stem fixes recorded in decisions.stemOverrides: Q351, 376, 419, 487, 490, 494, 496 (defective query text corrected per register notes).
- Published 441 of 538 (163 interactive); held items remain in queues.md.

## 2026-11-29: Case-study questions (queue A)
- Added `case-studies.json` (4 case studies, tables transcribed) and a collapsible scenario panel in the practice player.
- Published 20 case-study questions (Q1-5, 9-14, 22, 27, 28, 35, 36, 38-41) with explanations; 290 reviewed questions total.
- Integrity check now verifies case-study references.

## [Unreleased]

### Lesson content: Learn re-verification pilot (2026-11-30)
- Pilot lessons d1-a-mde-settings, d2-b-endpoint-response, d3-a-threat-analytics-graphs re-checked against Microsoft Learn and expanded; new `image` block type for Microsoft Learn images (`content/source/images.json`, `npm run content:images`). See `docs/SC-200_Pilot_Content_Review_20261130.md`.

### Added

#### Reviewed SC-200 question bank (staged, not published)
- `content/source/supplied-bank/` — 538 supplied questions (`bank.json`), Microsoft Learn review register (`register.json`), human decisions (`decisions.json`)
- `scripts/question-bank/` — `check-register.js` (integrity) and `stage-bank.js` (builds `content/question-bank/staging/`)
- `npm run qbank:check`, `npm run qbank:stage`; tests in `tests/unit/qbank-register.test.js`
- `docs/QUESTION_BANK_REVIEW_PLAN.md` — phased plan and publish gate
- `assign-topics`, `worklist`, `publish-check` scripts; ledger reconciliation (Q142 held)
- **Published** 285 reviewed questions to the practice quiz via `content/study-spa/quiz_data_reviewed.js` (`npm run qbank:publish`); `quiz_data.js` and `questions.json` are unchanged. Practice bank is now 134 + 285; count/max labels are dynamic. Reviewed questions show as `<n> (reviewed)`; 17 original explanations written
- Fixed: Q319 corrected key (ACD; the earlier ABE used Q335's letters); regression test compares Q319 with Q335 by option text

#### HOTSPOT and DRAG DROP question types
- `question_type` accepts `hotspot` and `dragdrop` (SQLite/PG schemas, migrations, Zod validation, PATCH merge validation)
- `content/study-spa/question-types.js` (shared validate/score), `interactive-player.js` (accessible select-based player), practice quiz integration in `index.html`
- `npm run db:migrate:question-types`; `npm run test:qbank`

#### Architecture Documentation
- `docs/ARCHITECTURE.md` — Complete system architecture documentation (1,472 lines)
  - System overview with component architecture diagram
  - Detailed breakdown of all 5 components (LMS server, Legacy SPA, Next.js app, Lab Orchestrator, Question Importer)
  - 5 Mermaid data flow diagrams (auth, quiz, lab execution, question import, progress tracking)
  - Database schema documentation (14 tables, 2 views, 3 triggers)
  - Full API reference (45+ endpoints with methods, paths, auth requirements)
  - Security architecture (OWASP middleware, JWT flow, rate limiting)
  - Deployment guide (Docker Compose, local dev, Vercel, production hardening)
  - Content architecture and SC-200 exam domain mapping
  - Technology stack with dependency versions

#### Server Refactoring
- Modular route architecture — split monolithic `server.js` (1,855 lines) into 11 route modules
  - `routes/auth.js` — `/api/auth/*` (register, login, me, password change, settings, refresh)
  - `routes/courses.js` — `/api/courses/*`
  - `routes/progress.js` — `/api/progress/*`
  - `routes/quizzes.js` — `/api/quizzes/*`
  - `routes/labs.js` — `/api/labs/*`
  - `routes/admin.js` — `/api/admin/*`
  - `routes/question-bank.js` — `/api/admin/question-bank/*`
  - `routes/question-imports.js` — `/api/admin/question-imports/*`
  - `routes/certificates.js` — `/api/certificates/*`
  - `routes/proxy.js` — `/sb-ollama/*`, `/sb-foundry/*`
  - `routes/webhook.js` — `/webhook/*`
- `app.js` — Express app configuration (~280 lines)
- `server.js` — Thin entry point (37 lines)
- `middleware/auth.js` — JWT auth middleware (`authRequired`, `adminRequired`)
- `utils/config.js` — Centralized environment configuration
- `utils/errors.js` — Error handler and `asyncHandler` wrapper
- `utils/helpers.js` — Shared utilities (`now()`, `uuid()`, `parseJson()`, `jsonCol()`, `issueToken()`, `issueRefreshToken()`)
- `utils/certificates.js` — Certificate issuance logic

#### Testing
- Test infrastructure with in-memory SQLite for isolated integration tests
  - `tests/test-app.js` — Express app factory for tests
  - `tests/fixtures/index.js` — Test data generators
- Integration tests (37 tests):
  - `tests/api/auth.test.js` — 17 tests: register, login, me, settings, password change
  - `tests/api/courses.test.js` — 6 tests: list courses, course detail with modules
  - `tests/api/progress.test.js` — 9 tests: save/retrieve progress, mark complete
  - `tests/api/quizzes.test.js` — 5 tests: record quiz attempts, DB verification
- Unit tests (32 tests):
  - `tests/unit/security.test.js` — 32 tests: password validation, email validation, rate limiter, account lockout, input sanitization, CSRF check, secrets comparison
- **Bug fix**: `routes/auth.js` — `req.db.run()` → `req.db.get()` for SELECT query (registration was always returning 409)

#### Frontend Modernization
- `src/app/flashcards/page.tsx` — Dedicated flashcard study page with status filters, domain filter, shuffle mode, and progress tracking
- `src/app/summary/page.tsx` — Exam summary page with domain breakdown, objective groups, weak objective highlighting, and recommended study plan
- `src/components/ErrorBoundary.tsx` — React Error Boundary for graceful error handling
- `src/components/AppShell.tsx` — Updated navigation with Flashcards and Summary pages
- `docs/FRONTEND_MIGRATION.md` — Frontend migration document with feature comparison and deprecation checklist

#### Security Hardening
- `utils/validation.js` — Zod schema validation for all API endpoints (262 lines)
  - Validation middleware for auth, progress, quizzes, labs, admin, question bank, question imports, and webhook routes
- JWT refresh token rotation
  - `utils/helpers.js` — `issueRefreshToken()` and `verifyRefreshToken()` functions
  - `routes/auth.js` — `/api/auth/refresh` endpoint
- Rate limiting on Ollama and Foundry proxy endpoints (30 req/min)
- Enhanced Content-Security-Policy headers (`media-src 'none'`, `worker-src 'self'`)
- Docker security improvements:
  - `Dockerfile.lms` — Added HEALTHCHECK, pinned `node:22.14.0-slim`
  - `lab-orchestrator/Dockerfile` — Pinned base image
  - `question-importer/Dockerfile` — Pinned base image
- `.env.example` — Comprehensive secrets documentation with generation commands
- Health check with database and Docker dependency status
- Startup validation that warns about default secrets in production

#### Performance & Scalability
- `utils/cache.js` — In-memory caching with optional Redis backend (280 lines)
  - `MemoryCache` class with LRU eviction and TTL
  - `RedisCache` wrapper for multi-instance deployment
  - `cacheMiddleware()` Express factory for route caching
- Response compression (`compression` middleware, level 6)
- Request timing middleware (`X-Response-Time` header, slow request logging >500ms)
- Cache-Control headers for static assets (1hr for JS/CSS/images, no-cache for HTML)
- Database query logging in development mode (>100ms slow threshold)
- Caching applied to shared data endpoints:
  - `routes/admin.js` — `/admin/courses` and `/admin/courses/:id/modules` (5min TTL)
  - `routes/question-bank.js` — Question bank list (2min TTL)
- `scripts/add-indexes.js` — Migration script adding 12 performance-optimizing database indexes
- Enhanced health check with cache stats and memory usage

#### Developer Experience
- **Linting and formatting**:
  - `.eslintrc.json` — ESLint config for JS and TS/React
  - `.prettierrc.json` — Prettier config (2-space indent, single quotes, 100 char line width)
  - `.prettierignore` — Prettier ignore patterns
  - `.editorconfig` — IDE consistency settings
  - `.husky/pre-commit` — Pre-commit hook for lint-staged
  - `lint-staged` config in `package.json`
- **CI/CD pipeline**:
  - `.github/workflows/ci.yml` — Enhanced with ESLint, Prettier format check, and security audit
- **Development scripts**:
  - `npm run lint` — Check code style
  - `npm run lint:fix` — Auto-fix code style issues
  - `npm run format` — Format all files with Prettier
  - `npm run format:check` — Check formatting without modifying
  - `npm run dev:all` — Start all services (LMS + labs + importer)
  - `npm run lab:dev` — Start lab orchestrator with hot reload
  - `npm run importer:dev` — Start question importer with hot reload
- **Onboarding**:
  - `scripts/setup-dev.js` — Automated developer setup wizard
- **Documentation**:
  - `README.md` — Updated with current architecture, setup instructions, and project structure
  - `CONTRIBUTING.md` — Development workflow, coding standards, and PR guidelines
  - `CHANGELOG.md` — This file

### Changed

- `server.js` — Reduced from 1,855 to 37 lines (modular refactoring)
- `app.js` — New file for Express app configuration
- `package.json` — Added dev dependencies (ESLint, Prettier, Husky, lint-staged), new scripts, and lint-staged config
- `.github/workflows/ci.yml` — Added ESLint, Prettier format check, and stricter security audit

### Dependencies Added

- `compression` — Response compression middleware
- `eslint` — JavaScript/TypeScript linting
- `prettier` — Code formatting
- `husky` — Git hooks
- `lint-staged` — Run linters on staged files
- `@typescript-eslint/parser` — TypeScript parser for ESLint
- `eslint-plugin-react` — React linting rules
- `eslint-plugin-react-hooks` — React hooks linting rules

### Security

- Added Zod input validation on all API endpoints
- Implemented JWT refresh token rotation with separate secret
- Added rate limiting on AI proxy endpoints
- Enhanced Content-Security-Policy headers
- Pinned Docker base image versions
- Added HEALTHCHECK to Dockerfiles
- Added secrets validation on startup
- Added `npm audit` to CI pipeline

### Performance

- Added in-memory caching with optional Redis backend
- Added response compression (70-90% payload reduction)
- Added 12 database indexes for frequently queried columns
- Added Cache-Control headers for static assets
- Added request timing middleware for performance monitoring

## Question bank: topic overrides, notice, sync check
- 7 low-confidence published items (Q3, 38, 63, 88, 141, 375, 519) reassigned to "Respond to Security Incidents" via decisions.topicOverrides.
- Added a visible third-party / not-official-Microsoft notice to the practice setup screen.
- check:question-sync now ignores leading comment lines in quiz_data.js.
- 464 published, 74 held (as of c21; Q68 and Q224 confirmed against Learn and published; remaining held items need Learn evidence or source repair).
