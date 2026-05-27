import { Prisma, type PrismaClient, type Tag } from "@prisma/client";

export type CreateTagInput = {
  name: string;
  description?: string | null;
  scope?: string;
  ownerId: string;
};

export type UpdateTagInput = {
  name?: string;
  description?: string | null;
  scope?: string;
};

export class TagRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(input: CreateTagInput): Promise<Tag> {
    return this.prisma.tag.create({
      data: {
        name: input.name,
        description: input.description ?? null,
        scope: input.scope ?? "public",
        ownerId: input.ownerId,
      },
    });
  }

  findById(id: string): Promise<Tag | null> {
    return this.prisma.tag.findUnique({ where: { id } });
  }

  async update(id: string, patch: UpdateTagInput): Promise<Tag | null> {
    try {
      return await this.prisma.tag.update({ where: { id }, data: patch });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        return null;
      }
      throw err;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      await this.prisma.tag.delete({ where: { id } });
      return true;
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2025"
      ) {
        return false;
      }
      throw err;
    }
  }

  countAll(): Promise<number> {
    return this.prisma.tag.count();
  }

  async groupByOwner(): Promise<Array<{ ownerId: string; count: number }>> {
    const rows = await this.prisma.tag.groupBy({
      by: ["ownerId"],
      _count: { _all: true },
    });
    return rows.map((r) => ({ ownerId: r.ownerId, count: r._count._all }));
  }
}
