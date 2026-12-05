import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      requestId?: string;
    }
  }
}

/** Attaches a unique traceable request ID (`X-Request-Id`) to every API request. */
export function requestContext(req: Request, res: Response, next: NextFunction) {
  const id = `req_${crypto.randomBytes(8).toString("hex")}`;
  req.requestId = id;
  res.setHeader("X-Request-Id", id);
  next();
}
