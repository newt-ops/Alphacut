import { UpdateProfileSchema } from "@alphacut/types";
import { Router } from "express";
import { z } from "zod";
import { COLLECTIONS, type UserDoc } from "../db/collections.js";
import { getCollection } from "../db/mongo.js";
import { requireAuth } from "../middleware/auth.js";
import { AppError } from "../middleware/errorHandler.js";
import { validateBody } from "../middleware/validate.js";
import { createCloudinaryUploadSignature } from "../services/cloudinary.js";
import { serializeUser } from "../utils/serializers.js";

export const usersRouter: Router = Router();

usersRouter.use(requireAuth);

usersRouter.patch("/me", validateBody(UpdateProfileSchema), async (req, res) => {
  const updates = req.body as { name?: string; brandName?: string; avatarUrl?: string };
  const usersCol = getCollection<UserDoc>(COLLECTIONS.users);

  const updated = await usersCol.findOneAndUpdate(
    { _id: req.auth!.userId },
    { $set: { ...updates, updatedAt: new Date() } },
    { returnDocument: "after" },
  );

  if (!updated) {
    throw new AppError(404, "USER_NOT_FOUND", "User not found");
  }

  res.json({ ok: true, data: { user: serializeUser(updated) } });
});

const UploadPurposeSchema = z.object({
  purpose: z.enum(["avatar", "reference"]).default("avatar"),
});

usersRouter.post("/me/upload-signature", validateBody(UploadPurposeSchema), (req, res) => {
  const { purpose } = req.body as { purpose: "avatar" | "reference" };
  const folder = purpose === "avatar" ? "alphacut/avatars" : "alphacut/references";
  const signed = createCloudinaryUploadSignature(folder, "image");
  res.json({ ok: true, data: signed });
});
