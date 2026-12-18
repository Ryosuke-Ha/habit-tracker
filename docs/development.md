# Development Guide

## 1. Overview

This document is the day-to-day reference for anyone working on habit-tracker — whether that's a new contributor, a collaborator, or your future self returning after a break. It covers environment setup, project structure, development workflow, testing, deployment, and troubleshooting.

For system design and architecture decisions see [`architecture.md`](./architecture.md).
For API details see [`api.md`](./api.md).
For database schema see [`database.md`](./database.md).

---

## 2. Development Environment Setup

### Prerequisites

| Tool | Version | Purpose |
|------|---------|--------|
| Node.js | 20+ | Frontend runtime |
| npm | bundled with Node.js | Frontend package manager |
| Python | 3.12+ | Backend runtime |
| Git | any recent version | Version control |
| VS Code | latest | Recommended editor |

### Recommended VS Code Extensions

Install these from the Extensions panel (`Ctrl+Shift+X` / `Cmd+Shift+X`) or via the CLI:

```bash
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension ms-python.vscode-pylance
code --install-extension ms-python.python
code --install-extension bradlc.vscode-tailwindcss
code --install-extension eamodio.gitlens
```

| Extension | ID | Purpose |
|-----------|-----|--------|
| ESLint | `dbaeumer.vscode-eslint` | TypeScript/JS linting |
| Prettier | `esbenp.prettier-vscode` | Code formatting |
| Pylance | `ms-python.vscode-pylance` | Python type checking and IntelliSense |
| Python | `ms-python.python` | Python language support |
| Tailwind CSS IntelliSense | `bradlc.vscode-tailwindcss` | Autocomplete for Tailwind classes |
| GitLens | `eamodio.gitlens` | Enhanced git blame and history |

### Clone and Setup

#### 1. Clone the repository

```bash
git clone https://github.com/Ryosuke-Ha/habit-tracker.git
cd habit-tracker
```

#### 2. Frontend setup

```bash
cd frontend
npm install
cp .env.example .env.local
```

Edit `frontend/.env.local`:

```env
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXTAUTH_SECRET=your-nextauth-secret        # generate: openssl rand -base64 32
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8000
```

#### 3. Backend setup

```bash
cd ../backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements-dev.txt   # runtime deps + test/lint tools
cp .env.example .env
```

Edit `backend/.env`:

```env
DATABASE_URL=sqlite:///./habit_tracker.db   # local SQLite
FRONTEND_URL=http://localhost:3000
```

#### 4. Run DB migrations

```bash
# Still in backend/ with venv activated
alembic upgrade head
```

#### 5. Start all services

Open two terminal tabs:

```bash
# Tab 1 — Backend (backend/)
source venv/bin/activate
uvicorn main:app --reload --port 8000

# Tab 2 — Frontend (frontend/)
npm run dev
```

Open http://localhost:3000 in your browser.

---

## 3. Project Structure

