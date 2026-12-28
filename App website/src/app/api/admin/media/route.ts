import { NextResponse } from "next/server";
import {
  cloudinary,
  ensureCloudinaryConfig,
  isCloudinaryConfigured,
} from "@/lib/server/cloudinary";
import { isMissingTableError } from "@/lib/server/supabase";
import { ensureAdmin, getSafeSupabaseAdmin } from "../_lib/utils";

export const dynamic = "force-dynamic";

interface UnifiedMediaAsset {
  public_id: string;
  secure_url: string;
  resource_type: "image" | "raw" | "video";
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  folder: string;
  tags: string[];
  context: Record<string, string>;
  created_at: string;
  db_id: string | null;
  uploader_id: string | null;
  uploader_role: "student" | "teacher" | "admin" | "system";
  uploader_name: string | null;
  uploader_email: string | null;
  context_tag: string | null;
  source: "cloudinary+db" | "cloudinary" | "db";
}

function inferRoleFromAsset(
  publicId: string,
  folder: string,
  tags: string[],
  context: Record<string, string>
): "student" | "teacher" | "admin" | "system" {
  const ctxRole = String(context.uploader_role ?? context.role ?? "").toLowerCase();
  if (ctxRole === "student" || ctxRole === "teacher" || ctxRole === "admin") {
    return ctxRole;
  }
  const lowered = `${folder} ${publicId} ${tags.join(" ")}`.toLowerCase();
  if (lowered.includes("student") || lowered.includes("doubt")) return "student";
  if (lowered.includes("teacher") || lowered.includes("mentor")) return "teacher";
  if (lowered.includes("admin") || lowered.includes("course")) return "admin";
  return "system";
}

async function fetchCloudinaryByType(resourceType: "image" | "raw" | "video") {
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = (await cloudinary.api.resources({
      type: "upload",
      resource_type: resourceType,
      max_results: 100,
      context: true,
      tags: true,
    })) as { resources?: Record<string, unknown>[] };
    return (res.resources ?? []).map((r) => ({
      ...r,
      resource_type: resourceType,
    }));
  } catch {
    return [];
  }
}

