# CLAUDE.md

This file provides guidance to Claude Code when working with the habit-tracker repository.

## Project Overview

habit-tracker is an Atomic Habits-based habit management web app with AI coaching features.

**Core philosophy**: Business logic lives in the API layer. The database stores data only. AI receives pre-processed context, not raw data.

**Tech Stack**:
- Frontend: Next.js 14 (TypeScript, App Router) + Tailwind CSS
- Backend: FastAPI (Python 3.12) + SQLAlchemy + Alembic
- Database: PostgreSQL (Supabase)
- Infrastructure: Vercel (Frontend + Backend + MCP server, all serverless)
- AI: Anthropic Claude API

## Key Commands

### Backend
```
cd backend
source venv/bin/activate
uvicorn main:app --reload --host 0.0.0.0   # Start development server
pytest                                       # Run tests
flake8 .                                     # Lint
alembic upgrade head                         # Apply migrations
alembic revision --autogenerate -m "desc"   # Create new migration
```

### Frontend
```
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run type-check   # TypeScript check
```

**IMPORTANT**: After modifying backend code, always run `flake8 .` before committing.
**IMPORTANT**: After modifying frontend code, always run `npm run type-check` before committing.
**IMPORTANT**: Never commit `.env`, `.env.local`, `backend/.env` files.
**IMPORTANT**: Never hardcode API URLs. Always use environment variables.

## Architecture

### API Design Principle
APIs must contain business logic. Do NOT return raw database records directly.
Pre-process and aggregate data before returning to clients.

**Bad example**:
```
GET /logs/today → returns all DailyLog records as-is
```

**Good example**:
```
GET /logs/today → calculates achievement rate, sorts by time, filters completed items
```

### AI Context Engineering Rules

ClaudeはXMLタグで構造化されたコンテキストを最も正確に解釈する。
AIへデータを渡す際は以下の原則に従うこと。

**原則**:
1. **XMLタグで構造化する**: dict・f文字列ではなくXMLタグを使用
2. **重要な情報を上に置く**: achievement → kpt → goals → previous_session の順
3. **件数制限を守る**: KPT最大3件・ゴール最大3件
4. **テキスト制限を守る**: サマリー最大300文字
5. **集計済みデータのみ渡す**: 生データ禁止・APIレイヤーで計算してから渡す

**XML構造のテンプレート**:
```xml
<context_type>
  <achievement>      <!-- 最重要（達成率・比較） -->
  <kpt or analysis>  <!-- 次に重要（課題・振り返り） -->
  <goals>            <!-- 補足情報 -->
  <previous>         <!-- 参考情報 -->
</context_type>
```

### Authentication
- Web: NextAuth.js (Google OAuth)
- API: X-User-Email header (temporary, for development only)

### Database
- ORM: SQLAlchemy with Alembic migrations
- All schema changes must go through Alembic migrations
- Never modify the database schema directly

## Directory Structure

| Path | Purpose |
|------|---------|
| frontend/app/ | Next.js App Router pages |
| frontend/components/ | Reusable React components |
| frontend/hooks/ | Custom React hooks |
| backend/routers/ | FastAPI route handlers |
| backend/models.py | SQLAlchemy models |
| backend/database.py | Database connection |
| backend/alembic/ | Database migrations |
| scripts/ | Utility scripts (doc update, AI review) |
| .github/workflows/ | GitHub Actions CI/CD |
| docs/ | Design docs: api.md, database.md, architecture.md, development.md |
| .claude/skills/ | Claude Code skills (implement-issue) |

## Coding Rules

### Python (Backend)
- Follow PEP8
- Use type hints for all function arguments and return values
- Use JST (UTC+9) for all datetime calculations, never UTC
- Always use try/except for external API calls (Anthropic)
- Log errors with sufficient context (user_id, endpoint, error message)

### TypeScript (Frontend)
- strict mode is enabled, never use `any`
- Use optimistic UI for all user interactions (check, add, delete)
- Always handle loading and error states
- Font size must be 16px or larger on mobile browsers (prevents iOS auto-zoom)

### Security Rules
- Never write secrets in code. Use environment variables only.
- Validate all external inputs before processing
- The X-User-Email authentication is for development only.
  Must be replaced with proper JWT authentication before public release.

## Common Pitfalls

- **Timezone**: Server runs on UTC. Always convert to JST for date calculations.
- **Git diverged branches**: Run `git config pull.rebase false` then `git pull`.
- **Supabase paused**: Free tier pauses after inactivity. Check dashboard if DB connection fails.
- **flake8 E402**: All imports must be at the top of the file.
- **iOS zoom**: Input elements must have font-size >= 16px.

## Environment Variables

See `.env.example` files in each directory for required variables.
Never commit actual values. Use the Vercel dashboard for production secrets.

## Development Workflow

### Branch Strategy
- main: production branch（直接push禁止）
- feature/issue-{番号}-{概要}: 新機能
- fix/issue-{番号}-{概要}: バグ修正
- refactor/issue-{番号}-{概要}: リファクタリング
- docs/issue-{番号}-{概要}: ドキュメント

### Flow
1. GitHub Issueを作成（要件定義・設計・工数見積もり）
2. ブランチを作成: feature/issue-{番号}-{概要}
3. 実装（Claude Codeに「Issue #〇〇を実装して」と投げる）
4. push → auto-pr.yml がPRを自動作成（本文に closes #〇〇 を入れる）
5. CIが通ることを確認
6. mainへ手動マージ → Vercelへ自動デプロイ
7. マイグレーションを含む場合は、マージ後にSupabaseへ手動で `alembic upgrade head`

### When to Skip Full Flow
軽微な修正（設計書更新不要）:
- UIの微調整・文言変更
- バグ修正（影響範囲が明確）
- テストの追加

フルフロー必須:
- 新しいAPIエンドポイント
- DBスキーマの変更
- 複数コンポーネントにまたがる変更

### Claude Code Usage
Issueの実装は `/implement-issue 〇〇` を使う（「Issue #〇〇を実装して」でも起動する）。
要件確認・ブランチ作成・設計書の参照・テスト/lint・設計書更新・PR作成までを
.claude/skills/implement-issue/SKILL.md の手順どおりに進める。

設計書（docs/）を読むタイミング:
- エンドポイントの追加・変更 → docs/api.md
- models.py・マイグレーション → docs/database.md
- 複数レイヤーにまたがる変更 → docs/architecture.md

## Multi-Agent Development

マルチエージェント開発の手順は .claude/agents.mdを参照すること。
タスクの進捗は .claude/progress.mdで管理する。

### セッション開始時の必須確認
1. .claude/memory.mdを読む（重要な決定事項・技術的負債）
2. .claude/progress.mdを読む（現在のタスク状況）
3. 該当するCLAUDE.mdを読む（backend/またはfrontend/）
