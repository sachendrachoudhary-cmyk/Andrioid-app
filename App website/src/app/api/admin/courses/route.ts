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
      courses: [],
      students: [],
    });
  }

  const [coursesRes, enrollmentsRes, studentsRes] = await Promise.all([
    client
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false }),
    client.from("course_enrollments").select("course_id, student_id, assigned_by_admin, enrolled_at"),
    client
      .from("profiles")
      .select("id, full_name, email, target_exam, class_level, is_village_student, plan_tier")
      .eq("role", "student")
      .order("full_name", { ascending: true }),
  ]);

  if (coursesRes.error && isMissingTableError(coursesRes.error)) {
    return NextResponse.json({
      supabaseConfigured: configured,
      migrationRequired: true,
      courses: [],
      students: [],
    });
  }

  const studentIdsByCourse = new Map<string, string[]>();
  for (const e of enrollmentsRes.data ?? []) {
    const cid = String(e.course_id);
    if (!studentIdsByCourse.has(cid)) studentIdsByCourse.set(cid, []);
    studentIdsByCourse.get(cid)!.push(String(e.student_id));
  }

  const students = studentsRes.data ?? [];
  const courses = (coursesRes.data ?? []).map((c) => {
    const enrolledIds = studentIdsByCourse.get(String(c.id)) ?? [];
    return {
      ...c,
      enrolled_student_ids: enrolledIds,
      enrolled_count: c.published_to_all ? students.length : enrolledIds.length,
    };
  });

  return NextResponse.json({
    supabaseConfigured: configured,
    migrationRequired: false,
    courses,
    students,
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

  const title = String(body.title ?? "").trim();
  const subject = String(body.subject ?? "PCMB").trim();
  const examTarget = String(body.exam_target ?? "JEE Main").trim();
  const price = Math.max(0, Number(body.price ?? 0));
  const description = String(body.description ?? "").trim();
  const thumbnailUrl = body.thumbnail_url
    ? String(body.thumbnail_url).trim()
    : null;
  const syllabus = Array.isArray(body.syllabus) ? body.syllabus : [];
  const publishedToAll = Boolean(body.published_to_all);
  const selectedStudentIds = Array.isArray(body.student_ids)
    ? body.student_ids.map((id) => String(id).trim()).filter(Boolean)
    : [];

  if (!title) {
    return NextResponse.json(
      { error: "Course title is required." },
      { status: 400 }
    );
  }

  const { data: course, error } = await client
    .from("courses")
    .insert({
      title,
      description,
      subject,
      exam_target: examTarget,
      price,
      thumbnail_url: thumbnailUrl,
      syllabus,
      published_to_all: publishedToAll,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  let targetStudentIds = selectedStudentIds;
  if (publishedToAll) {
    const { data: allStudents } = await client
      .from("profiles")
      .select("id")
      .eq("role", "student");
    targetStudentIds = (allStudents ?? []).map((s) => String(s.id));
  }

  if (targetStudentIds.length > 0) {
    const enrollmentRows = targetStudentIds.map((studentId) => ({
      course_id: course.id,
      student_id: studentId,
      assigned_by_admin: true,
    }));
    await client.from("course_enrollments").upsert(enrollmentRows, {
      onConflict: "course_id,student_id",
      ignoreDuplicates: true,
    });

    const notificationRows = targetStudentIds.map((studentId) => ({
      user_id: studentId,
      title: `New Course Published: ${title}`,
      body: `${subject} (${examTarget}) course has been published to your GYAVU dashboard.`,
      category: "course",
      read: false,
      sound_key: "success",
      metadata: { course_id: course.id, subject, exam_target: examTarget },
    }));
    await client.from("notifications").insert(notificationRows);
  }

  return NextResponse.json(
    {
      course: {
        ...course,
        enrolled_student_ids: targetStudentIds,
        enrolled_count: targetStudentIds.length,
      },
      publishedCount: targetStudentIds.length,
    },
    { status: 201 }
  );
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

  const courseId = String(body.id ?? "").trim();
  if (!courseId) {
    return NextResponse.json(
      { error: "Course id is required." },
      { status: 400 }
    );
  }

  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = String(body.title).trim();
  if (body.description !== undefined)
    updates.description = String(body.description).trim();
  if (body.subject !== undefined) updates.subject = String(body.subject).trim();
  if (body.exam_target !== undefined)
    updates.exam_target = String(body.exam_target).trim();
  if (body.price !== undefined) updates.price = Math.max(0, Number(body.price));
  if (body.thumbnail_url !== undefined)
    updates.thumbnail_url = String(body.thumbnail_url).trim() || null;
  if (Array.isArray(body.syllabus)) updates.syllabus = body.syllabus;
  if (body.published_to_all !== undefined)
    updates.published_to_all = Boolean(body.published_to_all);

  let updatedCourse: Record<string, unknown> | null = null;
  if (Object.keys(updates).length > 0) {
    const { data, error } = await client
      .from("courses")
      .update(updates)
      .eq("id", courseId)
      .select()
      .single();
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    updatedCourse = data;
  }

  // Sync student assignments when provided
  if (
    Array.isArray(body.student_ids) ||
    body.published_to_all !== undefined
  ) {
    let targetIds = Array.isArray(body.student_ids)
      ? body.student_ids.map((s) => String(s).trim()).filter(Boolean)
      : [];

    if (body.published_to_all === true) {
      const { data: allStudents } = await client
        .from("profiles")
        .select("id")
        .eq("role", "student");
      targetIds = (allStudents ?? []).map((s) => String(s.id));
    }

    const { data: existing } = await client
      .from("course_enrollments")
      .select("student_id")
      .eq("course_id", courseId);
    const existingSet = new Set(
      (existing ?? []).map((r) => String(r.student_id))
    );

    await client.from("course_enrollments").delete().eq("course_id", courseId);

    if (targetIds.length > 0) {
      await client.from("course_enrollments").insert(
        targetIds.map((studentId) => ({
          course_id: courseId,
          student_id: studentId,
          assigned_by_admin: true,
        }))
      );

      const newlyAdded = targetIds.filter((sid) => !existingSet.has(sid));
      if (newlyAdded.length > 0) {
        const courseTitle = String(
          updatedCourse?.title ?? body.title ?? "GYAVU Course"
        );
        await client.from("notifications").insert(
          newlyAdded.map((studentId) => ({
            user_id: studentId,
            title: `Course Assigned: ${courseTitle}`,
            body: `Your admin published "${courseTitle}" directly to your Student Dashboard.`,
            category: "course",
            read: false,
            sound_key: "success",
            metadata: { course_id: courseId },
          }))
        );
      }
    }
  }

  return NextResponse.json({ course: updatedCourse, updated: true });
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
      { error: "Course id is required." },
      { status: 400 }
    );
  }

  await client.from("course_enrollments").delete().eq("course_id", id);
  const { error } = await client.from("courses").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true, id });
}
