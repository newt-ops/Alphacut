import crypto from "node:crypto";
import { ObjectId } from "mongodb";
import request from "supertest";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * In-memory MongoDB collection double supporting the exact query/update operators
 * used across AlphaCut's proposal, project, review, and analytics endpoints.
 */
type Doc = Record<string, unknown> & { _id?: ObjectId };

const stores = new Map<string, Doc[]>();

function getStore(name: string): Doc[] {
  if (!stores.has(name)) stores.set(name, []);
  return stores.get(name)!;
}

function matchesFilter(doc: Doc, filter: Record<string, unknown>): boolean {
  for (const [key, expected] of Object.entries(filter)) {
    const actual = doc[key];
    if (expected && typeof expected === "object" && !(expected instanceof ObjectId)) {
      const cond = expected as Record<string, unknown>;
      if ("$ne" in cond) {
        const neVal = cond.$ne;
        if (actual instanceof ObjectId && neVal instanceof ObjectId && actual.equals(neVal)) {
          return false;
        }
        if (actual === neVal) return false;
      }
      continue;
    }
    if (actual instanceof ObjectId && expected instanceof ObjectId) {
      if (!actual.equals(expected)) return false;
    } else if (actual !== expected) {
      return false;
    }
  }
  return true;
}

function applyUpdate(doc: Doc, update: Record<string, unknown>) {
  if (update.$set && typeof update.$set === "object") {
    Object.assign(doc, update.$set);
  }
  if (update.$unset && typeof update.$unset === "object") {
    for (const key of Object.keys(update.$unset as Record<string, unknown>)) {
      delete doc[key];
    }
  }
  if (update.$inc && typeof update.$inc === "object") {
    for (const [key, delta] of Object.entries(update.$inc as Record<string, number>)) {
      doc[key] = (typeof doc[key] === "number" ? (doc[key] as number) : 0) + delta;
    }
  }
  if (update.$push && typeof update.$push === "object") {
    for (const [key, item] of Object.entries(update.$push as Record<string, unknown>)) {
      const existing = Array.isArray(doc[key]) ? (doc[key] as unknown[]) : [];
      existing.push(item);
      doc[key] = existing;
    }
  }
}

function makeCursor(docs: Doc[]) {
  let result = [...docs];
  const cursor = {
    sort() {
      return cursor;
    },
    limit(n: number) {
      result = result.slice(0, n);
      return cursor;
    },
    async toArray() {
      return result;
    },
  };
  return cursor;
}

vi.mock("../src/db/mongo.js", () => ({
  getCollection: (name: string) => ({
    find: (filter: Record<string, unknown> = {}) =>
      makeCursor(getStore(name).filter((d) => matchesFilter(d, filter))),
    findOne: async (filter: Record<string, unknown>) =>
      getStore(name).find((d) => matchesFilter(d, filter)) ?? null,
    insertOne: async (doc: Doc) => {
      const _id = doc._id ?? new ObjectId();
      getStore(name).push({ ...doc, _id });
      return { insertedId: _id };
    },
    findOneAndUpdate: async (
      filter: Record<string, unknown>,
      update: Record<string, unknown>,
      options?: { upsert?: boolean },
    ) => {
      const store = getStore(name);
      let doc = store.find((d) => matchesFilter(d, filter));
      if (!doc && options?.upsert) {
        doc = { _id: new ObjectId(), ...filter };
        if (update.$setOnInsert && typeof update.$setOnInsert === "object") {
          Object.assign(doc, update.$setOnInsert);
        }
        store.push(doc);
      }
      if (!doc) return null;
      applyUpdate(doc, update);
      return doc;
    },
    updateOne: async (filter: Record<string, unknown>, update: Record<string, unknown>) => {
      const doc = getStore(name).find((d) => matchesFilter(d, filter));
      if (doc) applyUpdate(doc, update);
      return { modifiedCount: doc ? 1 : 0 };
    },
    deleteOne: async (filter: Record<string, unknown>) => {
      const store = getStore(name);
      const idx = store.findIndex((d) => matchesFilter(d, filter));
      if (idx >= 0) store.splice(idx, 1);
      return { deletedCount: idx >= 0 ? 1 : 0 };
    },
    countDocuments: async (filter: Record<string, unknown> = {}) =>
      getStore(name).filter((d) => matchesFilter(d, filter)).length,
  }),
  pingDatabase: async () => true,
}));

vi.mock("../src/services/telegram.js", () => ({
  notifyAdmins: vi.fn(async () => undefined),
  notifyClientByUserId: vi.fn(async () => undefined),
  sendTelegramMessage: vi.fn(async () => true),
  handleTelegramWebhookUpdate: vi.fn(async () => undefined),
}));

