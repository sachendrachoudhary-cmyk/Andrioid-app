import { NextResponse } from "next/server";
import { isMissingTableError } from "@/lib/server/supabase";
import {
  ensureAdmin,
  getSafeSupabaseAdmin,
  recalculateTestRankings,
} from "../_lib/utils";

export const dynamic = "force-dynamic";

export interface AdminTestQuestion {
  id: string;
  subject: string;
  chapter_name: string;
  question_text: string;
  options: string[];
  correct_index: number;
  marks: number;
  negative_marks: number;
  explanation?: string;
}

function normalizeQuestions(raw: unknown): AdminTestQuestion[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => {
      const q = (item ?? {}) as Record<string, unknown>;
      const opts = Array.isArray(q.options)
        ? q.options.map((o) => String(o ?? "").trim())
        : ["Option A", "Option B", "Option C", "Option D"];
      while (opts.length < 4) opts.push(`Option ${opts.length + 1}`);
      return {
        id: String(q.id ?? `q-${idx + 1}`),
        subject: String(q.subject ?? "Physics").trim(),
        chapter_name: String(q.chapter_name ?? "General").trim(),
        question_text: String(q.question_text ?? q.question ?? "").trim(),
        options: opts.slice(0, 4),
        correct_index: Math.min(3, Math.max(0, Number(q.correct_index ?? 0))),
        marks: Math.max(1, Number(q.marks ?? 4)),
        negative_marks: Math.max(0, Number(q.negative_marks ?? 1)),
        explanation: q.explanation ? String(q.explanation).trim() : "",
      };
    })
    .filter((q) => q.question_text.length > 0);
}

