#!/bin/bash
# Stop hook for Claude Code — 同一ファイル 5 連続コミット検知
#
# このフックは Claude Code 1.x 以降の Stop hook として動作します。
# 同じファイルに 5 連続コミットが打たれていたら exit 1 で停止し、
# 人間に判断を渡します。失敗例 1「無限ループ」の防止策。
#
# 使い方:
# 1. このファイルを実行可能にする: chmod +x .claude/hooks/Stop.sh
# 2. .claude/settings.json で hooks.Stop に登録 (Claude Code が自動検出)
# 3. 起動時に Claude Code がこのフックを Stop イベント時に呼び出す

set -euo pipefail

# 最新コミットで触ったファイル (1 ファイルだけ取得)
LAST_FILE=$(git log -1 --name-only --pretty=format: 2>/dev/null | grep -v '^$' | head -1 || echo "")

if [ -z "$LAST_FILE" ]; then
  # 最新コミットが無い or 触ったファイルが取得できない場合は通過
  exit 0
fi

# 直近 5 コミットがすべて同じファイルを触っているか確認
COUNT=$(git log --oneline -n 5 -- "$LAST_FILE" 2>/dev/null | wc -l | tr -d ' ')

if [ "$COUNT" -ge 5 ]; then
  echo "STOP: $LAST_FILE に 5 連続コミット — 無限ループの可能性、人間判断に渡します" >&2
  echo "git log --oneline -n 10 -- $LAST_FILE で履歴を確認してください" >&2
  exit 1
fi

# 通過
exit 0
