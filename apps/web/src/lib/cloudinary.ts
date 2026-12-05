import { apiRequest } from "./api";

export interface SignedUploadPayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  uploadUrl: string;
}

export async function uploadImageToCloudinary(
  file: File,
  signatureEndpoint: "/api/users/me/upload-signature" | "/api/admin/cloudinary-signature",
  purpose: "avatar" | "reference" | "portfolio" = "avatar",
): Promise<string> {
  const signed = await apiRequest<SignedUploadPayload>(signatureEndpoint, {
    method: "POST",
    body: JSON.stringify(
      signatureEndpoint === "/api/users/me/upload-signature" ? { purpose } : {},
    ),
  });

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signed.apiKey);
  formData.append("timestamp", String(signed.timestamp));
  formData.append("signature", signed.signature);
  formData.append("folder", signed.folder);

  const uploadRes = await fetch(signed.uploadUrl, {
    method: "POST",
    body: formData,
  });

  if (!uploadRes.ok) {
    throw new Error("Cloudinary upload failed");
  }

  const data = (await uploadRes.json()) as { secure_url?: string };
  if (!data.secure_url) {
    throw new Error("Missing Cloudinary secure_url");
  }
  return data.secure_url;
}
