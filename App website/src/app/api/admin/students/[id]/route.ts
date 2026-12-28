import { NextResponse } from "next/server";
import { isMissingTableError } from "@/lib/server/supabase";
import { ensureAdmin, getSafeSupabaseAdmin } from "../../_lib/utils";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const { client, configured } = getSafeSupabaseAdmin();
  if (!client) {
    return NextResponse.json(
      { error: "Supabase is not configured.", supabaseConfigured: configured },
      { status: 503 }
    );
  }

  const { data: student, error: stuErr } = await client
    .from("profiles")
    .select("*")
    .eq("id", id)
    .eq("role", "student")
    .maybeSingle();

  if (stuErr) {
    if (isMissingTableError(stuErr)) {
      return NextResponse.json(
        { error: "Database migration required.", migrationRequired: true },
        { status: 404 }
      );
    }
    return NextResponse.json({ error: stuErr.message }, { status: 400 });
  }

  if (!student) {
    return NextResponse.json({ error: "Student not found." }, { status: 404 });
  }

  const [
    attemptsRes,
    testsRes,
    bookingsRes,
    meetingsRes,
    teachersRes,
    activityRes,
    doubtsRes,
    flashcardsRes,
    enrollmentsRes,
    coursesRes,
    loginsRes,
  ] = await Promise.all([
    client
      .from("test_attempts")
      .select("*")
      .eq("student_id", id)
      .order("submitted_at", { ascending: false }),
    client.from("live_tests").select("id, title, scheduled_at, total_marks"),
    client
      .from("mentorship_bookings")
      .select("*")
      .eq("student_id", id)
      .order("created_at", { ascending: false }),
    client
      .from("teacher_meetings")
      .select("*")
      .eq("student_id", id)
      .order("scheduled_at", { ascending: false }),
    client
      .from("profiles")
      .select("id, full_name, email, phone, target_exam")
      .eq("role", "teacher"),
    client
      .from("student_material_activity")
      .select("id, subject, chapter_name, opened_at")
      .eq("student_id", id)
      .order("opened_at", { ascending: false })
      .limit(200),
    client
      .from("ai_doubts")
      .select("id, subject, question_text, created_at")
      .eq("student_id", id)
      .order("created_at", { ascending: false })
      .limit(50),
    client
      .from("flashcards")
      .select("id, subject, mastery_level")
      .eq("student_id", id),
    client
      .from("course_enrollments")
      .select("id, course_id, assigned_by_admin, enrolled_at")
      .eq("student_id", id),
    client.from("courses").select("id, title, subject, exam_target, price, published_to_all"),
    client
      .from("login_logs")
      .select("*")
      .or(`user_id.eq.${id},email.eq.${student.email}`)
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  const testById = new Map<string, Record<string, unknown>>();
  for (const t of testsRes.data ?? []) {
    testById.set(String(t.id), t);
  }

  const teacherById = new Map<string, Record<string, unknown>>();
  for (const t of teachersRes.data ?? []) {
    teacherById.set(String(t.id), t);
  }

  const courseById = new Map<string, Record<string, unknown>>();
  for (const c of coursesRes.data ?? []) {
    courseById.set(String(c.id), c);
  }

  const testAttempts = (attemptsRes.data ?? []).map((a) => {
    const test = testById.get(String(a.test_id));
    return {
      ...a,
      test_title: test?.title ?? "Sunday All-India Live Test",
      test_scheduled_at: test?.scheduled_at ?? a.submitted_at,
    };
  });

  const linkedMentors = (bookingsRes.data ?? []).map((b) => {
    const teacher = teacherById.get(String(b.teacher_id));
    return {
      ...b,
      teacher_name: teacher?.full_name ?? "Mentor",
      teacher_email: teacher?.email ?? "",
      teacher_phone: teacher?.phone ?? "",
    };
  });

  const meetings = (meetingsRes.data ?? []).map((m) => {
    const teacher = teacherById.get(String(m.teacher_id));
    return {
      ...m,
      teacher_name: teacher?.full_name ?? "Mentor",
      teacher_email: teacher?.email ?? "",
    };
  });

  const subjectActivityCounts: Record<string, number> = {
    Physics: 0,
    Chemistry: 0,
    Mathematics: 0,
    Biology: 0,
  };
  for (const act of activityRes.data ?? []) {
    const subj = String(act.subject ?? "");
    if (subj in subjectActivityCounts) {
      subjectActivityCounts[subj]++;
    }
  }

  const subjectBreakdown = Object.entries(subjectActivityCounts).map(
    ([subject, sessions]) => ({ subject, sessions })
  );

  const scoreTrend = testAttempts
    .slice()
    .reverse()
    .map((a, idx) => ({
      label:
        String(a.test_title).length > 16
          ? `${String(a.test_title).slice(0, 14)}..`
          : String(a.test_title) || `Test ${idx + 1}`,
      score: Number(a.score ?? 0),
      percentile: Number(a.percentile ?? 0),
    }));

  const enrolledCourseIds = new Set<string>(
    (enrollmentsRes.data ?? []).map((e) => String(e.course_id))
  );
  const enrolledCourses = (coursesRes.data ?? []).filter(
    (c) => c.published_to_all || enrolledCourseIds.has(String(c.id))
  );

  const avgScore =
    testAttempts.length > 0
      ? Number(
          (
            testAttempts.reduce((acc, row) => acc + Number(row.score ?? 0), 0) /
            testAttempts.length
          ).toFixed(1)
        )
      : null;

  const bestRank = testAttempts.reduce<number | null>((best, row) => {
    const r = row.national_rank ? Number(row.national_rank) : null;
    if (r === null) return best;
    return best === null || r < best ? r : best;
  }, null);

  return NextResponse.json({
    student,
    analytics: {
      avgScore,
      bestRank,
      totalTests: testAttempts.length,
      materialsStudied: (activityRes.data ?? []).length,
      doubtsAsked: (doubtsRes.data ?? []).length,
      flashcardsCount: (flashcardsRes.data ?? []).length,
      subjectBreakdown,
      scoreTrend,
    },
    linkedMentors,
    meetings,
    testAttempts,
    enrolledCourses,
    recentDoubts: doubtsRes.data ?? [],
    activityLogs: loginsRes.data ?? [],
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const { id } = await context.params;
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

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (body.full_name !== undefined)
    updates.full_name = String(body.full_name).trim();
  if (body.email !== undefined)
    updates.email = String(body.email).trim().toLowerCase();
  if (body.phone !== undefined) updates.phone = String(body.phone).trim() || null;
  if (body.target_exam !== undefined)
    updates.target_exam = String(body.target_exam).trim() || null;
  if (body.class_level !== undefined)
    updates.class_level = String(body.class_level).trim() || null;
  if (body.is_village_student !== undefined)
    updates.is_village_student = Boolean(body.is_village_student);
  if (body.plan_tier !== undefined) {
    const tier = String(body.plan_tier).trim();
    if (tier === "free" || tier === "pro" || tier === "mentorship") {
      updates.plan_tier = tier;
    }
  }
  if (body.parent_whatsapp !== undefined)
    updates.parent_whatsapp = String(body.parent_whatsapp).trim() || null;
  if (body.parent_email !== undefined)
    updates.parent_email =
      String(body.parent_email).trim().toLowerCase() || null;
  if (body.notifications_enabled !== undefined)
    updates.notifications_enabled = Boolean(body.notifications_enabled);

  const { data, error } = await client
    .from("profiles")
    .update(updates)
    .eq("id", id)
    .eq("role", "student")
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ student: data });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const { client } = getSafeSupabaseAdmin();
  if (!client) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  // Safely clean dependent student records
  await Promise.all([
    client.from("course_enrollments").delete().eq("student_id", id),
    client.from("test_attempts").delete().eq("student_id", id),
    client.from("teacher_meetings").delete().eq("student_id", id),
    client.from("mentorship_bookings").delete().eq("student_id", id),
    client.from("student_material_activity").delete().eq("student_id", id),
    client.from("flashcards").delete().eq("student_id", id),
    client.from("cheat_sheets").delete().eq("student_id", id),
    client.from("ai_doubts").delete().eq("student_id", id),
    client.from("notifications").delete().eq("user_id", id),
  ]);

  const { error } = await client
    .from("profiles")
    .delete()
    .eq("id", id)
    .eq("role", "student");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true, id });
}
