import { NextResponse } from "next/server";
import { isMissingTableError } from "@/lib/server/supabase";
import { ensureAdmin, getSafeSupabaseAdmin } from "../_lib/utils";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const { client, configured } = getSafeSupabaseAdmin();
  if (!client) {
    return NextResponse.json({
      supabaseConfigured: configured,
      migrationRequired: true,
      discounts: [],
      usageLogs: [],
    });
  }

  const [discountsRes, bookingsRes, studentsRes] = await Promise.all([
    client
      .from("discounts")
      .select("*")
      .order("created_at", { ascending: false }),
    client
      .from("mentorship_bookings")
      .select(
        "id, student_id, discount_code, hours, rate_per_hour, final_amount, payment_status, created_at"
      )
      .not("discount_code", "is", null)
      .order("created_at", { ascending: false })
      .limit(200),
    client
      .from("profiles")
      .select("id, full_name, email, is_village_student")
      .eq("role", "student"),
  ]);

  if (discountsRes.error && isMissingTableError(discountsRes.error)) {
    return NextResponse.json({
      supabaseConfigured: configured,
      migrationRequired: true,
      discounts: [],
      usageLogs: [],
    });
  }

  const studentById = new Map<string, Record<string, unknown>>();
  for (const s of studentsRes.data ?? []) {
    studentById.set(String(s.id), s);
  }

  const usageLogs = (bookingsRes.data ?? []).map((b) => {
    const stu = studentById.get(String(b.student_id));
    const baseAmount = Number(b.hours ?? 1) * Number(b.rate_per_hour ?? 700);
    const finalAmount = Number(b.final_amount ?? 0);
    return {
      id: b.id,
      code: b.discount_code,
      student_id: b.student_id,
      student_name: stu?.full_name ?? "Student",
      student_email: stu?.email ?? "",
      is_village_student: Boolean(stu?.is_village_student),
      base_amount: baseAmount,
      final_amount: finalAmount,
      saved_amount: Math.max(0, baseAmount - finalAmount),
      payment_status: b.payment_status ?? "paid",
      used_at: b.created_at,
    };
  });

  return NextResponse.json({
    supabaseConfigured: configured,
    migrationRequired: false,
    discounts: discountsRes.data ?? [],
    usageLogs,
  });
}

export async function POST(request: Request) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const { client } = getSafeSupabaseAdmin();
  if (!client) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const code = String(body.code ?? "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "");

  if (!code || code.length < 3) {
    return NextResponse.json(
      { error: "Discount code must be at least 3 alphanumeric characters." },
      { status: 400 }
    );
  }

  const discountPercent =
    body.discount_percent !== undefined && body.discount_percent !== null && body.discount_percent !== ""
      ? Math.min(100, Math.max(0, Number(body.discount_percent)))
      : 0;
  const flatAmount =
    body.flat_amount !== undefined && body.flat_amount !== null && body.flat_amount !== ""
      ? Math.max(0, Number(body.flat_amount))
      : 0;

  if (discountPercent === 0 && flatAmount === 0) {
    return NextResponse.json(
      { error: "Specify either a percentage off or a flat ₹ discount amount." },
      { status: 400 }
    );
  }

  const record = {
    code,
    discount_percent: discountPercent,
    flat_amount: flatAmount,
    is_village_special: Boolean(body.is_village_special),
    valid_from: body.valid_from
      ? new Date(String(body.valid_from)).toISOString()
      : new Date().toISOString(),
    valid_until: body.valid_until
      ? new Date(String(body.valid_until)).toISOString()
      : new Date(Date.now() + 30 * 86400_000).toISOString(),
    max_uses: Math.max(1, Number(body.max_uses ?? 100)),
    current_uses: 0,
    is_active: body.is_active !== false,
  };

  const { data, error } = await client
    .from("discounts")
    .insert(record)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ discount: data }, { status: 201 });
}

export async function PATCH(request: Request) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const { client } = getSafeSupabaseAdmin();
  if (!client) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  let body: Record<string, unknown> = {};
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const id = String(body.id ?? "").trim();
  if (!id) {
    return NextResponse.json(
      { error: "Discount id is required." },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  if (body.code !== undefined) {
    updates.code = String(body.code)
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "");
  }
  if (body.discount_percent !== undefined) {
    updates.discount_percent = Math.min(
      100,
      Math.max(0, Number(body.discount_percent))
    );
  }
  if (body.flat_amount !== undefined) {
    updates.flat_amount = Math.max(0, Number(body.flat_amount));
  }
  if (body.is_village_special !== undefined) {
    updates.is_village_special = Boolean(body.is_village_special);
  }
  if (body.valid_from !== undefined && body.valid_from !== "") {
    updates.valid_from = new Date(String(body.valid_from)).toISOString();
  }
  if (body.valid_until !== undefined && body.valid_until !== "") {
    updates.valid_until = new Date(String(body.valid_until)).toISOString();
  }
  if (body.max_uses !== undefined) {
    updates.max_uses = Math.max(1, Number(body.max_uses));
  }
  if (body.is_active !== undefined) {
    updates.is_active = Boolean(body.is_active);
  }

  const { data, error } = await client
    .from("discounts")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ discount: data });
}

export async function DELETE(request: Request) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const { client } = getSafeSupabaseAdmin();
  if (!client) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const { searchParams } = new URL(request.url);
  let id = searchParams.get("id")?.trim() ?? "";
  if (!id) {
    try {
      const body = (await request.json()) as { id?: string };
      id = String(body.id ?? "").trim();
    } catch {
      // ignore
    }
  }

  if (!id) {
    return NextResponse.json(
      { error: "Discount id is required." },
      { status: 400 }
    );
  }

  const { error } = await client.from("discounts").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true, id });
}
