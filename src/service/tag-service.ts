import { z } from "zod";
import type { Tag } from "@prisma/client";
import type { TagRepository } from "../repository/tag-repository.js";

export const createTagSchema = z.object({
  name: z.string().min(1).max(60),
  description: z.string().optional(),
  scope: z.string().min(1).optional(),
});

export const updateTagSchema = createTagSchema.partial();

export type CreateTagBody = z.infer<typeof createTagSchema>;
export type UpdateTagBody = z.infer<typeof updateTagSchema>;

export class TagService {
  constructor(private readonly repo: TagRepository) {}

  create(ownerId: string, raw: unknown): Promise<Tag> {
    const input = createTagSchema.parse(raw);
    return this.repo.create({ ...input, ownerId });
  }

  findById(id: string): Promise<Tag | null> {
    return this.repo.findById(id);
  }

  update(id: string, raw: unknown): Promise<Tag | null> {
    const patch = updateTagSchema.parse(raw);
    return this.repo.update(id, patch);
  }

  delete(id: string): Promise<boolean> {
    return this.repo.delete(id);
  }
}
