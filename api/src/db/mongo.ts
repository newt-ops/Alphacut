import { MongoClient, type Collection, type Db, type Document } from "mongodb";
import { getEnv } from "../config/env.js";
import { logger } from "../utils/logger.js";
import { COLLECTIONS } from "./collections.js";

let client: MongoClient | null = null;
let database: Db | null = null;

export async function connectDatabase(): Promise<Db> {
  if (database) return database;
  const env = getEnv();
  client = new MongoClient(env.MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
  });
  await client.connect();
  database = client.db();
  await ensureDatabaseIndexes(database);
  logger.info("Connected to MongoDB Atlas");
  return database;
}

export async function ensureDatabaseIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection(COLLECTIONS.users).createIndex({ email: 1 }, { unique: true }),
    db
      .collection(COLLECTIONS.users)
      .createIndex({ telegramId: 1 }, { unique: true, sparse: true }),
    db
      .collection(COLLECTIONS.verificationTokens)
      .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    db.collection(COLLECTIONS.verificationTokens).createIndex({ tokenHash: 1 }),
    db.collection(COLLECTIONS.proposals).createIndex({ clientId: 1, sentAt: -1 }),
    db.collection(COLLECTIONS.projects).createIndex({ clientId: 1, createdAt: -1 }),
    db.collection(COLLECTIONS.projects).createIndex({ status: 1, deadline: 1 }),
    db.collection(COLLECTIONS.reviews).createIndex({ projectId: 1 }, { unique: true }),
    db.collection(COLLECTIONS.reviews).createIndex({ featuredOnWebsite: 1 }),
    db.collection(COLLECTIONS.analyticsEvents).createIndex({ type: 1, createdAt: -1 }),
    db.collection(COLLECTIONS.pricingTiers).createIndex({ tier: 1 }, { unique: true }),
  ]);
}

export function getDb(): Db {
  if (!database) {
    throw new Error("Database not initialized. Call connectDatabase() first.");
  }
  return database;
}

export function getCollection<T extends Document>(name: string): Collection<T> {
  return getDb().collection<T>(name);
}

export async function pingDatabase(): Promise<boolean> {
  try {
    if (!database) return false;
    await database.command({ ping: 1 });
    return true;
  } catch {
    return false;
  }
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    database = null;
  }
}
