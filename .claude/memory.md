# habit-tracker Memory

重要な決定事項・技術的負債・アーキテクチャの決定を記録する。
Claude Codeは常にこのファイルを参照すること。

最終更新: 2026-12-19

## Architecture Decisions

### API Design
- ビジネスロジックはAPIレイヤーに集中させる（中嶋聡氏の設計思想）
- AIへ渡すcontextは整形済みデータのみ（生データを渡さない）

### DDD Patterns Applied
- Value Objects: WeekPeriod・YearMonth・ScheduledTime・AchievementRate
- Enums: SessionStatus・KPTType・GoalStatus
- Rich Domain Model: CoachingSession・DailyLog・WeeklyReview・CoachingGoal
- Repository Pattern: DailyLog・WeeklyReview・CoachingSession（routerで使用中）
  / Template・Habit・ScheduledTodo・PersistentTodo（作成・テスト済み、router未移行）
- Domain Services: services/domain/achievement_service.py・daily_log_service.py
- Aggregate Boundaries: WeeklyReview→KPTItem・CoachingSession→CoachingMessage

### Tech Stack（変更禁止）
- DB: Supabase（PostgreSQL）。SQLiteへの変更は不可（ローカル開発・テストのSQLiteは可）
- 認証: NextAuth.js（Google OAuth）
- 日付: JSTで計算すること（UTCではない）
- フロント: Tailwind CSSのみ（外部UIライブラリ不可）

### Infrastructure（2026-12-19時点）
- Frontend・Backend・MCPサーバーはすべてVercel（サーバーレス）
  - Backendは別Vercelプロジェクト（Root Directory: backend、リージョン hnd1）
  - MCPサーバーは別リポジトリ（~/habit-tracker-mcp、デフォルトブランチ master）
- Railwayは廃止済み。mobile/（Expo）・slack-bot/・Slack通知機能も削除済み
- サーバーレスのため、プロセス内のメモリ状態（インメモリキャッシュ等）に頼らない（#124）
- Vercelデプロイではマイグレーションが走らない。マイグレーションを含むPRはマージ後に手動で `alembic upgrade head`
- PRは auto-pr.yml が自動作成、CI通過後に手動マージ（自動マージBotは廃止）

## Known Technical Debt

### Critical
- DailyLogにuser_idがない（DBレベルでのユーザー分離が未保証）
  → APIレイヤーの認証で補完中・将来的にマイグレーション必要

### Medium
- X-User-Emailヘッダー認証はWeb・MCPの暫定対応
  → 公開前にJWT認証に変更必須
- 旧KPTエンドポイント（PUT/DELETE /reviews/kpt/{id}）が後方互換で残存
  → フロントエンド移行済み・バックエンドの旧エンドポイントを削除予定

### Low
- Template・Habit・ScheduledTodo・PersistentTodoのリポジトリは作成済みだが、routerは未移行（DBクエリ直書きが残る）

## Important Constraints
- mainブランチへの直pushは禁止（PRを経由すること）
- 環境変数は.envファイルのみ（コードにハードコード禁止）
- DBマイグレーションはalembicのみ（直接変更禁止）
