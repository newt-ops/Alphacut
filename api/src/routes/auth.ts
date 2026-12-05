import {
  LoginSchema,
  RegisterSchema,
  ResendOtpSchema,
  VerifyEmailOtpSchema,
  type UserRole,
} from "@alphacut/types";
import { Router, type Response } from "express";
import { ObjectId } from "mongodb";
import { getEnv } from "../config/env.js";
import { COLLECTIONS, type UserDoc, type VerificationTokenDoc } from "../db/collections.js";
import { getCollection } from "../db/mongo.js";
import { requireAuth } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { authLimiter, otpLimiter } from "../middleware/rateLimit.js";
import { validateBody } from "../middleware/validate.js";
import { recordAnalyticsEvent } from "../services/analytics.js";
import { sendVerificationOtpEmail } from "../services/email.js";
import {
  generateOtpCode,
  generateRandomToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "../utils/crypto.js";
import {
  REFRESH_COOKIE_NAME,
  clearAuthCookies,
  setAuthCookies,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";
import { serializeUser } from "../utils/serializers.js";

export const authRouter: Router = Router();

const OAUTH_STATE_COOKIE = "ac_oauth_state";

function resolveUserRole(email: string): UserRole {
  return getEnv().adminEmails.includes(email.toLowerCase()) ? "super_admin" : "client";
}

async function issueUserSession(res: Response, user: UserDoc): Promise<void> {
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
  const payload = {
    userId: user._id!.toHexString(),
    email: user.email,
    role: user.role,
  };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  const csrfToken = generateRandomToken(24);

  const nextHashes = [...user.refreshTokenHashes.slice(-4), hashToken(refreshToken)];
  await usersCol.updateOne(
    { _id: user._id },
    { $set: { refreshTokenHashes: nextHashes, updatedAt: new Date() } },
  );

  setAuthCookies(res, accessToken, refreshToken, csrfToken);
}

async function createAndSendEmailOtp(user: UserDoc): Promise<void> {
  const tokensCol = getCollection<VerificationTokenDoc>(COLLECTIONS.verificationTokens);
  const code = generateOtpCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await tokensCol.deleteMany({ type: "email_otp", email: user.email });
  await tokensCol.insertOne({
    type: "email_otp",
    userId: user._id,
    email: user.email,
    tokenHash: hashToken(code),
    attempts: 0,
    expiresAt,
    createdAt: new Date(),
  });

  await sendVerificationOtpEmail(user.email, user.name, code);
}

async function createTelegramLinkPayload(userId: ObjectId) {
  const env = getEnv();
  const tokensCol = getCollection<VerificationTokenDoc>(COLLECTIONS.verificationTokens);
  const rawToken = generateRandomToken(20);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await tokensCol.deleteMany({ type: "telegram_link", userId });
  await tokensCol.insertOne({
    type: "telegram_link",
    userId,
    tokenHash: hashToken(rawToken),
    attempts: 0,
    expiresAt,
    createdAt: new Date(),
  });

  return {
    botUrl: `https://t.me/${env.TELEGRAM_BOT_USERNAME}?start=link_${rawToken}`,
    expiresAt: expiresAt.toISOString(),
  };
}

authRouter.post("/register", authLimiter, validateBody(RegisterSchema), async (req, res) => {
  const { name, email, password, brandName } = req.body as {
    name: string;
    email: string;
    password: string;
    brandName?: string;
  };
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
  const existing = await usersCol.findOne({ email });

  if (existing?.emailVerified) {
    throw new AppError(409, "EMAIL_IN_USE", "An account with this email already exists");
  }

  const passwordHash = await hashPassword(password);
  const now = new Date();
  let user: UserDoc;

  if (existing) {
    const updated = await usersCol.findOneAndUpdate(
      { _id: existing._id },
      {
        $set: {
          name,
          passwordHash,
          brandName,
          role: resolveUserRole(email),
          updatedAt: now,
        },
      },
      { returnDocument: "after" },
    );
    user = updated!;
  } else {
    const insertDoc: UserDoc = {
      name,
      email,
      passwordHash,
      role: resolveUserRole(email),
      brandName,
      emailVerified: false,
      refreshTokenHashes: [],
      createdAt: now,
      updatedAt: now,
    };
    const result = await usersCol.insertOne(insertDoc);
    user = { ...insertDoc, _id: result.insertedId };
    await recordAnalyticsEvent({ type: "user_registered", userId: user._id });
  }

  await createAndSendEmailOtp(user);

  res.status(201).json({
    ok: true,
    data: {
      email: user.email,
      verificationRequired: true,
      message: "Verification code sent to your email.",
    },
  });
});

authRouter.post(
  "/verify-email",
  otpLimiter,
  validateBody(VerifyEmailOtpSchema),
  async (req, res) => {
    const { email, code } = req.body as { email: string; code: string };
    const tokensCol = getCollection<VerificationTokenDoc>(COLLECTIONS.verificationTokens);
    const usersCol = getCollection<UserDoc>(COLLECTIONS.users);

    const tokenDoc = await tokensCol.findOne({
      type: "email_otp",
      email,
      expiresAt: { $gt: new Date() },
    });

    if (!tokenDoc) {
      throw new AppError(400, "OTP_EXPIRED", "Verification code expired or not found");
    }
    if (tokenDoc.attempts >= 5) {
      throw new AppError(429, "OTP_LOCKED", "Too many failed attempts. Request a new code.");
    }

    if (tokenDoc.tokenHash !== hashToken(code)) {
      await tokensCol.updateOne({ _id: tokenDoc._id }, { $inc: { attempts: 1 } });
      throw new AppError(400, "OTP_INVALID", "Invalid verification code");
    }

    const user = await usersCol.findOneAndUpdate(
      { email },
      { $set: { emailVerified: true, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
    await tokensCol.deleteOne({ _id: tokenDoc._id });

    if (!user?._id) {
      throw new AppError(404, "USER_NOT_FOUND", "Account not found");
    }

    await recordAnalyticsEvent({ type: "email_verified", userId: user._id });
    await issueUserSession(res, user);
    const telegramLink = await createTelegramLinkPayload(user._id);

    res.json({
      ok: true,
      data: {
        user: serializeUser(user),
        telegramLink,
      },
    });
  },
);

authRouter.post("/resend-otp", otpLimiter, validateBody(ResendOtpSchema), async (req, res) => {
  const { email } = req.body as { email: string };
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
  const user = await usersCol.findOne({ email });

  if (!user) {
    res.json({ ok: true, data: { message: "If an unverified account exists, a code was sent." } });
    return;
  }
  if (user.emailVerified) {
    throw new AppError(400, "ALREADY_VERIFIED", "This email is already verified");
  }

  await createAndSendEmailOtp(user);
  res.json({ ok: true, data: { message: "Verification code resent." } });
});

authRouter.post("/login", authLimiter, validateBody(LoginSchema), async (req, res) => {
  const { email, password } = req.body as { email: string; password: string };
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
  const user = await usersCol.findOne({ email });

  if (!user?.passwordHash || !(await verifyPassword(password, user.passwordHash))) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  if (!user.emailVerified) {
    throw new AppError(
      403,
      "EMAIL_NOT_VERIFIED",
      "Please verify your email with the 6-digit code before signing in.",
    );
  }

  await issueUserSession(res, user);
  res.json({ ok: true, data: { user: serializeUser(user) } });
});

authRouter.post("/refresh", async (req, res) => {
  const rawRefresh = (req.cookies as Record<string, string | undefined> | undefined)?.[
    REFRESH_COOKIE_NAME
  ];
  if (!rawRefresh) {
    throw new AppError(401, "UNAUTHORIZED", "Missing refresh token");
  }

  let payload;
  try {
    payload = verifyRefreshToken(rawRefresh);
  } catch {
    clearAuthCookies(res);
    throw new AppError(401, "INVALID_REFRESH_TOKEN", "Refresh token expired or invalid");
  }

  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
  const user = await usersCol.findOne({ _id: new ObjectId(payload.userId) });
  const incomingHash = hashToken(rawRefresh);

  if (!user || !user.refreshTokenHashes.includes(incomingHash)) {
    clearAuthCookies(res);
    throw new AppError(401, "REFRESH_REVOKED", "Refresh session revoked");
  }

  // Rotate refresh token by removing the used hash before issuing a new session
  user.refreshTokenHashes = user.refreshTokenHashes.filter((h) => h !== incomingHash);
  await issueUserSession(res, user);

  res.json({ ok: true, data: { user: serializeUser(user) } });
});

authRouter.post("/logout", async (req, res) => {
  const rawRefresh = (req.cookies as Record<string, string | undefined> | undefined)?.[
    REFRESH_COOKIE_NAME
  ];
  if (rawRefresh) {
    try {
      const payload = verifyRefreshToken(rawRefresh);
      const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
      await usersCol.updateOne(
        { _id: new ObjectId(payload.userId) },
        { $pull: { refreshTokenHashes: hashToken(rawRefresh) } },
      );
    } catch {
      // Ignore expired token during logout
    }
  }
  clearAuthCookies(res);
  res.json({ ok: true, data: { loggedOut: true } });
});

authRouter.get("/google", (_req, res) => {
  const env = getEnv();
  const state = generateRandomToken(16);
  res.cookie(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 10 * 60 * 1000,
    path: "/",
  });

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  url.searchParams.set("redirect_uri", env.GOOGLE_REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");

  res.redirect(url.toString());
});

authRouter.get("/google/callback", async (req, res) => {
  const env = getEnv();
  const code = typeof req.query.code === "string" ? req.query.code : "";
  const state = typeof req.query.state === "string" ? req.query.state : "";
  const storedState = (req.cookies as Record<string, string | undefined> | undefined)?.[
    OAUTH_STATE_COOKIE
  ];
  res.clearCookie(OAUTH_STATE_COOKIE, { path: "/" });

  if (!code || !state || !storedState || state !== storedState) {
    res.redirect(`${env.WEB_URL}/login?error=oauth_state_invalid`);
    return;
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: env.GOOGLE_REDIRECT_URI,
      grant_type: "authorization_code",
    }),
  });

  if (!tokenRes.ok) {
    res.redirect(`${env.WEB_URL}/login?error=oauth_token_exchange_failed`);
    return;
  }

  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    res.redirect(`${env.WEB_URL}/login?error=oauth_no_access_token`);
    return;
  }

  const profileRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` },
  });

  if (!profileRes.ok) {
    res.redirect(`${env.WEB_URL}/login?error=oauth_profile_failed`);
    return;
  }

  const profile = (await profileRes.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };

  if (!profile.email || !profile.email_verified) {
    res.redirect(`${env.WEB_URL}/login?error=oauth_email_unverified`);
    return;
  }

  const normalizedEmail = profile.email.toLowerCase();
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
  const existing = await usersCol.findOne({ email: normalizedEmail });
  const now = new Date();
  let user: UserDoc;

  if (existing) {
    const updated = await usersCol.findOneAndUpdate(
      { _id: existing._id },
      {
        $set: {
          googleId: profile.sub,
          emailVerified: true,
          role: resolveUserRole(normalizedEmail),
          ...(existing.avatarUrl ? {} : { avatarUrl: profile.picture }),
          updatedAt: now,
        },
      },
      { returnDocument: "after" },
    );
    user = updated!;
  } else {
    const insertDoc: UserDoc = {
      name: profile.name ?? normalizedEmail.split("@")[0] ?? "AlphaCut Client",
      email: normalizedEmail,
      googleId: profile.sub,
      role: resolveUserRole(normalizedEmail),
      avatarUrl: profile.picture,
      emailVerified: true,
      refreshTokenHashes: [],
      createdAt: now,
      updatedAt: now,
    };
    const inserted = await usersCol.insertOne(insertDoc);
    user = { ...insertDoc, _id: inserted.insertedId };
    await recordAnalyticsEvent({ type: "user_registered", userId: user._id });
    await recordAnalyticsEvent({ type: "email_verified", userId: user._id });
  }

  await issueUserSession(res, user);

  if (user.role === "super_admin") {
    res.redirect(`${env.WEB_URL}/admin`);
    return;
  }
  if (typeof user.telegramId !== "number") {
    res.redirect(`${env.WEB_URL}/link-telegram`);
    return;
  }
  res.redirect(`${env.WEB_URL}/portal`);
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
  const user = await usersCol.findOne({ _id: req.auth!.userId });
  if (!user) {
    throw new AppError(404, "USER_NOT_FOUND", "User not found");
  }
  res.json({ ok: true, data: { user: serializeUser(user) } });
});

authRouter.post("/telegram-link", requireAuth, async (req, res) => {
  const telegramLink = await createTelegramLinkPayload(req.auth!.userId);
  res.json({ ok: true, data: telegramLink });
});
