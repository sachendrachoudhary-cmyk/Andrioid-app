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
      teachers: [],
      parents: [],
      linkages: [],
    });
  }

  const [profilesRes, bookingsRes, meetingsRes] = await Promise.all([
    client
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(2000),
    client
      .from("mentorship_bookings")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000),
    client
      .from("teacher_meetings")
      .select("*")
      .order("scheduled_at", { ascending: false })
      .limit(1000),
  ]);

  if (profilesRes.error && isMissingTableError(profilesRes.error)) {
    return NextResponse.json({
      supabaseConfigured: configured,
      migrationRequired: true,
      students: [],
      teachers: [],
      parents: [],
      linkages: [],
    });
  }

  const profiles = profilesRes.data ?? [];
  const profileById = new Map<string, Record<string, unknown>>();
  for (const p of profiles) {
    profileById.set(String(p.id), p);
  }

  const students = profiles.filter((p) => p.role === "student");
  const teachers = profiles.filter((p) => p.role === "teacher");
  const parents = profiles
    .filter((p) => p.role === "parent")
    .map((p) => {
      const linkedStudent = p.linked_student_id
        ? profileById.get(String(p.linked_student_id))
        : null;
      return {
        ...p,
        linked_student_name: linkedStudent?.full_name ?? null,
        linked_student_email: linkedStudent?.email ?? null,
        linked_student_exam: linkedStudent?.target_exam ?? null,
      };
    });

  const meetingsByBooking = new Map<string, Record<string, unknown>>();
  const standaloneMeetings: Record<string, unknown>[] = [];
  for (const m of meetingsRes.data ?? []) {
    if (m.booking_id) {
      meetingsByBooking.set(String(m.booking_id), m);
    } else {
      standaloneMeetings.push(m);
    }
  }

  const linkages: Record<string, unknown>[] = [];

  for (const b of bookingsRes.data ?? []) {
    const student = profileById.get(String(b.student_id));
    const teacher = profileById.get(String(b.teacher_id));
    const meeting = meetingsByBooking.get(String(b.id));
    linkages.push({
      id: b.id,
      source: "booking",
      booking_id: b.id,
      meeting_id: meeting?.id ?? null,
      student_id: b.student_id,
      student_name: student?.full_name ?? "Student",
      student_email: student?.email ?? "",
      student_exam: student?.target_exam ?? "",
      student_class: student?.class_level ?? "",
      teacher_id: b.teacher_id,
      teacher_name: teacher?.full_name ?? "Teacher",
      teacher_email: teacher?.email ?? "",
      teacher_phone: teacher?.phone ?? "",
      hours: Number(b.hours ?? 1),
      rate_per_hour: Number(b.rate_per_hour ?? 700),
      discount_code: b.discount_code ?? null,
      final_amount: Number(b.final_amount ?? 0),
      payment_status: b.payment_status ?? "pending",
      status: meeting?.status ?? b.status ?? "scheduled",
      scheduled_at: meeting?.scheduled_at ?? b.scheduled_at ?? null,
      meet_link: meeting?.meet_link ?? b.meet_link ?? null,
      meeting_title: meeting?.title ?? "1-on-1 Paid Mentorship Session",
      notes: meeting?.notes ?? null,
      created_at: b.created_at,
    });
  }

  for (const m of standaloneMeetings) {
    const student = profileById.get(String(m.student_id));
    const teacher = profileById.get(String(m.teacher_id));
    linkages.push({
      id: m.id,
      source: "meeting",
      booking_id: null,
      meeting_id: m.id,
      student_id: m.student_id,
      student_name: student?.full_name ?? "Student",
      student_email: student?.email ?? "",
      student_exam: student?.target_exam ?? "",
      student_class: student?.class_level ?? "",
      teacher_id: m.teacher_id,
      teacher_name: teacher?.full_name ?? "Teacher",
      teacher_email: teacher?.email ?? "",
      teacher_phone: teacher?.phone ?? "",
      hours: 1,
      rate_per_hour: 700,
      discount_code: null,
      final_amount: 0,
      payment_status: "assigned",
      status: m.status ?? "scheduled",
      scheduled_at: m.scheduled_at ?? null,
      meet_link: m.meet_link ?? null,
      meeting_title: m.title ?? "Scheduled Mentorship Meeting",
      notes: m.notes ?? null,
      created_at: m.created_at,
    });
  }

  return NextResponse.json({
    supabaseConfigured: configured,
    migrationRequired: false,
    students,
    teachers,
    parents,
    linkages,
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

  if (body.action === "create_linkage") {
    const studentId = String(body.student_id ?? "").trim();
    const teacherId = String(body.teacher_id ?? "").trim();
    const hours = Math.max(1, Number(body.hours ?? 1));
    const ratePerHour = Number(body.rate_per_hour ?? 700);
    const finalAmount =
      body.final_amount !== undefined
        ? Number(body.final_amount)
        : hours * ratePerHour;
    const scheduledAt = body.scheduled_at
      ? String(body.scheduled_at)
      : new Date(Date.now() + 86400_000).toISOString();
    const meetLink =
      String(body.meet_link ?? "").trim() ||
      `https://meet.google.com/gyv-${crypto.randomBytes(3).toString("hex")}`;
    const title =
      String(body.title ?? "").trim() || "Paid Mentorship & Doubt Clearing";

    if (!studentId || !teacherId) {
      return NextResponse.json(
        { error: "Both student_id and teacher_id are required." },
        { status: 400 }
      );
    }

    const { data: booking, error: bookingErr } = await client
      .from("mentorship_bookings")
      .insert({
        student_id: studentId,
        teacher_id: teacherId,
        hours,
        rate_per_hour: ratePerHour,
        discount_code: body.discount_code ? String(body.discount_code) : null,
        final_amount: finalAmount,
        payment_status: String(body.payment_status ?? "paid"),
        scheduled_at: scheduledAt,
        meet_link: meetLink,
        status: "scheduled",
      })
      .select()
      .single();

    if (bookingErr) {
      return NextResponse.json(
        { error: bookingErr.message },
        { status: 400 }
      );
    }

    await client.from("teacher_meetings").insert({
      teacher_id: teacherId,
      student_id: studentId,
      booking_id: booking.id,
      title,
      scheduled_at: scheduledAt,
      meet_link: meetLink,
      notes: body.notes ? String(body.notes) : null,
      status: "scheduled",
    });

    // Notify both student and teacher
    await client.from("notifications").insert([
      {
        user_id: studentId,
        title: "Mentorship Session Scheduled",
        body: `${title} is scheduled. Join via Google Meet link in your Mentorship dashboard.`,
        category: "mentorship",
        read: false,
        sound_key: "notify",
        metadata: { booking_id: booking.id, meet_link: meetLink },
      },
      {
        user_id: teacherId,
        title: "New Student Assigned",
        body: `Admin linked a student for ${hours} hr(s) mentorship. Meeting scheduled with Google Meet link.`,
        category: "mentorship",
        read: false,
        sound_key: "notify",
        metadata: { booking_id: booking.id, meet_link: meetLink },
      },
    ]);

    return NextResponse.json({ linkage: booking }, { status: 201 });
  }

  return NextResponse.json(
    { error: "Unsupported action for /api/admin/users." },
    { status: 400 }
  );
}
