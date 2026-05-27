# 依存ライブラリ allowlist

AI コーディングツールが本リポジトリに新規依存を勝手に追加しないように、許可リストを明示する。

## 許可されている依存

### Production (`dependencies`)

- `@prisma/client` — ORM
- `express` — HTTP サーバ
- `zod` — 入力検証

### Development (`devDependencies`)

- `@types/express`, `@types/node`, `@types/supertest`
- `prisma` — schema 管理
- `supertest` — HTTP テスト
- `tsx` — TypeScript ランタイム (dev)
- `typescript`
- `vitest` — テストランナー

## 禁止されている依存

以下は本プロジェクトの構成 (Postgres + Prisma) と合わないため、AI コーディングツールが提案しても追加禁止:

- `firebase-admin`, `@google/generative-ai` (Google 系: 本プロジェクトは Postgres + Prisma)
- `mongoose` (NoSQL: 本プロジェクトは Postgres)
- `sequelize`, `typeorm`, `drizzle-orm` (Prisma と競合)
- `dayjs` (`date-fns` または素の `Date` で十分)
- `lodash` (ES 標準ライブラリで代替可)
- `axios` (素の `fetch` で代替可)
- `moment` (deprecated 推奨)

## 新規依存を追加する場合

1. CLAUDE.md の依存追加ルールに従い、**独立コミット** で追加 (`chore: add <package> for <理由>`)
2. 朝確認チェックリストの 1 項目目 (依存ライブラリの追加) で人間レビュー
3. 本ファイルにも追加して allowlist を更新
