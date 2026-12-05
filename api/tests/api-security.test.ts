import request from "supertest";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { ACCESS_COOKIE_NAME, signAccessToken } from "../src/utils/jwt.js";

beforeAll(() => {
  process.env.NODE_ENV = "test";
  process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/alphacut_test";
  process.env.JWT_ACCESS_SECRET = "a".repeat(64);
  process.env.JWT_REFRESH_SECRET = "b".repeat(64);
  process.env.CSRF_SECRET = "c".repeat(64);
  process.env.GOOGLE_CLIENT_ID = "test-google-client";
  process.env.GOOGLE_CLIENT_SECRET = "test-google-secret";
  process.env.GOOGLE_REDIRECT_URI = "http://localhost:4000/api/auth/google/callback";
  process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
  process.env.CLOUDINARY_API_KEY = "test-key";
  process.env.CLOUDINARY_API_SECRET = "test-secret";
  process.env.RESEND_API_KEY = "re_test_123";
  process.env.RESEND_FROM_EMAIL = "noreply@alpha-cut.com";
  process.env.TELEGRAM_BOT_TOKEN = "123456:TEST_BOT_TOKEN";
  process.env.TELEGRAM_BOT_USERNAME = "alpha_cut_bot";
  process.env.TELEGRAM_WEBHOOK_SECRET = "webhook_secret_123456";
  process.env.TELEGRAM_ADMIN_CHAT_ID = "-100123456";
  process.env.ADMIN_EMAILS = "aymenmubarek10@gmail.com,amifta@gmail.com";
});

describe("API security & validation boundaries", () => {
  it("returns structured discovery JSON on GET / with request_id and zero internal leaks", async () => {
    const app = createApp();
    const res = await request(app).get("/");
    expect(res.status).toBe(200);
    expect(res.headers["content-type"]).toContain("application/json");
    expect(res.headers["x-request-id"]).toMatch(/^req_[a-f0-9]{16}$/);
    expect(res.body).toMatchObject({
      ok: true,
      status: "success",
      data: {
        service: "AlphaCut API",
        version: "1.0.0",
      },
      links: {
        self: expect.any(String),
        health: expect.stringContaining("/api/health"),
        website: expect.any(String),
      },
      meta: {
        request_id: res.headers["x-request-id"],
        timestamp: expect.any(String),
      },
    });
    expect(res.body.data.environment).toBeUndefined();
  });

  it("includes standard error envelope and request_id on 404 responses", async () => {
    const app = createApp();
    const res = await request(app).get("/nonexistent-route");
    expect(res.status).toBe(404);
    expect(res.body.ok).toBe(false);
    expect(res.body.status).toBe("error");
    expect(res.body.error.code).toBe("NOT_FOUND");
    expect(res.body.meta.request_id).toMatch(/^req_[a-f0-9]{16}$/);
  });

  it("reports 503 on /api/health when MongoDB is disconnected", async () => {
    const app = createApp();
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(503);
    expect(res.body.database).toBe("disconnected");
  });

  it("rejects unauthenticated requests to protected endpoints", async () => {
    const app = createApp();
    const res = await request(app).get("/api/proposals");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("blocks client role from /api/admin endpoints with 403 FORBIDDEN", async () => {
    const app = createApp();
    const clientToken = signAccessToken({
      userId: "507f1f77bcf86cd799439011",
      email: "client@example.com",
      role: "client",
    });

    const res = await request(app)
      .get("/api/admin/analytics")
      .set("Cookie", [`${ACCESS_COOKIE_NAME}=${clientToken}`]);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("FORBIDDEN");
  });

  it("enforces CSRF validation on cookie-authenticated mutations", async () => {
    const app = createApp();
    const adminToken = signAccessToken({
      userId: "507f1f77bcf86cd799439011",
      email: "aymenmubarek10@gmail.com",
      role: "super_admin",
    });

    const res = await request(app)
      .post("/api/proposals")
      .set("Cookie", [`${ACCESS_COOKIE_NAME}=${adminToken}`])
      .send({});

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("CSRF_INVALID");
  });

  it("validates register payload with Zod and returns 400 VALIDATION_ERROR", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "A", email: "not-an-email", password: "123" });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("rejects Telegram webhook calls without matching secret token", async () => {
    const app = createApp();
    const res = await request(app)
      .post("/api/telegram/webhook")
      .set("x-telegram-bot-api-secret-token", "wrong-secret")
      .send({});

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("INVALID_WEBHOOK_SECRET");
  });
});
