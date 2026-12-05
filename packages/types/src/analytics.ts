import { z } from "zod";

export const FunnelMetricsSchema = z.object({
  registeredUsers: z.number().int().nonnegative(),
  telegramLinkedUsers: z.number().int().nonnegative(),
  proposalsSent: z.number().int().nonnegative(),
  proposalsAccepted: z.number().int().nonnegative(),
  proposalsRejected: z.number().int().nonnegative(),
  projectsApproved: z.number().int().nonnegative(),
  projectsPaidClosed: z.number().int().nonnegative(),
});
export type FunnelMetrics = z.infer<typeof FunnelMetricsSchema>;

export const EditorWorkloadSchema = z.object({
  aymenActive: z.number().int().nonnegative(),
  aymenCompleted: z.number().int().nonnegative(),
  amirActive: z.number().int().nonnegative(),
  amirCompleted: z.number().int().nonnegative(),
  sharedActive: z.number().int().nonnegative(),
});
export type EditorWorkload = z.infer<typeof EditorWorkloadSchema>;

export const AnalyticsOverviewSchema = z.object({
  funnel: FunnelMetricsSchema,
  editorWorkload: EditorWorkloadSchema,
  avgProposalResponseHours: z.number().nonnegative(),
  avgEditTurnaroundHours: z.number().nonnegative(),
  revisionRatePercent: z.number().nonnegative(),
  grossRevenueUsd: z.number().nonnegative(),
  totalExpensesUsd: z.number().nonnegative(),
  netProfitUsd: z.number().nonnegative(),
});
export type AnalyticsOverview = z.infer<typeof AnalyticsOverviewSchema>;
