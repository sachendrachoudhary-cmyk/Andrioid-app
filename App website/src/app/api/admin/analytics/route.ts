import { NextResponse } from "next/server";
import {
  cloudinary,
  ensureCloudinaryConfig,
  isCloudinaryConfigured,
} from "@/lib/server/cloudinary";
import { isMissingTableError } from "@/lib/server/supabase";
import {
  ensureAdmin,
  getSafeSupabaseAdmin,
  safeCountTable,
} from "../_lib/utils";

export const dynamic = "force-dynamic";

function formatDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function formatDayLabel(isoDay: string): string {
  const d = new Date(`${isoDay}T00:00:00Z`);
  return d.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function buildLastNDays(n: number): string[] {
  const days: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(now.getUTCDate() - i);
    days.push(formatDayKey(d));
  }
  return days;
}

async function fetchCloudinaryTelemetry() {
  if (!isCloudinaryConfigured()) {
    return {
      connected: false,
      error: "Cloudinary server credentials are not configured.",
      plan: null,
      credits: { usage: 0, limit: 0, usedPercent: 0 },
      storage: { bytes: 0, creditsUsage: 0 },
      bandwidth: { bytes: 0, creditsUsage: 0 },
      transformations: { usage: 0, creditsUsage: 0 },
      resources: 0,
      derivedResources: 0,
      requests: 0,
      lastUpdated: null,
    };
  }

  try {
    ensureCloudinaryConfig();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const usage = (await cloudinary.api.usage()) as Record<string, any>;
    return {
      connected: true,
      error: null,
      plan: String(usage.plan ?? "Free / Standard"),
      credits: {
        usage: Number(usage.credits?.usage ?? 0),
        limit: Number(usage.credits?.limit ?? 25),
        usedPercent: Number(usage.credits?.used_percent ?? 0),
      },
      storage: {
        bytes: Number(usage.storage?.usage ?? 0),
        creditsUsage: Number(usage.storage?.credits_usage ?? 0),
      },
      bandwidth: {
        bytes: Number(usage.bandwidth?.usage ?? 0),
        creditsUsage: Number(usage.bandwidth?.credits_usage ?? 0),
      },
      transformations: {
        usage: Number(usage.transformations?.usage ?? 0),
        creditsUsage: Number(usage.transformations?.credits_usage ?? 0),
      },
      resources: Number(usage.resources ?? 0),
      derivedResources: Number(usage.derived_resources ?? 0),
      requests: Number(usage.requests ?? 0),
      lastUpdated: String(usage.last_updated ?? new Date().toISOString()),
    };
  } catch (err) {
    return {
      connected: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to fetch live Cloudinary usage telemetry.",
      plan: null,
      credits: { usage: 0, limit: 0, usedPercent: 0 },
      storage: { bytes: 0, creditsUsage: 0 },
      bandwidth: { bytes: 0, creditsUsage: 0 },
      transformations: { usage: 0, creditsUsage: 0 },
      resources: 0,
      derivedResources: 0,
      requests: 0,
      lastUpdated: null,
    };
  }
}

