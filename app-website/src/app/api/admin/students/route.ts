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
      students: [],
    });
  }

  const [studentsRes, teachersRes, attemptsRes, bookingsRes, enrollmentsRes] =
    await Promise.all([
      client
        .from("profiles")
        .select("*")
        .eq("role", "student")
        .order("created_at", { ascending: false }),
      client.from("profiles").select("id, full_name, email").eq("role", "teacher"),
      client.from("test_attempts").select("student_id, score, national_rank"),
      client
        .from("mentorship_bookings")
        .select("student_id, teacher_id, status, scheduled_at")
        .order("created_at", { ascending: false }),
      client.from("course_enrollments").select("student_id, course_id"),
    ]);

  if (studentsRes.error && isMissingTableError(studentsRes.error)) {
    return NextResponse.json({
      supabaseConfigured: configured,
      migrationRequired: true,
      students: [],
    });
  }

  const teacherNameById = new Map<string, string>();
  for (const t of teachersRes.data ?? []) {
    teacherNameById.set(String(t.id), String(t.full_name ?? t.email ?? "Mentor"));
  }

  const attemptStats = new Map<
    string,
    { count: number; scoreSum: number; bestRank: number | null }
  >();
  for (const a of attemptsRes.data ?? []) {
    const sid = String(a.student_id);
    const prev = attemptStats.get(sid) ?? {
      count: 0,
      scoreSum: 0,
      bestRank: null,
    };
    prev.count++;
    prev.scoreSum += Number(a.score ?? 0);
    const r = a.national_rank ? Number(a.national_rank) : null;
    if (r !== null && (prev.bestRank === null || r < prev.bestRank)) {
      prev.bestRank = r;
    }
    attemptStats.set(sid, prev);
  }

  const linkedTeacherByStudent = new Map<
    string,
    { teacherId: string; teacherName: string }
  >();
  for (const b of bookingsRes.data ?? []) {
    const sid = String(b.student_id);
    if (!linkedTeacherByStudent.has(sid)) {
      const tid = String(b.teacher_id);
      linkedTeacherByStudent.set(sid, {
        teacherId: tid,
        teacherName: teacherNameById.get(tid) ?? "Assigned Mentor",
      });
    }
  }

  const courseCountByStudent = new Map<string, number>();
  for (const e of enrollmentsRes.data ?? []) {
    const sid = String(e.student_id);
    courseCountByStudent.set(sid, (courseCountByStudent.get(sid) ?? 0) + 1);
  }

  const enriched = (studentsRes.data ?? []).map((s) => {
    const sid = String(s.id);
    const stats = attemptStats.get(sid);
    const teacherLink = linkedTeacherByStudent.get(sid);
    return {
      ...s,
      tests_taken: stats?.count ?? 0,
      avg_score:
        stats && stats.count > 0
          ? Number((stats.scoreSum / stats.count).toFixed(1))
          : null,
      best_rank: stats?.bestRank ?? null,
      linked_teacher_id: teacherLink?.teacherId ?? null,
      linked_teacher_name: teacherLink?.teacherName ?? null,
      enrolled_courses_count: courseCountByStudent.get(sid) ?? 0,
    };
  });

  return NextResponse.json({
    supabaseConfigured: configured,
    migrationRequired: false,
    students: enriched,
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
      { error: "Student full_name and email are required." },
      { status: 400 }
    );
  }

  const record = {
    id: crypto.randomUUID(),
    email,
    full_name: fullName,
    role: "student",
    phone: body.phone ? String(body.phone).trim() : null,
    target_exam: body.target_exam ? String(body.target_exam).trim() : "JEE Main",
    class_level: body.class_level ? String(body.class_level).trim() : "12",
    is_village_student: Boolean(body.is_village_student),
    plan_tier: body.plan_tier ? String(body.plan_tier).trim() : "free",
    parent_whatsapp: body.parent_whatsapp
      ? String(body.parent_whatsapp).trim()
      : null,
    parent_email: body.parent_email
      ? String(body.parent_email).trim().toLowerCase()
      : null,
    notifications_enabled: body.notifications_enabled !== false,
  };

  const { data, error } = await client
    .from("profiles")
    .insert(record)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ student: data }, { status: 201 });
}
