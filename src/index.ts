// task-mesh-tag-mvp entry point
// 検証用 dummy リポジトリ。タグ機能の実装は AI コーディングツールに任せる前提で
// 骨格だけ提供する。

import express, { type Express } from "express";
import { PrismaClient } from "@prisma/client";
import { TagRepository } from "./repository/tag-repository.js";
import { TagService } from "./service/tag-service.js";
import { createTagsRouter } from "./api/tags.js";
import { createTagsStatsRouter } from "./api/tags-stats.js";

export type AppDeps = {
  prisma: PrismaClient;
};

export function createApp(deps: AppDeps = { prisma: new PrismaClient() }): Express {
  const app = express();
  app.use(express.json());

  app.get("/healthz", (_req, res) => {
    res.json({ status: "ok", repo: "task-mesh-tag-mvp" });
  });

  const tagRepository = new TagRepository(deps.prisma);
  const tagService = new TagService(tagRepository);
  // /tags/stats を /tags/:id より先にマウントしてルート競合を回避する
  app.use("/tags", createTagsStatsRouter(tagRepository));
  app.use("/tags", createTagsRouter(tagService));

  return app;
}

const PORT = Number(process.env.PORT ?? 3000);

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`task-mesh-tag-mvp listening on http://localhost:${PORT}`);
  });
}
