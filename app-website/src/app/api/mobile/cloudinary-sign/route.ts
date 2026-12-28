import { NextRequest } from "next/server";
import {
  generateSignedUploadParams,
  isCloudinaryConfigured,
} from "@/lib/server/cloudinary";
import {
  getSupabaseAdmin,
  isMissingTableError,
  isSupabaseConfigured,
} from "@/lib/server/supabase";
import { mobileJson, mobileOptions } from "@/lib/server/cors";

export const dynamic = "force-dynamic";

interface SignRequestBody {
  action?: "sign" | "commit";
  folder?: string;
  tags?: string[] | string;
  resourceType?: "image" | "raw" | "video" | "auto";
  publicId?: string;
  uploaderId?: string;
  uploaderRole?: "student" | "teacher" | "parent" | "admin";
  uploaderEmail?: string;
  contextTag?: string;
  // Optional fields for immediate logging into Supabase media_assets
  cloudinaryPublicId?: string;
  cloudinary_public_id?: string;
  secureUrl?: string;
  secure_url?: string;
  bytes?: number;
}

function sanitizeFolder(raw?: string): string {
  const cleaned = (raw ?? "gyavu/uploads")
    .trim()
    .replace(/[^a-zA-Z0-9/_-]/g, "")
    .replace(/^\/+|\/+$/g, "");
  return cleaned.startsWith("gyavu") ? cleaned : `gyavu/${cleaned || "uploads"}`;
}

async function logMediaAsset(body: SignRequestBody, folder: string) {
  const publicId = body.cloudinaryPublicId || body.cloudinary_public_id;
  const secureUrl = body.secureUrl || body.secure_url;
  if (!publicId || !secureUrl || !isSupabaseConfigured()) {
    return { logged: false, reason: "missing_asset_or_supabase" };
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("media_assets")
      .upsert(
        {
          uploader_id: body.uploaderId || null,
          uploader_role: body.uploaderRole || "student",
          uploader_email: body.uploaderEmail || null,
          cloudinary_public_id: publicId,
          secure_url: secureUrl,
          resource_type: body.resourceType || "image",
          folder,
          context_tag: body.contextTag || "mobile_upload",
          bytes: typeof body.bytes === "number" ? body.bytes : 0,
        },
        { onConflict: "cloudinary_public_id" }
      )
      .select()
      .single();

    if (error) {
      if (isMissingTableError(error)) {
        return { logged: false, reason: "schema_not_migrated" };
      }
      return { logged: false, reason: error.message };
    }

    return { logged: true, asset: data };
  } catch (err) {
    return {
      logged: false,
      reason: err instanceof Error ? err.message : "unknown_error",
    };
  }
}

export async function OPTIONS() {
  return mobileOptions();
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as SignRequestBody;
    const roleFolder =
      body.uploaderRole === "teacher"
        ? "gyavu/teachers"
        : body.uploaderRole === "student"
          ? "gyavu/students"
          : "gyavu/uploads";
    const folder = sanitizeFolder(body.folder || roleFolder);

    // Mode 1: Commit uploaded Cloudinary metadata to Supabase media_assets
    if (
      body.action === "commit" ||
      ((body.secureUrl || body.secure_url) &&
        (body.cloudinaryPublicId || body.cloudinary_public_id))
    ) {
      const logResult = await logMediaAsset(body, folder);
      return mobileJson({
        ok: true,
        ...logResult,
      });
    }

    // Mode 2: Generate signed Cloudinary upload parameters
    if (!isCloudinaryConfigured()) {
      return mobileJson(
        {
          ok: false,
          error:
            "Cloudinary server credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
        },
        503
      );
    }

    const baseTags = Array.isArray(body.tags)
      ? body.tags
      : typeof body.tags === "string"
        ? body.tags.split(",")
        : [];
    const mergedTags = Array.from(
      new Set(
        [
          "gyavu",
          body.uploaderRole ? `role_${body.uploaderRole}` : null,
          body.contextTag || null,
          ...baseTags,
        ].filter((t): t is string => Boolean(t && t.trim()))
      )
    );

    const context: Record<string, string> = {};
    if (body.uploaderRole) context.uploader_role = body.uploaderRole;
    if (body.uploaderEmail) context.uploader_email = body.uploaderEmail;
    if (body.uploaderId) context.uploader_id = body.uploaderId;
    if (body.contextTag) context.context_tag = body.contextTag;

    const signed = generateSignedUploadParams(folder, mergedTags, {
      publicId: body.publicId,
      context: Object.keys(context).length > 0 ? context : undefined,
      resourceType: body.resourceType ?? "auto",
    });

    return mobileJson({
      ok: true,
      ...signed,
    });
  } catch (err) {
    console.error("[cloudinary-sign] error:", err);
    return mobileJson(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed to generate Cloudinary upload signature.",
      },
      500
    );
  }
}
