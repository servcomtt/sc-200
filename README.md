# SC-200 Study Buddy

**Exam SC-200: Microsoft Security Operations Analyst** — certification prep platform with an Express API backend, dual frontends (legacy SPA + Next.js app), and microservices for hands-on labs.

> Content is grounded in the official [SC-200 study guide](https://learn.microsoft.com/en-us/credentials/certifications/security-operations-analyst/) and Microsoft Learn documentation.

## The Application

| What | Command | Default URL | Role |
|------|---------|-------------|------|
| **LMS Server** (API + static SPA) | `npm run dev` | http://localhost:3001 | Express API + legacy study SPA |
| **Lab Orchestrator** | `npm run lab:dev` | http://localhost:3002 | Docker-based lab environments |
| **Question Importer** | `npm run importer:dev` | http://localhost:3003 | PDF/DOCX question parsing |
| **All services** | `npm run dev:all` | — | Start all 3 services at once |

## Architecture

The platform consists of **5 components** communicating over HTTP:

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  Legacy SPA  │     │  Next.js App │     │   Browser    │
│  (vanilla JS)│     │  (React/TS)  │     │              │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                    │                    │
       └────────────────────┼────────────────────┘
                            │ HTTP
                   ┌────────▼────────┐
                   │   LMS Server    │  Express, modular routes
                   │   (app.js)      │  :3001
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

### Components

- **LMS Server** (`app.js` + `routes/`) — Modular Express API with 45+ endpoints across auth, courses, modules, progress, quizzes, labs, question imports, and admin
- **Legacy SPA** (`content/study-spa/`) — Vanilla JS single-page app with 5 chapters mapping to SC-200 exam domains
- **Next.js App** (`src/`) — Modern React/TypeScript frontend with App Router, 12 pages, and 10+ components
- **Lab Orchestrator** (`lab-orchestrator/`) — Manages Docker containers for isolated lab environments
- **Question Importer** (`question-importer/`) — Accepts PDF/DOCX uploads and parses questions

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the complete architecture documentation.

## Quick Start

### For Students

```bash
npm install
npm run db:init
npm run db:seed
npm run dev                 # → http://localhost:3001
```

### For Developers

```bash
node scripts/setup-dev.js   # Full automated setup
```

Or manually:

```bash
npm install
cp .env.example .env        # edit secrets as needed
npm run db:init
npm run db:seed
npm run db:indexes          # add performance indexes
npm run dev                 # → http://localhost:3001
```

## Project Structure

```
├── server.js               # Thin entry point (~37 lines)
├── app.js                  # Express app configuration
├── routes/                 # Modular route handlers
│   ├── auth.js             # /api/auth/*
│   ├── courses.js          # /api/courses/*
│   ├── progress.js         # /api/progress/*
│   ├── quizzes.js          # /api/quizzes/*
│   ├── labs.js             # /api/labs/*
│   ├── admin.js            # /api/admin/*
│   ├── question-bank.js    # /api/admin/question-bank/*
│   ├── question-imports.js # /api/admin/question-imports/*
│   ├── certificates.js     # /api/certificates/*
│   ├── proxy.js            # /sb-ollama/*, /sb-foundry/*
│   └── webhook.js          # /webhook/*
├── middleware/
│   ├── security.js         # OWASP security middleware
│   └── auth.js             # JWT auth middleware
├── utils/
│   ├── cache.js            # In-memory/Redis caching
│   ├── config.js           # Environment configuration
│   ├── errors.js           # Error handler, asyncHandler
│   ├── helpers.js          # Shared utilities
│   ├── validation.js       # Zod input validators
│   └── certificates.js     # Certificate issuance
├── tests/
│   ├── api/                # Integration tests
│   ├── unit/               # Unit tests
│   └── fixtures/           # Test data
├── content/                # Study content
├── db/                     # Database schemas
├── lab-orchestrator/       # Lab service
├── question-importer/      # Import service
├── src/                    # Next.js React/TypeScript app
├── scripts/                # Utility scripts
├── docs/                   # Documentation
└── docker-compose.yml      # Full-stack Docker setup
```

## Features

- **5-chapter workspace** (one per SC-200 exam domain) — topics, scenarios, labs, flashcards, chapter quiz, and summary
- **Adaptive flashcards** — flip-card drill per chapter with progress tracking
- **Practice question bank** — timed quiz mode with explanations, filterable by exam domain
- **Hands-on labs** — browser-based interactions with Docker-isolated environments
- **Progress dashboard** — per-chapter scores, streaks, and weak-area analysis
- **Question importer** — bulk-import questions from PDF/DOCX via microservice
- **AI assistants** — Ollama and Microsoft Foundry proxies for study help
- **Offline support** — legacy SPA works without server for study content

## Development

### Commands

```bash
npm run dev                 # Start LMS server with hot reload
npm run dev:all             # Start all services (LMS + labs + importer)
npm test                    # Run all tests
npm run test:api            # Run API integration tests
npm run test:unit           # Run unit tests
npm run lint                # Check code style
npm run lint:fix            # Auto-fix code style issues
npm run format              # Format all files with Prettier
npm run format:check        # Check formatting without modifying
npm run db:reset            # Reset database to clean state
npm run db:indexes          # Add performance indexes
```

### Code Quality

- **ESLint** — JavaScript and TypeScript/React linting
- **Prettier** — Consistent code formatting
- **Husky + lint-staged** — Pre-commit hooks for auto-linting and formatting
- **CI/CD** — GitHub Actions for automated testing, linting, and Docker builds

### Testing

The project uses Node.js native test runner (`node:test`) with `supertest` for HTTP integration tests. Target: 60%+ code coverage.

```bash
npm test                    # Run all tests
npm run test:watch         # Watch mode
```

## Docker Deployment

```bash
docker compose up -d
```

This starts all 3 services (LMS, lab orchestrator, question importer) with shared networking.

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — Full system architecture
- [`docs/BUILD_NEW_COURSE.md`](docs/BUILD_NEW_COURSE.md) — Course authoring blueprint
- [`docs/FRONTEND_MIGRATION.md`](docs/FRONTEND_MIGRATION.md) — Frontend migration status
- [`.env.example`](.env.example) — Environment variables reference
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — How to contribute

## Technology Stack

- **Backend**: Node.js 20+, Express 4.x
- **Database**: SQLite (default), PostgreSQL (optional)
- **Frontend**: Next.js (React/TypeScript), vanilla JS SPA (legacy)
- **Security**: OWASP Top 10 middleware, JWT auth, Zod validation
- **Testing**: Node.js test runner, supertest
- **Containerization**: Docker, Docker Compose
- **CI/CD**: GitHub Actions

## License

MIT
