import type {
  AnalyticsEventType,
  Currency,
  EditingStyle,
  FounderEditor,
  PackageTier,
  PaymentStatus,
  ProjectStatus,
  ProposalStatus,
  StageTimestamp,
  UserRole,
  VideoFormat,
} from "@alphacut/types";
import type { ObjectId } from "mongodb";

export const COLLECTIONS = {
  users: "users",
  verificationTokens: "verification_tokens",
  proposals: "proposals",
  projects: "projects",
  reviews: "reviews",
  expenses: "expenses",
  portfolioItems: "portfolio_items",
  pricingTiers: "pricing_tiers",
  analyticsEvents: "analytics_events",
} as const;

export interface UserDoc {
  _id?: ObjectId;
  name: string;
  email: string;
  passwordHash?: string;
  googleId?: string;
  role: UserRole;
  brandName?: string;
  avatarUrl?: string;
  emailVerified: boolean;
  telegramId?: number;
  telegramUsername?: string;
  refreshTokenHashes: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface VerificationTokenDoc {
  _id?: ObjectId;
  type: "email_otp" | "telegram_link";
  userId?: ObjectId;
  email?: string;
  tokenHash: string;
  attempts: number;
  expiresAt: Date;
  createdAt: Date;
}

export interface ProposalDoc {
  _id?: ObjectId;
  clientId: ObjectId;
  title: string;
  description: string;
  format: VideoFormat;
  style: EditingStyle;
  tier: PackageTier;
  price: number;
  currency: Currency;
  revisionsAllowed: number;
  deadline: Date;
  assignedEditor: FounderEditor;
  rawFootageUrl?: string;
  status: ProposalStatus;
  rejectionReason?: string;
  version: number;
  sentAt: Date;
  respondedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectDoc {
  _id?: ObjectId;
  proposalId: ObjectId;
  clientId: ObjectId;
  title: string;
  format: VideoFormat;
  style: EditingStyle;
  tier: PackageTier;
  assignedEditor: FounderEditor;
  status: ProjectStatus;
  paymentStatus: PaymentStatus;
  price: number;
  paidAmount: number;
  currency: Currency;
  paymentMethodNote?: string;
  deadline: Date;
  revisionsAllowed: number;
  revisionCount: number;
  outOfScopeRevisionFlagged: boolean;
  rawFootageUrl?: string;
  latestDeliveryUrl?: string;
  deliveries: Array<{ url: string; note?: string; deliveredAt: Date }>;
  revisions: Array<{
    notes: string;
    referenceImageUrl?: string;
    requestedAt: Date;
    outOfScope: boolean;
  }>;
  stageHistory: StageTimestamp[];
  deadlineWarningSent?: { h48?: boolean; h24?: boolean };
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewDoc {
  _id?: ObjectId;
  projectId: ObjectId;
  clientId: ObjectId;
  clientName: string;
  clientBrand?: string;
  rating: number;
  comment?: string;
  featuredOnWebsite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ExpenseDoc {
  _id?: ObjectId;
  title: string;
  amount: number;
  currency: Currency;
  category: string;
  incurredAt: Date;
  notes?: string;
  createdAt: Date;
}

export interface PortfolioItemDoc {
  _id?: ObjectId;
  title: string;
  clientLabel?: string;
  format: VideoFormat;
  style: EditingStyle;
  thumbnailUrl: string;
  previewClipUrl?: string;
  fullVideoUrl: string;
  highlightMetric?: string;
  featured: boolean;
  order: number;
  createdAt: Date;
}

export interface PricingTierDoc {
  _id?: ObjectId;
  tier: PackageTier;
  name: string;
  tagline: string;
  startingPriceUsd: number | null;
  customQuoteOnly: boolean;
  turnaroundLabel: string;
  features: string[];
  highlighted: boolean;
  order: number;
  updatedAt: Date;
}

export interface AnalyticsEventDoc {
  _id?: ObjectId;
  type: AnalyticsEventType;
  userId?: ObjectId;
  proposalId?: ObjectId;
  projectId?: ObjectId;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}
