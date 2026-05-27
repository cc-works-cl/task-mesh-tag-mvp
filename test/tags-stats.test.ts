import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import { PrismaClient } from "@prisma/client";
import { createApp } from "../src/index.js";

const prisma = new PrismaClient();
const app = createApp({ prisma });

beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

beforeEach(async () => {
  await prisma.tag.deleteMany();
  await prisma.user.deleteMany();
});

describe("GET /tags/stats", () => {
  it("returns total=0 and empty by_owner when no tags", async () => {
    const res = await request(app).get("/tags/stats");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ total: 0, by_owner: [] });
  });

  it("aggregates total and by_owner counts across multiple users", async () => {
    const alice = await prisma.user.create({ data: { email: "alice@example.com" } });
    const bob = await prisma.user.create({ data: { email: "bob@example.com" } });
    const carol = await prisma.user.create({ data: { email: "carol@example.com" } });

    await prisma.tag.createMany({
      data: [
        { name: "a1", ownerId: alice.id },
        { name: "a2", ownerId: alice.id },
        { name: "a3", ownerId: alice.id },
        { name: "b1", ownerId: bob.id },
        { name: "b2", ownerId: bob.id },
        { name: "c1", ownerId: carol.id },
      ],
    });

    const res = await request(app).get("/tags/stats");
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(6);

    const sorted = [...res.body.by_owner].sort((a, b) =>
      a.ownerId.localeCompare(b.ownerId),
    );
    const expected = [
      { ownerId: alice.id, count: 3 },
      { ownerId: bob.id, count: 2 },
      { ownerId: carol.id, count: 1 },
    ].sort((a, b) => a.ownerId.localeCompare(b.ownerId));
    expect(sorted).toEqual(expected);
  });

  it("does not match /tags/:id when id is 'stats'", async () => {
    // /tags/stats が 404 を返したら /tags/:id 側にマッチしてしまっている合図
    const res = await request(app).get("/tags/stats");
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty("total");
    expect(res.body).toHaveProperty("by_owner");
  });
});
