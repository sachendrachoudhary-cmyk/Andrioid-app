import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "gyavu_admin_session";
const DEFAULT_TTL_SECONDS = 60 * 60 * 24; // 24 hours

export interface AdminSessionPayload {
  email: string;
  role: "super_admin";
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  // Ephemeral fallback derived from server env if ADMIN_SESSION_SECRET is missing in local dev
  const fallbackSeed =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.CLOUDINARY_API_SECRET ||
    process.cwd();
  return crypto
    .createHash("sha256")
    .update(`gyavu-admin-fallback:${fallbackSeed}`)
    .digest("hex");
}

function computeHmac(payloadB64: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function signAdminSession(
  email: string,
  ttlSeconds = DEFAULT_TTL_SECONDS
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: AdminSessionPayload = {
    email,
    role: "super_admin",
    iat: now,
    exp: now + ttlSeconds,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = computeHmac(payloadB64);
  return `${payloadB64}.${signature}`;
}

export function verifyAdminSession(
  cookieValue: string | undefined | null
): AdminSessionPayload | null {
  if (!cookieValue || typeof cookieValue !== "string") {
    return null;
  }
  const parts = cookieValue.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) {
    return null;
  }

  const expectedSig = computeHmac(payloadB64);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const raw = Buffer.from(payloadB64, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as Partial<AdminSessionPayload>;
    if (
      !parsed ||
      typeof parsed.email !== "string" ||
      parsed.role !== "super_admin" ||
      typeof parsed.exp !== "number" ||
      typeof parsed.iat !== "number"
    ) {
      return null;
    }
    const now = Math.floor(Date.now() / 1000);
    if (parsed.exp <= now) {
      return null;
    }
    return parsed as AdminSessionPayload;
  } catch {
    return null;
  }
}

function parseCookieHeader(
  headerValue: string | null,
  cookieName: string
): string | null {
  if (!headerValue) return null;
  const pairs = headerValue.split(";");
  for (const pair of pairs) {
    const idx = pair.indexOf("=");
    if (idx === -1) continue;
    const key = pair.slice(0, idx).trim();
    if (key === cookieName) {
      return decodeURIComponent(pair.slice(idx + 1).trim());
    }
  }
  return null;
}

export async function requireAdminRequest(
  request?: Request
): Promise<AdminSessionPayload | null> {
  if (request) {
    const tokenFromHeader = parseCookieHeader(
      request.headers.get("cookie"),
      ADMIN_COOKIE_NAME
    );
    if (tokenFromHeader) {
      return verifyAdminSession(tokenFromHeader);
    }
    const authHeader = request.headers.get("authorization");
    if (authHeader?.startsWith("Bearer ")) {
      return verifyAdminSession(authHeader.slice(7).trim());
    }
  }

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    return verifyAdminSession(token);
  } catch {
    return null;
  }
}

export function getAdminCookieOptions(maxAgeSeconds = DEFAULT_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}
