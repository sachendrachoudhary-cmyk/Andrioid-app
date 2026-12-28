import { NextRequest } from "next/server";
import {
  getSupabaseAdmin,
  isMissingTableError,
  isSupabaseConfigured,
} from "@/lib/server/supabase";
import {
  CURATED_LIVE_TEST_BANK,
  selectPersonalizedQuestions,
  type LiveTestQuestion,
} from "@/lib/server/questionBank";
import { mobileJson, mobileOptions } from "@/lib/server/cors";

export const dynamic = "force-dynamic";

interface GenerateTestBody {
  studentId?: string;
  targetExam?: string;
  classLevel?: string;
  subjects?: string[];
  forceChapters?: string[];
}

function getNextSundayNoonIso(): string {
  const now = new Date();
  const day = now.getUTCDay();
  const daysUntilSunday = (7 - day) % 7;
  const target = new Date(now);
  target.setUTCDate(now.getUTCDate() + daysUntilSunday);
  // 12:00 PM IST = 06:30 UTC
  target.setUTCHours(6, 30, 0, 0);
  if (target.getTime() < now.getTime() - 2 * 60 * 60 * 1000) {
    target.setUTCDate(target.getUTCDate() + 7);
  }
  return target.toISOString();
}

export async function OPTIONS() {
  return mobileOptions();
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as GenerateTestBody;
    const studentId = body.studentId?.trim() || null;

    let weeklyActivity: Array<{ subject?: string; chapter_name?: string }> = [];
    let adminLiveTestId: string | null = null;
    let adminTitle: string | null = null;
    let adminQuestions: LiveTestQuestion[] = [];

    if (Array.isArray(body.forceChapters) && body.forceChapters.length > 0) {
      weeklyActivity = body.forceChapters.map((ch) => ({ chapter_name: ch }));
    }

    if (isSupabaseConfigured()) {
      const supabase = getSupabaseAdmin();

      // 1. Inspect student's last 7 days of studied chapters
      if (studentId) {
        try {
          const sevenDaysAgo = new Date(
            Date.now() - 7 * 24 * 60 * 60 * 1000
          ).toISOString();
          const { data: activityRows, error } = await supabase
            .from("student_material_activity")
            .select("subject, chapter_name, opened_at")
            .eq("student_id", studentId)
            .gte("opened_at", sevenDaysAgo)
            .order("opened_at", { ascending: false })
            .limit(60);

          if (!error && Array.isArray(activityRows) && activityRows.length > 0) {
            weeklyActivity = [...weeklyActivity, ...activityRows];
          } else if (error && !isMissingTableError(error)) {
            console.warn("[live-test/generate] activity error:", error.message);
          }
        } catch {
          // fallback to curated bank
        }
      }

      // 2. Check if admin published an official Sunday live_test
      try {
        const { data: liveTests } = await supabase
          .from("live_tests")
          .select("id, title, duration_minutes, total_marks, questions, scheduled_at")
          .eq("is_weekly_sunday", true)
          .order("scheduled_at", { ascending: false })
          .limit(1);

        if (Array.isArray(liveTests) && liveTests.length > 0) {
          const latest = liveTests[0];
          adminLiveTestId = latest.id;
          adminTitle = latest.title;
          if (Array.isArray(latest.questions) && latest.questions.length > 0) {
            adminQuestions = latest.questions
              .filter(
                (q: unknown): q is LiveTestQuestion =>
                  Boolean(
                    q &&
                      typeof q === "object" &&
                      "question" in q &&
                      "options" in q &&
                      Array.isArray((q as LiveTestQuestion).options)
                  )
              )
              .map((q: LiveTestQuestion, idx: number) => ({
                id: q.id || `admin-q-${idx + 1}`,
                subject: q.subject || "Physics",
                classLevel: q.classLevel || "12",
                chapter: q.chapter || "Weekly Focus",
                difficulty: q.difficulty || "Medium",
                examTag: q.examTag || body.targetExam || "All-India Sunday Test",
                marks: Number(q.marks) || 4,
                question: q.question,
                options: q.options,
                correctIndex: Number(q.correctIndex ?? 0),
                explanation:
                  q.explanation || "Verified NCERT & PYQ official answer key.",
              }));
          }
        }
      } catch {
        // non-blocking
      }
    }

    // Determine target subjects based on targetExam if not explicitly provided
    let preferredSubjects = body.subjects;
    if (!preferredSubjects || preferredSubjects.length === 0) {
      const exam = (body.targetExam || "").toLowerCase();
      if (exam.includes("neet")) {
        preferredSubjects = ["Physics", "Chemistry", "Biology"];
      } else if (exam.includes("jee")) {
        preferredSubjects = ["Physics", "Chemistry", "Mathematics"];
      } else {
        preferredSubjects = ["Physics", "Chemistry", "Mathematics", "Biology"];
      }
    }

    // Build exactly 25 questions × 4 marks = 100 marks
    const { questions: selectedCurated, matchedChapters } =
      selectPersonalizedQuestions(weeklyActivity, preferredSubjects, 25);

    const combined: LiveTestQuestion[] = [];
    const seenIds = new Set<string>();

    // Mix admin official questions with personalized chapter questions
    for (const q of adminQuestions) {
      if (combined.length >= 25) break;
      if (!seenIds.has(q.id)) {
        seenIds.add(q.id);
        combined.push(q);
      }
    }
    for (const q of selectedCurated) {
      if (combined.length >= 25) break;
      if (!seenIds.has(q.id)) {
        seenIds.add(q.id);
        combined.push(q);
      }
    }
    for (const q of CURATED_LIVE_TEST_BANK) {
      if (combined.length >= 25) break;
      if (!seenIds.has(q.id)) {
        seenIds.add(q.id);
        combined.push(q);
      }
    }

    const totalMarks = combined.reduce((sum, q) => sum + (q.marks || 4), 0);
    const personalizedChapters = Array.from(
      new Set([
        ...weeklyActivity
          .map((w) => w.chapter_name?.trim())
          .filter((c): c is string => Boolean(c)),
        ...matchedChapters,
      ])
    ).slice(0, 12);

    const testId =
      adminLiveTestId ||
      `sunday-${new Date().toISOString().slice(0, 10)}-${(studentId || "open").slice(0, 8)}`;

    const subjectBreakdown = combined.reduce<Record<string, number>>((acc, q) => {
      acc[q.subject] = (acc[q.subject] ?? 0) + 1;
      return acc;
    }, {});

    return mobileJson({
      ok: true,
      testId,
      title:
        adminTitle ||
        `GYAVU Sunday All-India Live Test (${new Date().toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })})`,
      scheduledAt: getNextSundayNoonIso(),
      durationMinutes: 60,
      totalMarks,
      questionCount: combined.length,
      basedOnWeeklyActivity: weeklyActivity.length > 0,
      weeklyStudiedCount: weeklyActivity.length,
      personalizedChapters,
      subjectBreakdown,
      questions: combined.map((q, index) => ({
        number: index + 1,
        id: q.id,
        subject: q.subject,
        classLevel: q.classLevel,
        chapter: q.chapter,
        difficulty: q.difficulty,
        examTag: q.examTag,
        marks: q.marks,
        question: q.question,
        options: q.options,
      })),
    });
  } catch (err) {
    console.error("[live-test/generate] error:", err);
    return mobileJson(
      {
        ok: false,
        error:
          err instanceof Error
            ? err.message
            : "Failed to generate personalized Sunday live test.",
      },
      500
    );
  }
}
