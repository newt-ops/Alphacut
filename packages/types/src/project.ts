import { z } from "zod";
import {
  CurrencySchema,
  EditingStyleSchema,
  FounderEditorSchema,
  PackageTierSchema,
  PaymentStatusSchema,
  ProjectStatusSchema,
  VideoFormatSchema,
} from "./enums.js";
import { ExternalAssetUrlSchema } from "./proposal.js";

export const DeliverCutSchema = z.object({
  deliveryUrl: ExternalAssetUrlSchema,
  deliveryNote: z.string().trim().max(1000).optional(),
});
export type DeliverCutInput = z.infer<typeof DeliverCutSchema>;

export const RequestRevisionSchema = z.object({
  notes: z.string().trim().min(5, "Please describe the requested changes").max(2000),
  referenceImageUrl: ExternalAssetUrlSchema.optional(),
});
export type RequestRevisionInput = z.infer<typeof RequestRevisionSchema>;

export const SubmitReviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
});
export type SubmitReviewInput = z.infer<typeof SubmitReviewSchema>;

export const UpdateProjectMetaSchema = z.object({
  assignedEditor: FounderEditorSchema.optional(),
  rawFootageUrl: ExternalAssetUrlSchema.optional(),
  deadline: z.string().min(4).optional(),
});
export type UpdateProjectMetaInput = z.infer<typeof UpdateProjectMetaSchema>;

export const ToggleFeaturedReviewSchema = z.object({
  featuredOnWebsite: z.boolean(),
});
export type ToggleFeaturedReviewInput = z.infer<typeof ToggleFeaturedReviewSchema>;

export const StageTimestampSchema = z.object({
  status: ProjectStatusSchema,
  timestamp: z.string(),
  actorRole: z.enum(["super_admin", "client", "system"]),
});
export type StageTimestamp = z.infer<typeof StageTimestampSchema>;

export const ProjectRecordSchema = z.object({
  id: z.string(),
  proposalId: z.string(),
  clientId: z.string(),
  title: z.string(),
  format: VideoFormatSchema,
  style: EditingStyleSchema,
  tier: PackageTierSchema,
  assignedEditor: FounderEditorSchema,
  status: ProjectStatusSchema,
  paymentStatus: PaymentStatusSchema,
  price: z.number(),
  currency: CurrencySchema,
  deadline: z.string(),
  revisionsAllowed: z.number().int().min(0),
  revisionCount: z.number().int().min(0),
  outOfScopeRevisionFlagged: z.boolean(),
  rawFootageUrl: z.string().optional(),
  latestDeliveryUrl: z.string().optional(),
  stageHistory: z.array(StageTimestampSchema),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type ProjectRecord = z.infer<typeof ProjectRecordSchema>;
