import { Router } from "express";
import { pingDatabase } from "../db/mongo.js";

export const healthRouter: Router = Router();

healthRouter.get("/", async (req, res) => {
  const dbReady = await pingDatabase();
  const timestamp = new Date().toISOString();
  res.status(dbReady ? 200 : 503).json({
    ok: dbReady,
    status: dbReady ? "success" : "error",
    service: "alphacut-api",
    database: dbReady ? "connected" : "disconnected",
    timestamp,
    meta: {
      request_id: req.requestId ?? "req_unknown",
      timestamp,
    },
  });
});
