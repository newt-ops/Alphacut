import { Router } from "express";
import { pingDatabase } from "../db/mongo.js";

export const healthRouter: Router = Router();

healthRouter.get("/", async (_req, res) => {
  const dbReady = await pingDatabase();
  res.status(dbReady ? 200 : 503).json({
    ok: dbReady,
    service: "alphacut-api",
    database: dbReady ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});