```
habit-tracker/
├── CLAUDE.md                   # Root-level guidance for Claude AI agents
├── frontend/                   # Next.js 14 application (TypeScript)
│   ├── CLAUDE.md               # Frontend Worker Agent guidance
│   ├── app/                    # App Router — pages and API routes
│   │   ├── page.tsx            # Daily TODO dashboard (home)
│   │   ├── login/              # Login page
│   │   ├── habits/             # Habit list view
│   │   ├── templates/          # Template management
│   │   ├── review/weekly/      # Weekly KPT review
│   │   ├── review/monthly/     # Monthly review with charts
│   │   └── api/auth/           # NextAuth.js route handler
│   ├── components/             # Reusable React components
│   ├── hooks/                  # Custom React hooks (e.g. useSetting)
│   └── tests/                  # Jest + Testing Library test files
│
├── backend/                    # FastAPI application (Python 3.12)
│   ├── CLAUDE.md               # Backend Worker Agent guidance
│   ├── domain/                 # Domain layer
│   │   ├── enums.py            # Domain enumerations (GoalStatus, KPTType, SessionStatus)
│   │   ├── exceptions.py       # Domain exception hierarchy (DomainError and subclasses)
│   │   └── value_objects.py    # Value objects (WeekPeriod, YearMonth, ScheduledTime, AchievementRate)
│   ├── repositories/           # Repository layer — encapsulates database queries
│   │   ├── base.py             # Generic BaseRepository with CRUD operations
│   │   ├── coaching_session_repository.py  # CoachingSession queries
│   │   ├── daily_log_repository.py         # DailyLog queries
│   │   └── weekly_review_repository.py     # WeeklyReview queries
│   ├── routers/                # One file per resource group
│   │   ├── templates.py
│   │   ├── habits.py
│   │   ├── persistent_todos.py
│   │   ├── subtasks.py
│   │   ├── reviews.py
│   │   ├── monthly_reviews.py
│   │   ├── coaching.py
│   │   └── settings.py
│   ├── main.py                 # App factory, CORS, router registration, global exception handlers
│   ├── models.py               # SQLAlchemy ORM models with domain behavior methods
│   ├── database.py             # Engine, SessionLocal, get_db dependency
│   ├── alembic/                # Migration scripts
│   │   └── versions/           # One .py file per migration
│   └── tests/                  # pytest test files
│       ├── conftest.py         # In-memory SQLite fixtures
│       ├── test_templates.py
│       ├── test_habits.py
│       ├── test_logs.py
│       ├── domain/
│       │   ├── test_value_objects.py  # Unit tests for domain value objects
│       │   └── test_models.py        # Unit tests for domain model behavior
│       └── repositories/
│           └── test_repositories.py  # Unit tests for repository classes
│
├── .github/
│   ├── ISSUE_TEMPLATE/         # GitHub issue templates
│   │   ├── bug.md              # Bug report template
│   │   ├── feature.md          # Feature request template
│   │   └── refactor.md         # Refactoring proposal template
│   └── PULL_REQUEST_TEMPLATE.md # Pull request template
│
└── docs/                       # Project documentation
    ├── architecture.md         # System architecture and design decisions
    ├── api.md                  # Full API reference
    ├── database.md             # Database schema and migration guide
    └── development.md          # This file
```

---

## 4. Development Workflow

### Branch Strategy

| Branch pattern | Purpose |
|----------------|--------|
| `main` | Production — auto-deploys to Vercel on merge |
| `feature/[name]` | New features (e.g. `feature/apple-watch-sync`) |
| `fix/[name]` | Bug fixes (e.g. `fix/monthly-chart-timezone`) |
| `docs/[name]` | Documentation updates |

Always branch off `main` and target `main` for PRs.

### Commit Message Convention