export async function GET(request: Request) {
  const auth = await ensureAdmin(request);
  if (auth.response) return auth.response;

  const { client, configured } = getSafeSupabaseAdmin();
  const cloudinaryPromise = fetchCloudinaryTelemetry();

  const days = buildLastNDays(14);
  const defaultCounts = {
    students: 0,
    teachers: 0,
    parents: 0,
    study_materials: 0,
    pyqs: 0,
    live_tests: 0,
    test_attempts: 0,
    mentorship_bookings: 0,
    login_logs: 0,
    notifications: 0,
    courses: 0,
    discounts: 0,
    media_assets: 0,
  };

  if (!client) {
    const cloudinaryStats = await cloudinaryPromise;
    return NextResponse.json({
      supabaseConfigured: configured,
      migrationRequired: true,
      tableCounts: defaultCounts,
      cloudinary: cloudinaryStats,
      charts: {
        userGrowth: days.map((d) => ({
          date: formatDayLabel(d),
          students: 0,
          teachers: 0,
          parents: 0,
        })),
        dailyLogins: days.map((d) => ({
          date: formatDayLabel(d),
          success: 0,
          admin: 0,
          failed: 0,
        })),
        subjectEngagement: ["Physics", "Chemistry", "Mathematics", "Biology"].map(
          (subject) => ({ subject, materials: 0, pyqs: 0, activity: 0 })
        ),
        mentorshipRevenue: days.map((d) => ({
          date: formatDayLabel(d),
          revenue: 0,
          bookings: 0,
        })),
        sundayTestParticipation: [],
      },
      summary: {
        totalRevenue: 0,
        villageStudents: 0,
        averageTestScore: 0,
        activeExamCycle: "2027-2028",
      },
      recentLogins: [],
      syncLogs: [],
    });
  }

  const [
    studentsCount,
    teachersCount,
    parentsCount,
    studyMaterialsCount,
    pyqsCount,
    liveTestsCount,
    testAttemptsCount,
    mentorshipCount,
    loginLogsCount,
    notificationsCount,
    coursesCount,
    discountsCount,
    mediaAssetsCount,
    cloudinaryStats,
  ] = await Promise.all([
    safeCountTable(client, "profiles", { column: "role", value: "student" }),
    safeCountTable(client, "profiles", { column: "role", value: "teacher" }),
    safeCountTable(client, "profiles", { column: "role", value: "parent" }),
    safeCountTable(client, "study_materials"),
    safeCountTable(client, "pyqs"),
    safeCountTable(client, "live_tests"),
    safeCountTable(client, "test_attempts"),
    safeCountTable(client, "mentorship_bookings"),
    safeCountTable(client, "login_logs"),
    safeCountTable(client, "notifications"),
    safeCountTable(client, "courses"),
    safeCountTable(client, "discounts"),
    safeCountTable(client, "media_assets"),
    cloudinaryPromise,
  ]);

  const missingAny =
    studentsCount.missing ||
    studyMaterialsCount.missing ||
    loginLogsCount.missing;

  const tableCounts = {
    students: studentsCount.count,
    teachers: teachersCount.count,
    parents: parentsCount.count,
    study_materials: studyMaterialsCount.count,
    pyqs: pyqsCount.count,
    live_tests: liveTestsCount.count,
    test_attempts: testAttemptsCount.count,
    mentorship_bookings: mentorshipCount.count,
    login_logs: loginLogsCount.count,
    notifications: notificationsCount.count,
    courses: coursesCount.count,
    discounts: discountsCount.count,
    media_assets: mediaAssetsCount.count,
  };

  const sinceIso = `${days[0]}T00:00:00Z`;

  const [
    profilesRes,
    loginsRecentRes,
    loginsWindowRes,
    materialsSubjectsRes,
    pyqsSubjectsRes,
    activitySubjectsRes,
    bookingsRes,
    testsRes,
    attemptsRes,
    syncLogsRes,
    examCycleRes,
  ] = await Promise.all([
    client
      .from("profiles")
      .select("role, is_village_student, created_at")
      .order("created_at", { ascending: true })
      .limit(2000),
    client
      .from("login_logs")
      .select("id, email, role, action, device_info, created_at")
      .order("created_at", { ascending: false })
      .limit(18),
    client
      .from("login_logs")
      .select("action, created_at")
      .gte("created_at", sinceIso)
      .limit(3000),
    client.from("study_materials").select("subject").limit(5000),
    client.from("pyqs").select("subject").limit(5000),
    client.from("student_material_activity").select("subject").limit(5000),
    client
      .from("mentorship_bookings")
      .select("final_amount, payment_status, created_at")
      .order("created_at", { ascending: true })
      .limit(2000),
    client
      .from("live_tests")
      .select("id, title, scheduled_at, total_marks")
      .order("scheduled_at", { ascending: false })
      .limit(8),
    client
      .from("test_attempts")
      .select("test_id, score, max_score")
      .limit(5000),
    client
      .from("weekly_sync_logs")
      .select("id, exam_cycle, items_added, items_verified, status, details, ran_at")
      .order("ran_at", { ascending: false })
      .limit(6),
    client
      .from("app_settings")
      .select("value")
      .eq("key", "current_exam_cycle")
      .maybeSingle(),
  ]);

  const migrationRequired =
    missingAny ||
    Boolean(profilesRes.error && isMissingTableError(profilesRes.error));

  // 1. User Growth (cumulative through last 14 days)
  const profilesList = profilesRes.data ?? [];
  let villageStudents = 0;
  for (const p of profilesList) {
    if (p.role === "student" && p.is_village_student) villageStudents++;
  }

  const userGrowth = days.map((day) => {
    const endOfDay = `${day}T23:59:59.999Z`;
    let students = 0;
    let teachers = 0;
    let parents = 0;
    for (const p of profilesList) {
      if (!p.created_at || p.created_at <= endOfDay) {
        if (p.role === "student") students++;
        else if (p.role === "teacher") teachers++;
        else if (p.role === "parent") parents++;
      }
    }
    return {
      date: formatDayLabel(day),
      students,
      teachers,
      parents,
    };
  });

  // 2. Daily Logins
  const loginMap = new Map<
    string,
    { success: number; admin: number; failed: number }
  >();
  for (const day of days) {
    loginMap.set(day, { success: 0, admin: 0, failed: 0 });
  }
  for (const row of loginsWindowRes.data ?? []) {
    const dayKey = String(row.created_at ?? "").slice(0, 10);
    const bucket = loginMap.get(dayKey);
    if (!bucket) continue;
    if (row.action === "admin_login") bucket.admin++;
    else if (row.action === "failed_login") bucket.failed++;
    else bucket.success++;
  }
  const dailyLogins = days.map((day) => ({
    date: formatDayLabel(day),
    ...(loginMap.get(day) ?? { success: 0, admin: 0, failed: 0 }),
  }));

  // 3. Subject Engagement
  const subjects = ["Physics", "Chemistry", "Mathematics", "Biology"];
  const subjectStats = new Map(
    subjects.map((s) => [s, { subject: s, materials: 0, pyqs: 0, activity: 0 }])
  );
  for (const m of materialsSubjectsRes.data ?? []) {
    const bucket = subjectStats.get(String(m.subject));
    if (bucket) bucket.materials++;
  }
  for (const q of pyqsSubjectsRes.data ?? []) {
    const bucket = subjectStats.get(String(q.subject));
    if (bucket) bucket.pyqs++;
  }
  for (const a of activitySubjectsRes.data ?? []) {
    const bucket = subjectStats.get(String(a.subject));
    if (bucket) bucket.activity++;
  }
  const subjectEngagement = subjects.map((s) => subjectStats.get(s)!);

  // 4. Mentorship Revenue
  const revMap = new Map<string, { revenue: number; bookings: number }>();
  for (const day of days) {
    revMap.set(day, { revenue: 0, bookings: 0 });
  }
  let totalRevenue = 0;
  for (const b of bookingsRes.data ?? []) {
    const paid =
      !b.payment_status ||
      b.payment_status === "paid" ||
      b.payment_status === "captured" ||
      b.payment_status === "completed";
    const amount = Number(b.final_amount ?? 0);
    if (paid) totalRevenue += amount;

    const dayKey = String(b.created_at ?? "").slice(0, 10);
    const bucket = revMap.get(dayKey);
    if (bucket) {
      bucket.bookings++;
      if (paid) bucket.revenue += amount;
    }
  }
  const mentorshipRevenue = days.map((day) => ({
    date: formatDayLabel(day),
    ...(revMap.get(day) ?? { revenue: 0, bookings: 0 }),
  }));

  // 5. Sunday Test Participation
  const attemptsList = attemptsRes.data ?? [];
  const testsList = (testsRes.data ?? []).slice().reverse();
  const attemptsByTest = new Map<string, { count: number; scoreSum: number }>();
  let globalScoreSum = 0;
  for (const att of attemptsList) {
    const score = Number(att.score ?? 0);
    globalScoreSum += score;
    const prev = attemptsByTest.get(att.test_id) ?? { count: 0, scoreSum: 0 };
    prev.count++;
    prev.scoreSum += score;
    attemptsByTest.set(att.test_id, prev);
  }
  const averageTestScore =
    attemptsList.length > 0
      ? Number((globalScoreSum / attemptsList.length).toFixed(1))
      : 0;

  const sundayTestParticipation = testsList.map((t) => {
    const agg = attemptsByTest.get(t.id) ?? { count: 0, scoreSum: 0 };
    return {
      testId: t.id,
      name:
        String(t.title ?? "Sunday Test").length > 22
          ? `${String(t.title).slice(0, 20)}...`
          : String(t.title ?? "Sunday Test"),
      participants: agg.count,
      avgScore:
        agg.count > 0 ? Number((agg.scoreSum / agg.count).toFixed(1)) : 0,
    };
  });

  const cycleVal = examCycleRes.data?.value;
  const activeExamCycle =
    typeof cycleVal === "string"
      ? cycleVal
      : typeof cycleVal?.cycle === "string"
        ? cycleVal.cycle
        : "2027-2028";

  return NextResponse.json({
    supabaseConfigured: configured,
    migrationRequired,
    tableCounts,
    cloudinary: cloudinaryStats,
    charts: {
      userGrowth,
      dailyLogins,
      subjectEngagement,
      mentorshipRevenue,
      sundayTestParticipation,
    },
    summary: {
      totalRevenue,
      villageStudents,
      averageTestScore,
      activeExamCycle,
    },
    recentLogins: loginsRecentRes.data ?? [],
    syncLogs: syncLogsRes.data ?? [],
  });
}
