export const publicEnv = {
  webUrl: process.env.NEXT_PUBLIC_WEB_URL ?? "https://alpha-cut.com",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  telegramDmHandle: process.env.NEXT_PUBLIC_TELEGRAM_DM_HANDLE ?? "Alphacut_co",
  telegramBotUsername: process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "alpha_cut_bot",
};

export function getTelegramDmUrl(handle = publicEnv.telegramDmHandle): string {
  const cleanHandle = handle.replace(/^@/, "");
  return `https://t.me/${cleanHandle}`;
}
