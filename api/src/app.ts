import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import { getEnv } from "./config/env.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { requestContext } from "./middleware/requestContext.js";
import { adminRouter } from "./routes/admin.js";
import { authRouter } from "./routes/auth.js";
import { healthRouter } from "./routes/health.js";
import { projectsRouter } from "./routes/projects.js";
import { proposalsRouter } from "./routes/proposals.js";
import { publicRouter } from "./routes/public.js";
import { telegramRouter } from "./routes/telegram.js";
import { usersRouter } from "./routes/users.js";

export function createApp(): Express {
  const env = getEnv();
  const app = express();

  app.set("trust proxy", 1);
  app.use(requestContext);
  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/", (req, res) => {
    const apiBase = env.API_URL.replace(/\/$/, "");
    res.status(200).json({
      ok: true,
      status: "success",
      data: {
        service: "AlphaCut API",
        version: "1.0.0",
        description: "Backend API for AlphaCut Video Editing Agency.",
      },
      links: {
        self: `${apiBase}/`,
        health: `${apiBase}/api/health`,
        website: env.WEB_URL.replace(/\/$/, ""),
      },
      meta: {
        request_id: req.requestId ?? "req_unknown",
        timestamp: new Date().toISOString(),
      },
    });
  });

  app.use("/health", healthRouter);
  app.use("/api/health", healthRouter);
  app.use("/api/public", publicRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/users", usersRouter);
  app.use("/api/proposals", proposalsRouter);
  app.use("/api/projects", projectsRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/telegram", telegramRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
