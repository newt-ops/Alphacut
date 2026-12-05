import { logger } from "../utils/logger.js";
import { COLLECTIONS, type PricingTierDoc } from "./collections.js";
import { getCollection } from "./mongo.js";

const DEFAULT_PRICING_TIERS: Omit<PricingTierDoc, "_id">[] = [
  {
    tier: "basic",
    name: "Basic",
    tagline: "Clean, high-retention edits for consistent talking-head & short-form output.",
    startingPriceUsd: 45,
    customQuoteOnly: false,
    turnaroundLabel: "48–72 hours",
    features: [
      "Precision pacing & silence trimming",
      "Clean dynamic captions",
      "Color correction & audio leveling",
      "Delivery via external Drive / Frame.io link",
    ],
    highlighted: false,
    order: 1,
    updatedAt: new Date(),
  },
  {
    tier: "professional",
    name: "Professional",
    tagline: "Motion callouts, custom sound design, and strong opening hooks engineered to convert.",
    startingPriceUsd: 95,
    customQuoteOnly: false,
    turnaroundLabel: "48 hours",
    features: [
      "Custom 3-second retention hook animation",
      "Layered B-roll & UI / motion callouts",
      "Bespoke SFX & music pacing",
      "Custom revision allowance per proposal",
    ],
    highlighted: true,
    order: 2,
    updatedAt: new Date(),
  },
  {
    tier: "premium",
    name: "Premium",
    tagline: "Flagship viral breakdowns, SaaS launch edits, and cinematic storytelling.",
    startingPriceUsd: 220,
    customQuoteOnly: false,
    turnaroundLabel: "Priority turnaround",
    features: [
      "Frame-by-frame motion graphics & 3D/UI animation",
      "Dedicated founder review by Aymen & Amir",
      "Multi-aspect exports if scoped",
      "Direct Telegram fast-track delivery",
    ],
    highlighted: false,
    order: 3,
    updatedAt: new Date(),
  },
  {
    tier: "custom",
    name: "Custom Retainer",
    tagline: "Monthly or weekly short-form & YouTube pipelines tailored to your publishing cadence.",
    startingPriceUsd: null,
    customQuoteOnly: true,
    turnaroundLabel: "Agreed in DM",
    features: [
      "Dedicated weekly editing slots",
      "Custom short-form + long-form bundle",
      "Direct Telegram DM channel with both co-founders",
      "Flexible manual settlement terms",
    ],
    highlighted: false,
    order: 4,
    updatedAt: new Date(),
  },
];

export async function seedDefaults(): Promise<void> {
  const pricingCol = getCollection<PricingTierDoc>(COLLECTIONS.pricingTiers);
  const existingCount = await pricingCol.countDocuments();
  if (existingCount === 0) {
    await pricingCol.insertMany(DEFAULT_PRICING_TIERS);
    logger.info("Seeded default AlphaCut pricing tiers");
  }
}
