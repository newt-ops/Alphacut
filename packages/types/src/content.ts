import { z } from "zod";
import { EditingStyleSchema, PackageTierSchema, VideoFormatSchema } from "./enums.js";

export const PortfolioItemSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(2).max(120),
  clientLabel: z.string().trim().max(80).optional(),
  format: VideoFormatSchema,
  style: EditingStyleSchema,
  thumbnailUrl: z.string().url(),
  previewClipUrl: z.string().url().optional(),
  fullVideoUrl: z.string().url(),
  highlightMetric: z.string().trim().max(60).optional(),
  featured: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});
export type PortfolioItem = z.infer<typeof PortfolioItemSchema>;

export const PricingTierSchema = z.object({
  id: z.string(),
  tier: PackageTierSchema,
  name: z.string().trim().min(2).max(60),
  tagline: z.string().trim().max(160),
  startingPriceUsd: z.number().nonnegative().nullable(),
  customQuoteOnly: z.boolean().default(false),
  turnaroundLabel: z.string().trim().max(60),
  features: z.array(z.string().trim().min(2).max(140)).min(1),
  highlighted: z.boolean().default(false),
  order: z.number().int().min(0).default(0),
});
export type PricingTier = z.infer<typeof PricingTierSchema>;

export const CreatePortfolioItemSchema = PortfolioItemSchema.omit({ id: true });
export type CreatePortfolioItemInput = z.infer<typeof CreatePortfolioItemSchema>;

export const UpdatePortfolioItemSchema = CreatePortfolioItemSchema.partial();
export type UpdatePortfolioItemInput = z.infer<typeof UpdatePortfolioItemSchema>;

export const UpdatePricingTierSchema = PricingTierSchema.omit({ id: true, tier: true }).partial();
export type UpdatePricingTierInput = z.infer<typeof UpdatePricingTierSchema>;
