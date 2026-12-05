import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  generateOtpCode,
  hashPassword,
  hashToken,
  verifyPassword,
  verifyTelegramInitData,
} from "../src/utils/crypto.js";

function buildSignedInitData(
  botToken: string,
  userObj: Record<string, unknown>,
  authDateOffsetSeconds = 0,
): string {
  const authDate = Math.floor(Date.now() / 1000) + authDateOffsetSeconds;
  const params = new URLSearchParams({
    auth_date: String(authDate),
    query_id: "AAHdF6IQAAAAAN0XohDhrOrc",
    user: JSON.stringify(userObj),
  });

  const pairs = Array.from(params.entries())
    .map(([k, v]) => `${k}=${v}`)
    .sort((a, b) => a.localeCompare(b));

  const secretKey = crypto.createHmac("sha256", "WebAppData").update(botToken).digest();
  const hash = crypto.createHmac("sha256", secretKey).update(pairs.join("\n")).digest("hex");
  params.set("hash", hash);
  return params.toString();
}

describe("crypto utilities", () => {
  it("generates 6-digit numeric OTP codes and deterministic SHA-256 hashes", () => {
    const otp = generateOtpCode();
    expect(otp).toMatch(/^\d{6}$/);
    expect(hashToken(otp)).toBe(hashToken(otp));
    expect(hashToken(otp)).not.toBe(otp);
  });

  it("hashes and verifies passwords with bcryptjs", async () => {
    const hash = await hashPassword("SuperSecure123!");
    expect(await verifyPassword("SuperSecure123!", hash)).toBe(true);
    expect(await verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("verifies authentic Telegram initData and rejects tampered or stale payloads", () => {
    const botToken = "123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11";
    const valid = buildSignedInitData(botToken, { id: 998877, username: "client_user", first_name: "Test" });

    const parsed = verifyTelegramInitData(valid, botToken);
    expect(parsed).toEqual({
      id: 998877,
      username: "client_user",
      firstName: "Test",
      lastName: undefined,
    });

    const tampered = valid.replace("client_user", "attacker");
    expect(verifyTelegramInitData(tampered, botToken)).toBeNull();

    const expired = buildSignedInitData(botToken, { id: 998877, first_name: "Test" }, -90_000);
    expect(verifyTelegramInitData(expired, botToken)).toBeNull();
  });
});
