const REDACTED_KEYS = new Set([
  "password",
  "passwordHash",
  "token",
  "accessToken",
  "refreshToken",
  "secret",
  "otp",
  "code",
  "initData",
  "authorization",
]);

function sanitizeMeta(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitizeMeta);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      out[key] = REDACTED_KEYS.has(key) ? "[REDACTED]" : sanitizeMeta(val);
    }
    return out;
  }
  return value;
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    const entry = {
      level: "info",
      timestamp: new Date().toISOString(),
      message,
      ...(meta ? { meta: sanitizeMeta(meta) } : {}),
    };
    process.stdout.write(`${JSON.stringify(entry)}\n`);
  },
  warn(message: string, meta?: Record<string, unknown>) {
    console.warn(
      JSON.stringify({
        level: "warn",
        timestamp: new Date().toISOString(),
        message,
        ...(meta ? { meta: sanitizeMeta(meta) } : {}),
      }),
    );
  },
  error(message: string, meta?: Record<string, unknown>) {
    console.error(
      JSON.stringify({
        level: "error",
        timestamp: new Date().toISOString(),
        message,
        ...(meta ? { meta: sanitizeMeta(meta) } : {}),
      }),
    );
  },
};
