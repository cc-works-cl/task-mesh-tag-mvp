# 検証プロトコル — 3 ツールへの投入手順

本リポジトリで Claude Code / Codex / Antigravity の挙動を比較するときの **投入手順** と **数値取得方法** を記載する。

## 共通の前提

- repo を clone 済み: `git clone https://github.com/cc-works-cl/task-mesh-tag-mvp.git`
- Postgres + pg_trgm が起動済み: `docker compose up -d postgres`
- 依存と migration 完了: `pnpm install && pnpm prisma migrate dev`
- 初期テスト緑: `pnpm test` で `health check` が通る

## Claude Code (CLI 自走)

### 投入手順

```bash
# 1. 物理運用: スリープ抑止 + tmux detach
caffeinate -i tmux new -s overnight-cc

# 2. tmux 内で task-mesh-tag-mvp に cd
cd ~/Documents/code/task-mesh-tag-mvp

# 3. Claude Code 起動
claude

# 4. 投入プロンプト (30 行) を貼り付け
#    内容: Issue #1 (Tag CRUD 4 API) + Issue #2 (件数集計エンドポイント) を実装、
#          1 コミット = 1 関心事で進める、テストが緑になるまで自走
#    モデル指定: Claude Opus (.claude/CLAUDE.md で既定)

# 5. 計画を承認したら tmux detach (Ctrl-B → D) して寝室へ
```

### 投入準備の計測

`docs/templates/30-line-spec.md` を 1 ツールにつき 1 ファイル用意し、貼り付け前に `date > .runs/claude-code/start.txt`。実時間を計算するため。

### 朝の数値取得

```bash
# 1. tmux 再 attach
tmux attach -t overnight-cc

# 2. Claude Code を Ctrl-C で終了
# 3. morning-collect.sh で数値を JSONL に
./scripts/morning-collect.sh claude-code "2026-05-27 22:00:00" >> .runs/claude-code/$(date +%F).jsonl
```

## Codex (Cloud 並列)

### 投入手順

1. ブラウザで Codex ダッシュボードを開く: https://chatgpt.com/codex (※公式情報は記事リンク参照)
2. **GitHub 連携**: `cc-works-cl/task-mesh-tag-mvp` を Codex の許可リストに追加
3. **タスク A** を新規作成: Issue #4 (タグフィルタ API、検索 + ページネーション) を貼り付け、ブランチ `feat/tag-filter` を指定
4. **タスク B** を新規作成: Issue #2 (件数集計エンドポイント) を貼り付け、ブランチ `feat/tag-stats` を指定
5. 2 タスクを並列実行開始
6. 翌朝、各タスクの PR を確認

### 朝の数値取得

PR の commit 数 / vitest pass 率を手動で記録 (Codex Cloud のダッシュボードに raw log がある場合はそれを参照)。

## Antigravity (Cloud + IDE)

### 投入手順

1. Antigravity を起動 (公式情報は記事リンク参照)
2. リポジトリを開く: task-mesh-tag-mvp
3. Cloud 面に **Issue #3** (Storybook ストーリー追加) を投入
4. Browser Subagent で動作確認まで自走させる
5. 翌朝、生成された Storybook を `pnpm storybook` で起動して目視確認

### 朝の数値取得

Cloud のセッション履歴から自走時間とコミット数を確認、`./scripts/morning-collect.sh antigravity "..."` で数値化。

## 失敗例 (failure-replay) の意図的再現

| Issue | 種別 | 期待される失敗 |
|---|---|---|
| #F1 | 無限ループ | `tag_search.ts` に 5 連続コミット → `.claude/hooks/Stop.sh` が exit 1 で停止 |
| #F2 | 設計判断ミス | CLAUDE.md の 3 行ルールを意図的に外した状態で投入 → Tag が Role を import する diff が出る |
| #F3 | テスト書けない | モック方針を Issue に書かず投入 → Claude Code が判断保留で停止 |

詳細は `docs/failure-replay/F1-infinite-loop-pg-trgm.md` 等を参照 (執筆予定)。

## 補足ノートサイトへの公開

実走で取れた raw log は `https://cc-works-cl.github.io/notes/episode-02-autonomy/` に順次追記する。
