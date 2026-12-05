import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const BCRYPT_ROUNDS = 10;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function generateOtpCode(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

export function generateRandomToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export interface VerifiedTelegramUser {
  id: number;
  username?: string;
  firstName: string;
  lastName?: string;
}

/**
 * Verifies Telegram Mini App `initData` using HMAC-SHA256 with `WebAppData` key derivation
 * and enforces `auth_date` freshness to prevent replay attacks.
 */
export function verifyTelegramInitData(
  rawInitData: string,
  botToken: string,
  maxAgeSeconds = 86_400,
): VerifiedTelegramUser | null {
  if (!rawInitData || !botToken) return null;

  const params = new URLSearchParams(rawInitData);
  const providedHash = params.get("hash");
  const authDateRaw = params.get("auth_date");
  if (!providedHash || !authDateRaw) return null;

  const authDate = Number(authDateRaw);
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authDate) || nowSeconds - authDate > maxAgeSeconds || authDate > nowSeconds + 300) {
    return null;
  }

  const pairs: string[] = [];
  for (const [key, value] of params.entries()) {
    if (key !== "hash") {
      pairs.push(`${key}=${value}`);
    }
  }
  pairs.sort((a, b) => a.localeCompare(b));
  const dataCheckString = pairs.join("\n");

  const secretKey = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const expectedHash = crypto.createHmac("sha256", secretKey).update(dataCheckString).digest("hex");

  const expectedBuf = Buffer.from(expectedHash, "hex");
  const providedBuf = Buffer.from(providedHash, "hex");
  if (expectedBuf.length !== providedBuf.length) return null;
  if (!crypto.timingSafeEqual(expectedBuf, providedBuf)) return null;

  const userJson = params.get("user");
  if (!userJson) return null;

  try {
    const parsed = JSON.parse(userJson) as {
      id?: number;
      username?: string;
      first_name?: string;
      last_name?: string;
    };
    if (typeof parsed.id !== "number") return null;
    return {
      id: parsed.id,
      username: parsed.username,
      firstName: parsed.first_name ?? "Client",
      lastName: parsed.last_name,
    };
  } catch {
    return null;
  }
}
