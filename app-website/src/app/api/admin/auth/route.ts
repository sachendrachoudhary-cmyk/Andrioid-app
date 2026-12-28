import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  getAdminCookieOptions,
  requireAdminRequest,
  signAdminSession,
} from "@/lib/server/adminAuth";
import { isMissingTableError } from "@/lib/server/supabase";
import {
  getSafeSupabaseAdmin,
  parseDeviceInfo,
  sha256Hex,
  verifyAdminPasswordHash,
} from "../_lib/utils";

const REQUIRED_ADMIN_EMAIL = "Admin@123";
const REQUIRED_ADMIN_PASSWORD = "Admin@123";

export const dynamic = "force-dynamic";

async function writeAdminLoginLog(params: {
  email: string;
  action: "admin_login" | "failed_login";
  deviceInfo: { userAgent: string; ip: string; source: string };
}): Promise<{ logged: boolean; migrationRequired: boolean }> {
  const { client } = getSafeSupabaseAdmin();
  if (!client) {
    return { logged: false, migrationRequired: true };
  }

  const { error } = await client.from("login_logs").insert({
    email: params.email,
    role: "admin",
    action: params.action,
    device_info: params.deviceInfo,
  });

  if (error) {
    if (isMissingTableError(error)) {
      return { logged: false, migrationRequired: true };
    }
    return { logged: false, migrationRequired: false };
  }

  return { logged: true, migrationRequired: false };
}

export async function GET(request: Request) {
  const session = await requireAdminRequest(request);
  const { client, configured } = getSafeSupabaseAdmin();

  let migrationRequired = !configured;
  if (client) {
    const { error } = await client
      .from("admin_accounts")
      .select("id")
      .limit(1);
    if (error && isMissingTableError(error)) {
      migrationRequired = true;
    }
  }

  if (!session) {
    return NextResponse.json(
      {
        authenticated: false,
        migrationRequired,
        supabaseConfigured: configured,
      },
      { status: 200 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    email: session.email,
    role: session.role,
    exp: session.exp,
    migrationRequired,
    supabaseConfigured: configured,
  });
}

export async function POST(request: Request) {
  let body: { email?: unknown; password?: unknown } = {};
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const email = typeof body.email === "string" ? body.email.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  const deviceInfo = parseDeviceInfo(request);

  if (!email || !password) {
    await writeAdminLoginLog({
      email: email || "(empty)",
      action: "failed_login",
      deviceInfo,
    });
    return NextResponse.json(
      { error: "Both admin email and password are required." },
      { status: 400 }
    );
  }

  const { client, configured } = getSafeSupabaseAdmin();
  let migrationRequired = !configured;
  let verified = false;
  let verifiedEmail = email;
  let verifiedAgainstDb = false;

  if (client) {
    const { data: account, error } = await client
      .from("admin_accounts")
      .select("id, email, password_hash, role")
      .eq("email", email)
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        migrationRequired = true;
        // Strict exact fallback verification when schema.sql hasn't been executed yet
        verified =
          email === REQUIRED_ADMIN_EMAIL &&
          password === REQUIRED_ADMIN_PASSWORD;
      } else {
        // Non-migration DB error: only allow strict exact match and flag error
        verified =
          email === REQUIRED_ADMIN_EMAIL &&
          password === REQUIRED_ADMIN_PASSWORD;
      }
    } else if (account) {
      verifiedAgainstDb = true;
      verified = verifyAdminPasswordHash(password, account.password_hash);
      verifiedEmail = account.email;
    } else {
      // Table exists — check whether admin_accounts table is completely empty (unseeded)
      const { count } = await client
        .from("admin_accounts")
        .select("id", { count: "exact", head: true });

      if (
        (count === 0 || count === null) &&
        email === REQUIRED_ADMIN_EMAIL &&
        password === REQUIRED_ADMIN_PASSWORD
      ) {
        // Auto-seed the official Admin@123 account cleanly into admin_accounts (64-char hex SHA-256 matching schema.sql)
        await client.from("admin_accounts").insert({
          email: REQUIRED_ADMIN_EMAIL,
          password_hash: sha256Hex(REQUIRED_ADMIN_PASSWORD),
          role: "super_admin",
        });
        verified = true;
        verifiedAgainstDb = true;
        verifiedEmail = REQUIRED_ADMIN_EMAIL;
      } else {
        verified = false;
      }
    }
  } else {
    verified =
      email === REQUIRED_ADMIN_EMAIL && password === REQUIRED_ADMIN_PASSWORD;
  }

  if (!verified) {
    const logResult = await writeAdminLoginLog({
      email,
      action: "failed_login",
      deviceInfo,
    });
    const res = NextResponse.json(
      {
        error: "Invalid admin credentials. Access denied.",
        dbLogRecorded: logResult.logged,
        migrationRequired: migrationRequired || logResult.migrationRequired,
      },
      { status: 401 }
    );
    res.cookies.set(ADMIN_COOKIE_NAME, "", {
      ...getAdminCookieOptions(0),
      maxAge: 0,
    });
    return res;
  }

  const logResult = await writeAdminLoginLog({
    email: verifiedEmail,
    action: "admin_login",
    deviceInfo,
  });

  const token = signAdminSession(verifiedEmail);
  const response = NextResponse.json({
    authenticated: true,
    email: verifiedEmail,
    verifiedAgainstDb,
    dbLogRecorded: logResult.logged,
    migrationRequired: migrationRequired || logResult.migrationRequired,
  });

  response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false, loggedOut: true });
  response.cookies.set(ADMIN_COOKIE_NAME, "", {
    ...getAdminCookieOptions(0),
    maxAge: 0,
  });
  return response;
}
