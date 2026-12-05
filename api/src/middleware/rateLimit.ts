import rateLimit from "express-rate-limit";

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: "RATE_LIMITED",
      message: "Too many authentication requests. Please try again in a few minutes.",
    },
  },
});

export const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 8,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    ok: false,
    error: {
      code: "OTP_RATE_LIMITED",
      message: "Too many verification attempts. Please wait before requesting or trying another code.",
    },
  },
});
