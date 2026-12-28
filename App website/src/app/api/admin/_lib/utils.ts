import crypto from "crypto";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  requireAdminRequest,
  type AdminSessionPayload,
} from "@/lib/server/adminAuth";
import {
  getSupabaseAdmin,
  isMissingTableError,
  isSupabaseConfigured,
} from "@/lib/server/supabase";

export async function ensureAdmin(
  request: Request
): Promise<
  | { session: AdminSessionPayload; response?: undefined }
  | { session?: undefined; response: NextResponse }
> {
  const session = await requireAdminRequest(request);
  if (!session) {
    return {
      response: NextResponse.json(
        { error: "Unauthorized. Admin authentication is required." },
        { status: 401 }
      ),
    };
  }
  return { session };
}

export function getSafeSupabaseAdmin(): {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client: SupabaseClient<any, "public", any> | null;
  configured: boolean;
} {
  if (!isSupabaseConfigured()) {
    return { client: null, configured: false };
  }
  try {
    return { client: getSupabaseAdmin(), configured: true };
  } catch {
    return { client: null, configured: false };
  }
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value, "utf8").digest("hex");
}

function safeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies a candidate password against an `admin_accounts.password_hash` value.
 * Supports:
 * - `sha256:<hex>` or raw 64-char hex SHA-256 digest
 * - `scrypt:<salt>:<hex>`
 * - direct plaintext seed value (if schema seeded directly)
 */
export function verifyAdminPasswordHash(
  plainPassword: string,
  storedHash: string | null | undefined
): boolean {
  if (!storedHash || typeof storedHash !== "string") return false;
  const trimmed = storedHash.trim();

  if (trimmed.startsWith("sha256:")) {
    const expected = trimmed.slice(7).toLowerCase();
    return safeEqualString(sha256Hex(plainPassword).toLowerCase(), expected);
  }

  if (trimmed.startsWith("scrypt:")) {
    const parts = trimmed.split(":");
    if (parts.length === 3) {
      const [, salt, expectedHex] = parts;
      const derived = crypto
        .scryptSync(plainPassword, salt, Buffer.from(expectedHex, "hex").length)
        .toString("hex");
      return safeEqualString(derived.toLowerCase(), expectedHex.toLowerCase());
    }
    return false;
  }

  if (/^[a-f0-9]{64}$/i.test(trimmed)) {
    return safeEqualString(
      sha256Hex(plainPassword).toLowerCase(),
      trimmed.toLowerCase()
    );
  }

  return safeEqualString(plainPassword, trimmed);
}

export function parseDeviceInfo(request: Request): {
  userAgent: string;
  ip: string;
  source: string;
} {
  const ua = request.headers.get("user-agent") || "Unknown Client";
  const forwarded =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";
  return {
    userAgent: ua.slice(0, 180),
    ip: forwarded,
    source: "web-admin",
  };
}

export async function safeCountTable(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: SupabaseClient<any, "public", any>,
  table: string,
  eqFilter?: { column: string; value: string | boolean | number }
): Promise<{ count: number; missing: boolean; error?: string }> {
  let query = supabase
    .from(table)
    .select("*", { count: "exact", head: true });
  if (eqFilter) {
    query = query.eq(eqFilter.column, eqFilter.value);
  }
  const { count, error } = await query;
  if (error) {
    if (isMissingTableError(error)) {
      return { count: 0, missing: true };
    }
    return { count: 0, missing: false, error: error.message };
  }
  return { count: count ?? 0, missing: false };
}

export async function recalculateTestRankings(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  supabase: SupabaseClient<any, "public", any>,
  testId: string
): Promise<void> {
  // Prefer atomic PostgreSQL RPC defined in schema.sql when available
  const { error: rpcErr } = await supabase.rpc("recompute_test_ranks", {
    p_test_id: testId,
  });
  if (!rpcErr) return;

  const { data: attempts, error } = await supabase
    .from("test_attempts")
    .select("id, score, submitted_at")
    .eq("test_id", testId)
    .order("score", { ascending: false })
    .order("submitted_at", { ascending: true });

  if (error || !attempts || attempts.length === 0) return;

  const total = attempts.length;
  let currentRank = 1;
  let prevScore: number | null = null;

  for (let i = 0; i < total; i++) {
    const row = attempts[i];
    const numericScore = Number(row.score ?? 0);
    if (prevScore !== null && numericScore < prevScore) {
      currentRank = i + 1;
    }
    prevScore = numericScore;
    const percentile =
      total === 1
        ? 100
        : Number((((total - currentRank) / (total - 1)) * 100).toFixed(2));

    await supabase
      .from("test_attempts")
      .update({
        national_rank: currentRank,
        percentile,
      })
      .eq("id", row.id);
  }
}

export function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value
  );
}
