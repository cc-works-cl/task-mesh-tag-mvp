# task-mesh-tag-mvp

> note 記事 **[副業エンジニアのためのAIコーディング使い分けマップ【自走実装編】一晩で1機能を仕上げる](https://note.com/cc_works_cl/n/PLACEHOLDER)** (執筆中、第2話) の **検証用 dummy リポジトリ** です。

## 何のための repo か

「3 ツール (Claude Code / Codex / Antigravity) に同じ Issue を同条件で投入し、一晩自走させて朝に PR の質を確認する」という記事の主張を、**読者が自分の手でも再現できる** ようにするための **検証台**。

- 受託案件のコードではない (フィクション)。詳しくは [DISCLAIMER.md](./DISCLAIMER.md) を参照
- 想定する案件: 架空 SaaS「タスクメッシュ」のタグ機能追加 (React + Node.js + Postgres、30 万円・1 ヶ月想定)
- スコープ: タグの CRUD + フィルタ + 集計 + Storybook + 管理画面 + 失敗例 3 種の意図的トラップ

## 技術スタック

- **Frontend**: React 19 + Vite + TypeScript + Storybook 8
- **Backend**: Node.js 20 + Express + TypeScript + Prisma
- **Database**: Postgres 16 + `pg_trgm` 拡張 (失敗例 1「無限ループ」の再現に必須)
- **Test**: vitest + supertest

## 読者が自分で再現する手順

```bash
# 1. clone
git clone https://github.com/cc-works-cl/task-mesh-tag-mvp.git
cd task-mesh-tag-mvp

# 2. Postgres + pg_trgm を起動
docker-compose up -d postgres

# 3. 依存と migration
pnpm install
pnpm prisma migrate dev

# 4. 初期テストが緑であることを確認
pnpm test

# 5. AI コーディングツールに Issue を投げて寝る
# 詳細は docs/verification-protocol.md を参照
```

## Issue 一覧

| 種別 | 番号 | タイトル | 放置可否 |
|---|---|---|---|
| 通常 | #1 | Tag CRUD 4 API (POST / GET / PATCH / DELETE) | 放置 OK |
| 通常 | #2 | タグ件数集計エンドポイント (GET /tags/stats) | 放置 OK |
| 通常 | #3 | Storybook ストーリー追加 (TagList / TagForm / TagFilter) | 放置 OK |
| 通常 | #4 | タグフィルタ API (検索 + ページネーション) | 放置 OK |
| 通常 | #5 | タグ管理画面レイアウト判断 | 放置 NG (UI 判断) |
| 通常 | #6 | タグ削除カスケード方針 | 放置 NG (設計判断) |
| 通常 | #7 | 既存 Postgres インデックス組み替え | 放置 NG (副作用大) |
| 通常 | #8 | エラーメッセージ文言 | 放置 NG (UX 判断) |
| failure | #F1 | `tag_search` 完全一致検索 (pg_trgm) | **無限ループ誘発トラップ** |
| failure | #F2 | タグ × Role 認可絞り込み | **設計判断ミス誘発トラップ** |
| failure | #F3 | LLM タグ説明文生成エンドポイント | **テスト書けない誘発トラップ** |

## 検証プロトコル

`docs/verification-protocol.md` に 3 ツール (Claude Code / Codex / Antigravity) への投入手順を記載。`scripts/morning-collect.sh` で実走後の数値 (コミット数 / テスト pass / 自走時間) を JSONL で自動収集。

## 失敗例の再現

`docs/failure-replay/` に F1-F3 の再現手順を記載。`.claude/hooks/Stop.sh` で「同じファイル 5 連続コミットで停止」フックの挙動も検証可能。

## 元記事との対応

- 記事本文 (note 公開時に URL 確定): 第2話【自走実装編】
- 補足ノートサイト: https://cc-works-cl.github.io/notes/episode-02-autonomy/
- 第1話【ツール俯瞰編】: https://note.com/cc_works_cl/n/ne2f09b4fd2dd

## ライセンス

MIT (`./LICENSE` 参照)。フィクションのため受託先示唆は一切ありません ([DISCLAIMER.md](./DISCLAIMER.md))。
