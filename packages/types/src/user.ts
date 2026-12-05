import { z } from "zod";
import { UserRoleSchema } from "./enums.js";

export const UserPublicSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: UserRoleSchema,
  brandName: z.string().optional(),
  avatarUrl: z.string().url().optional(),
  emailVerified: z.boolean(),
  telegramLinked: z.boolean(),
  telegramUsername: z.string().optional(),
  createdAt: z.string(),
});
export type UserPublic = z.infer<typeof UserPublicSchema>;

export const UpdateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  brandName: z.string().trim().max(80).optional(),
  avatarUrl: z.string().url().optional(),
});
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
