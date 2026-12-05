import type { NextFunction, Request, Response } from "express";
import { logger } from "../utils/logger.js";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

function buildMeta(req: Request) {
  return {
    request_id: req.requestId ?? "req_unknown",
    timestamp: new Date().toISOString(),
  };
}

export function notFoundHandler(req: Request, res: Response) {
  res.status(404).json({
    ok: false,
    status: "error",
    error: { code: "NOT_FOUND", message: "Route not found" },
    meta: buildMeta(req),
  });
}

export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      ok: false,
      status: "error",
      error: {
        code: err.code,
        message: err.message,
        ...(err.details !== undefined ? { details: err.details } : {}),
      },
      meta: buildMeta(req),
    });
    return;
  }

  logger.error("Unhandled API error", {
    requestId: req.requestId,
    error: err instanceof Error ? err.message : "Unknown error",
  });

  res.status(500).json({
    ok: false,
    status: "error",
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected error occurred",
    },
    meta: buildMeta(req),
  });
}
