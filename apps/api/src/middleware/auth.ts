import type { UserRole } from "@alphacut/types";
import type { NextFunction, Request, Response } from "express";
import { ObjectId } from "mongodb";
import { getEnv } from "../config/env.js";
import { COLLECTIONS, type UserDoc } from "../db/collections.js";
import { getCollection } from "../db/mongo.js";
import { verifyTelegramInitData } from "../utils/crypto.js";
import { ACCESS_COOKIE_NAME, CSRF_COOKIE_NAME, verifyAccessToken } from "../utils/jwt.js";
import { AppError } from "./errorHandler.js";

export interface AuthenticatedContext {
  userId: ObjectId;
  email: string;
  role: UserRole;
  authSource: "web_cookie" | "telegram_miniapp";
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthenticatedContext;
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const initDataHeader = req.header("x-telegram-init-data");
  if (initDataHeader) {
    const env = getEnv();
    const tgUser = verifyTelegramInitData(initDataHeader, env.TELEGRAM_BOT_TOKEN);
    if (!tgUser) {
      next(new AppError(401, "INVALID_TELEGRAM_INIT_DATA", "Invalid Telegram session"));
      return;
    }

    const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
    const user = await usersCol.findOne({ telegramId: tgUser.id });
    if (!user?._id) {
      next(
        new AppError(
          403,
          "TELEGRAM_NOT_LINKED",
          "Link your Telegram account from your AlphaCut web portal first.",
        ),
      );
      return;
    }

    req.auth = {
      userId: user._id,
      email: user.email,
      role: user.role,
      authSource: "telegram_miniapp",
    };
    next();
    return;
  }

  const token = (req.cookies as Record<string, string | undefined> | undefined)?.[
    ACCESS_COOKIE_NAME
  ];
  if (!token) {
    next(new AppError(401, "UNAUTHORIZED", "Authentication required"));
    return;
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    next(new AppError(401, "TOKEN_EXPIRED", "Session expired. Please refresh or sign in."));
    return;
  }

  if (!ObjectId.isValid(payload.userId)) {
    next(new AppError(401, "UNAUTHORIZED", "Invalid user session"));
    return;
  }

  if (["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) {
    const csrfCookie = (req.cookies as Record<string, string | undefined> | undefined)?.[
      CSRF_COOKIE_NAME
    ];
    const csrfHeader = req.header("x-csrf-token");
    if (!csrfCookie || !csrfHeader || csrfCookie !== csrfHeader) {
      next(new AppError(403, "CSRF_INVALID", "Invalid or missing CSRF token"));
      return;
    }
  }

  req.auth = {
    userId: new ObjectId(payload.userId),
    email: payload.email,
    role: payload.role,
    authSource: "web_cookie",
  };
  next();
}

export function requireRole(allowedRoles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.auth) {
      next(new AppError(401, "UNAUTHORIZED", "Authentication required"));
      return;
    }
    if (!allowedRoles.includes(req.auth.role)) {
      next(new AppError(403, "FORBIDDEN", "You do not have permission to access this resource"));
      return;
    }
    next();
  };
}
