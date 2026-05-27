import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // 共有 Postgres を deleteMany でクリーンアップするため、
    // テストファイルの並列実行を抑止して競合を回避する。
    fileParallelism: false,
  },
});
