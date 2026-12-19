# habit-tracker Progress

## 使い方
- Lead Agentがタスクを分解してここに記録する
- 各Workerがタスクを担当したら [ ] を [x] に更新する
- セッション開始時に必ずこのファイルを確認する
- 単独で Issue を実装するときは `/implement-issue <番号>` を使う（完了時に Completed へ移す）

## Current Sprint
<!-- 現在対応中のタスクをここに記載 -->

## Backlog
<!-- 優先順位付きの未着手タスク -->

- [ ] AIへ渡すcontext最適化
- [ ] ドット絵ローディングのアニメーション修正
- [ ] DailyLogのuser_id問題（影響範囲大・慎重に判断）
- [ ] 作成済みリポジトリ（Template・Habit・ScheduledTodo・PersistentTodo）をrouterから使うよう移行
- [ ] 旧KPTエンドポイント（PUT/DELETE /reviews/kpt/{id}）の削除
- [ ] X-User-Email認証をJWTに置き換え（公開前に必須）

## Completed
- [x] habit-tracker MVP完成
- [x] Google認証
- [x] 週次・月次振り返り
- [x] AIコーチング機能
- [x] PostgreSQL移行（Supabase）
- [x] CI/CD構築（GitHub Actions）
- [x] DDDパターン導入（値オブジェクト・リポジトリ・Rich Domain Model）
- [x] ビジネスロジックのAPIレイヤー集約
- [x] 開発フロー整備（Issue・PRテンプレート・ブランチ保護）
- [x] AIコードレビューCI
- [x] PR自動作成ワークフロー
- [x] CLAUDE.md整備（ルート・backend・frontend・.claude/memory.md）
- [x] mobile/（Expoアプリ）とSlack通知機能の削除（#116）
- [x] slack-bot/ の削除（#118）※Slack Auto-Fix Bot・DataOperator Botは廃止
- [x] バックエンドをVercelサーバーレスに移行（#120・#122）※Railwayから移行
- [x] MCPサーバーをVercelに移行（Streamable HTTP・ステートレス）
- [x] Vercel上でKPT項目が消える問題の修正（インメモリキャッシュ削除、#124）
- [x] /implement-issue スキル作成

## Blockers
<!-- 進行を妨げている問題 -->
なし

## Agent Assignment
<!-- マルチエージェント実行時の担当割り当て -->

| タスク | 担当Agent | ステータス |
|---|---|---|
| - | - | - |
