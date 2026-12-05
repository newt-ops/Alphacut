import { z } from "zod";

export const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password is too long"),
  brandName: z.string().trim().max(80).optional(),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const VerifyEmailOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  code: z.string().trim().regex(/^\d{6}$/, "Verification code must be 6 digits"),
});
export type VerifyEmailOtpInput = z.infer<typeof VerifyEmailOtpSchema>;

export const ResendOtpSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
});
export type ResendOtpInput = z.infer<typeof ResendOtpSchema>;

export const LoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});
export type LoginInput = z.infer<typeof LoginSchema>;
