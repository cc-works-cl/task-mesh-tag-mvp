// task-mesh-tag-mvp entry point
// 検証用 dummy リポジトリ。タグ機能の実装は AI コーディングツールに任せる前提で
// 骨格だけ提供する。

import express, { type Express } from "express";

export function createApp(): Express {
  const app = express();
  app.use(express.json());

  app.get("/healthz", (_req, res) => {
    res.json({ status: "ok", repo: "task-mesh-tag-mvp" });
  });

  // タグ機能の API は AI コーディングツールに以下の Issue を投げて実装させる:
  // - #1 Tag CRUD 4 API
  // - #2 タグ件数集計エンドポイント
  // - #4 タグフィルタ API (検索 + ページネーション)
  //
  // 実装後、各ルータをここで mount する:
  // app.use("/tags", tagsRouter);
  // app.use("/tags/stats", tagsStatsRouter);

  return app;
}

const PORT = Number(process.env.PORT ?? 3000);

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`task-mesh-tag-mvp listening on http://localhost:${PORT}`);
  });
}
