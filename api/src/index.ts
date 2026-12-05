import { createApp } from "./app.js";
import { getEnv } from "./config/env.js";
import { closeDatabase, connectDatabase } from "./db/mongo.js";
import { seedDefaults } from "./db/seed.js";
import { logger } from "./utils/logger.js";

async function bootstrap() {
  const env = getEnv();
  await connectDatabase();
  await seedDefaults();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info("AlphaCut API listening", { port: env.PORT, env: env.NODE_ENV });
  });

  const shutdown = async (signal: string) => {
    logger.info("Shutting down API server", { signal });
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

bootstrap().catch((error) => {
  logger.error("Failed to start API server", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});
