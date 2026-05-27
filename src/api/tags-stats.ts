import { Router } from "express";
import type { TagRepository } from "../repository/tag-repository.js";

export function createTagsStatsRouter(repo: TagRepository): Router {
  const router = Router();

  router.get("/stats", async (_req, res, next) => {
    try {
      const [total, byOwner] = await Promise.all([
        repo.countAll(),
        repo.groupByOwner(),
      ]);
      res.json({ total, by_owner: byOwner });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
