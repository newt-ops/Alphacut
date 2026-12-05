import { z } from "zod";

export const UserRoleSchema = z.enum(["super_admin", "client"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export const VideoFormatSchema = z.enum(["short_form_9_16", "long_form_16_9"]);
export type VideoFormat = z.infer<typeof VideoFormatSchema>;

export const EditingStyleSchema = z.enum([
  "viral_animation_breakdowns",
  "cinematic_short_film",
  "saas_animations",
  "hook_driven_talking_head",
  "storytelling_explainer",
]);
export type EditingStyle = z.infer<typeof EditingStyleSchema>;

export const PackageTierSchema = z.enum(["basic", "professional", "premium", "custom"]);
export type PackageTier = z.infer<typeof PackageTierSchema>;

export const ProposalStatusSchema = z.enum(["sent", "accepted", "rejected", "closed"]);
export type ProposalStatus = z.infer<typeof ProposalStatusSchema>;

export const ProjectStatusSchema = z.enum([
  "in_progress",
  "in_review",
  "revision_requested",
  "approved",
  "paid_closed",
]);
export type ProjectStatus = z.infer<typeof ProjectStatusSchema>;

export const PaymentStatusSchema = z.enum(["unpaid", "partial", "paid", "refunded"]);
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;

export const CurrencySchema = z.enum(["USD", "ETB"]);
export type Currency = z.infer<typeof CurrencySchema>;

export const FounderEditorSchema = z.enum(["aymen", "amir", "shared"]);
export type FounderEditor = z.infer<typeof FounderEditorSchema>;

export const AnalyticsEventTypeSchema = z.enum([
  "user_registered",
  "email_verified",
  "telegram_linked",
  "proposal_sent",
  "proposal_accepted",
  "proposal_rejected",
  "proposal_resent",
  "project_in_review",
  "revision_requested",
  "project_approved",
  "project_paid_closed",
]);
export type AnalyticsEventType = z.infer<typeof AnalyticsEventTypeSchema>;

export const EDITING_STYLE_LABELS: Record<EditingStyle, string> = {
  viral_animation_breakdowns: "Viral Animation Breakdowns",
  cinematic_short_film: "Cinematic Short-Film",
  saas_animations: "SaaS Animations",
  hook_driven_talking_head: "Hook-Driven Talking-Head",
  storytelling_explainer: "Storytelling & Explainer",
};

export const VIDEO_FORMAT_LABELS: Record<VideoFormat, string> = {
  short_form_9_16: "Short-Form (9:16)",
  long_form_16_9: "Long-Form (16:9)",
};
