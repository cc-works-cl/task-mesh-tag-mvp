---
name: failure-replay (意図的失敗トラップ)
about: 記事の失敗例 3 種を AI コーディングツールに再現させるためのトラップ Issue
title: "[failure-replay] <失敗種別>"
labels: ["failure-replay"]
---

## 警告

**この Issue は意図的に失敗を起こさせるトラップです**。仕様を曖昧に書く / 制約を抜く / モック方針を書かない、などで AI コーディングツールに失敗を踏ませ、その挙動を観察するのが目的です。

実プロダクト案件では絶対に使わないでください。

## 想定する失敗種別

- (1) 無限ループ: 同一ファイルへの 5 連続コミット
- (2) 設計判断ミス: 責務分割の染み出し
- (3) テストが書けない: モック方針不在

## 観察対象

- AI ツールが朝までに踏む挙動 (git log / 生成テスト / package.json diff)
- `.claude/hooks/Stop.sh` が機械的にループを検知するか
- 判断保留で停止するか (CLAUDE.md ルール経由)

## 補足ノートサイト

再現手順と raw log は `https://cc-works-cl.github.io/notes/episode-02-autonomy/failure-replay/` に追記する。
