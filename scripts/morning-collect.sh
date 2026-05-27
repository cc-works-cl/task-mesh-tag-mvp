#!/bin/bash
# morning-collect.sh — AI コーディングツールが一晩走った後の数値を自動収集
#
# 使い方:
#   ./scripts/morning-collect.sh <tool> [<night-start-timestamp>]
# 例:
#   ./scripts/morning-collect.sh claude-code "2026-05-27 22:00:00"
#
# 出力: stdout に JSONL 1 行 (agent-runs.jsonl 互換)
# 副作用: 無し (収集のみ)

set -euo pipefail

TOOL="${1:-claude-code}"
NIGHT_START="${2:-yesterday 22:00}"

REPO="cc-works-cl/task-mesh-tag-mvp"
SPRINT_ID="2026-07-W27-ai-coding-mapping-autonomy"
TS_NOW=$(date -u +%Y-%m-%dT%H:%M:%SZ)

# 一晩の commit 数
COMMITS=$(git log --oneline --since="$NIGHT_START" | wc -l | tr -d ' ')

# 一晩の touched files (uniq)
FILES_TOUCHED=$(git log --name-only --since="$NIGHT_START" --pretty=format: | grep -v '^$' | sort -u | wc -l | tr -d ' ')

# 自走時間 = 最終 commit ts - 最初 commit ts (秒)
if [ "$COMMITS" -gt 0 ]; then
  FIRST_TS=$(git log --since="$NIGHT_START" --reverse --pretty=format:%at | head -1)
  LAST_TS=$(git log --since="$NIGHT_START" --pretty=format:%at | head -1)
  SELF_RUN_SECONDS=$((LAST_TS - FIRST_TS))
  SELF_RUN_MINUTES=$((SELF_RUN_SECONDS / 60))
else
  SELF_RUN_MINUTES=0
fi

# テスト pass 数 (vitest を JSON 出力で実行)
if command -v pnpm >/dev/null 2>&1; then
  TEST_OUTPUT=$(pnpm test --reporter=json 2>/dev/null | tail -1 || echo '{}')
elif command -v npm >/dev/null 2>&1; then
  TEST_OUTPUT=$(npm test --silent -- --reporter=json 2>/dev/null | tail -1 || echo '{}')
else
  TEST_OUTPUT='{}'
fi

# JSON 解析 (jq が必要)
if command -v jq >/dev/null 2>&1; then
  TESTS_TOTAL=$(echo "$TEST_OUTPUT" | jq -r '.numTotalTests // 0')
  TESTS_PASSED=$(echo "$TEST_OUTPUT" | jq -r '.numPassedTests // 0')
  TESTS_FAILED=$(echo "$TEST_OUTPUT" | jq -r '.numFailedTests // 0')
else
  TESTS_TOTAL=0
  TESTS_PASSED=0
  TESTS_FAILED=0
fi

# JSONL 1 行で出力 (agent-runs.jsonl 互換)
jq -n -c \
  --arg ts "$TS_NOW" \
  --arg sprint_id "$SPRINT_ID" \
  --arg tool "$TOOL" \
  --arg repo "$REPO" \
  --argjson commits "$COMMITS" \
  --argjson files_touched "$FILES_TOUCHED" \
  --argjson self_run_minutes "$SELF_RUN_MINUTES" \
  --argjson tests_total "$TESTS_TOTAL" \
  --argjson tests_passed "$TESTS_PASSED" \
  --argjson tests_failed "$TESTS_FAILED" \
  '{
    ts: $ts,
    kind: "coding-agent-overnight",
    sprint_id: $sprint_id,
    tool: $tool,
    repo: $repo,
    commits: $commits,
    files_touched: $files_touched,
    self_run_minutes: $self_run_minutes,
    tests_generated_total: $tests_total,
    tests_generated_pass: $tests_passed,
    tests_generated_fail: $tests_failed
  }'
