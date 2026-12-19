---
name: implement-issue
description: habit-tracker の GitHub Issue を、要件確認 → ブランチ作成 → 実装 → テスト・lint → 設計書更新 → PR 作成まで、このリポジトリの開発フローどおりに進める。「Issue #〇〇を実装して」「#〇〇 対応して」「この Issue やって」と言われたとき、または Issue 番号を渡されて実装を求められたときに使う。
argument-hint: "<issue番号>"
---

# Issue 実装フロー

対象 Issue: `$ARGUMENTS`（番号がなければユーザーに聞く）

各ステップを飛ばさないこと。止まる条件に当たったら、その場でユーザーに報告して指示を待つ。

## 1. 前提確認

```bash
git status --short          # 未コミットの変更があれば止まって確認
git checkout main && git pull
```

`.claude/memory.md` を読む（設計判断・技術的負債・変更禁止事項）。
`.claude/progress.md` の Current Sprint / Blockers に、この Issue に関係する記述がないか確認する。

## 2. 要件を読む

```bash
gh issue view <番号> --comments
```

確認すること:
- **受け入れ条件（AC）** と **スコープ外**
- **設計** セクション（HLD・変更ファイル一覧・API・DB スキーマ）。コメント側に書かれていることもある
- ラベル（feature / bug / refactor / documentation）

**止まる条件**: 次のどれかに当てはまるのに、Issue に設計が書かれていないとき。
- 新しい API エンドポイント
- DB スキーマの変更
- 複数コンポーネントにまたがる変更

この場合は実装に入らない。設計案（HLD・変更ファイル・API・スキーマ）を作ってユーザーに提示し、Issue に書くかどうか確認する。
軽微な修正（UI の微調整・文言・影響範囲が明確なバグ修正・テスト追加）なら設計なしで進めてよい。

## 3. ブランチを作る

| Issue の種類 | ブランチ | コミット type |
|---|---|---|
| 新機能 | `feature/issue-<番号>-<概要>` | feat |
| バグ | `fix/issue-<番号>-<概要>` | fix |
| リファクタリング | `refactor/issue-<番号>-<概要>` | refactor |
| ドキュメント | `docs/issue-<番号>-<概要>` | docs |

`<概要>` は英小文字のケバブケース。`auto-pr.yml` がブランチ名から PR タイトルを作るので、この形式を崩さない。

## 4. 関連する設計書とルールを読む

変更する範囲に応じて読む:

| 触る範囲 | 読むもの |
|---|---|
| backend/ | `backend/CLAUDE.md` |
| frontend/ | `frontend/CLAUDE.md` |
| エンドポイントの追加・変更 | `docs/api.md` |
| `models.py`・マイグレーション | `docs/database.md` |
| 複数レイヤーにまたがる・AI コンテキスト | `docs/architecture.md`、ルート CLAUDE.md の AI Context Engineering Rules |

## 5. 実装

- ルート CLAUDE.md と、該当する backend/frontend の CLAUDE.md のルールに従う
- DB スキーマ変更は Alembic のみ（`alembic revision --autogenerate -m "..."`、生成されたファイルを必ず読んで確認する）
- テストを書く（`docs/development.md` の Test coverage requirements）
  - 新しいエンドポイント: 正常系 1 つ以上、異常系 1 つ以上
  - ドメインロジック・状態遷移: `backend/tests/domain/`
  - ロジックのあるコンポーネント: `frontend/tests/`

## 6. 検証（全部通るまで次に進まない）

backend を触った場合:
```bash
cd backend && source venv/bin/activate && flake8 . && pytest
```

frontend を触った場合:
```bash
cd frontend && npm run type-check && npm test -- --watchAll=false
```

失敗したら直して再実行する。直せない失敗はそのまま出力を添えて報告する。

## 7. 設計書を更新する

- エンドポイントを追加・変更した → `docs/api.md`
- `models.py` を変えた・マイグレーションを足した → `docs/database.md`
- 構成や設計判断が変わった → `docs/architecture.md`
- セットアップ手順・環境変数が変わった → `README.md`、`.env.example`

設計書は英語で書く。

## 8. コミット

Conventional Commits 形式で、末尾に Issue 番号を付ける（既存の履歴に合わせる）:

```
feat: add weekly streak counter - Issue #<番号>
```

`.env` 系ファイル・`.coverage` が含まれていないことを `git status` で確認してからコミットする。

## 9. push と PR

push の前に、変更の要約（変更ファイル・テスト結果・マイグレーションの有無）をユーザーに見せて確認を取る。

```bash
git push -u origin <ブランチ>
```

push すると `auto-pr.yml` が PR を自動で作る。数十秒待ってから:

```bash
gh pr view --json number,url,body
```

自動生成された本文を `.github/PULL_REQUEST_TEMPLATE.md` の形に整えて `gh pr edit --body` で上書きする:
- `closes #<番号>` を必ず入れる
- 変更の種類・影響範囲・テスト・設計書の更新のチェックボックスを実態どおりに埋める
- レビュー観点を書く

PR が見つからない（ワークフローが失敗した）ときは `gh pr create` で作る。

**マージはしない**（手動マージがこのリポジトリの方針）。

## 10. 完了報告

ユーザーに伝えること:
- PR の URL と CI の状態（`gh pr checks`）
- 受け入れ条件ごとに、満たしたかどうか
- マイグレーションを含む場合: **マージ後に Supabase に対して手動で `alembic upgrade head` を実行する必要がある**（Vercel のデプロイでは実行されない）
- 対応中に見つけた技術的負債があれば `.claude/memory.md` の Known Technical Debt に追記する
- `.claude/progress.md` の Backlog にこの Issue の項目があれば Completed に移す
