import { v2 as cloudinary } from "cloudinary";

function resolveCloudinaryCredentials() {
  return {
    cloudName:
      process.env.CLOUDINARY_CLOUD_NAME?.trim() ||
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() ||
      "",
    apiKey: process.env.CLOUDINARY_API_KEY?.trim() || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET?.trim() || "",
  };
}

export function ensureCloudinaryConfig() {
  const { cloudName, apiKey, apiSecret } = resolveCloudinaryCredentials();
  if (cloudName && apiKey && apiSecret) {
    cloudinary.config({
      cloud_name: cloudName,
      api_key: apiKey,
      api_secret: apiSecret,
      secure: true,
    });
  }
  return { cloudName, apiKey, apiSecret };
}

ensureCloudinaryConfig();

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = resolveCloudinaryCredentials();
  return Boolean(
    cloudName &&
      apiKey &&
      apiSecret &&
      !cloudName.includes("your_cloudinary") &&
      !apiKey.includes("your_cloudinary")
  );
}

export interface SignedUploadOptions {
  publicId?: string;
  context?: Record<string, string>;
  resourceType?: "image" | "raw" | "video" | "auto";
}

export interface SignedUploadParams {
  timestamp: number;
  signature: string;
  apiKey: string;
  cloudName: string;
  folder: string;
  tags: string;
  context?: string;
  publicId?: string;
  resourceType: "image" | "raw" | "video" | "auto";
  uploadUrl: string;
}

export function generateSignedUploadParams(
  folder = "gyavu/uploads",
  tags: string[] | string = [],
  options: SignedUploadOptions = {}
): SignedUploadParams {
  const { cloudName, apiKey, apiSecret } = ensureCloudinaryConfig();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary credentials are not configured on the server."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const normalizedTags = Array.isArray(tags)
    ? tags
        .map((t) => t.trim())
        .filter(Boolean)
        .join(",")
    : tags.trim();

  const normalizedContext = options.context
    ? Object.entries(options.context)
        .filter(([, value]) => value !== undefined && value !== "")
        .map(([key, value]) => `${key}=${String(value).replace(/[|=]/g, " ")}`)
        .join("|")
    : undefined;

  const paramsToSign: Record<string, string | number> = {
    folder,
    timestamp,
  };

  if (normalizedTags) {
    paramsToSign.tags = normalizedTags;
  }
  if (normalizedContext) {
    paramsToSign.context = normalizedContext;
  }
  if (options.publicId) {
    paramsToSign.public_id = options.publicId;
  }

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);
  const resourceType = options.resourceType ?? "auto";

  return {
    timestamp,
    signature,
    apiKey,
    cloudName,
    folder,
    tags: normalizedTags,
    context: normalizedContext,
    publicId: options.publicId,
    resourceType,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
  };
}

export { cloudinary };
