import { publicEnv } from "./env";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : undefined;
}

async function performFetch(path: string, init: RequestInit): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const isMutation = ["POST", "PATCH", "PUT", "DELETE"].includes(method);
  const csrf = isMutation ? readCookie("ac_csrf") : undefined;

  return fetch(`${publicEnv.apiUrl}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(csrf ? { "x-csrf-token": csrf } : {}),
      ...init.headers,
    },
  });
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response = await performFetch(path, init);

  if (response.status === 401 && !path.startsWith("/api/auth/")) {
    const refreshRes = await performFetch("/api/auth/refresh", { method: "POST" });
    if (refreshRes.ok) {
      response = await performFetch(path, init);
    }
  }

  const payload = (await response.json().catch(() => null)) as
    | { ok?: boolean; data?: T; error?: { code?: string; message?: string } }
    | null;

  if (!response.ok) {
    throw new ApiClientError(
      response.status,
      payload?.error?.code ?? "REQUEST_FAILED",
      payload?.error?.message ?? "Request failed",
    );
  }

  return (payload?.data ?? payload) as T;
}
