# Multi-Agent Development Guide

## 概要
複数のClaude Codeインスタンスを並列実行して開発を効率化する。

## エージェント構成

### Lead Agent（ターミナル1）
- 役割: タスク分解・指示・品質判定
- 起動: cd ~/habit-tracker && claude
- 担当: progress.mdの管理・全体調整

### Backend Worker（ターミナル2）
- 役割: FastAPI・SQLAlchemy・Alembicの実装
- 起動: cd ~/habit-tracker/backend && claude
- 参照: backend/CLAUDE.md

### Frontend Worker（ターミナル3）
- 役割: Next.js・TypeScript・Tailwindの実装
- 起動: cd ~/habit-tracker/frontend && claude
- 参照: frontend/CLAUDE.md

### QA Agent（ターミナル4）
- 役割: コードレビュー・テスト・セキュリティチェック
- 起動: cd ~/habit-tracker && claude
- 担当: 実装完了後に独立した視点でレビュー

## 並列化の判断基準

### 並列化すべきタスク
- BackendとFrontendが独立している実装
- 複数のドキュメントを同時生成
- 複数のテストファイルを同時生成

### 並列化すべきでないタスク
- DBマイグレーション（順次依存）
- 複雑なビジネスロジック（論理が連鎖）
- 前のWorkerの結果に依存する実装

## 実行手順

### Step 1: Lead Agentでタスク分解
ターミナル1で:
「Issue #〇〇を読んでタスクを分解し、
 progress.mdのCurrent Sprintに記録して、
 並列化できるタスクを教えて」

### Step 2: progress.mdを確認して担当を割り当て
Agent Assignmentテーブルを更新する

### Step 3: 各Workerを起動して実装
ターミナル2（Backend）:
「progress.mdのBackendタスクを実装して。
 backend/CLAUDE.mdのルールに従って。」

ターミナル3（Frontend）:
「progress.mdのFrontendタスクを実装して。
 frontend/CLAUDE.mdのルールに従って。」

### Step 4: QA Agentでレビュー
ターミナル4:
「実装されたコードをレビューして。
 .claude/memory.mdの技術的負債も考慮して。
 問題があればprogress.mdのBlockersに追記して。」

### Step 5: マージ
問題なければfeatureブランチをPRでマージ

## エージェント間の通信
- progress.mdを共有ファイルとして使用
- 各エージェントはprogress.mdを読み書きして状態を共有
- ブロッカーはBlockersセクションに記載
