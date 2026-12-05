import { getTelegramRawInitData } from "./telegram";

export const MINIAPP_CONFIG = {
  apiUrl: import.meta.env.VITE_API_URL ?? "http://localhost:4000",
  webUrl: import.meta.env.VITE_WEB_URL ?? "https://alpha-cut.com",
  dmHandle: import.meta.env.VITE_TELEGRAM_DM_HANDLE ?? "Alphacut_co",
};

export class MiniAppApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function miniAppRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const rawInitData = getTelegramRawInitData();

  const response = await fetch(`${MINIAPP_CONFIG.apiUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(rawInitData ? { "x-telegram-init-data": rawInitData } : {}),
      ...init.headers,
    },
  });

  const payload = (await response.json().catch(() => null)) as
    | { ok?: boolean; data?: T; error?: { code?: string; message?: string } }
    | null;

  if (!response.ok) {
    throw new MiniAppApiError(
      response.status,
      payload?.error?.code ?? "REQUEST_FAILED",
      payload?.error?.message ?? "Request failed",
    );
  }

  return (payload?.data ?? payload) as T;
}
