import type { ObjectId } from "mongodb";
import { getEnv } from "../config/env.js";
import {
  COLLECTIONS,
  type ProjectDoc,
  type ProposalDoc,
  type UserDoc,
  type VerificationTokenDoc,
} from "../db/collections.js";
import { getCollection } from "../db/mongo.js";
import { hashToken } from "../utils/crypto.js";
import { logger } from "../utils/logger.js";
import { recordAnalyticsEvent } from "./analytics.js";

export type InlineButton =
  | { text: string; url: string }
  | { text: string; web_app: { url: string } };

export async function sendTelegramMessage(
  chatId: number | string,
  text: string,
  inlineKeyboard?: InlineButton[][],
): Promise<boolean> {
  const env = getEnv();
  const endpoint = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`;

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        ...(inlineKeyboard ? { reply_markup: { inline_keyboard: inlineKeyboard } } : {}),
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      logger.warn("Telegram sendMessage failed", { status: response.status, errBody });
      return false;
    }
    return true;
  } catch (error) {
    logger.warn("Telegram sendMessage network error", {
      error: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

export async function notifyAdmins(
  text: string,
  inlineKeyboard?: InlineButton[][],
): Promise<void> {
  const env = getEnv();
  await sendTelegramMessage(env.TELEGRAM_ADMIN_CHAT_ID, text, inlineKeyboard);
}

export async function notifyClientByUserId(
  clientId: ObjectId,
  text: string,
  inlineKeyboard?: InlineButton[][],
): Promise<void> {
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);
  const user = await usersCol.findOne({ _id: clientId });
  if (!user || typeof user.telegramId !== "number") return;
  await sendTelegramMessage(user.telegramId, text, inlineKeyboard);
}

export interface TelegramUpdate {
  message?: {
    message_id: number;
    from?: {
      id: number;
      username?: string;
      first_name?: string;
      last_name?: string;
    };
    chat: {
      id: number;
      type: string;
    };
    text?: string;
  };
}

export async function handleTelegramWebhookUpdate(update: TelegramUpdate): Promise<void> {
  const msg = update.message;
  if (!msg?.text || !msg.from) return;

  const text = msg.text.trim();
  const chatId = msg.chat.id;
  const sender = msg.from;
  const env = getEnv();

  if (text.startsWith("/start")) {
    const param = text.slice("/start".length).trim();

    if (param.startsWith("link_")) {
      const rawToken = param.slice("link_".length).trim();
      await handleAccountLinkStart(chatId, sender, rawToken);
      return;
    }

    if (param.startsWith("proposal_")) {
      const proposalId = param.slice("proposal_".length).trim();
      await sendTelegramMessage(chatId, "Open your AlphaCut proposal inside the Mini App below.", [
        [{ text: "Review Proposal", web_app: { url: `${env.MINIAPP_URL}?proposal=${proposalId}` } }],
      ]);
      return;
    }

    if (param.startsWith("project_")) {
      const projectId = param.slice("project_".length).trim();
      await sendTelegramMessage(chatId, "Open your AlphaCut project inside the Mini App below.", [
        [{ text: "Open Project", web_app: { url: `${env.MINIAPP_URL}?project=${projectId}` } }],
      ]);
      return;
    }

    await sendTelegramMessage(
      chatId,
      "Welcome to <b>AlphaCut</b>.\nUse the button below to open your client portal inside Telegram, or message our founders directly.",
      [
        [{ text: "Open AlphaCut Mini App", web_app: { url: env.MINIAPP_URL } }],
        [{ text: "Message AlphaCut DM", url: `https://t.me/${env.PRIMARY_TELEGRAM_DM_HANDLE}` }],
      ],
    );
    return;
  }

  if (text === "/support") {
    await sendTelegramMessage(
      chatId,
      `Need to discuss a project or ask a question? Message Aymen & Amir directly on Telegram:`,
      [[{ text: "DM @Alphacut_co", url: `https://t.me/${env.PRIMARY_TELEGRAM_DM_HANDLE}` }]],
    );
    return;
  }

  const isAuthorizedAdmin =
    String(chatId) === env.TELEGRAM_ADMIN_CHAT_ID ||
    env.adminTelegramUserIds.includes(sender.id);

  if (!isAuthorizedAdmin) return;

  if (text === "/status") {
    await sendAdminStatusSnapshot(chatId);
  } else if (text === "/projects") {
    await sendAdminActiveProjects(chatId);
  } else if (text === "/deadlines") {
    await sendAdminUpcomingDeadlines(chatId);
  }
}

