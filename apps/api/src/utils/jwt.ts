import type { UserRole } from "@alphacut/types";
import type { CookieOptions, Response } from "express";
import jwt from "jsonwebtoken";
import { getEnv } from "../config/env.js";

export const ACCESS_COOKIE_NAME = "ac_access";
export const REFRESH_COOKIE_NAME = "ac_refresh";
export const CSRF_COOKIE_NAME = "ac_csrf";

export interface JwtUserPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export function signAccessToken(payload: JwtUserPayload): string {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
}

export function verifyAccessToken(token: string): JwtUserPayload {
  const env = getEnv();
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtUserPayload;
}

export function signRefreshToken(payload: JwtUserPayload): string {
  const env = getEnv();
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
}

export function verifyRefreshToken(token: string): JwtUserPayload {
  const env = getEnv();
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as JwtUserPayload;
}

function buildCookieOptions(httpOnly: boolean, maxAgeMs: number): CookieOptions {
  const env = getEnv();
  const isProd = env.NODE_ENV === "production";
  return {
    httpOnly,
    secure: isProd,
    sameSite: "lax",
    path: "/",
    maxAge: maxAgeMs,
    ...(isProd && env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}

export function setAuthCookies(
  res: Response,
  accessToken: string,
  refreshToken: string,
  csrfToken: string,
): void {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, buildCookieOptions(true, 15 * 60 * 1000));
  res.cookie(
    REFRESH_COOKIE_NAME,
    refreshToken,
    buildCookieOptions(true, 7 * 24 * 60 * 60 * 1000),
  );
  res.cookie(CSRF_COOKIE_NAME, csrfToken, buildCookieOptions(false, 7 * 24 * 60 * 60 * 1000));
}

export function clearAuthCookies(res: Response): void {
  const env = getEnv();
  const isProd = env.NODE_ENV === "production";
  const base: CookieOptions = {
    path: "/",
    ...(isProd && env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
  res.clearCookie(ACCESS_COOKIE_NAME, base);
  res.clearCookie(REFRESH_COOKIE_NAME, base);
  res.clearCookie(CSRF_COOKIE_NAME, base);
}