Follow the [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>: <short summary in present tense>
```

| Type | When to use |
|------|------------|
| `feat` | New user-facing feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `test` | Adding or updating tests |
| `ci` | CI/CD pipeline changes |
| `refactor` | Code restructure with no behavior change |

**Examples:**

```
feat: add monthly achievement streak counter
fix: correct week boundary calculation for Sunday start
docs: add subtask API examples to api.md
test: add coverage for standalone log toggle
ci: cache pip dependencies in backend workflow
refactor: extract get_or_create_user helper into shared module
```

### Pull Request Process

1. **Create a branch** from `main`

   ```bash
   git checkout main && git pull
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** and commit with a descriptive message

3. **Run tests locally** before pushing (see [Testing](#5-testing))

4. **Push and open a PR**

   ```bash
   git push -u origin feature/your-feature-name
   gh pr create --title "feat: your feature" --body "Description of changes"
   ```

5. **CI runs automatically** — both Frontend CI and Backend CI must pass

6. **Merge to `main`** → Vercel auto-deploys within minutes

---

## 5. Testing

### Frontend Tests

- **Framework:** Jest + React Testing Library
- **Test environment:** jsdom (browser simulation)
- **Test files:** `frontend/tests/**/*.test.{ts,tsx}`

```bash
cd frontend

# Run all tests (single pass)
npm test -- --watchAll=false

# Run in watch mode during development
npm test

# Run a specific file
npm test -- tests/components/TodoItem.test.tsx
```

Current test files:

| File | What it tests |
|------|---------------|
| `tests/components/TodoItem.test.tsx` | Todo item rendering and check toggle |
| `tests/components/TemplateSelector.test.tsx` | Template picker display and selection |

### Backend Tests

- **Framework:** pytest + pytest-asyncio
- **Test database:** SQLite in-memory (created fresh and torn down for each test)
- **Test files:** `backend/tests/`
- **Coverage:** automatically reported after every run (configured in `pytest.ini`)

```bash
cd backend
source venv/bin/activate

# Run all tests with coverage
pytest

# Run a specific file
pytest tests/test_habits.py

# Run a specific test function
pytest tests/test_habits.py::test_create_habit

# Run domain unit tests only
pytest tests/domain/

# Run repository unit tests only
pytest tests/repositories/

# Coverage only (no terminal output for tests)
pytest --cov=. --cov-report=term-missing

# Generate HTML coverage report
pytest --cov=. --cov-report=html
open htmlcov/index.html
```

Current test files:

| File | What it tests |
|------|---------------|
| `tests/test_templates.py` | Template CRUD endpoints |
| `tests/test_habits.py` | Habit CRUD endpoints |
| `tests/test_logs.py` | Daily log creation and toggle |
| `tests/domain/test_value_objects.py` | Domain value objects (`WeekPeriod`, `YearMonth`, `ScheduledTime`, `AchievementRate`) |
| `tests/domain/test_models.py` | Domain model behavior (`CoachingSession`, `CoachingGoal`, `DailyLog`, `WeeklyReview` state transitions and validation) |
| `tests/repositories/test_repositories.py` | Repository classes (`DailyLogRepository`, `WeeklyReviewRepository`, `CoachingSessionRepository` query methods and business logic) |

The `conftest.py` fixture overrides the `get_db` dependency with an in-memory SQLite session and recreates the schema before each test, so tests are fully isolated with no shared state. Repository tests use mock `Session` objects to test query construction and business logic independently of the database.

### Linting

```bash
# Frontend — TypeScript type check
cd frontend && npm run type-check

# Backend — flake8 (max line length 120, E501/W503/E741 ignored)
cd backend && flake8 .
```

---

## 6. Database Operations

All commands must be run from the `backend/` directory with the virtualenv activated.

### Apply all pending migrations

```bash
alembic upgrade head
```

### Create a new migration after editing `models.py`

```bash
alembic revision --autogenerate -m "describe your schema change"
```

Review the generated file in `alembic/versions/` before applying — autogenerate can miss server defaults or index names.

### Rollback the most recent migration

```bash
alembic downgrade -1
```

### Rollback to a specific revision

```bash
alembic downgrade ec7ba1b3551b
```

### Check the current applied revision

```bash
alembic current
```

### View migration history

```bash
alembic history --verbose
```

---

## 7. Deployment

### Frontend — Vercel

- **Trigger:** push to `main` (via Vercel GitHub integration)
- **Preview deployments:** every PR automatically gets a unique preview URL
- **Build command:** `npm run build` (runs in `frontend/`)
- **Environment variables:** configure in the Vercel project dashboard under *Settings → Environment Variables*

Required Vercel environment variables:

| Variable | Value source |
|----------|-------------|
| `GOOGLE_CLIENT_ID` | Google Cloud Console |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console |
| `NEXTAUTH_SECRET` | `openssl rand -base64 32` |
| `NEXTAUTH_URL` | Your Vercel deployment URL |
| `NEXT_PUBLIC_API_URL` | Backend Vercel project URL (no trailing slash) |

### Backend — Vercel (serverless)

The backend is a **separate Vercel project** on the same repository.

- **Root Directory:** `backend` (Framework Preset: FastAPI — `main.py` exposes `app`)
- **Function Region:** Tokyo (`hnd1`), next to Supabase (`ap-northeast-1`)
- **Python:** 3.12, pinned by `backend/.python-version`
- **Bundle exclusions:** `backend/vercel.json` (`tests/`, `alembic/`, …)
- **Trigger:** push to `main` (via Vercel GitHub integration)
- **Logs:** Vercel project dashboard → *Logs*
- **Migrations are not run on deploy.** Run `alembic upgrade head` manually against Supabase after merging a migration.

Required Vercel environment variables (backend project):

| Variable | Value source |
|----------|-------------|
| `DATABASE_URL` | Supabase Transaction Pooler URI (port 6543) |
| `FRONTEND_URL` | Frontend production URL (CORS allow-origin, no trailing slash) |
| `API_SECRET_KEY` | Shared secret checked against the `X-API-Key` header |
| `ANTHROPIC_API_KEY` | Anthropic Console |

---

## 8. Troubleshooting

### Backend fails to start

```
ModuleNotFoundError: No module named 'fastapi'
```

The virtualenv is not activated. Run:

```bash
cd backend
source venv/bin/activate   # Windows: venv\Scripts\activate
uvicorn main:app --reload --port 8000
```

---

### DB connection error on startup

```
sqlalchemy.exc.OperationalError: ...
```

Check that `DATABASE_URL` in `backend/.env` is set correctly:

- **Local:** `sqlite:///./habit_tracker.db`
- **Production:** Supabase Transaction Pooler URI (starts with `postgresql://`)

If using PostgreSQL locally, make sure the database server is running and the credentials are correct.

---

### Alembic migration fails

```
alembic.util.exc.CommandError: Target database is not up to date.
```

Your local DB is behind the latest migrations. Run:

```bash
alembic upgrade head
```

If the error persists, check `alembic current` to see which revision is applied and compare with `alembic history`.

---

### Vercel build fails on CI

The most common cause is a TypeScript error that only surfaces during `next build`. Run locally first:

```bash
cd frontend
npm run type-check   # catches type errors
npm run build        # full production build
```

Fix any reported errors before pushing.

---

### Frontend and backend on diverged git history

```
hint: You have divergent branches and need to specify how to reconcile them.
```

Set the default pull strategy to merge (once per machine):

```bash
git config pull.rebase false
git pull
```

Or rebase instead:

```bash
git pull --rebase
```

---

### CORS error when calling the backend from the frontend

The backend allows requests only from `FRONTEND_URL`. Make sure:

- `backend/.env` → `FRONTEND_URL=http://localhost:3000` (local)
- Backend Vercel project env → `FRONTEND_URL=https://your-app.vercel.app` (production)

---

## 9. Contributing

### Code style

**Frontend (TypeScript)**
- Follow existing component patterns — no class components, hooks only
- Co-locate `fetch` calls with the components that use them (no API client abstraction)
- Use Tailwind CSS utility classes; avoid inline `style` props
- Format with Prettier before committing

**Backend (Python)**
- Follow PEP 8 with a 120-character line limit (enforced by flake8)
- Keep each router file focused on one resource group
- Use Pydantic models for all request/response schemas
- Add the `X-User-Email` dependency to any endpoint that operates on user-owned data
- Encapsulate domain logic (state transitions, validation, aggregate boundary enforcement) in ORM model methods rather than in router handlers
- Encapsulate reusable database queries in repository classes under `backend/repositories/` — extend `BaseRepository` for common CRUD and add domain-specific query methods
- Raise domain exceptions (`InvalidStateTransitionError`, `BusinessRuleViolationError`, `AggregateNotFoundError`) for business rule violations — the global exception handler converts them to HTTP 400 responses

### CLAUDE.md Files

The repository contains `CLAUDE.md` files that provide guidance for Claude AI agents working on the codebase:

| File | Purpose |
|------|--------|
| `CLAUDE.md` | Root-level guidance — project overview and general rules |
| `backend/CLAUDE.md` | Backend Worker Agent guidance — must-do/must-not rules, architecture patterns, key files, and test commands |
| `frontend/CLAUDE.md` | Frontend Worker Agent guidance — must-do/must-not rules, UI guidelines, key patterns, and test commands |

When updating development conventions, architecture rules, or key file locations, keep the relevant `CLAUDE.md` file(s) in sync.

### GitHub Templates

The repository includes templates for issues and pull requests:

| Template | Path | Purpose |
|----------|------|--------|
| Bug Report | `.github/ISSUE_TEMPLATE/bug.md` | Structured bug report with reproduction steps |
| Feature Request | `.github/ISSUE_TEMPLATE/feature.md` | Feature proposal template |
| Refactoring | `.github/ISSUE_TEMPLATE/refactor.md` | Refactoring proposal template |
| Pull Request | `.github/PULL_REQUEST_TEMPLATE.md` | PR description template with checklist |

### Documentation update policy

- Update `docs/api.md` when adding or changing any endpoint
- Update `docs/database.md` when changing `models.py` or adding a migration
- Keep `README.md` in sync with any new setup steps or environment variables
- Write docs in English

### Test coverage requirements

- **Backend:** every new router endpoint should have at least one happy-path test and one error-path test in `backend/tests/`
- **Backend:** domain value objects and business logic should have unit tests in `backend/tests/domain/`
- **Backend:** domain model behavior (state transitions, validation, aggregate operations) should have unit tests in `backend/tests/domain/test_models.py`
- **Backend:** repository classes should have unit tests in `backend/tests/repositories/` verifying query logic and business methods
- **Frontend:** add a test in `frontend/tests/` for any new component that contains non-trivial logic (conditional rendering, event handlers)
- Run the full test suite locally before opening a PR — CI will catch failures, but it's faster to fix them before pushing
