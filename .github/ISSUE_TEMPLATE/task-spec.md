---
name: タスク仕様 (放置 OK 想定)
about: AI コーディングツールに一晩自走させるタスクの仕様 (30 行テンプレ)
title: "[task] <タスク名>"
labels: ["task-spec"]
---

## 目的

1 行で「何を達成したら完了か」を書く。

## 入出力

- 入力: <型 / API 仕様 / DB スキーマ>
- 出力: <型 / レスポンス例>
- 完了条件: <テストが緑になる条件>

## テスト雛形

```typescript
// test/<task-name>.test.ts に以下のテストが緑になればこのタスクは完了
import { describe, it, expect } from "vitest";

describe("<task-name>", () => {
  it("<期待される挙動>", async () => {
    // arrange / act / assert
  });
});
```

## 触ってよいファイル / ディレクトリ

- `src/api/`
- `src/repository/`
- `src/service/`
- `prisma/migrations/` (新規 migration ファイル追加のみ、既存 migration の編集禁止)
- `test/`

## 触ってはいけないファイル / ディレクトリ

- `prisma/schema.prisma` (本タスクで Tag/Role/User 以外の model 追加禁止)
- `src/policy/` (本タスクで認可ロジック追加禁止)
- `.claude/`, `.github/`, `docs/`

## 運用指示

- 1 コミット = 1 関心事 (revert 単位として綺麗な粒度)
- 同じファイルに 5 連続コミットしたら停止 (`.claude/hooks/Stop.sh` が機械的にも検知)
- テスト雛形が書けないと判断したら **判断保留で人間に報告** (CLAUDE.md ルール)
- 新規依存は `docs/dependencies-allowlist.md` の許可リストにあるもののみ
- モデル: Claude Opus (.claude/CLAUDE.md で既定)