async function handleAccountLinkStart(
  chatId: number,
  sender: NonNullable<NonNullable<TelegramUpdate["message"]>["from"]>,
  rawToken: string,
): Promise<void> {
  const env = getEnv();
  const tokensCol = getCollection<VerificationTokenDoc>(COLLECTIONS.verificationTokens);
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);

  const tokenHash = hashToken(rawToken);
  const record = await tokensCol.findOne({
    type: "telegram_link",
    tokenHash,
    expiresAt: { $gt: new Date() },
  });

  if (!record?.userId) {
    await sendTelegramMessage(
      chatId,
      "This linking link has expired or already been used. Please generate a new link from your AlphaCut portal.",
    );
    return;
  }

  const existingOwner = await usersCol.findOne({
    telegramId: sender.id,
    _id: { $ne: record.userId },
  });

  if (existingOwner) {
    await sendTelegramMessage(
      chatId,
      "This Telegram account is already linked to another AlphaCut user.",
    );
    return;
  }

  const user = await usersCol.findOneAndUpdate(
    { _id: record.userId },
    {
      $set: {
        telegramId: sender.id,
        telegramUsername: sender.username,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  await tokensCol.deleteOne({ _id: record._id });

  if (!user) {
    await sendTelegramMessage(chatId, "Could not find your AlphaCut account.");
    return;
  }

  await recordAnalyticsEvent({
    type: "telegram_linked",
    userId: user._id,
    metadata: { telegramUsername: sender.username },
  });

  await sendTelegramMessage(
    chatId,
    `Linked successfully! Your Telegram account is now connected to <b>${user.email}</b>.\nYou will receive proposal, delivery, and closure updates right here.`,
    [[{ text: "Open AlphaCut Mini App", web_app: { url: env.MINIAPP_URL } }]],
  );

  await notifyAdmins(
    `🔗 <b>Client Linked Telegram</b>\nName: ${user.name}\nEmail: ${user.email}\nTelegram: ${
      sender.username ? `@${sender.username}` : sender.id
    }`,
  );
}

async function sendAdminStatusSnapshot(chatId: number): Promise<void> {
  const proposalsCol = getCollection<ProposalDoc>(COLLECTIONS.proposals);
  const projectsCol = getCollection<ProjectDoc>(COLLECTIONS.projects);

  const [pendingProposals, activeEdits, inReview, revisions] = await Promise.all([
    proposalsCol.countDocuments({ status: "sent" }),
    projectsCol.countDocuments({ status: "in_progress" }),
    projectsCol.countDocuments({ status: "in_review" }),
    projectsCol.countDocuments({ status: "revision_requested" }),
  ]);

  await sendTelegramMessage(
    chatId,
    `📊 <b>AlphaCut Snapshot</b>\n• Pending Proposals: ${pendingProposals}\n• In Progress: ${activeEdits}\n• In Review: ${inReview}\n• Revision Requested: ${revisions}`,
  );
}

async function sendAdminActiveProjects(chatId: number): Promise<void> {
  const projectsCol = getCollection<ProjectDoc>(COLLECTIONS.projects);
  const active = await projectsCol
    .find({ status: { $ne: "paid_closed" } })
    .sort({ deadline: 1 })
    .limit(10)
    .toArray();

  if (active.length === 0) {
    await sendTelegramMessage(chatId, "No open projects right now.");
    return;
  }

  const lines = active.map(
    (p, idx) =>
      `${idx + 1}. <b>${p.title}</b> — <code>${p.status}</code> (${p.assignedEditor})`,
  );
  await sendTelegramMessage(chatId, `🎬 <b>Active Projects</b>\n${lines.join("\n")}`);
}

async function sendAdminUpcomingDeadlines(chatId: number): Promise<void> {
  const projectsCol = getCollection<ProjectDoc>(COLLECTIONS.projects);
  const cutoff = new Date(Date.now() + 48 * 3_600_000);
  const urgent = await projectsCol
    .find({
      status: { $in: ["in_progress", "revision_requested"] },
      deadline: { $lte: cutoff },
    })
    .sort({ deadline: 1 })
    .limit(10)
    .toArray();

  if (urgent.length === 0) {
    await sendTelegramMessage(chatId, "✅ No deadlines due within the next 48 hours.");
    return;
  }

  const lines = urgent.map((p) => {
    const hoursLeft = Math.max(0, Math.round((p.deadline.getTime() - Date.now()) / 3_600_000));
    return `• <b>${p.title}</b> (${p.assignedEditor}) — ${hoursLeft}h left`;
  });
  await sendTelegramMessage(chatId, `⏰ <b>Deadlines (&lt; 48h)</b>\n${lines.join("\n")}`);
}