export async function GET(request: Request) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const { client, configured } = getSafeSupabaseAdmin();
  if (!client) {
    return NextResponse.json({
      supabaseConfigured: configured,
      migrationRequired: true,
      tests: [],
      attempts: [],
    });
  }

  const [testsRes, attemptsRes, studentsRes] = await Promise.all([
    client
      .from("live_tests")
      .select("*")
      .order("scheduled_at", { ascending: false }),
    client
      .from("test_attempts")
      .select("*")
      .order("score", { ascending: false })
      .order("submitted_at", { ascending: true })
      .limit(2000),
    client
      .from("profiles")
      .select("id, full_name, email, target_exam, class_level, is_village_student")
      .eq("role", "student"),
  ]);

  if (testsRes.error && isMissingTableError(testsRes.error)) {
    return NextResponse.json({
      supabaseConfigured: configured,
      migrationRequired: true,
      tests: [],
      attempts: [],
    });
  }

  const studentById = new Map<string, Record<string, unknown>>();
  for (const s of studentsRes.data ?? []) {
    studentById.set(String(s.id), s);
  }

  const testById = new Map<string, Record<string, unknown>>();
  for (const t of testsRes.data ?? []) {
    testById.set(String(t.id), t);
  }

  // Group attempts by test to compute live rank/percentile fallback if null
  const attemptsByTest = new Map<string, Record<string, unknown>[]>();
  for (const att of attemptsRes.data ?? []) {
    const tid = String(att.test_id);
    if (!attemptsByTest.has(tid)) attemptsByTest.set(tid, []);
    attemptsByTest.get(tid)!.push(att);
  }

  const enrichedAttempts: Record<string, unknown>[] = [];
  for (const [tid, list] of attemptsByTest.entries()) {
    const sorted = list.slice().sort((a, b) => {
      const diff = Number(b.score ?? 0) - Number(a.score ?? 0);
      if (diff !== 0) return diff;
      return String(a.submitted_at ?? "").localeCompare(
        String(b.submitted_at ?? "")
      );
    });
    const total = sorted.length;
    sorted.forEach((att, idx) => {
      const stu = studentById.get(String(att.student_id));
      const test = testById.get(tid);
      const computedRank = att.national_rank
        ? Number(att.national_rank)
        : idx + 1;
      const computedPercentile =
        att.percentile !== null && att.percentile !== undefined
          ? Number(att.percentile)
          : total === 1
            ? 100
            : Number((((total - computedRank) / (total - 1)) * 100).toFixed(2));
      const score = Number(att.score ?? 0);

      enrichedAttempts.push({
        ...att,
        score,
        max_score: Number(att.max_score ?? test?.total_marks ?? 100),
        national_rank: computedRank,
        percentile: computedPercentile,
        recommend_mentorship: score < 50,
        test_title: test?.title ?? "Sunday All-India Test",
        test_questions: Array.isArray(test?.questions) ? test.questions : [],
        student_name: stu?.full_name ?? "Student",
        student_email: stu?.email ?? "",
        student_exam: stu?.target_exam ?? "",
        student_class: stu?.class_level ?? "",
        student_is_village: Boolean(stu?.is_village_student),
      });
    });
  }

  enrichedAttempts.sort((a, b) => Number(b.score) - Number(a.score));

  const tests = (testsRes.data ?? []).map((t) => {
    const list = attemptsByTest.get(String(t.id)) ?? [];
    const avg =
      list.length > 0
        ? Number(
            (
              list.reduce((sum, row) => sum + Number(row.score ?? 0), 0) /
              list.length
            ).toFixed(1)
          )
        : 0;
    const highest =
      list.length > 0
        ? Math.max(...list.map((row) => Number(row.score ?? 0)))
        : 0;
    return {
      ...t,
      question_count: Array.isArray(t.questions) ? t.questions.length : 0,
      attempt_count: list.length,
      avg_score: avg,
      highest_score: highest,
    };
  });

  return NextResponse.json({
    supabaseConfigured: configured,
    migrationRequired: false,
    tests,
    attempts: enrichedAttempts,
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
  const questions = normalizeQuestions(body.questions);
  if (!title) {
    return NextResponse.json(
      { error: "Test title is required." },
      { status: 400 }
    );
  }
  if (questions.length === 0) {
    return NextResponse.json(
      { error: "At least one valid MCQ question is required." },
      { status: 400 }
    );
  }

  const totalMarks =
    body.total_marks !== undefined && Number(body.total_marks) > 0
      ? Number(body.total_marks)
      : questions.reduce((sum, q) => sum + q.marks, 0) || 100;

  const scheduledAt = body.scheduled_at
    ? new Date(String(body.scheduled_at)).toISOString()
    : new Date().toISOString();

  const durationMinutes = Math.max(15, Number(body.duration_minutes ?? 90));
  const isWeeklySunday = body.is_weekly_sunday !== false;

  const { data: test, error } = await client
    .from("live_tests")
    .insert({
      title,
      scheduled_at: scheduledAt,
      duration_minutes: durationMinutes,
      total_marks: totalMarks,
      questions,
      created_by_admin: true,
      is_weekly_sunday: isWeeklySunday,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  let notifiedCount = 0;
  if (body.notify_students !== false) {
    const { data: students } = await client
      .from("profiles")
      .select("id")
      .eq("role", "student");
    if (students && students.length > 0) {
      await client.from("notifications").insert(
        students.map((s) => ({
          user_id: s.id,
          title: `All-India Live Test Scheduled: ${title}`,
          body: `${totalMarks}-mark test (${questions.length} MCQs) is ready on your dashboard. Scheduled at ${new Date(scheduledAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST.`,
          category: "live_test",
          read: false,
          sound_key: "alert",
          metadata: { test_id: test.id, total_marks: totalMarks },
        }))
      );
      notifiedCount = students.length;
    }
  }

  return NextResponse.json(
    { test, notifiedCount },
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

  // Action 1: Automated or Manual Paper Checking / Re-grading per Student Attempt
  if (body.action === "grade_attempt") {
    const attemptId = String(body.attempt_id ?? "").trim();
    if (!attemptId) {
      return NextResponse.json(
        { error: "attempt_id is required." },
        { status: 400 }
      );
    }

    const { data: attempt, error: attErr } = await client
      .from("test_attempts")
      .select("*")
      .eq("id", attemptId)
      .single();

    if (attErr || !attempt) {
      return NextResponse.json(
        { error: attErr?.message ?? "Test attempt not found." },
        { status: 404 }
      );
    }

    const { data: test } = await client
      .from("live_tests")
      .select("questions, total_marks")
      .eq("id", attempt.test_id)
      .maybeSingle();

    const maxScore = Number(attempt.max_score ?? test?.total_marks ?? 100);
    let finalScore = Number(attempt.score ?? 0);
    let updatedAnswers = attempt.answers ?? {};

    if (body.mode === "auto_regrade") {
      const questions = normalizeQuestions(test?.questions ?? []);
      const rawAnswers = (attempt.answers ?? {}) as Record<string, unknown>;
      const studentSelections = (
        rawAnswers.responses && typeof rawAnswers.responses === "object"
          ? rawAnswers.responses
          : rawAnswers
      ) as Record<string, unknown>;

      let computed = 0;
      const evaluation: Record<
        string,
        {
          selected: number | null;
          correct: number;
          status: "correct" | "incorrect" | "unattempted";
          awarded: number;
        }
      > = {};

      for (const q of questions) {
        const rawSel = studentSelections[q.id];
        const selected =
          rawSel !== undefined && rawSel !== null && rawSel !== ""
            ? Number(rawSel)
            : null;
        if (selected === null || Number.isNaN(selected)) {
          evaluation[q.id] = {
            selected: null,
            correct: q.correct_index,
            status: "unattempted",
            awarded: 0,
          };
        } else if (selected === q.correct_index) {
          computed += q.marks;
          evaluation[q.id] = {
            selected,
            correct: q.correct_index,
            status: "correct",
            awarded: q.marks,
          };
        } else {
          computed -= q.negative_marks;
          evaluation[q.id] = {
            selected,
            correct: q.correct_index,
            status: "incorrect",
            awarded: -q.negative_marks,
          };
        }
      }

      finalScore = Math.max(0, Math.min(maxScore, computed));
      updatedAnswers = {
        ...(typeof rawAnswers === "object" && rawAnswers !== null
          ? rawAnswers
          : {}),
        evaluation,
        checked_mode: "auto",
        checked_at: new Date().toISOString(),
        checked_by: auth.session.email,
      };
    } else {
      // Manual paper checking override (per-question marks overrides + remarks + final score)
      finalScore = Math.max(
        0,
        Math.min(maxScore, Number(body.score ?? attempt.score ?? 0))
      );
      const existing =
        typeof attempt.answers === "object" && attempt.answers !== null
          ? (attempt.answers as Record<string, unknown>)
          : {};
      updatedAnswers = {
        ...existing,
        manual_overrides: body.manual_overrides ?? existing.manual_overrides ?? {},
        examiner_remarks:
          body.examiner_remarks !== undefined
            ? String(body.examiner_remarks)
            : existing.examiner_remarks ?? "",
        checked_mode: "manual",
        checked_at: new Date().toISOString(),
        checked_by: auth.session.email,
      };
    }

    const feedbackText =
      body.examiner_remarks !== undefined
        ? String(body.examiner_remarks)
        : String(attempt.teacher_feedback ?? "");

    const { error: updateErr } = await client
      .from("test_attempts")
      .update({
        score: finalScore,
        answers: updatedAnswers,
        teacher_feedback: feedbackText,
        checked_by_admin: true,
      })
      .eq("id", attemptId);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }

    await recalculateTestRankings(client, String(attempt.test_id));

    const { data: refreshed } = await client
      .from("test_attempts")
      .select("*")
      .eq("id", attemptId)
      .single();

    return NextResponse.json({ attempt: refreshed, regraded: true });
  }

  // Action 2: Edit test metadata / questions
  const testId = String(body.id ?? "").trim();
  if (!testId) {
    return NextResponse.json({ error: "Test id is required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = String(body.title).trim();
  if (body.scheduled_at !== undefined)
    updates.scheduled_at = new Date(String(body.scheduled_at)).toISOString();
  if (body.duration_minutes !== undefined)
    updates.duration_minutes = Math.max(15, Number(body.duration_minutes));
  if (body.total_marks !== undefined)
    updates.total_marks = Math.max(1, Number(body.total_marks));
  if (body.is_weekly_sunday !== undefined)
    updates.is_weekly_sunday = Boolean(body.is_weekly_sunday);
  if (Array.isArray(body.questions))
    updates.questions = normalizeQuestions(body.questions);

  const { data, error } = await client
    .from("live_tests")
    .update(updates)
    .eq("id", testId)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ test: data });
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
    return NextResponse.json({ error: "Test id is required." }, { status: 400 });
  }

  await client.from("test_attempts").delete().eq("test_id", id);
  const { error } = await client.from("live_tests").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ deleted: true, id });
}
