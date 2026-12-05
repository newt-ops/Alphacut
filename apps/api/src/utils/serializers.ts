import type {
  PortfolioItem,
  PricingTier,
  ProjectRecord,
  ProposalRecord,
  UserPublic,
} from "@alphacut/types";
import { ObjectId } from "mongodb";
import type {
  PortfolioItemDoc,
  PricingTierDoc,
  ProjectDoc,
  ProposalDoc,
  UserDoc,
} from "../db/collections.js";
import { AppError } from "../middleware/errorHandler.js";

export function toObjectId(raw: string, label = "ID"): ObjectId {
  if (!ObjectId.isValid(raw)) {
    throw new AppError(400, "INVALID_ID", `Invalid ${label}`);
  }
  return new ObjectId(raw);
}

export function serializeUser(doc: UserDoc): UserPublic {
  return {
    id: doc._id!.toHexString(),
    name: doc.name,
    email: doc.email,
    role: doc.role,
    brandName: doc.brandName,
    avatarUrl: doc.avatarUrl,
    emailVerified: doc.emailVerified,
    telegramLinked: typeof doc.telegramId === "number",
    telegramUsername: doc.telegramUsername,
    createdAt: doc.createdAt.toISOString(),
  };
}

export function serializeProposal(doc: ProposalDoc): ProposalRecord {
  return {
    id: doc._id!.toHexString(),
    clientId: doc.clientId.toHexString(),
    title: doc.title,
    description: doc.description,
    format: doc.format,
    style: doc.style,
    tier: doc.tier,
    price: doc.price,
    currency: doc.currency,
    revisionsAllowed: doc.revisionsAllowed,
    deadline: doc.deadline.toISOString(),
    assignedEditor: doc.assignedEditor,
    rawFootageUrl: doc.rawFootageUrl,
    status: doc.status,
    rejectionReason: doc.rejectionReason,
    version: doc.version,
    sentAt: doc.sentAt.toISOString(),
    respondedAt: doc.respondedAt?.toISOString(),
  };
}

export function serializeProject(doc: ProjectDoc): ProjectRecord {
  return {
    id: doc._id!.toHexString(),
    proposalId: doc.proposalId.toHexString(),
    clientId: doc.clientId.toHexString(),
    title: doc.title,
    format: doc.format,
    style: doc.style,
    tier: doc.tier,
    assignedEditor: doc.assignedEditor,
    status: doc.status,
    paymentStatus: doc.paymentStatus,
    price: doc.price,
    currency: doc.currency,
    deadline: doc.deadline.toISOString(),
    revisionsAllowed: doc.revisionsAllowed,
    revisionCount: doc.revisionCount,
    outOfScopeRevisionFlagged: doc.outOfScopeRevisionFlagged,
    rawFootageUrl: doc.rawFootageUrl,
    latestDeliveryUrl: doc.latestDeliveryUrl,
    stageHistory: doc.stageHistory,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function serializePortfolioItem(doc: PortfolioItemDoc): PortfolioItem {
  return {
    id: doc._id!.toHexString(),
    title: doc.title,
    clientLabel: doc.clientLabel,
    format: doc.format,
    style: doc.style,
    thumbnailUrl: doc.thumbnailUrl,
    previewClipUrl: doc.previewClipUrl,
    fullVideoUrl: doc.fullVideoUrl,
    highlightMetric: doc.highlightMetric,
    featured: doc.featured,
    order: doc.order,
  };
}

export function serializePricingTier(doc: PricingTierDoc): PricingTier {
  return {
    id: doc._id!.toHexString(),
    tier: doc.tier,
    name: doc.name,
    tagline: doc.tagline,
    startingPriceUsd: doc.startingPriceUsd,
    customQuoteOnly: doc.customQuoteOnly,
    turnaroundLabel: doc.turnaroundLabel,
    features: doc.features,
    highlighted: doc.highlighted,
    order: doc.order,
  };
}
