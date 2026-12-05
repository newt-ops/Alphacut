import crypto from "node:crypto";
import { Router } from "express";
import { getEnv } from "../config/env.js";
import { AppError } from "../middleware/errorHandler.js";
import { handleTelegramWebhookUpdate, type TelegramUpdate } from "../services/telegram.js";

export const telegramRouter: Router = Router();

telegramRouter.post("/webhook", async (req, res) => {
  const env = getEnv();
  const incomingSecret = req.header("x-telegram-bot-api-secret-token") ?? "";
  const expectedBuf = Buffer.from(env.TELEGRAM_WEBHOOK_SECRET, "utf8");
  const incomingBuf = Buffer.from(incomingSecret, "utf8");

  if (
    expectedBuf.length !== incomingBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, incomingBuf)
  ) {
    throw new AppError(401, "INVALID_WEBHOOK_SECRET", "Invalid Telegram webhook secret");
  }

  await handleTelegramWebhookUpdate(req.body as TelegramUpdate);
  res.json({ ok: true });
});
