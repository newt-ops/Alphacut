import { z } from "zod";
import {
  CurrencySchema,
  EditingStyleSchema,
  FounderEditorSchema,
  PackageTierSchema,
  ProposalStatusSchema,
  VideoFormatSchema,
} from "./enums.js";

export const ExternalAssetUrlSchema = z
  .string()
  .trim()
  .url("Must be a valid HTTPS URL")
  .refine((val) => val.startsWith("https://"), "Asset URL must use HTTPS");

const ProposalEditableFields = {
  title: z.string().trim().min(3, "Title is required").max(140),
  description: z.string().trim().min(10, "Include agreed project scope").max(4000),
  format: VideoFormatSchema,
  style: EditingStyleSchema,
  tier: PackageTierSchema,
  price: z.number().positive("Price must be greater than zero"),
  currency: CurrencySchema,
  revisionsAllowed: z.number().int().min(0).max(20),
  deadline: z.string().datetime({ offset: true }).or(z.string().min(4)),
  assignedEditor: FounderEditorSchema,
  rawFootageUrl: ExternalAssetUrlSchema.optional(),
};

export const CreateProposalSchema = z.object({
  clientId: z.string().min(1, "Client selection is required"),
  ...ProposalEditableFields,
  currency: CurrencySchema.default("USD"),
  revisionsAllowed: z.number().int().min(0).max(20).default(2),
  assignedEditor: FounderEditorSchema.default("shared"),
});
export type CreateProposalInput = z.infer<typeof CreateProposalSchema>;

export const UpdateProposalSchema = z.object(ProposalEditableFields).partial();
export type UpdateProposalInput = z.infer<typeof UpdateProposalSchema>;

export const RejectProposalSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});
export type RejectProposalInput = z.infer<typeof RejectProposalSchema>;

export const ProposalRecordSchema = CreateProposalSchema.extend({
  id: z.string(),
  status: ProposalStatusSchema,
  rejectionReason: z.string().optional(),
  sentAt: z.string(),
  respondedAt: z.string().optional(),
  version: z.number().int().min(1),
});
export type ProposalRecord = z.infer<typeof ProposalRecordSchema>;
