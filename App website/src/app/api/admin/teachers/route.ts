import crypto from "crypto";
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
      teachers: [],
    });
  }

  const [teachersRes, bookingsRes, meetingsRes, loginsRes] = await Promise.all([
    client
      .from("profiles")
      .select("*")
      .eq("role", "teacher")
      .order("created_at", { ascending: false }),
    client.from("mentorship_bookings").select("teacher_id, student_id, final_amount, payment_status"),
    client.from("teacher_meetings").select("teacher_id, status, scheduled_at"),
    client
      .from("login_logs")
      .select("email, created_at")
      .eq("role", "teacher")
      .order("created_at", { ascending: false })
      .limit(500),
  ]);

  if (teachersRes.error && isMissingTableError(teachersRes.error)) {
    return NextResponse.json({
      supabaseConfigured: configured,
      migrationRequired: true,
      teachers: [],
    });
  }

  const studentsByTeacher = new Map<string, Set<string>>();
  const revenueByTeacher = new Map<string, number>();
  for (const b of bookingsRes.data ?? []) {
    const tid = String(b.teacher_id);
    if (!studentsByTeacher.has(tid)) studentsByTeacher.set(tid, new Set());
    studentsByTeacher.get(tid)!.add(String(b.student_id));
    revenueByTeacher.set(
      tid,
      (revenueByTeacher.get(tid) ?? 0) + Number(b.final_amount ?? 0)
    );
  }

  const meetingsByTeacher = new Map<string, number>();
  for (const m of meetingsRes.data ?? []) {
    const tid = String(m.teacher_id);
    meetingsByTeacher.set(tid, (meetingsByTeacher.get(tid) ?? 0) + 1);
  }

  const lastLoginByEmail = new Map<string, string>();
  for (const l of loginsRes.data ?? []) {
    const email = String(l.email ?? "").toLowerCase();
    if (email && !lastLoginByEmail.has(email)) {
      lastLoginByEmail.set(email, String(l.created_at));
    }
  }

  const enriched = (teachersRes.data ?? []).map((t) => {
    const tid = String(t.id);
    return {
      ...t,
      connected_students_count: studentsByTeacher.get(tid)?.size ?? 0,
      total_meetings_count: meetingsByTeacher.get(tid) ?? 0,
      total_revenue: revenueByTeacher.get(tid) ?? 0,
      last_login_at:
        lastLoginByEmail.get(String(t.email ?? "").toLowerCase()) ?? null,
    };
  });

  return NextResponse.json({
    supabaseConfigured: configured,
    migrationRequired: false,
    teachers: enriched,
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

  const fullName = String(body.full_name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();

  if (!fullName || !email) {
    return NextResponse.json(
      { error: "Teacher full_name and email are required." },
      { status: 400 }
    );
  }

  const allowedTiers = new Set(["free", "pro", "mentorship"]);
  const requestedTier = String(body.plan_tier ?? "mentorship").trim();
  const subjectsArr = Array.isArray(body.subjects)
    ? body.subjects.map((s) => String(s).trim()).filter(Boolean)
    : typeof body.subjects === "string"
      ? body.subjects
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : ["Physics"];

  const newRecord = {
    id: crypto.randomUUID(),
    email,
    full_name: fullName,
    role: "teacher",
    phone: body.phone ? String(body.phone).trim() : null,
    target_exam: body.target_exam
      ? String(body.target_exam).trim()
      : "JEE / NEET / IISER",
    class_level: body.class_level ? String(body.class_level).trim() : "11 & 12",
    avatar_url: body.avatar_url ? String(body.avatar_url).trim() : null,
    plan_tier: allowedTiers.has(requestedTier) ? requestedTier : "mentorship",
    bio: body.bio ? String(body.bio).trim() : "",
    subjects: subjectsArr,
    hourly_rate:
      body.hourly_rate !== undefined && Number(body.hourly_rate) > 0
        ? Number(body.hourly_rate)
        : 700,
    experience_years: Math.max(0, Number(body.experience_years ?? 3)),
    is_active: body.is_active !== false,
    notifications_enabled: body.notifications_enabled !== false,
  };

  const { data, error } = await client
    .from("profiles")
    .insert(newRecord)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ teacher: data }, { status: 201 });
}
