import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import request from "supertest";
import { PrismaClient } from "@prisma/client";
import { createApp } from "../src/index.js";

const prisma = new PrismaClient();
const app = createApp({ prisma });

async function seedUser(email = `u-${Date.now()}-${Math.random()}@example.com`) {
  return prisma.user.create({ data: { email } });
}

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

describe("POST /tags", () => {
  it("creates a tag and returns 201", async () => {
    const owner = await seedUser();
    const res = await request(app)
      .post("/tags")
      .set("X-Owner-Id", owner.id)
      .send({ name: "work", description: "仕事", scope: "private" });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      name: "work",
      description: "仕事",
      scope: "private",
      ownerId: owner.id,
    });
    expect(typeof res.body.id).toBe("string");
  });

  it("defaults scope to public when omitted", async () => {
    const owner = await seedUser();
    const res = await request(app)
      .post("/tags")
      .set("X-Owner-Id", owner.id)
      .send({ name: "casual" });

    expect(res.status).toBe(201);
    expect(res.body.scope).toBe("public");
    expect(res.body.description).toBeNull();
  });

  it("returns 401 when X-Owner-Id is missing", async () => {
    const res = await request(app).post("/tags").send({ name: "x" });
    expect(res.status).toBe(401);
  });

  it("returns 400 when name is empty", async () => {
    const owner = await seedUser();
    const res = await request(app)
      .post("/tags")
      .set("X-Owner-Id", owner.id)
      .send({ name: "" });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe("validation_error");
  });

  it("returns 400 when name exceeds 60 chars", async () => {
    const owner = await seedUser();
    const res = await request(app)
      .post("/tags")
      .set("X-Owner-Id", owner.id)
      .send({ name: "a".repeat(61) });
    expect(res.status).toBe(400);
  });
});

describe("GET /tags/:id", () => {
  it("returns the tag", async () => {
    const owner = await seedUser();
    const created = await prisma.tag.create({
      data: { name: "ops", ownerId: owner.id },
    });

    const res = await request(app).get(`/tags/${created.id}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(created.id);
    expect(res.body.name).toBe("ops");
  });

  it("returns 404 for unknown id", async () => {
    const res = await request(app).get("/tags/clxxxxxxxxxxxxxxxxxxxxxxx");
    expect(res.status).toBe(404);
  });
});

describe("PATCH /tags/:id", () => {
  it("updates name and description", async () => {
    const owner = await seedUser();
    const created = await prisma.tag.create({
      data: { name: "tmp", ownerId: owner.id },
    });

    const res = await request(app)
      .patch(`/tags/${created.id}`)
      .send({ name: "renamed", description: "更新済" });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe("renamed");
    expect(res.body.description).toBe("更新済");
  });

  it("returns 404 for unknown id", async () => {
    const res = await request(app)
      .patch("/tags/clxxxxxxxxxxxxxxxxxxxxxxx")
      .send({ name: "x" });
    expect(res.status).toBe(404);
  });

  it("returns 400 for invalid payload", async () => {
    const owner = await seedUser();
    const created = await prisma.tag.create({
      data: { name: "tmp", ownerId: owner.id },
    });
    const res = await request(app)
      .patch(`/tags/${created.id}`)
      .send({ name: "" });
    expect(res.status).toBe(400);
  });
});

describe("DELETE /tags/:id", () => {
  it("deletes the tag and returns 204", async () => {
    const owner = await seedUser();
    const created = await prisma.tag.create({
      data: { name: "gone", ownerId: owner.id },
    });

    const res = await request(app).delete(`/tags/${created.id}`);
    expect(res.status).toBe(204);
    const after = await prisma.tag.findUnique({ where: { id: created.id } });
    expect(after).toBeNull();
  });

  it("returns 404 for unknown id", async () => {
    const res = await request(app).delete("/tags/clxxxxxxxxxxxxxxxxxxxxxxx");
    expect(res.status).toBe(404);
  });
});