export async function GET(request: Request) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const cloudinaryReady = isCloudinaryConfigured();
  const { client, configured: supabaseConfigured } = getSafeSupabaseAdmin();

  let migrationRequired = !supabaseConfigured;
  let dbAssets: Record<string, unknown>[] = [];
  const profileById = new Map<string, Record<string, unknown>>();
  const profileByEmail = new Map<string, Record<string, unknown>>();

  if (client) {
    const [mediaRes, profilesRes] = await Promise.all([
      client
        .from("media_assets")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(500),
      client
        .from("profiles")
        .select("id, full_name, email, role")
        .limit(2000),
    ]);

    if (mediaRes.error && isMissingTableError(mediaRes.error)) {
      migrationRequired = true;
    } else {
      dbAssets = mediaRes.data ?? [];
    }

    for (const p of profilesRes.data ?? []) {
      profileById.set(String(p.id), p);
      if (p.email) profileByEmail.set(String(p.email).toLowerCase(), p);
    }
  }

  const dbByPublicId = new Map<string, Record<string, unknown>>();
  for (const row of dbAssets) {
    if (row.cloudinary_public_id) {
      dbByPublicId.set(String(row.cloudinary_public_id), row);
    }
  }

  let cloudinaryResources: Record<string, unknown>[] = [];
  let cloudinaryError: string | null = null;

  if (cloudinaryReady) {
    try {
      ensureCloudinaryConfig();
      const [images, rawFiles, videos] = await Promise.all([
        fetchCloudinaryByType("image"),
        fetchCloudinaryByType("raw"),
        fetchCloudinaryByType("video"),
      ]);
      cloudinaryResources = [...images, ...rawFiles, ...videos];
    } catch (err) {
      cloudinaryError =
        err instanceof Error
          ? err.message
          : "Failed to fetch live resources from Cloudinary.";
    }
  } else {
    cloudinaryError = "Cloudinary server credentials are not configured.";
  }

  const seenPublicIds = new Set<string>();
  const unified: UnifiedMediaAsset[] = [];

  for (const r of cloudinaryResources) {
    const publicId = String(r.public_id ?? "");
    if (!publicId) continue;
    seenPublicIds.add(publicId);

    const dbRow = dbByPublicId.get(publicId);
    const rawContext = (
      (r.context as { custom?: Record<string, string> } | undefined)?.custom ??
      {}
    ) as Record<string, string>;
    const tags = Array.isArray(r.tags) ? r.tags.map(String) : [];
    const folder =
      String(r.asset_folder ?? r.folder ?? "") ||
      (publicId.includes("/") ? publicId.slice(0, publicId.lastIndexOf("/")) : "");

    const uploaderId = dbRow?.uploader_id
      ? String(dbRow.uploader_id)
      : rawContext.uploader_id ?? null;
    const uploaderEmail = dbRow?.uploader_email
      ? String(dbRow.uploader_email)
      : rawContext.uploader_email ?? null;

    const matchedProfile =
      (uploaderId ? profileById.get(uploaderId) : undefined) ??
      (uploaderEmail
        ? profileByEmail.get(uploaderEmail.toLowerCase())
        : undefined);

    const rawDbRole = String(dbRow?.uploader_role ?? matchedProfile?.role ?? "").toLowerCase();
    const uploaderRole: "student" | "teacher" | "admin" | "system" =
      rawDbRole === "student" ||
      rawDbRole === "teacher" ||
      rawDbRole === "admin"
        ? rawDbRole
        : inferRoleFromAsset(publicId, folder, tags, rawContext);

    unified.push({
      public_id: publicId,
      secure_url: String(r.secure_url ?? dbRow?.secure_url ?? ""),
      resource_type:
        r.resource_type === "raw" || r.resource_type === "video"
          ? r.resource_type
          : "image",
      format: String(r.format ?? ""),
      bytes: Number(r.bytes ?? dbRow?.bytes ?? 0),
      width: r.width ? Number(r.width) : null,
      height: r.height ? Number(r.height) : null,
      folder,
      tags,
      context: rawContext,
      created_at: String(r.created_at ?? dbRow?.created_at ?? new Date().toISOString()),
      db_id: dbRow?.id ? String(dbRow.id) : null,
      uploader_id: uploaderId,
      uploader_role: uploaderRole,
      uploader_name: matchedProfile?.full_name
        ? String(matchedProfile.full_name)
        : rawContext.uploader_name ?? null,
      uploader_email:
        uploaderEmail ??
        (matchedProfile?.email ? String(matchedProfile.email) : null),
      context_tag: dbRow?.context_tag
        ? String(dbRow.context_tag)
        : rawContext.context_tag ?? rawContext.caption ?? null,
      source: dbRow ? "cloudinary+db" : "cloudinary",
    });
  }

  // Include any Supabase media_assets rows not in the first Cloudinary page
  for (const row of dbAssets) {
    const publicId = String(row.cloudinary_public_id ?? "");
    if (!publicId || seenPublicIds.has(publicId)) continue;
    const uploaderId = row.uploader_id ? String(row.uploader_id) : null;
    const uploaderEmail = row.uploader_email ? String(row.uploader_email) : null;
    const matchedProfile =
      (uploaderId ? profileById.get(uploaderId) : undefined) ??
      (uploaderEmail
        ? profileByEmail.get(uploaderEmail.toLowerCase())
        : undefined);
    const rawRole = String(row.uploader_role ?? matchedProfile?.role ?? "").toLowerCase();
    const uploaderRole: "student" | "teacher" | "admin" | "system" =
      rawRole === "student" || rawRole === "teacher" || rawRole === "admin"
        ? rawRole
        : "system";

    unified.push({
      public_id: publicId,
      secure_url: String(row.secure_url ?? ""),
      resource_type:
        row.resource_type === "raw" || row.resource_type === "video"
          ? row.resource_type
          : "image",
      format: "",
      bytes: Number(row.bytes ?? 0),
      width: null,
      height: null,
      folder: String(row.folder ?? ""),
      tags: row.context_tag ? [String(row.context_tag)] : [],
      context: row.context_tag ? { context_tag: String(row.context_tag) } : {},
      created_at: String(row.created_at ?? new Date().toISOString()),
      db_id: String(row.id),
      uploader_id: uploaderId,
      uploader_role: uploaderRole,
      uploader_name: matchedProfile?.full_name
        ? String(matchedProfile.full_name)
        : null,
      uploader_email: uploaderEmail,
      context_tag: row.context_tag ? String(row.context_tag) : null,
      source: "db",
    });
  }

  unified.sort((a, b) => b.created_at.localeCompare(a.created_at));

  return NextResponse.json({
    cloudinaryConnected: cloudinaryReady && !cloudinaryError,
    cloudinaryError,
    migrationRequired,
    assets: unified,
    counts: {
      all: unified.length,
      students: unified.filter((a) => a.uploader_role === "student").length,
      teachers: unified.filter((a) => a.uploader_role === "teacher").length,
      totalBytes: unified.reduce((acc, a) => acc + a.bytes, 0),
    },
  });
}

