import { Router, type Request, type Response } from "express";
import { ZodError } from "zod";
import type { TagService } from "../service/tag-service.js";

function getOwnerId(req: Request): string | null {
  const header = req.header("X-Owner-Id");
  if (!header || header.trim() === "") return null;
  return header.trim();
}

function badValidation(res: Response, err: ZodError) {
  res.status(400).json({
    error: "validation_error",
    details: err.issues.map((i) => ({ path: i.path, message: i.message })),
  });
}

export function createTagsRouter(service: TagService): Router {
  const router = Router();

  router.post("/", async (req, res, next) => {
    const ownerId = getOwnerId(req);
    if (!ownerId) {
      res.status(401).json({ error: "missing_owner" });
      return;
    }
    try {
      const tag = await service.create(ownerId, req.body);
      res.status(201).json(tag);
    } catch (err) {
      if (err instanceof ZodError) return badValidation(res, err);
      next(err);
    }
  });

  router.get("/:id", async (req, res, next) => {
    try {
      const tag = await service.findById(req.params.id);
      if (!tag) {
        res.status(404).json({ error: "not_found" });
        return;
      }
      res.json(tag);
    } catch (err) {
      next(err);
    }
  });

  router.patch("/:id", async (req, res, next) => {
    try {
      const tag = await service.update(req.params.id, req.body);
      if (!tag) {
        res.status(404).json({ error: "not_found" });
        return;
      }
      res.json(tag);
    } catch (err) {
      if (err instanceof ZodError) return badValidation(res, err);
      next(err);
    }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const ok = await service.delete(req.params.id);
      if (!ok) {
        res.status(404).json({ error: "not_found" });
        return;
      }
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
