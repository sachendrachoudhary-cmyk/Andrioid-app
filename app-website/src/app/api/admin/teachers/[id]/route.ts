import crypto from "crypto";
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

  const { data: teacher, error: teacherErr } = await client
    .from("profiles")
    .select("*")
    .eq("id", id)
    .eq("role", "teacher")
    .maybeSingle();

  if (teacherErr) {
    if (isMissingTableError(teacherErr)) {
      return NextResponse.json(
        { error: "Database migration required.", migrationRequired: true },
        { status: 404 }
      );
    }
    return NextResponse.json({ error: teacherErr.message }, { status: 400 });
  }

  if (!teacher) {
    return NextResponse.json({ error: "Teacher not found." }, { status: 404 });
  }

  const [bookingsRes, meetingsRes, loginsRes, mediaRes, allStudentsRes] =
    await Promise.all([
      client
        .from("mentorship_bookings")
        .select("*")
        .eq("teacher_id", id)
        .order("created_at", { ascending: false }),
      client
        .from("teacher_meetings")
        .select("*")
        .eq("teacher_id", id)
        .order("scheduled_at", { ascending: false }),
      client
        .from("login_logs")
        .select("*")
        .or(`user_id.eq.${id},email.eq.${teacher.email}`)
        .order("created_at", { ascending: false })
        .limit(30),
      client
        .from("media_assets")
        .select("*")
        .eq("uploader_id", id)
        .order("created_at", { ascending: false })
        .limit(30),
      client
        .from("profiles")
        .select("id, full_name, email, target_exam, class_level, phone, is_village_student")
        .eq("role", "student"),
    ]);

  const studentMap = new Map<string, Record<string, unknown>>();
  for (const s of allStudentsRes.data ?? []) {
    studentMap.set(String(s.id), s);
  }

  const connectedStudents = (bookingsRes.data ?? []).map((b) => {
    const stu = studentMap.get(String(b.student_id));
    return {
      ...b,
      student_name: stu?.full_name ?? "Student",
      student_email: stu?.email ?? "",
      student_exam: stu?.target_exam ?? "",
      student_class: stu?.class_level ?? "",
      student_is_village: Boolean(stu?.is_village_student),
    };
  });

  const meetings = (meetingsRes.data ?? []).map((m) => {
    const stu = studentMap.get(String(m.student_id));
    return {
      ...m,
      student_name: stu?.full_name ?? "Student",
      student_email: stu?.email ?? "",
    };
  });

  return NextResponse.json({
    teacher,
    connectedStudents,
    meetings,
    activityLogs: loginsRes.data ?? [],
    uploads: mediaRes.data ?? [],
    availableStudents: allStudentsRes.data ?? [],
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

  // Handle adding a new scheduled meeting + Google Meet link
  if (body.action === "add_meeting") {
    const studentId = String(body.student_id ?? "").trim();
    const title = String(body.title ?? "Mentorship Live Session").trim();
    const scheduledAt = body.scheduled_at
      ? String(body.scheduled_at)
      : new Date(Date.now() + 86400_000).toISOString();
    const meetLink =
      String(body.meet_link ?? "").trim() ||
      `https://meet.google.com/gyv-${crypto.randomBytes(3).toString("hex")}`;

    if (!studentId) {
      return NextResponse.json(
        { error: "student_id is required to schedule a meeting." },
        { status: 400 }
      );
    }

    const { data, error } = await client
      .from("teacher_meetings")
      .insert({
        teacher_id: id,
        student_id: studentId,
        booking_id: body.booking_id ? String(body.booking_id) : null,
        title,
        scheduled_at: scheduledAt,
        meet_link: meetLink,
        notes: body.notes ? String(body.notes) : null,
        status: String(body.status ?? "scheduled"),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ meeting: data }, { status: 201 });
  }

  // Handle updating an existing meeting's time/Google Meet link/status
  if (body.action === "update_meeting") {
    const meetingId = String(body.meeting_id ?? "").trim();
    if (!meetingId) {
      return NextResponse.json(
        { error: "meeting_id is required." },
        { status: 400 }
      );
    }
    const patch: Record<string, unknown> = {};
    if (body.title !== undefined) patch.title = String(body.title);
    if (body.scheduled_at !== undefined)
      patch.scheduled_at = String(body.scheduled_at);
    if (body.meet_link !== undefined) patch.meet_link = String(body.meet_link);
    if (body.status !== undefined) patch.status = String(body.status);
    if (body.notes !== undefined) patch.notes = String(body.notes);

    const { data, error } = await client
      .from("teacher_meetings")
      .update(patch)
      .eq("id", meetingId)
      .eq("teacher_id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ meeting: data });
  }

  // Update Teacher profile fields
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
  if (body.avatar_url !== undefined)
    updates.avatar_url = String(body.avatar_url).trim() || null;
  if (body.plan_tier !== undefined) {
    const tier = String(body.plan_tier).trim();
    if (tier === "free" || tier === "pro" || tier === "mentorship") {
      updates.plan_tier = tier;
    }
  }
  if (body.bio !== undefined) updates.bio = String(body.bio).trim();
  if (body.subjects !== undefined) {
    updates.subjects = Array.isArray(body.subjects)
      ? body.subjects.map((s) => String(s).trim()).filter(Boolean)
      : String(body.subjects)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
  }
  if (body.hourly_rate !== undefined && !Number.isNaN(Number(body.hourly_rate))) {
    updates.hourly_rate = Math.max(0, Number(body.hourly_rate));
  }
  if (
    body.experience_years !== undefined &&
    !Number.isNaN(Number(body.experience_years))
  ) {
    updates.experience_years = Math.max(0, Number(body.experience_years));
  }
  if (body.is_active !== undefined) updates.is_active = Boolean(body.is_active);
  if (body.notifications_enabled !== undefined)
    updates.notifications_enabled = Boolean(body.notifications_enabled);

  const { data, error } = await client
    .from("profiles")
    .update(updates)
    .eq("id", id)
    .eq("role", "teacher")
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ teacher: data });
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

  // Clean up dependent records safely before deleting teacher profile
  await client.from("teacher_meetings").delete().eq("teacher_id", id);
  await client.from("mentorship_bookings").delete().eq("teacher_id", id);
  await client.from("notifications").delete().eq("user_id", id);

  const { error } = await client
    .from("profiles")
    .delete()
    .eq("id", id)
    .eq("role", "teacher");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true, id });
}
