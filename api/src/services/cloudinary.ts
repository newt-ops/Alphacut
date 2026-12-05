import { v2 as cloudinary } from "cloudinary";
import { getEnv } from "../config/env.js";

export type AllowedUploadFolder =
  | "alphacut/avatars"
  | "alphacut/references"
  | "alphacut/portfolio";

export interface SignedUploadPayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: AllowedUploadFolder;
  uploadUrl: string;
}

export function createCloudinaryUploadSignature(
  folder: AllowedUploadFolder,
  resourceType: "image" | "video" | "auto" = "image",
): SignedUploadPayload {
  const env = getEnv();
  const timestamp = Math.floor(Date.now() / 1000);

  const signature = cloudinary.utils.api_sign_request(
    {
      timestamp,
      folder,
    },
    env.CLOUDINARY_API_SECRET,
  );

  return {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    timestamp,
    signature,
    folder,
    uploadUrl: `https://api.cloudinary.com/v1_1/${env.CLOUDINARY_CLOUD_NAME}/${resourceType}/upload`,
  };
}