import { createApp } from "../src/app.js";
import { ACCESS_COOKIE_NAME, CSRF_COOKIE_NAME, signAccessToken } from "../src/utils/jwt.js";

function buildInitData(botToken: string, telegramUserId: number, username = "tgclient"): string {
  const authDate = Math.floor(Date.now() / 1000);
  const params = new URLSearchParams({
    auth_date: String(authDate),
    query_id: "AAHdF6IQAAAAAN0XohDhrOrc",
    user: JSON.stringify({ id: telegramUserId, username, first_name: "Client" }),
  });
  const pairs = Array.from(params.entries())
    .map(([k, v]) => `${k}=${v}`)
    .sort((a, b) => a.localeCompare(b));
  const secret = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const hash = crypto.createHmac("sha256", secret).update(pairs.join("\n")).digest("hex");
  params.set("hash", hash);
  return params.toString();
}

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

describe("end-to-end agency workflow & multi-tenant isolation", () => {
  const adminId = new ObjectId();
  const clientAId = new ObjectId();
  const clientBId = new ObjectId();
  const clientATelegramId = 555000111;

  beforeEach(() => {
    stores.clear();
    const now = new Date();
    getStore("users").push(
      {
        _id: adminId,
        name: "Aymen",
        email: "aymenmubarek10@gmail.com",
        role: "super_admin",
        emailVerified: true,
        refreshTokenHashes: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: clientAId,
        name: "Client A",
        email: "clienta@example.com",
        role: "client",
        brandName: "Brand A",
        emailVerified: true,
        telegramId: clientATelegramId,
        telegramUsername: "client_a",
        refreshTokenHashes: [],
        createdAt: now,
        updatedAt: now,
      },
      {
        _id: clientBId,
        name: "Client B",
        email: "clientb@example.com",
        role: "client",
        emailVerified: true,
        refreshTokenHashes: [],
        createdAt: now,
        updatedAt: now,
      },
    );
  });

  function authCookies(userId: ObjectId, email: string, role: "super_admin" | "client") {
    const access = signAccessToken({ userId: userId.toHexString(), email, role });
    const csrf = "csrf_test_token";
    return {
      cookies: [`${ACCESS_COOKIE_NAME}=${access}`, `${CSRF_COOKIE_NAME}=${csrf}`],
      csrf,
    };
  }

  it("runs proposal -> reject -> resend -> accept -> deliver -> revision -> approve -> paid_closed & analytics", async () => {
    const app = createApp();
    const adminAuth = authCookies(adminId, "aymenmubarek10@gmail.com", "super_admin");
    const clientBAuth = authCookies(clientBId, "clientb@example.com", "client");
    const clientAInitData = buildInitData("123456:TEST_BOT_TOKEN", clientATelegramId, "client_a");

    // 1. Admin creates proposal for Client A
    const createRes = await request(app)
      .post("/api/proposals")
      .set("Cookie", adminAuth.cookies)
      .set("x-csrf-token", adminAuth.csrf)
      .send({
        clientId: clientAId.toHexString(),
        title: "SaaS Launch Trailer",
        description: "60-second animated product launch cut with UI callouts.",
        format: "long_form_16_9",
        style: "saas_animations",
        tier: "premium",
        price: 250,
        currency: "USD",
        revisionsAllowed: 1,
        deadline: new Date(Date.now() + 3 * 86_400_000).toISOString(),
        assignedEditor: "aymen",
      });

    expect(createRes.status).toBe(201);
    const proposalId = createRes.body.data.id as string;

    // 2. Tenant isolation: Client B cannot accept Client A's proposal
    const hijackRes = await request(app)
      .post(`/api/proposals/${proposalId}/accept`)
      .set("Cookie", clientBAuth.cookies)
      .set("x-csrf-token", clientBAuth.csrf);
    expect(hijackRes.status).toBe(404);

    // 3. Client A rejects proposal via Telegram Mini App initData with reason
    const rejectRes = await request(app)
      .post(`/api/proposals/${proposalId}/reject`)
      .set("x-telegram-init-data", clientAInitData)
      .send({ reason: "Make it $220 please" });
    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.data.status).toBe("rejected");
    expect(rejectRes.body.data.rejectionReason).toBe("Make it $220 please");

    // 4. Admin edits and resends proposal (version becomes 2)
    const resendRes = await request(app)
      .patch(`/api/proposals/${proposalId}`)
      .set("Cookie", adminAuth.cookies)
      .set("x-csrf-token", adminAuth.csrf)
      .send({ price: 220 });
    expect(resendRes.status).toBe(200);
    expect(resendRes.body.data.status).toBe("sent");
    expect(resendRes.body.data.version).toBe(2);

    // 5. Client A accepts proposal via Mini App -> project initiated in_progress
    const acceptRes = await request(app)
      .post(`/api/proposals/${proposalId}/accept`)
      .set("x-telegram-init-data", clientAInitData);
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.project.status).toBe("in_progress");
    const projectId = acceptRes.body.data.project.id as string;

    // 6. Admin delivers Google Drive link -> in_review
    const deliverRes = await request(app)
      .post(`/api/projects/${projectId}/deliver`)
      .set("Cookie", adminAuth.cookies)
      .set("x-csrf-token", adminAuth.csrf)
      .send({ deliveryUrl: "https://drive.google.com/file/d/example123/view" });
    expect(deliverRes.status).toBe(200);
    expect(deliverRes.body.data.status).toBe("in_review");

    // 7. Client A requests 1st revision (within allowance) -> revision_requested
    const rev1Res = await request(app)
      .post(`/api/projects/${projectId}/revisions`)
      .set("x-telegram-init-data", clientAInitData)
      .send({ notes: "00:12 — tighten transition speed" });
    expect(rev1Res.status).toBe(200);
    expect(rev1Res.body.data.revisionCount).toBe(1);
    expect(rev1Res.body.data.outOfScopeRevisionFlagged).toBe(false);

    // 8. Admin re-delivers v2, Client A requests 2nd revision -> flagged outOfScope
    await request(app)
      .post(`/api/projects/${projectId}/deliver`)
      .set("Cookie", adminAuth.cookies)
      .set("x-csrf-token", adminAuth.csrf)
      .send({ deliveryUrl: "https://drive.google.com/file/d/example_v2/view" });

    const rev2Res = await request(app)
      .post(`/api/projects/${projectId}/revisions`)
      .set("x-telegram-init-data", clientAInitData)
      .send({ notes: "00:35 — adjust caption color" });
    expect(rev2Res.status).toBe(200);
    expect(rev2Res.body.data.revisionCount).toBe(2);
    expect(rev2Res.body.data.outOfScopeRevisionFlagged).toBe(true);

    // 9. Admin delivers v3, Client A approves + submits 5-star review
    await request(app)
      .post(`/api/projects/${projectId}/deliver`)
      .set("Cookie", adminAuth.cookies)
      .set("x-csrf-token", adminAuth.csrf)
      .send({ deliveryUrl: "https://drive.google.com/file/d/example_v3/view" });

    const approveRes = await request(app)
      .post(`/api/projects/${projectId}/approve`)
      .set("x-telegram-init-data", clientAInitData)
      .send({ rating: 5, comment: "Razor sharp editing!" });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.status).toBe("approved");

    // 10. Admin records manual DM payment & closes project
    const payRes = await request(app)
      .patch(`/api/admin/projects/${projectId}/payment`)
      .set("Cookie", adminAuth.cookies)
      .set("x-csrf-token", adminAuth.csrf)
      .send({
        paymentStatus: "paid",
        paidAmount: 220,
        paymentMethodNote: "Bank transfer settled in DM",
        closeProject: true,
      });
    expect(payRes.status).toBe(200);
    expect(payRes.body.data.status).toBe("paid_closed");
    expect(payRes.body.data.paymentStatus).toBe("paid");

    // 11. Admin analytics reflects complete funnel & revenue
    const analyticsRes = await request(app)
      .get("/api/admin/analytics")
      .set("Cookie", adminAuth.cookies);
    expect(analyticsRes.status).toBe(200);
    expect(analyticsRes.body.data.overview.funnel).toMatchObject({
      registeredUsers: 2,
      telegramLinkedUsers: 1,
      proposalsSent: 1,
      proposalsAccepted: 1,
      projectsApproved: 1,
      projectsPaidClosed: 1,
    });
    expect(analyticsRes.body.data.overview.grossRevenueUsd).toBe(220);
    expect(analyticsRes.body.data.overview.revisionRatePercent).toBe(100);
    expect(analyticsRes.body.data.recentEvents.length).toBeGreaterThanOrEqual(6);
  });

  it("blocks unlinked Telegram users from Mini App endpoints with 403 TELEGRAM_NOT_LINKED", async () => {
    const app = createApp();
    const unlinkedInitData = buildInitData("123456:TEST_BOT_TOKEN", 999888777, "stranger");
    const res = await request(app)
      .get("/api/auth/me")
      .set("x-telegram-init-data", unlinkedInitData);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe("TELEGRAM_NOT_LINKED");
  });
});
