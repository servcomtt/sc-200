# Contributing to SC-200 Study Buddy

Thank you for interest in contributing! This document outlines the development workflow, coding standards, and pull request process.

## Table of Contents

- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Project Structure](#project-structure)
- [Architecture](#architecture)

## Getting Started

### Prerequisites

- **Node.js** 20 or later
- **npm** (comes with Node.js)
- **Docker** (optional, for hands-on labs)
- **Git**

### Setup

```bash
# Clone the repository
git clone https://github.com/your-org/sc200-study-buddy.git
cd sc200-study-buddy

# Run the automated setup script
node scripts/setup-dev.js
```

Or set up manually:

```bash
npm install
cp .env.example .env        # Edit secrets as needed
npm run db:init
npm run db:seed
npm run db:indexes
```

### Verify Setup

```bash
npm test                    # All tests should pass
npm run lint                # No lint errors
npm run format:check        # No formatting issues
```

## Development Workflow

### Starting the Development Environment

```bash
# Start LMS server only (with hot reload)
npm run dev

# Start all services (LMS + lab orchestrator + question importer)
npm run dev:all
```

The LMS server runs on `http://localhost:3001` by default.

### Making Changes

1. Create a feature branch from `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes following the coding standards below.

3. Write or update tests for your changes.

4. Run the full test suite and lint checks:
   ```bash
   npm test
   npm run lint
   npm run format:check
   ```

5. Commit your changes with a descriptive message.

6. Push and open a pull request.

## Coding Standards

### JavaScript (Backend)

- **ESLint** configuration in `.eslintrc.json` enforces:
  - `prefer-const` — use `const` by default
  - `no-var` — no `var` declarations
  - `eqeqeq` — always use strict equality (`===`)
  - `curly: all` — always use braces in control flow
  - `no-throw-literal` — throw `Error` objects, not strings
  - `require-await` — async functions must have await

- **JSDoc** — Add JSDoc comments to exported functions and route handlers:
  ```javascript
  /**
   * GET /api/courses — list active courses the user is enrolled in
   */
  router.get('/', authRequired, asyncHandler(async (req, res) => {
    // ...
  }));
  ```

- **Error handling** — Use `asyncHandler()` wrapper for all async route handlers.

- **Database queries** — Use parameterized queries (`?` for SQLite, `$N` for PostgreSQL). Access the database via `req.db`.

### TypeScript (Frontend)

- The Next.js app (`src/`) uses TypeScript with React.
- Follow the existing patterns in `src/lib/types.ts` for type definitions.
- Use functional components with hooks.
- Add PropTypes or TypeScript interfaces for component props.

### Formatting

- **Prettier** configuration in `.prettierrc.json`:
  - 2-space indentation
  - Single quotes
  - Semicolons
  - 100 character line width
  - Trailing commas (ES5)

- Formatting is applied automatically on commit via Husky + lint-staged.
- To format all files manually: `npm run format`

### File Naming

- **JavaScript**: `kebab-case.js` (e.g., `question-bank.js`)
- **TypeScript**: `PascalCase.tsx` for components, `camelCase.ts` for utilities
- **Tests**: `feature.test.js` (e.g., `auth.test.js`)

## Testing

### Running Tests

```bash
npm test                    # Run all tests
npm run test:api            # API integration tests only
npm run test:unit           # Unit tests only
npm run test:watch          # Watch mode
```

### Writing Tests

- Use Node.js native test runner (`node:test`) with `supertest` for HTTP tests.
- Integration tests go in `tests/api/`.
- Unit tests go in `tests/unit/`.
- Use `tests/fixtures/index.js` for test data helpers.
- Tests use an in-memory SQLite database — no pollution of development data.

### Test Coverage Target

- **60%+** code coverage on server routes and utilities.

### Example Test

```javascript
const { describe, it, before } = require('node:test');
const request = require('supertest');
const { createApp } = require('../test-app');
const { createTestUser } = require('../fixtures');

describe('POST /api/auth/register', () => {
  let app;
  before(async () => {
    app = await createApp();
  });

  it('should create a new user and return a token', async () => {
    const user = createTestUser();
    const res = await request(app)
      .post('/api/auth/register')
      .send(user)
      .expect(201);

    res.body.should.have.property('token');
    res.body.should.have.property('user');
  });
});
```

## Commit Guidelines

### Commit Message Format

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code formatting (no logic change)
- `refactor`: Code refactoring (no feature change)
- `test`: Adding or updating tests
- `chore`: Build/process changes

**Examples:**
```
feat(routes): add pagination to question bank endpoint
fix(auth): use db.get() instead of db.run() for SELECT query
docs(README): update project structure section
test(api): add progress save and retrieve tests
refactor(server): split monolithic server.js into modular routes
```

### Pre-commit Hooks

Husky + lint-staged automatically runs ESLint and Prettier on staged files before each commit. If linting fails, the commit is rejected.

## Pull Request Process

### Before Submitting

1. **Update tests** — Add or update tests for your changes.
2. **Run the full suite** — `npm test && npm run lint && npm run format:check`
3. **Update documentation** — If your change affects the API, update `docs/ARCHITECTURE.md`.
4. **Self-review** — Check your diff for:
   - No hardcoded secrets or API keys
   - No console.log statements (use proper logging)
   - Consistent formatting
   - Clear commit messages

### Pull Request Template

```markdown
## Description
Brief description of the change.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Refactoring
- [ ] Performance improvement
- [ ] Security improvement

## Testing
- [ ] All existing tests pass
- [ ] New tests added for this change
- [ ] Manual testing completed

## Breaking Changes
List any breaking changes or note "None".

## Screenshots (if applicable)
Add screenshots for UI changes.
```

### Review Process

1. A maintainer will review your PR.
2. Address any feedback or requested changes.
3. Once approved, the PR will be squashed and merged into `main`.
4. CI/CD will automatically run tests, linting, and Docker builds.

## Project Structure

```
├── server.js               # Thin entry point
├── app.js                  # Express app configuration
├── routes/                 # Modular route handlers
├── middleware/             # Security and auth middleware
├── utils/                  # Shared utilities
├── tests/                  # Test suite
├── content/                # Study content
├── db/                     # Database schemas
├── lab-orchestrator/       # Lab microservice
├── question-importer/      # Import microservice
├── src/                    # Next.js React/TypeScript app
├── scripts/                # Utility scripts
└── docs/                   # Documentation
```

## Architecture

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the complete system architecture, including:

- Component architecture and data flow diagrams
- Database schema documentation
- API reference (all 45+ endpoints)
- Security architecture
- Deployment guide

## Questions?

If you have questions or need help, open an issue with the `question` label.
