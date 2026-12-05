import { z } from "zod";
import { CurrencySchema, PaymentStatusSchema } from "./enums.js";

export const UpdateProjectPaymentSchema = z.object({
  paymentStatus: PaymentStatusSchema,
  paidAmount: z.number().min(0).optional(),
  paymentMethodNote: z.string().trim().max(300).optional(),
  closeProject: z.boolean().optional(),
});
export type UpdateProjectPaymentInput = z.infer<typeof UpdateProjectPaymentSchema>;

export const CreateExpenseSchema = z.object({
  title: z.string().trim().min(2).max(120),
  amount: z.number().positive(),
  currency: CurrencySchema.default("USD"),
  category: z.string().trim().min(2).max(60),
  incurredAt: z.string(),
  notes: z.string().trim().max(500).optional(),
});
export type CreateExpenseInput = z.infer<typeof CreateExpenseSchema>;