export async function PATCH(request: Request) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  let body: {
    public_id?: string;
    resource_type?: "image" | "raw" | "video";
    tags?: string[] | string;
    context_tag?: string;
    caption?: string;
    uploader_role?: string;
  } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const publicId = String(body.public_id ?? "").trim();
  if (!publicId) {
    return NextResponse.json(
      { error: "public_id is required." },
      { status: 400 }
    );
  }

  const resourceType = body.resource_type ?? "image";
  const normalizedTags = Array.isArray(body.tags)
    ? body.tags.map((t) => t.trim()).filter(Boolean)
    : typeof body.tags === "string"
      ? body.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  const contextTag =
    body.context_tag !== undefined ? String(body.context_tag).trim() : undefined;
  const caption =
    body.caption !== undefined ? String(body.caption).trim() : undefined;

  let cloudinaryUpdated = false;
  let cloudinaryError: string | null = null;

  if (isCloudinaryConfigured()) {
    try {
      ensureCloudinaryConfig();
      const contextPairs: string[] = [];
      if (contextTag !== undefined) {
        contextPairs.push(`context_tag=${contextTag.replace(/[|=]/g, " ")}`);
      }
      if (caption !== undefined) {
        contextPairs.push(`caption=${caption.replace(/[|=]/g, " ")}`);
      }
      if (body.uploader_role) {
        contextPairs.push(
          `uploader_role=${String(body.uploader_role).replace(/[|=]/g, " ")}`
        );
      }

      await cloudinary.api.update(publicId, {
        resource_type: resourceType,
        tags: normalizedTags.join(","),
        ...(contextPairs.length > 0 ? { context: contextPairs.join("|") } : {}),
      });
      cloudinaryUpdated = true;
    } catch (err) {
      cloudinaryError =
        err instanceof Error
          ? err.message
          : "Failed to update Cloudinary metadata.";
    }
  }

  let dbUpdated = false;
  const { client } = getSafeSupabaseAdmin();
  if (client && (contextTag !== undefined || body.uploader_role !== undefined)) {
    const dbPatch: Record<string, unknown> = {};
    if (contextTag !== undefined) dbPatch.context_tag = contextTag;
    if (body.uploader_role !== undefined)
      dbPatch.uploader_role = body.uploader_role;

    const { error } = await client
      .from("media_assets")
      .update(dbPatch)
      .eq("cloudinary_public_id", publicId);
    if (!error) dbUpdated = true;
  }

  if (!cloudinaryUpdated && !dbUpdated && cloudinaryError) {
    return NextResponse.json({ error: cloudinaryError }, { status: 400 });
  }

  return NextResponse.json({
    updated: true,
    public_id: publicId,
    tags: normalizedTags,
    context_tag: contextTag,
    cloudinaryUpdated,
    dbUpdated,
    cloudinaryError,
  });
}

export async function DELETE(request: Request) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  let body: {
    public_id?: string;
    resource_type?: "image" | "raw" | "video";
    items?: Array<{
      public_id: string;
      resource_type?: "image" | "raw" | "video";
    }>;
  } = {};

  try {
    body = (await request.json()) as typeof body;
  } catch {
    const { searchParams } = new URL(request.url);
    const pid = searchParams.get("public_id");
    const rtype = searchParams.get("resource_type") as
      | "image"
      | "raw"
      | "video"
      | null;
    if (pid) {
      body = { public_id: pid, resource_type: rtype ?? "image" };
    }
  }

  const items = Array.isArray(body.items)
    ? body.items.filter((i) => i && typeof i.public_id === "string" && i.public_id.trim())
    : body.public_id
      ? [
          {
            public_id: body.public_id.trim(),
            resource_type: body.resource_type ?? "image",
          },
        ]
      : [];

  if (items.length === 0) {
    return NextResponse.json(
      { error: "Provide public_id or items[] to delete." },
      { status: 400 }
    );
  }

  const grouped = new Map<"image" | "raw" | "video", string[]>();
  for (const item of items) {
    const rt: "image" | "raw" | "video" =
      item.resource_type === "raw" || item.resource_type === "video"
        ? item.resource_type
        : "image";
    if (!grouped.has(rt)) grouped.set(rt, []);
    grouped.get(rt)!.push(item.public_id);
  }

  const deletedFromCloudinary: string[] = [];
  const errors: string[] = [];

  if (isCloudinaryConfigured()) {
    ensureCloudinaryConfig();
    for (const [resourceType, publicIds] of grouped.entries()) {
      // Cloudinary delete_resources accepts up to 100 public_ids per call
      for (let i = 0; i < publicIds.length; i += 100) {
        const chunk = publicIds.slice(i, i + 100);
        try {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const res = (await cloudinary.api.delete_resources(chunk, {
            resource_type: resourceType,
          })) as { deleted?: Record<string, string> };
          for (const [pid, status] of Object.entries(res.deleted ?? {})) {
            if (status === "deleted" || status === "not_found") {
              deletedFromCloudinary.push(pid);
            } else {
              errors.push(`${pid}: ${status}`);
            }
          }
        } catch (err) {
          errors.push(
            err instanceof Error
              ? err.message
              : `Cloudinary delete failed for ${resourceType}`
          );
        }
      }
    }
  }

  const allPublicIds = items.map((i) => i.public_id);
  let deletedFromSupabase = 0;
  const { client } = getSafeSupabaseAdmin();
  if (client) {
    const { data, error } = await client
      .from("media_assets")
      .delete()
      .in("cloudinary_public_id", allPublicIds)
      .select("id");
    if (!error) {
      deletedFromSupabase = data?.length ?? 0;
    } else if (!isMissingTableError(error)) {
      errors.push(`Supabase delete: ${error.message}`);
    }
  }

  return NextResponse.json({
    deleted: true,
    requestedCount: items.length,
    deletedFromCloudinary,
    deletedFromSupabase,
    errors,
  });
}
