import { Router } from "express";
import { getEnv } from "../config/env.js";
import {
  COLLECTIONS,
  type PortfolioItemDoc,
  type PricingTierDoc,
  type ReviewDoc,
} from "../db/collections.js";
import { getCollection } from "../db/mongo.js";
import { serializePortfolioItem, serializePricingTier } from "../utils/serializers.js";

export const publicRouter: Router = Router();

publicRouter.get("/config", (_req, res) => {
  const env = getEnv();
  res.json({
    ok: true,
    data: {
      primaryTelegramDmHandle: env.PRIMARY_TELEGRAM_DM_HANDLE,
      telegramBotUsername: env.TELEGRAM_BOT_USERNAME,
    },
  });
});

publicRouter.get("/portfolio", async (req, res) => {
  const format = typeof req.query.format === "string" ? req.query.format : undefined;
  const style = typeof req.query.style === "string" ? req.query.style : undefined;
  const featured = req.query.featured === "true";

  const filter: Record<string, unknown> = {};
  if (format && format !== "all") filter.format = format;
  if (style && style !== "all") filter.style = style;
  if (featured) filter.featured = true;

  const items = await getCollection<PortfolioItemDoc>(COLLECTIONS.portfolioItems)
    .find(filter)
    .sort({ order: 1, createdAt: -1 })
    .toArray();

  res.json({ ok: true, data: items.map(serializePortfolioItem) });
});

publicRouter.get("/pricing", async (_req, res) => {
  const tiers = await getCollection<PricingTierDoc>(COLLECTIONS.pricingTiers)
    .find({})
    .sort({ order: 1 })
    .toArray();

  res.json({ ok: true, data: tiers.map(serializePricingTier) });
});

publicRouter.get("/testimonials", async (_req, res) => {
  const reviews = await getCollection<ReviewDoc>(COLLECTIONS.reviews)
    .find({ featuredOnWebsite: true })
    .sort({ createdAt: -1 })
    .limit(12)
    .toArray();

  res.json({
    ok: true,
    data: reviews.map((r) => ({
      id: r._id!.toHexString(),
      clientName: r.clientName,
      clientBrand: r.clientBrand,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
    })),
  });
});
