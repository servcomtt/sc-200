# SC-200 Study Buddy — Architecture Documentation

> **Version**: 1.0  
> **Last Updated**: 2026-11-19  
> **Purpose**: Complete reference for developers onboarding to the SC-200 Study Buddy platform

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Component Architecture](#2-component-architecture)
3. [Data Flow Diagrams](#3-data-flow-diagrams)
4. [Database Schema](#4-database-schema)
5. [API Reference](#5-api-reference)
6. [Security Architecture](#6-security-architecture)
7. [Content Architecture](#7-content-architecture)
8. [Deployment Guide](#8-deployment-guide)
9. [Technology Stack](#9-technology-stack)
10. [Key Patterns and Conventions](#10-key-patterns-and-conventions)
11. [Known Limitations](#11-known-limitations)

---

## 1. System Overview

The **SC-200 Study Buddy** is a comprehensive exam preparation Learning Management System (LMS) for the **Microsoft Security Operations Analyst (SC-200)** certification. It provides students with structured study content, hands-on labs, practice quizzes, and progress tracking — all delivered through a modern web interface backed by a RESTful API.

### High-Level Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Legacy SPA  │     │  Next.js App │     │   Browser    │
│  (vanilla JS)│     │  (React/TS)  │     │              │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                    │                    │
       └────────────────────┼────────────────────┘
                            │ HTTP
                   ┌────────▼────────┐
                   │   LMS Server    │  Express, 1855 lines
                   │   (server.js)   │  :3001
                   └──┬─────────┬────┘
                      │         │
              ┌───────▼──┐  ┌──▼──────────┐
              │  SQLite  │  │  PostgreSQL │
              │  (default)│  │  (optional) │
              └──────────┘  └─────────────┘
                      │
            ┌─────────┴──────────┐
            │                    │
   ┌────────▼───────┐   ┌───────▼────────┐
   │ Lab Orchestrator│   │ Question       │
   │   (:3002)      │   │ Importer (:3003)│
   │ Docker mgmt    │   │ PDF/DOCX parse │
   └────────────────┘   └────────────────┘
```

The platform consists of **5 components** communicating over HTTP:

| Component | File | Lines | Port | Description |
|-----------|------|-------|------|-------------|
| **LMS Server** | `server.js` | 1,855 | 3001 | Express API with 45+ endpoints |
| **Legacy SPA** | `content/study-spa/index.html` | 6,467 | static | Vanilla JS single-page app |
| **Next.js App** | `src/` | ~30 files | 3000 | React/TypeScript modern frontend |
| **Lab Orchestrator** | `lab-orchestrator/server.js` | 449 | 3002 | Docker container management |
| **Question Importer** | `question-importer/server.js` | 327 | 3003 | PDF/DOCX parsing microservice |

### Design Principles

- **Content-driven**: Study content lives in JSON/JS files, not the database
- **Database abstraction**: Single codebase supports SQLite (default) and PostgreSQL
- **Microservice pattern**: Lab orchestrator and question importer are independent services
- **Security-first**: OWASP Top 10 compliance built into middleware
- **Progressive enhancement**: Legacy SPA works without JS framework; Next.js app provides enhanced experience

---

## 2. Component Architecture

### 2.1 LMS Server (`server.js`)

The central API server that handles all business logic, authentication, data persistence, and service coordination.

**File**: `server.js` (1,855 lines)  
**Entry point**: `node server.js` or `npm start`  
**Port**: 3001 (configurable via `PORT`)

**Responsibilities**:
- User authentication and authorization (JWT-based)
- Course and module management
- Progress tracking and completion certificates
- Quiz attempt recording and scoring
- Lab session coordination via webhook
- Question bank CRUD and import workflow
- AI service proxies (Ollama, Microsoft Foundry)
- Static file serving for the legacy SPA
- Admin reporting and analytics

**Key modules imported**:
- `express` — HTTP server framework
- `bcryptjs` — password hashing (cost factor 12)
- `jsonwebtoken` — JWT token issuance and verification (HS256)
- `better-sqlite3` — SQLite driver (with `node:sqlite` fallback)
- `pg` — PostgreSQL driver (optional)
- `cors` — Cross-Origin Resource Sharing
- `multer` — multipart file upload handling
- `uuid` — UUID generation for all primary keys
- `./middleware/security` — OWASP security middleware stack
- `./db/sqlite-open` — SQLite database initialization

**Database abstraction layer**:
```javascript
// Unified API for both SQLite and PostgreSQL
db.run(sql, params)   // mutations (INSERT, UPDATE, DELETE)
db.all(sql, params)   // queries returning multiple rows
db.get(sql, params)   // queries returning single row
db.exec(sql)          // schema execution (no parameters)
```

The `normalizeSql()` function converts SQLite `?` placeholders to PostgreSQL `$N` parameters automatically.

**Configuration** (environment variables):

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | HTTP port |
| `DATABASE_URL` | *(empty = SQLite)* | PostgreSQL connection string |
| `DB_PATH` | `./db/sc200.db` | SQLite file path |
| `JWT_SECRET` | `dev-secret-CHANGE-IN-PRODUCTION` | JWT signing secret |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed CORS origin(s) |
| `WEBHOOK_SECRET` | `dev-webhook-secret-CHANGE-ME` | Lab orchestrator webhook secret |
| `IMPORTER_URL` | `http://localhost:3003` | Question importer URL |
| `LMS_API_KEY` | *(empty)* | Service-to-service API key |
| `CERT_PREFIX` | `SC200` | Certificate number prefix |
| `OLLAMA_BASE_URL` | `http://127.0.0.1:11434` | Ollama HTTP API base URL |
| `FOUNDRY_ENDPOINT` | *(empty)* | Microsoft Foundry/Azure OpenAI endpoint |
| `FOUNDRY_API_KEY` | *(empty)* | Microsoft Foundry API key |
| `FOUNDRY_DEPLOYMENT` | `gpt-4o-mini` | Foundry deployment name |
| `TRUST_PROXY` | `false` | Reverse proxy trust setting |
| `NODE_ENV` | *(empty)* | Set to `production` for prod guards |

### 2.2 Legacy SPA (`content/study-spa/`)

A vanilla JavaScript single-page application that provides the original study interface.

**Files**:
| File | Lines | Description |
|------|-------|-------------|
| `index.html` | 6,467 | Main application with inline CSS and JS |
| `quiz_data.js` | — | Quiz questions organized by chapter |
| `labs.js` | — | Lab exercise definitions |
| `explanations.js` | — | Detailed answer explanations |
| `knowledge-check.js` | — | Knowledge check questions |
| `knowledge_checks.js` | — | Additional knowledge checks |
| `db-client.js` | — | Server communication layer |
| `search.js` | — | Client-side search functionality |
| `numbers.js` | — | Number-based exercises |
| `numbers_data.js` | — | Number exercise data |
| `question_images.js` | — | Image assets for questions |
| `assets/styles.css` | — | External stylesheet |

**Features**:
- 5 chapters mapping to SC-200 exam domains
- Topics with detailed explanations
- Interactive flashcards
- Scenario-based labs
- Chapter quizzes with scoring
- Knowledge checks
- Summary tabs for review

**Server communication**: Uses `db-client.js` to call the LMS API endpoints for progress persistence, authentication, and lab orchestration.

**Serving**: Static files are served directly by the LMS server via `express.static(STUDY_SPA_DIR)`.

### 2.3 Next.js App (`src/`)

A modern React/TypeScript application using Next.js App Router — the primary frontend interface.

**Structure**:
```
src/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout with providers
│   ├── page.tsx                  # Home/Dashboard
│   ├── learn/                    # Lesson pages
│   │   ├── page.tsx              # Lesson list
│   │   └── [lessonId]/page.tsx   # Individual lesson view
│   ├── practice/page.tsx         # Practice quiz page
│   ├── labs/                     # Lab pages
│   │   ├── page.tsx              # Lab list
│   │   └── [labId]/page.tsx      # Individual lab view
│   ├── kql/page.tsx              # KQL practice page
│   ├── progress/page.tsx         # Progress dashboard
│   ├── review/page.tsx           # Review page
│   ├── notes/page.tsx            # Notes page
│   └── search/page.tsx           # Search page
├── components/                   # React components
│   ├── AppShell.tsx              # Navigation shell
│   ├── StudyProvider.tsx         # State management context
│   ├── LessonView.tsx            # Lesson rendering
│   ├── LessonParts.tsx           # Lesson sub-components
│   ├── LabView.tsx               # Lab interface
│   ├── QuestionCard.tsx          # Quiz question display
│   ├── Assistant.tsx             # AI assistant chat
│   ├── Annotations.tsx           # Annotation system
│   ├── Blocks.tsx                # Content blocks
│   └── ui.tsx                    # Shared UI components
├── content/                      # Course content (JSON)
│   ├── index.ts                  # Content registry
│   ├── course.json               # Course manifest
│   ├── sources.json              # Source references
│   ├── labs.json                 # Lab definitions
│   ├── exam-bank.json            # Exam practice questions
│   ├── cases.json                # Case studies
│   ├── kql/                      # KQL-specific content
│   │   ├── dataset.json          # KQL practice dataset
│   │   ├── exercises.json        # KQL exercises
│   │   └── examples.json         # KQL examples
│   └── lessons/                  # Lesson content (20 files)
│       └── d*-*.json             # Domain-organized lessons
└── lib/                          # Utility libraries
    ├── types.ts                  # TypeScript type definitions
    ├── course.ts                 # Course data utilities
    ├── exam.ts                   # Exam simulation logic
    ├── scoring.ts                # Score calculation
    ├── search.ts                 # Content search
    ├── storage.ts                # Local storage utilities
    ├── inline.ts                 # Inline content helpers
    └── kql/                      # KQL engine
        ├── engine.ts             # KQL query engine
        └── highlight.ts          # Syntax highlighting
```

**Key characteristics**:
- **TypeScript**: Full type safety with custom types in `lib/types.ts`
- **App Router**: File-based routing with React Server Components
- **Content-driven**: All study content in JSON files, imported at build time
- **State management**: `StudyProvider` context for global study state
- **Offline support**: Local storage for progress persistence

### 2.4 Lab Orchestrator (`lab-orchestrator/`)

Manages isolated Docker containers for hands-on lab exercises.

**File**: `lab-orchestrator/server.js` (449 lines)  
**Port**: 3002

**Responsibilities**:
- Provision Docker containers per user+activity session
- Forward code execution requests to running containers
- Reset container workspaces to clean state
- Accept final results and POST webhook to LMS
- Clean up containers after session TTL expires

**Session lifecycle**:
1. **Provision**: `POST /provision` → creates Docker container with resource limits
2. **Execute**: `POST /exec/:sessionId` → forwards code to container
3. **Reset**: `POST /reset/:sessionId` → wipes workspace
4. **Submit**: `POST /submit/:sessionId` → sends results to LMS webhook
5. **Cleanup**: `DELETE /cleanup/:sessionId` or TTL auto-cleanup

**Container security**:
- CPU: 50% of one core (configurable via `LAB_CPU_QUOTA`)
- RAM: 256 MB (configurable via `LAB_MEMORY_BYTES`)
- Network: `none` (no outbound internet)
- Capabilities: `ALL` dropped
- Privileges: `no-new-privileges` set
- PIDs: limited to 256 (fork-bomb protection)
- Port binding: loopback only (`127.0.0.1`)

**Session store**: In-memory Map — restarting the orchestrator orphans containers. Production should use Redis or a database.

**Configuration**:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3002` | HTTP port |
| `LMS_URL` | `http://localhost:3001` | LMS server URL |
| `WEBHOOK_SECRET` | `dev-webhook-secret` | Shared secret for LMS webhook |
| `SESSION_TTL_MS` | `900000` (15 min) | Idle TTL before auto-cleanup |
| `LAB_MEMORY_BYTES` | `268435456` (256 MB) | Per-container memory limit |
| `LAB_CPU_QUOTA` | `50000` | CPU quota (50% of one core) |
| `MAX_CONCURRENT_SESSIONS` | `25` | Maximum concurrent lab sessions |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed CORS origin |

### 2.5 Question Importer (`question-importer/`)

Stateless microservice for parsing exam questions from documents.

**File**: `question-importer/server.js` (327 lines)  
**Port**: 3003

**Parsing pipeline**:
1. **Upload**: Accept PDF, DOCX, or image files via multipart/form-data
2. **Text extraction**: 
   - PDF → `pdf-parser.js` (text + image extraction)
   - DOCX → `docx-parser.js` (text + image extraction)
   - Image → Tesseract.js OCR
3. **Question detection**: `question-detector.js` identifies questions, options, and answers
4. **Callback**: POSTs results to LMS via `/api/admin/question-imports/:id/results`

**Supported file types**: PDF, DOCX, DOC, PNG, JPG, JPEG, TIFF, BMP  
**Max file size**: 50 MB (configurable via `MAX_FILE_MB`)

**Service-to-service auth**: Uses `LMS_API_KEY` (Bearer token) for mutual authentication with the LMS.

**Configuration**:

| Variable | Default | Description |
|----------|---------|-------------|
| `IMPORTER_PORT` | `3003` | HTTP port |
| `LMS_URL` | `http://localhost:3001` | LMS server URL |
| `LMS_API_KEY` | *(empty)* | Shared API key for LMS |
| `UPLOAD_DIR` | `/tmp/qimport-uploads` | Temp upload directory |
| `RESULTS_DIR` | `/tmp/qimport-results` | Extracted image directory |
| `MAX_FILE_MB` | `50` | Max upload size in MB |

---

## 3. Data Flow Diagrams

### 3.1 Authentication Flow

```mermaid
sequenceDiagram
    participant Browser
    participant LMS
    participant DB

    Browser->>LMS: POST /api/auth/register
    LMS->>LMS: Validate email + password policy
    LMS->>DB: INSERT INTO users
    DB-->>LMS: User created
    LMS->>LMS: issueToken(user)
    LMS-->>Browser: 201 { token, user }

    Browser->>LMS: POST /api/auth/login
    LMS->>LMS: Check account lockout
    LMS->>DB: SELECT * FROM users WHERE email
    DB-->>LMS: User record
    LMS->>LMS: bcrypt.compare(password, hash)
    alt Valid credentials
        LMS->>LMS: Reset lockout counter
        LMS->>LMS: issueToken(user)
        LMS-->>Browser: 200 { token, user }
    else Invalid credentials
        LMS->>LMS: Record failure
        LMS-->>Browser: 401 { error }
    end

    Browser->>LMS: GET /api/courses (Authorization: Bearer <token>)
    LMS->>LMS: jwt.verify(token)
    LMS->>DB: SELECT courses with enrollments
    DB-->>LMS: Course list
    LMS-->>Browser: 200 [ courses ]
```

### 3.2 Quiz Submission Flow

```mermaid
sequenceDiagram
    participant Browser
    participant LMS
    participant DB

    Browser->>LMS: POST /api/quiz/attempts
    Note right of Browser: { course_slug, module_slug, quiz_type, mode, question_count, correct_count, score, answer_json }
    LMS->>DB: SELECT course by slug
    DB-->>LMS: Course record
    LMS->>DB: INSERT INTO quiz_attempts
    DB-->>LMS: Attempt created
    LMS-->>Browser: 201 { attempt_id }
```

### 3.3 Lab Execution Flow

```mermaid
sequenceDiagram
    participant Browser
    participant LMS
    participant Orchestrator
    participant Docker
    participant DB

    Browser->>LMS: POST /api/labs/attempts
    LMS->>DB: Check entitlement
    DB-->>LMS: Entitlement valid
    LMS->>DB: INSERT INTO lab_attempts
    DB-->>LMS: Attempt created
    LMS-->>Browser: 201 { attempt_id, lab }

    Browser->>Orchestrator: POST /provision
    Orchestrator->>Docker: createContainer + start
    Docker-->>Orchestrator: Container running on port N
    Orchestrator-->>Browser: 201 { session_id }

    Browser->>Orchestrator: POST /exec/:sessionId
    Orchestrator->>Docker: Forward to container:8080/exec
    Docker-->>Orchestrator: { stdout, stderr, exit_code }
    Orchestrator-->>Browser: Execution result

    Browser->>Orchestrator: POST /submit/:sessionId
    Orchestrator->>LMS: POST /api/labs/webhook/complete
    LMS->>DB: UPDATE lab_attempts SET status='submitted'
    DB-->>LMS: Updated
    LMS-->>Orchestrator: 200 { ok }
    Orchestrator-->>Browser: 200 { ok, lms_ack: true }

    Browser->>Orchestrator: DELETE /cleanup/:sessionId
    Orchestrator->>Docker: stop + remove container
    Docker-->>Orchestrator: Container removed
    Orchestrator-->>Browser: 200 { ok }
```

### 3.4 Question Import Flow

```mermaid
sequenceDiagram
    participant Browser
    participant LMS
    participant Importer
    participant DB

    Browser->>LMS: POST /api/admin/question-imports
    Note right of Browser: multipart/form-data with file
    LMS->>DB: INSERT INTO question_import_jobs
    DB-->>LMS: Job created
    LMS->>Importer: POST /parse
    Note right of LMS: Fire-and-forget with file
    LMS-->>Browser: 201 { job, importer_queued }

    Importer->>Importer: Text extraction (PDF/DOCX/OCR)
    Importer->>Importer: Question detection
    Importer->>LMS: POST /api/admin/question-imports/:id/results
    Note right of Importer: { items[], image_assets[] }
    LMS->>DB: INSERT INTO question_import_items
    LMS->>DB: INSERT INTO question_assets
    LMS->>DB: UPDATE question_import_jobs SET status='review'
    LMS-->>Importer: 200 { ok }

    Browser->>LMS: GET /api/admin/question-imports/:id/items
    LMS->>DB: SELECT items
    DB-->>LMS: Items with options
    LMS-->>Browser: 200 { items }

    Browser->>LMS: POST /api/admin/question-imports/:id/items/:itemId/approve
    LMS->>DB: UPDATE review_status='approved'
    LMS-->>Browser: 200 { ok }

    Browser->>LMS: POST /api/admin/question-imports/:id/publish
    LMS->>DB: INSERT INTO question_bank (from approved items)
    LMS->>DB: INSERT INTO question_revisions
    LMS->>DB: UPDATE job status='published'
    LMS-->>Browser: 200 { published: N }
```

### 3.5 Progress Tracking Flow

```mermaid
sequenceDiagram
    participant Browser
    participant LMS
    participant DB

    Browser->>LMS: PUT /api/progress/:courseSlug/:moduleSlug
    Note right of Browser: { progress_pct, topics_seen, flashcard_index, quiz_score, ... }
    LMS->>DB: SELECT course + module
    DB-->>LMS: Records found
    LMS->>DB: UPSERT module_progress
    DB-->>LMS: Saved
    LMS-->>Browser: 200 { ok }

    Browser->>LMS: POST /api/progress/:courseSlug/:moduleSlug/complete
    LMS->>DB: UPDATE progress SET is_complete=1
    LMS->>DB: Check all modules complete
    alt All modules complete
        LMS->>DB: INSERT INTO completion_certificates
        DB-->>LMS: Certificate issued
        LMS-->>Browser: 200 { ok, certificate }
    else More modules remaining
        LMS-->>Browser: 200 { ok }
    end

    Browser->>LMS: GET /api/progress/:courseSlug
    LMS->>DB: SELECT module_progress rows
    DB-->>LMS: Progress data
    LMS-->>Browser: 200 { module_slug: { progress_pct, ... } }
```

---

## 4. Database Schema

### 4.1 Overview

The database uses **UUID primary keys** (app-generated) and supports both **SQLite** (default) and **PostgreSQL** (optional). JSON columns are stored as TEXT in SQLite and JSONB in PostgreSQL.

**Schema files**:
- `db/schema.sqlite.sql` — SQLite schema (352 lines)
- `db/schema.pg.sql` — PostgreSQL schema (not shown, mirrors SQLite with type differences)
- `db/schema.qbank.sqlite.sql` — Question bank extension schema
- `db/seeds.sql` — Seed data for courses, modules, and sample content

### 4.2 Entity Relationship Diagram

```mermaid
erDiagram
    users ||--o{ course_enrollments : enrolls
    users ||--o{ module_progress : tracks
    users ||--o{ quiz_attempts : makes
    users ||--o{ lab_attempts : completes
    users ||--o{ completion_certificates : receives
    users ||--o{ user_lab_entitlements : has

    courses ||--o{ modules : contains
    courses ||--o{ course_enrollments : has
    courses ||--o{ module_progress : tracks
    courses ||--o{ quiz_attempts : records
    courses ||--o{ completion_certificates : issues
    courses ||--o{ question_bank : owns

    modules ||--o{ labs : contains
    modules ||--o{ module_progress : tracks

    labs ||--o{ lab_attempts : receives
    labs ||--o{ user_lab_entitlements : grants
    labs ||--o{ lab_event_log : logs

    lab_attempts ||--o{ lab_event_log : has

    question_import_jobs ||--o{ question_import_items : extracts
    question_import_jobs ||--o{ question_assets : stores

    question_bank ||--o{ question_revisions : tracks
```

### 4.3 Table Details

#### users
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID, app-generated |
| `email` | TEXT | UNIQUE, NOT NULL | Lowercase email |
| `display_name` | TEXT | — | User's display name |
| `password_hash` | TEXT | — | bcrypt hash (cost 12) |
| `avatar_url` | TEXT | — | Profile image URL |
| `role` | TEXT | NOT NULL, CHECK | `student`, `instructor`, `admin` |
| `is_active` | INTEGER | NOT NULL, DEFAULT 1 | Account active flag |
| `settings_json` | TEXT | NOT NULL, DEFAULT '{}' | Accessibility settings |
| `created_at` | TEXT | NOT NULL | ISO-8601 timestamp |
| `updated_at` | TEXT | NOT NULL | Auto-updated via trigger |
| `last_seen_at` | TEXT | — | Last login timestamp |

**Indexes**: `idx_users_email`, `idx_users_role`

#### courses
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `slug` | TEXT | UNIQUE, NOT NULL | URL-friendly identifier |
| `exam_code` | TEXT | — | e.g., "SC-200" |
| `title` | TEXT | NOT NULL | Course title |
| `description` | TEXT | — | Course description |
| `vendor` | TEXT | — | Content vendor |
| `version` | TEXT | — | Content version |
| `chapter_count` | INTEGER | NOT NULL, DEFAULT 0 | Number of chapters/modules |
| `passing_score` | REAL | NOT NULL, DEFAULT 70.0 | Minimum passing score |
| `is_active` | INTEGER | NOT NULL, DEFAULT 1 | Active flag |

**Indexes**: `idx_courses_slug`

#### modules
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `course_id` | TEXT | NOT NULL, FK→courses | Parent course |
| `slug` | TEXT | NOT NULL | URL-friendly identifier |
| `title` | TEXT | NOT NULL | Module title |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Display order |
| `topic_count` | INTEGER | NOT NULL, DEFAULT 0 | Number of topics |
| `flashcard_count` | INTEGER | NOT NULL, DEFAULT 0 | Number of flashcards |
| `quiz_question_count` | INTEGER | NOT NULL, DEFAULT 0 | Number of quiz questions |
| `is_active` | INTEGER | NOT NULL, DEFAULT 1 | Active flag |

**Indexes**: `idx_modules_course` (course_id, sort_order)  
**Unique**: (course_id, slug)

#### course_enrollments
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `user_id` | TEXT | NOT NULL, FK→users | Enrolled user |
| `course_id` | TEXT | NOT NULL, FK→courses | Enrolled course |
| `enrolled_by` | TEXT | FK→users | Admin who enrolled (nullable) |
| `enrolled_at` | TEXT | NOT NULL | Enrollment timestamp |
| `expires_at` | TEXT | — | Expiration date (nullable) |
| `is_active` | INTEGER | NOT NULL, DEFAULT 1 | Active flag |

**Indexes**: `idx_enrollments_user`, `idx_enrollments_course`  
**Unique**: (user_id, course_id)

#### module_progress
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `user_id` | TEXT | NOT NULL, FK→users | User |
| `module_id` | TEXT | NOT NULL, FK→modules | Module |
| `course_id` | TEXT | NOT NULL, FK→courses | Course (denormalized) |
| `active_tab` | INTEGER | NOT NULL, DEFAULT 0 | Current active tab |
| `topics_seen` | TEXT | NOT NULL, DEFAULT '[]' | JSON array of topic indices |
| `topic_current` | INTEGER | NOT NULL, DEFAULT 0 | Current topic index |
| `flashcard_index` | INTEGER | NOT NULL, DEFAULT 0 | Current flashcard index |
| `quiz_index` | INTEGER | NOT NULL, DEFAULT 0 | Current quiz question index |
| `quiz_score` | REAL | — | Last quiz score |
| `quiz_correct` | INTEGER | NOT NULL, DEFAULT 0 | Correct answers count |
| `quiz_attempted` | INTEGER | NOT NULL, DEFAULT 0 | Attempted questions count |
| `progress_pct` | INTEGER | NOT NULL, CHECK 0-100 | Progress percentage |
| `notes_text` | TEXT | — | User notes |
| `is_complete` | INTEGER | NOT NULL, DEFAULT 0 | Completion flag |
| `completed_at` | TEXT | — | Completion timestamp |
| `last_active_at` | TEXT | NOT NULL | Last activity timestamp |

**Indexes**: `idx_progress_user`, `idx_progress_course` (user_id, course_id)  
**Unique**: (user_id, module_id)

#### labs
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `module_id` | TEXT | NOT NULL, FK→modules | Parent module |
| `activity_id` | TEXT | UNIQUE, NOT NULL | Unique activity identifier |
| `title` | TEXT | NOT NULL | Lab title |
| `lab_type` | TEXT | NOT NULL, CHECK | `click-order`, `click-match`, `fill-blank`, `code-lab` |
| `instructions` | TEXT | — | Lab instructions |
| `max_score` | INTEGER | NOT NULL, DEFAULT 100 | Maximum score |
| `passing_score` | INTEGER | NOT NULL, DEFAULT 70 | Minimum passing score |
| `time_limit_s` | INTEGER | — | Time limit in seconds |
| `sort_order` | INTEGER | NOT NULL, DEFAULT 0 | Display order |

**Indexes**: `idx_labs_module` (module_id, sort_order)

#### lab_attempts
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `user_id` | TEXT | NOT NULL, FK→users | User |
| `lab_id` | TEXT | NOT NULL, FK→labs | Lab |
| `attempt_number` | INTEGER | NOT NULL, DEFAULT 1 | Attempt sequence number |
| `status` | TEXT | NOT NULL, CHECK | `in_progress`, `submitted`, `abandoned`, `timed_out` |
| `score` | REAL | — | Final score |
| `passed` | INTEGER | — | 0, 1, or NULL |
| `time_spent_s` | INTEGER | — | Time spent in seconds |
| `answer_json` | TEXT | — | JSON answer data |
| `feedback_json` | TEXT | — | JSON feedback data |
| `started_at` | TEXT | NOT NULL | Start timestamp |
| `submitted_at` | TEXT | — | Submission timestamp |

**Indexes**: `idx_lab_attempts_user`, `idx_lab_attempts_lab`, `idx_lab_attempts_status`

#### quiz_attempts
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `user_id` | TEXT | NOT NULL, FK→users | User |
| `course_id` | TEXT | NOT NULL, FK→courses | Course |
| `module_id` | TEXT | FK→modules | Module (nullable) |
| `quiz_type` | TEXT | NOT NULL, CHECK | `chapter`, `practice`, `acronym` |
| `mode` | TEXT | NOT NULL, CHECK | `training`, `exam` |
| `question_count` | INTEGER | NOT NULL | Total questions |
| `correct_count` | INTEGER | NOT NULL, DEFAULT 0 | Correct answers |
| `score` | REAL | — | Calculated score |
| `topics_filter` | TEXT | — | JSON array of domain filters |
| `answer_json` | TEXT | — | JSON answer data |
| `completed_at` | TEXT | — | Completion timestamp |

**Indexes**: `idx_quiz_attempts_user`, `idx_quiz_attempts_module`, `idx_quiz_attempts_type` (user_id, quiz_type)

#### completion_certificates
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `user_id` | TEXT | NOT NULL, FK→users | User |
| `course_id` | TEXT | NOT NULL, FK→courses | Course |
| `certificate_number` | TEXT | UNIQUE, NOT NULL | e.g., `SC200-SC200-2026-00042` |
| `overall_score` | REAL | — | Average quiz score |
| `modules_completed` | INTEGER | NOT NULL | Modules completed count |
| `total_modules` | INTEGER | NOT NULL | Total module count |
| `issued_at` | TEXT | NOT NULL | Issue timestamp |
| `is_valid` | INTEGER | NOT NULL, DEFAULT 1 | Valid flag |
| `revoked_at` | TEXT | — | Revocation timestamp |
| `revoked_reason` | TEXT | — | Revocation reason |

**Indexes**: `idx_certs_user`, `idx_certs_course`

#### question_bank
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `course_id` | TEXT | NOT NULL, FK→courses | Course |
| `module_id` | TEXT | FK→modules | Module (nullable) |
| `domain` | TEXT | — | SC-200 domain tag |
| `question_text` | TEXT | NOT NULL | Question stem |
| `option_json` | TEXT | — | JSON options array |
| `answer_json` | TEXT | — | JSON correct answer(s) |
| `explanation_text` | TEXT | — | Answer explanation |
| `difficulty` | TEXT | — | `easy`, `medium`, `hard` |
| `question_type` | TEXT | — | `single`, `multi`, `true_false` |
| `status` | TEXT | — | `published`, `draft`, `archived` |
| `version` | INTEGER | — | Version number (auto-incremented) |
| `source_import_item_id` | TEXT | — | Original import item ID |
| `created_by` | TEXT | FK→users | Creator |
| `updated_by` | TEXT | FK→users | Last updater |

#### question_import_jobs
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `instructor_user_id` | TEXT | FK→users | Instructor who initiated |
| `course_id` | TEXT | FK→courses | Target course |
| `module_id` | TEXT | FK→modules | Target module (nullable) |
| `source_filename` | TEXT | — | Original filename |
| `source_type` | TEXT | — | `pdf`, `docx`, `image`, `mixed` |
| `status` | TEXT | — | `pending`, `processing`, `review`, `published`, `failed` |
| `parsing_mode` | TEXT | — | `auto`, `multiple_choice`, `multi_select`, etc. |
| `total_detected` | INTEGER | — | Questions detected count |
| `total_approved` | INTEGER | — | Approved count |
| `total_published` | INTEGER | — | Published count |
| `ocr_used` | INTEGER | — | OCR was used flag |
| `error_log` | TEXT | — | JSON error array |

#### question_import_items
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `import_job_id` | TEXT | FK→question_import_jobs | Parent job |
| `detected_question_number` | INTEGER | — | Detected question number |
| `question_text` | TEXT | — | Question stem |
| `option_json` | TEXT | — | JSON options |
| `correct_answer_json` | TEXT | — | JSON correct answer |
| `explanation_text` | TEXT | — | Explanation |
| `question_type` | TEXT | — | Detected question type |
| `confidence_score` | REAL | — | Detection confidence (0-1) |
| `raw_ocr_text` | TEXT | — | Raw OCR text (if applicable) |
| `review_status` | TEXT | CHECK | `pending`, `approved`, `rejected`, `duplicate` |
| `reviewer_note` | TEXT | — | Reviewer annotations |

#### question_revisions
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `question_id` | TEXT | FK→question_bank | Question |
| `changed_by` | TEXT | FK→users | User who made change |
| `change_type` | TEXT | — | `create`, `edit`, `archive`, `import` |
| `previous_data_json` | TEXT | — | Previous state snapshot |
| `new_data_json` | TEXT | — | New state snapshot |
| `changed_at` | TEXT | — | Change timestamp |

#### user_lab_entitlements
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `user_id` | TEXT | NOT NULL, FK→users | User |
| `lab_id` | TEXT | NOT NULL, FK→labs | Lab |
| `granted_by` | TEXT | FK→users | Granting admin |
| `expires_at` | TEXT | — | Expiration date |
| `max_attempts` | INTEGER | — | Maximum attempt limit |

**Indexes**: `idx_entitlements_user`, `idx_entitlements_lab`  
**Unique**: (user_id, lab_id)

#### lab_event_log
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | INTEGER | PRIMARY KEY AUTOINCREMENT | Auto-increment ID |
| `attempt_id` | TEXT | NOT NULL, FK→lab_attempts | Lab attempt |
| `user_id` | TEXT | NOT NULL, FK→users | User |
| `lab_id` | TEXT | NOT NULL, FK→labs | Lab |
| `event_type` | TEXT | NOT NULL | e.g., `docker_submit`, `code_exec` |
| `payload_json` | TEXT | — | Event payload |

**Indexes**: `idx_events_attempt` (attempt_id, created_at), `idx_events_user` (user_id, created_at), `idx_events_type` (event_type)

#### question_assets
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | TEXT | PRIMARY KEY | UUID |
| `import_job_id` | TEXT | FK→question_import_jobs | Parent job |
| `storage_path` | TEXT | — | File system path |
| `original_filename` | TEXT | — | Original filename |
| `mime_type` | TEXT | — | MIME type |
| `width` | INTEGER | — | Image width |
| `height` | INTEGER | — | Image height |

### 4.4 Views

**vw_user_course_summary**: Aggregates per-user per-course statistics including total modules, modules complete, average progress, average quiz score, last activity, and certificate status.

**vw_lab_performance**: Aggregates per-lab statistics including total attempts, submitted attempts, passed attempts, average score, and unique users.

### 4.5 Triggers

- `trg_users_updated_at` — Auto-updates `users.updated_at` on modification
- `trg_courses_updated_at` — Auto-updates `courses.updated_at` on modification
- `trg_progress_updated_at` — Auto-updates `module_progress.updated_at` on modification

---

## 5. API Reference

All API endpoints are prefixed with `/api/` unless noted. Authenticated endpoints require `Authorization: Bearer <token>`.

### 5.1 Authentication (`/api/auth/*`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Register new user. Body: `{ email, password, display_name? }` |
| POST | `/api/auth/login` | No | Login. Body: `{ email, password }`. Returns `{ token, user }` |
| GET | `/api/auth/me` | Yes | Get current user profile with settings |
| PATCH | `/api/auth/settings` | Yes | Update accessibility settings. Body: `{ settings: {} }` |
| PATCH | `/api/auth/password` | Yes | Change password. Body: `{ current_password, new_password }` |

**Rate limits**: 15 requests per 15 minutes on `/login` and `/register`.  
**Account lockout**: 5 failed attempts → 15-minute lockout.

### 5.2 Courses (`/api/courses/*`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/courses` | Yes | List enrolled courses |
| GET | `/api/courses/:slug` | Yes | Get course detail with modules |

### 5.3 Progress (`/api/progress/*`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/progress/:courseSlug` | Yes | Get all module progress for a course |
| PUT | `/api/progress/:courseSlug/:moduleSlug` | Yes | Upsert module progress |
| POST | `/api/progress/:courseSlug/:moduleSlug/complete` | Yes | Mark chapter complete, auto-issue certificate if all done |

### 5.4 Labs (`/api/labs/*`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/labs/:courseSlug/:moduleSlug` | Yes | List labs for a module |
| POST | `/api/labs/attempts` | Yes | Start a new lab attempt. Body: `{ activity_id }` |
| PUT | `/api/labs/attempts/:id` | Yes | Submit or update an attempt |
| POST | `/api/labs/attempts/:id/events` | Yes | Append to event log. Body: `[ { event_type, payload, ts? } ]` |
| GET | `/api/labs/attempts` | Yes | Get attempt history. Query: `activity_id?`, `limit?`, `offset?` |
| POST | `/api/labs/webhook/complete` | Webhook | Lab orchestrator callback. Header: `X-Webhook-Secret` |

### 5.5 Quizzes (`/api/quiz/*`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/quiz/attempts` | Yes | Record quiz attempt. Body: `{ course_slug, module_slug?, quiz_type, mode, question_count, correct_count, score, topics_filter?, answer_json? }` |

### 5.6 Certificates (`/api/certificates/*`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/certificates` | Yes | Get user's certificates |
| GET | `/api/certificates/:certNumber` | No | Verify a certificate (public endpoint) |

### 5.7 Admin (`/api/admin/*`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/admin/courses` | Admin | List all active courses |
| GET | `/api/admin/courses/:courseId/modules` | Admin | List modules for a course |
| GET | `/api/admin/users` | Admin | Paginated user list. Query: `limit?`, `offset?`, `search?` |
| GET | `/api/admin/users/:userId/progress` | Admin | Get user's full progress |
| GET | `/api/admin/reports/completion` | Admin | Completion rates per module. Query: `course_slug?` |
| GET | `/api/admin/reports/labs` | Admin | Lab performance report |
| GET | `/api/admin/reports/activity` | Admin | Daily active users (last 30 days) |
| POST | `/api/admin/enroll` | Admin | Enroll user in course. Body: `{ user_id, course_slug, expires_at? }` |

### 5.8 Question Imports (`/api/admin/question-imports/*`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/admin/question-imports` | Admin | Create import job. Body: multipart with `file`, `course_id`, `module_id?`, `parsing_mode?` |
| GET | `/api/admin/question-imports/:id` | Admin | Get job status |
| POST | `/api/admin/question-imports/:id/results` | Service | Importer callback. Auth: `Authorization: Bearer <LMS_API_KEY>` |
| GET | `/api/admin/question-imports/:id/items` | Admin | List extracted items. Query: `review_status?` |
| PATCH | `/api/admin/question-imports/:id/items/:itemId` | Admin | Edit an item |
| POST | `/api/admin/question-imports/:id/items/:itemId/approve` | Admin | Approve an item |
| POST | `/api/admin/question-imports/:id/publish` | Admin | Publish approved items to question bank |

### 5.9 Question Bank (`/api/admin/question-bank/*`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/admin/question-bank` | Admin | List questions. Query: `course_id?`, `module_id?`, `domain?`, `difficulty?`, `status?`, `q?`, `limit?`, `offset?` |
| POST | `/api/admin/question-bank` | Admin | Create question. Body: `{ course_id, module_id?, domain?, question_text, option_json, answer_json, explanation_text?, difficulty?, question_type? }` |
| PATCH | `/api/admin/question-bank/:questionId` | Admin | Edit question (auto-increments version) |
| DELETE | `/api/admin/question-bank/:questionId` | Admin | Archive (soft-delete) a question |
| GET | `/api/admin/question-bank/:questionId/revisions` | Admin | Get revision history |
| POST | `/api/admin/question-bank/export-js` | Admin | Export as JS module. Body: `{ course_id, module_id? }` |

### 5.10 AI Proxies

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/sb-ollama/api/tags` | No | List Ollama models (proxied) |
| POST | `/sb-ollama/api/chat` | No | Ollama chat (proxied, streaming) |
| GET | `/sb-foundry/api/tags` | No | List Foundry models (proxied) |
| POST | `/sb-foundry/api/chat` | No | Foundry chat (proxied, streaming) |

### 5.11 Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Liveness probe. Returns `{ status: 'ok', ts }` |

### 5.12 Lab Orchestrator API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Health check with session count |
| POST | `/provision` | No | Create lab session. Body: `{ user_id, activity_id, lab_type?, attempt_id? }` |
| POST | `/exec/:sessionId` | No | Execute code. Body: `{ code, timeout?, stdin? }` |
| POST | `/reset/:sessionId` | No | Reset workspace |
| POST | `/submit/:sessionId` | No | Submit results. Body: `{ score, passed, answer_json?, feedback_json?, time_spent_s? }` |
| GET | `/status/:sessionId` | No | Session status |
| DELETE | `/cleanup/:sessionId` | No | Destroy session |
| GET | `/sessions` | No | List all sessions (debug) |

### 5.13 Question Importer API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Health check |
| POST | `/parse` | Service | Parse document. Auth: `Authorization: Bearer <LMS_API_KEY>`. Body: multipart with `file`, `job_id`, `parsing_mode?` |

---

## 6. Security Architecture

### 6.1 OWASP Middleware Stack

The security middleware (`middleware/security.js`, 410 lines) implements protections for OWASP Top 10 categories:

**A01: Broken Access Control**
- Strict CORS origin validation with comma-separated list support
- `authRequired` middleware on all protected routes
- `adminRequired` middleware for admin-only routes
- Service-to-service auth via shared secrets (`LMS_API_KEY`, `WEBHOOK_SECRET`)

**A02: Security Misconfiguration**
- `X-Powered-By` header removed
- Security headers on every response:
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `X-XSS-Protection: 0` (modern recommendation)
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
  - `Cross-Origin-Opener-Policy: same-origin`
  - `Content-Security-Policy` with restrictive directives
  - `Strict-Transport-Security` (production only)
- Trust proxy disabled by default (set `TRUST_PROXY` behind reverse proxy)

**A03: Software Supply Chain Failures**
- Tracked via SBOM and documentation
- Input sanitization removes prototype pollution keys (`__proto__`, `constructor`, `prototype`)

**A04: Cryptographic Failures**
- bcrypt password hashing with cost factor 12
- JWT tokens with issuer/audience validation
- Timing-safe secret comparison via `crypto.timingSafeEqual`
- HSTS enabled in production

**A05: Injection**
- Parameterized SQL queries (no string interpolation)
- Input sanitization middleware strips dangerous patterns
- Body size limit (1 MB for JSON, 50 MB for multipart)

**A07: Identification and Authentication Failures**
- Rate limiting: 100 req/min general, 15 req/15min on auth endpoints
- Account lockout: 5 failed attempts → 15-minute lockout
- Password policy: 12-128 chars, uppercase, lowercase, digit, special char
- Common weak password check
- Timing-safe login (always hashes even for non-existent users)
- JWT algorithm restriction: HS256 only (rejects `none` and RS* alg-switching)

**A08: CSRF**
- Custom header check on state-changing requests
- JSON content-type bypass for same-origin API calls

**A09: Security Logging and Monitoring**
- `securityLog()` function logs all security events to console
- Events: auth failures, login success/failure, registration, password changes, CORS rejections, server errors
- Request ID correlation via `X-Request-Id` header

**A10: SSRF**
- Service callback URL hardcoded (no user-supplied overrides)
- Lab containers have no outbound network access

### 6.2 JWT Authentication Flow

```
Token Structure:
  Header: { alg: "HS256", typ: "JWT" }
  Payload: { sub: userId, email, role, iat, exp, iss: "sc200-api", aud: "sc200-app" }
  Signature: HMACSHA256(header.payload, JWT_SECRET)

Token Lifetime: 4 hours
Verification: algorithms: ["HS256"], issuer: "sc200-api", audience: "sc200-app"
```

### 6.3 Docker Security

**Lab containers**:
- Network mode: `none` (no internet access)
- Capabilities: `ALL` dropped
- Privileges: `no-new-privileges`
- PIDs limit: 256
- Memory limit: 256 MB
- CPU quota: 50% of one core
- Port binding: loopback only (`127.0.0.1`)

**Service containers**:
- Lab orchestrator and question importer bound to loopback only
- Docker socket access restricted to orchestrator with group GID 999

### 6.4 Secrets Management

| Secret | Purpose | Rotation |
|--------|---------|----------|
| `JWT_SECRET` | JWT signing | Rotate and reissue all tokens |
| `WEBHOOK_SECRET` | Lab orchestrator → LMS | Rotate and update both services |
| `LMS_API_KEY` | Service-to-service auth | Rotate and update all services |
| `FOUNDRY_API_KEY` | Microsoft Foundry access | Rotate in Azure portal |

**Production guard**: Server refuses to start with default secrets when `NODE_ENV=production`.

---

## 7. Content Architecture

### 7.1 Content Organization

Study content is organized in a **hierarchical structure**:

```
Course → Modules (Chapters) → Topics → Lessons
                              → Flashcards
                              → Labs
                              → Quizzes
```

### 7.2 Content Sources

**Source data** (`content/source/`):
- `course.json` — Course manifest with metadata
- `labs.json` — Lab exercise definitions
- `exam-bank.json` — Practice exam questions
- `cases.json` — Case studies
- `sources.json` — Reference source citations
- `study-guide.md` — Study guide document
- `kql/` — KQL-specific content (dataset, exercises, examples)
- `lessons/` — 20 lesson JSON files organized by domain

**Generated content** (`content/study-spa/`):
- `quiz_data.js` — Quiz questions for legacy SPA
- `labs.js` — Lab definitions for legacy SPA
- `explanations.js` — Answer explanations
- `knowledge-check.js` — Knowledge check questions
- `db-client.js` — API client for server communication

**Next.js content** (`src/content/`):
- `course.json` — Course manifest
- `labs.json` — Lab definitions
- `exam-bank.json` — Exam practice questions
- `cases.json` — Case studies
- `sources.json` — Source references
- `lessons/` — 20 lesson JSON files
- `kql/` — KQL content (dataset, exercises, examples)
- `index.ts` — Content registry with TypeScript types

### 7.3 Content Build Pipeline

```
content/source/*.json
        │
        ▼
scripts/content-generator/build-sc200.js
        │
        ├──► content/study-spa/quiz_data.js  (Legacy SPA)
        ├──► content/study-spa/labs.js
        └──► content/study-spa/explanations.js

src/content/*.json  (Next.js reads directly at build time)
```

**Scripts**:
- `npm run content:build` — Generate SPA content files from source
- `npm run content:check` — Validate content completeness

### 7.4 SC-200 Exam Domains

The content maps to the SC-200 exam domains:

| Domain | Weight | Modules |
|--------|--------|---------|
| **Domain 1**: Implement and maintain a security solution | ~30-35% | Device groups, MDE settings, notifications, security policies, Sentinel automation, roles, retention, workbooks, SOC optimization, syslog, activity, threat intelligence, Windows events, analytics, MITRE, anomalies, custom detections |
| **Domain 2**: Implement and maintain security operations tasks | ~25-30% | Cloud App Security, identity, incidents, Copilot, cases, Office 365, Purview, endpoint response, audit, search, graph |
| **Domain 3**: Analyze and respond to security incidents | ~25-30% | KQL hunting, threat analytics, graphs, Sentinel hunting, data lake |
| **Domain 4**: Monitor and maintain a security information management solution | ~10-15% | Integrated across modules |

---

## 8. Deployment Guide

### 8.1 Docker Compose (Recommended)

**First-time setup**:
```bash
# 1. Clone repository
git clone <repository-url>
cd "SC-200 Security Operations Analyst Associate"

# 2. Configure environment
cp .env.example .env
# Edit .env with production secrets

# 3. Build and start all services
docker compose up --build -d

# 4. Verify health
curl http://localhost:3110/health
curl http://127.0.0.1:3210/health
curl http://127.0.0.1:3211/health
```

**Service ports**:
| Service | Container Port | Host Port | Environment Variable |
|---------|---------------|-----------|---------------------|
| LMS | 3001 | 3110 | `LMS_PORT` |
| Lab Orchestrator | 3002 | 3210 | `ORCH_PORT` |
| Question Importer | 3003 | 3211 | `IMPORTER_PORT` |

**Named volumes**:
- `lms-db` — SQLite database persistence
- `qimport-uploads` — Uploaded source documents
- `qimport-results` — Extracted images from imports

### 8.2 Local Development

```bash
# Install dependencies
npm install

# Start LMS server with hot reload
npm run dev

# Initialize database
npm run db:init

# Seed sample data
npm run db:seed

# Reset database (delete + init + seed)
npm run db:reset
```

### 8.3 PostgreSQL Deployment

```bash
# Set DATABASE_URL in .env
DATABASE_URL=postgres://user:pass@host:5432/sc200

# Initialize schema
npm run db:pg:init

# Seed data
npm run db:pg:seed
```

### 8.4 Vercel Static Deployment

The Next.js app can be deployed to Vercel:
- `vercel.json` configures the build and output
- Static export generates `out/` directory
- API calls must be proxied to the LMS server

### 8.5 Production Hardening Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Change `JWT_SECRET` to a strong random value (32+ chars)
- [ ] Change `WEBHOOK_SECRET` to a strong random value
- [ ] Set `LMS_API_KEY` to a strong random value
- [ ] Configure `CORS_ORIGIN` to production domain(s)
- [ ] Set `TRUST_PROXY` if behind reverse proxy
- [ ] Use PostgreSQL instead of SQLite for multi-instance
- [ ] Configure `FOUNDRY_ENDPOINT` and `FOUNDRY_API_KEY` if using AI
- [ ] Set `OLLAMA_BASE_URL` if using Ollama
- [ ] Enable HTTPS/TLS termination at reverse proxy
- [ ] Configure `MAX_CONCURRENT_SESSIONS` for lab capacity
- [ ] Set up log aggregation (securityLog → SIEM)
- [ ] Review and restrict Docker socket access
- [ ] Run `npm audit` and fix vulnerabilities

---

## 9. Technology Stack

### 9.1 Backend

| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | >= 20.0.0 | Runtime |
| Express | 4.21.x | HTTP server framework |
| better-sqlite3 | 13.0.x | SQLite driver (primary) |
| pg | 8.20.x | PostgreSQL driver (optional) |
| jsonwebtoken | 9.0.x | JWT authentication |
| bcryptjs | 3.0.x | Password hashing |
| cors | 2.8.x | CORS middleware |
| multer | 2.1.x | File upload handling |
| uuid | 13.0.x | UUID generation |
| node-fetch | 3.3.x | HTTP client (fallback) |

### 9.2 Frontend

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | Latest | React framework with App Router |
| React | Latest | UI library |
| TypeScript | Latest | Type safety |

### 9.3 Microservices

| Technology | Purpose |
|------------|---------|
| dockerode | Docker API client (lab orchestrator) |
| pdf-parse | PDF text extraction (question importer) |
| mammoth | DOCX text extraction (question importer) |
| tesseract.js | OCR for scanned images (question importer) |

### 9.4 Infrastructure

| Technology | Purpose |
|------------|---------|
| Docker | Containerization |
| Docker Compose | Multi-service orchestration |
| Vercel | Static site hosting (Next.js) |

---

## 10. Key Patterns and Conventions

### 10.1 Database Abstraction

All database operations use a unified async API regardless of the underlying driver:

```javascript
// Works identically for SQLite and PostgreSQL
const users = await db.all('SELECT * FROM users WHERE role = ?', ['admin']);
const user = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
await db.run('INSERT INTO users (id, email) VALUES (?, ?)', [id, email]);
```

The `normalizeSql()` function handles placeholder conversion:
- SQLite: `?` → `?`
- PostgreSQL: `?` → `$1`, `$2`, `$3`, ...

### 10.2 Async Handler Wrapper

All route handlers use `asyncHandler()` to catch async errors:

```javascript
app.get('/api/courses', authRequired, asyncHandler(async (req, res) => {
  // If this throws, asyncHandler catches it and passes to error middleware
  const courses = await db.all('...');
  res.json(courses);
}));
```

### 10.3 JSON Column Handling

JSON data is stored as TEXT in SQLite. Helper functions handle serialization:

```javascript
// Serialize for storage
function jsonCol(val) {
  if (val == null) return null;
  return IS_PG ? val : JSON.stringify(val);
}

// Parse from database
function parseJson(val, fallback = null) {
  if (val == null) return fallback;
  if (typeof val === 'object') return val;
  try { return JSON.parse(val); } catch { return fallback; }
}
```

### 10.4 UUID Primary Keys

All primary keys are UUIDs generated by the application layer (not the database):

```javascript
const id = uuid();  // from 'uuid' package
await db.run('INSERT INTO users (id, ...) VALUES (?, ...)', [id, ...]);
```

### 10.5 Certificate Numbering

Certificates follow the pattern: `{PREFIX}-{SLUG}-{YEAR}-{SEQUENCE}`

Example: `SC200-SC200-2026-00042`

The sequence is calculated from the total certificate count for the course, not auto-incremented.

### 10.6 Error Handling

The Express error handler (registered after all routes) ensures:
- Full error details logged server-side via `securityLog()`
- Generic messages sent to clients for 5xx errors
- Request ID included in all error responses for correlation

---

## 11. Known Limitations

### 11.1 Lab Orchestrator

- **In-memory session store**: Restarting the orchestrator orphans running containers. Production should persist sessions to Redis or a database.
- **Docker socket dependency**: Requires direct access to `/var/run/docker.sock`, which is a security concern in shared environments.
- **No container health monitoring**: Containers are assumed healthy after startup; no ongoing health checks.

### 11.2 Question Importer

- **OCR quality**: Tesseract.js OCR accuracy varies with document quality; scanned documents may produce poor results.
- **No retry mechanism**: Failed imports do not automatically retry.
- **Stateless processing**: If the importer crashes mid-pipeline, the job remains in `processing` state.

### 11.3 LMS Server

- **Monolithic architecture**: All routes in a single file (1,855 lines) makes parallel development difficult.
- **In-memory rate limiter**: Rate limit state is lost on server restart; not shared across multiple instances.
- **No refresh token rotation**: JWT tokens expire after 4 hours with no automatic refresh mechanism.
- **Single database connection**: SQLite uses a single connection; PostgreSQL uses a pool but without connection monitoring.

### 11.4 Frontend

- **Dual frontend maintenance**: Features must be implemented in both the legacy SPA and Next.js app.
- **Legacy SPA inline code**: 6,467 lines in a single HTML file makes maintenance difficult.
- **No offline PWA**: The Next.js app does not have a service worker for offline access.

### 11.5 Testing

- **Limited test coverage**: Only question importer has automated tests.
- **No E2E tests**: No browser-based integration tests for the full user flow.
- **No performance tests**: No automated load testing for API endpoints.

### 11.6 Security

- **CSP with unsafe-inline**: The Content-Security-Policy allows inline scripts for the legacy SPA. This should be tightened after extracting scripts to external files.
- **No request body schema validation**: Input validation relies on manual checks in each route handler.
- **No audit log persistence**: Security events are logged to console but not persisted to a database or SIEM.

---

## Appendix A: File Structure

```
sc200-study-buddy/
├── server.js                          # Express API server (1,855 lines)
├── package.json                       # Dependencies and scripts
├── docker-compose.yml                 # Multi-service orchestration
├── Dockerfile.lms                     # LMS container build
├── vercel.json                        # Vercel deployment config
│
├── middleware/
│   └── security.js                    # OWASP security middleware (410 lines)
│
├── db/
│   ├── schema.sqlite.sql              # SQLite schema (352 lines)
│   ├── schema.pg.sql                  # PostgreSQL schema
│   ├── schema.qbank.sqlite.sql        # Question bank extension
│   ├── seeds.sql                      # Sample data
│   └── sqlite-open.js                 # SQLite initialization helper
│
├── content/
│   ├── source/                        # Source content (JSON)
│   │   ├── course.json
│   │   ├── labs.json
│   │   ├── exam-bank.json
│   │   ├── cases.json
│   │   ├── sources.json
│   │   ├── study-guide.md
│   │   ├── kql/                       # KQL content
│   │   └── lessons/                   # 20 lesson JSON files
│   ├── study-spa/                     # Legacy SPA (static files)
│   │   ├── index.html                 # Main app (6,467 lines)
│   │   ├── quiz_data.js
│   │   ├── labs.js
│   │   ├── explanations.js
│   │   ├── knowledge-check.js
│   │   ├── db-client.js
│   │   ├── search.js
│   │   └── assets/styles.css
│   ├── notebooks/                     # Jupyter notebook downloads
│   └── question-bank/                 # Exported question bank
│
├── src/                               # Next.js app
│   ├── app/                           # Pages (App Router)
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── learn/
│   │   ├── practice/
│   │   ├── labs/
│   │   ├── kql/
│   │   ├── progress/
│   │   ├── review/
│   │   ├── notes/
│   │   └── search/
│   ├── components/                    # React components
│   │   ├── AppShell.tsx
│   │   ├── StudyProvider.tsx
│   │   ├── LessonView.tsx
│   │   ├── LabView.tsx
│   │   ├── QuestionCard.tsx
│   │   ├── Assistant.tsx
│   │   └── ...
│   ├── content/                       # Course content (JSON)
│   │   ├── index.ts
│   │   ├── course.json
│   │   ├── lessons/
│   │   └── kql/
│   └── lib/                           # Utility libraries
│       ├── types.ts
│       ├── course.ts
│       ├── exam.ts
│       ├── scoring.ts
│       ├── search.ts
│       ├── storage.ts
│       └── kql/
│
├── lab-orchestrator/                  # Lab microservice
│   ├── server.js                      # Docker container manager (449 lines)
│   └── Dockerfile
│
├── question-importer/                 # Import microservice
│   ├── server.js                      # Parse pipeline (327 lines)
│   ├── parsers/
│   │   ├── pdf-parser.js
│   │   ├── docx-parser.js
│   │   └── question-detector.js
│   ├── tests/
│   │   └── importer-server.test.js
│   └── Dockerfile
│
├── scripts/                           # Utility scripts
│   ├── content-generator/
│   │   ├── build-sc200.js
│   │   └── check-content.js
│   ├── perf-smoke.js
│   └── check-question-sync.js
│
├── tests/                             # Test files
│   └── (question importer tests)
│
└── docs/
    ├── ARCHITECTURE.md                # This document
    ├── BUILD_NEW_COURSE.md            # Course build blueprint
    └── CONTENT_VALIDATION_REPORT.md   # Content validation report
```

---

*This document is living documentation. Update it when architecture changes are made.*
