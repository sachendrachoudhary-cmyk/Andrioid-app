import React from "react";
import { ActivityIndicator, Platform, Share, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect, Tabs, type Href } from "expo-router";
import {
  Award,
  BarChart3,
  Home,
  Settings,
} from "lucide-react-native";
import { useAuth, type UserProfile } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { isMissingTableError, isSupabaseConfigured, supabase } from "@/lib/supabase";
import { playSound } from "@/lib/sound";
import type { DrawerNavItem } from "@/components/ui/AppShell";

// ============================================================================
// Parent Navigation Config (Passed to AppShell on every Parent screen)
// ============================================================================

export const PARENT_NAV_ITEMS: DrawerNavItem[] = [
  { label: "Child Overview", href: "/(parent)", icon: Home },
  { label: "Weekly Progress Reports", href: "/(parent)/reports", icon: BarChart3 },
  { label: "All-India Test Ranks", href: "/(parent)/tests", icon: Award },
  { label: "Parent Settings", href: "/(parent)/settings", icon: Settings },
];

// ============================================================================
// Strictly Read-Only Linked-Child Types & Isolated Fetchers
// ============================================================================

export interface LinkedChildProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  classLevel: string;
  targetExam: string;
  planTier: string;
  isVillageStudent: boolean;
  parentEmail: string | null;
  parentWhatsapp: string | null;
}

export interface SubjectWeeklyStat {
  subject: "Physics" | "Chemistry" | "Mathematics" | "Biology";
  chaptersCount: number;
  chapters: string[];
  sessionsCount: number;
  masteryPercent: number;
}

export interface ChildTestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  score: number;
  maxScore: number;
  nationalRank: number | null;
  percentile: number | null;
  personalizedChapters: string[];
  teacherFeedback: string;
  submittedAt: string;
}

export interface ChildMentorshipSession {
  id: string;
  title: string;
  mentorName: string;
  scheduledAt: string;
  status: string;
}

export interface DailyActivityPoint {
  label: string;
  value: number;
}

export interface LinkedChildSnapshot {
  child: LinkedChildProfile | null;
  overallMastery: number;
  weeklyStudyHours: number;
  streakDays: number;
  weeklyChaptersCount: number;
  monthlyChaptersCount: number;
  weeklyFlashcards: number;
  monthlyFlashcards: number;
  weeklyDoubtsSolved: number;
  mentorshipAttendedCount: number;
  mentorshipSessions: ChildMentorshipSession[];
  subjectBreakdownWeek: SubjectWeeklyStat[];
  subjectBreakdownMonth: SubjectWeeklyStat[];
  dailyActivity7d: DailyActivityPoint[];
  testAttempts: ChildTestAttempt[];
  latestTest: ChildTestAttempt | null;
  source: "supabase" | "local_cache";
  syncNote: string | null;
}

const LOCAL_ACCOUNTS_KEY = "gyavu_local_accounts_v1";
const PCMB_LIST = ["Physics", "Chemistry", "Mathematics", "Biology"] as const;

function linkedEmailStorageKey(parentId: string): string {
  return `gyavu_parent_linked_email_v1_${parentId}`;
}

export async function loadStoredLinkedEmail(parentId: string): Promise<string> {
  try {
    return (await AsyncStorage.getItem(linkedEmailStorageKey(parentId))) ?? "";
  } catch {
    return "";
  }
}

export async function saveStoredLinkedEmail(parentId: string, email: string): Promise<void> {
  await AsyncStorage.setItem(linkedEmailStorageKey(parentId), email.trim().toLowerCase()).catch(
    () => {}
  );
}

export function formatDateShort(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export async function copyOrShareParentText(
  text: string,
  shareTitle = "GYAVU Link"
): Promise<"copied" | "shared"> {
  const nav = (globalThis as unknown as {
    navigator?: { clipboard?: { writeText?: (value: string) => Promise<void> } };
  }).navigator;

  if (Platform.OS === "web" && nav?.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(text);
      return "copied";
    } catch {
      // fall back to native Share sheet
    }
  }
  await Share.share({ title: shareTitle, message: text });
  return "shared";
}

function normalizeSubject(raw: string): "Physics" | "Chemistry" | "Mathematics" | "Biology" {
  const s = raw.toLowerCase();
  if (s.includes("chem")) return "Chemistry";
  if (s.includes("math")) return "Mathematics";
  if (s.includes("bio")) return "Biology";
  return "Physics";
}

function buildSubjectStats(
  activities: Array<{ subject: string; chapter_name: string; opened_at: string }>,
  avgTestPct: number | null
): SubjectWeeklyStat[] {
  return PCMB_LIST.map((subject) => {
    const matching = activities.filter((a) => normalizeSubject(a.subject) === subject);
    const uniqueChapters = Array.from(new Set(matching.map((m) => m.chapter_name).filter(Boolean)));
    const activityScore = Math.min(100, uniqueChapters.length * 22 + matching.length * 6);
    const masteryPercent =
      avgTestPct !== null && matching.length > 0
        ? Math.round(activityScore * 0.45 + avgTestPct * 0.55)
        : matching.length > 0
          ? Math.min(95, Math.max(25, activityScore))
          : avgTestPct !== null
            ? Math.round(avgTestPct * 0.7)
            : 0;

    return {
      subject,
      chaptersCount: uniqueChapters.length,
      chapters: uniqueChapters.slice(0, 8),
      sessionsCount: matching.length,
      masteryPercent,
    };
  });
}

function build7DayChart(
  activities: Array<{ opened_at: string }>,
  flashcardRows: Array<{ usage_date: string; cards_studied: number }>
): { points: DailyActivityPoint[]; streakDays: number } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dayMap = new Map<string, number>();
  const orderedKeys: Array<{ key: string; label: string }> = [];

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(today.getTime() - i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-IN", { weekday: "short" }).slice(0, 3);
    orderedKeys.push({ key, label });
    dayMap.set(key, 0);
  }

  activities.forEach((a) => {
    const d = new Date(a.opened_at);
    if (Number.isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    if (dayMap.has(key)) {
      dayMap.set(key, (dayMap.get(key) ?? 0) + 1);
    }
  });

  flashcardRows.forEach((f) => {
    const key = String(f.usage_date).slice(0, 10);
    if (dayMap.has(key) && Number(f.cards_studied) > 0) {
      dayMap.set(key, (dayMap.get(key) ?? 0) + Math.ceil(Number(f.cards_studied) / 5));
    }
  });

  const points: DailyActivityPoint[] = orderedKeys.map((k) => ({
    label: k.label,
    value: dayMap.get(k.key) ?? 0,
  }));

  let streakDays = 0;
  for (let i = points.length - 1; i >= 0; i -= 1) {
    if (points[i].value > 0) streakDays += 1;
    else if (i < points.length - 1) break;
  }

  return { points, streakDays };
}

async function resolveChildFromLocalAccounts(
  parent: UserProfile,
  storedEmail: string
): Promise<LinkedChildProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, { profile?: UserProfile }>;
    const parentEmailLower = parent.email.trim().toLowerCase();
    const targetEmailLower = storedEmail.trim().toLowerCase();

    for (const entry of Object.values(map)) {
      const p = entry?.profile;
      if (!p || p.role !== "student") continue;
      const matchesId = Boolean(parent.linked_student_id && p.id === parent.linked_student_id);
      const matchesParentEmail = Boolean(
        p.parent_email && p.parent_email.trim().toLowerCase() === parentEmailLower
      );
      const matchesStored = Boolean(
        targetEmailLower && p.email.trim().toLowerCase() === targetEmailLower
      );
      if (matchesId || matchesParentEmail || matchesStored) {
        return {
          id: p.id,
          fullName: p.full_name || "Linked Student",
          email: p.email,
          avatarUrl: p.avatar_url ?? null,
          classLevel: p.class_level || "12",
          targetExam: p.target_exam || "JEE Main",
          planTier: p.plan_tier || "free",
          isVillageStudent: Boolean(p.is_village_student),
          parentEmail: p.parent_email ?? null,
          parentWhatsapp: p.parent_whatsapp ?? null,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export async function linkStudentByEmail(
  parent: UserProfile,
  studentEmailInput: string
): Promise<{
  ok: boolean;
  childId?: string;
  childName?: string;
  message: string;
}> {
  const email = studentEmailInput.trim().toLowerCase();
  if (!email || !email.includes("@")) {
    return { ok: false, message: "Please enter a valid student email address." };
  }

  await saveStoredLinkedEmail(parent.id, email);

  if (isSupabaseConfigured) {
    try {
      const { data: studentRow, error } = await supabase
        .from("profiles")
        .select("id, full_name, email, role")
        .eq("email", email)
        .eq("role", "student")
        .maybeSingle();

      if (!error && studentRow?.id) {
        const childId = String(studentRow.id);
        const childName = String(studentRow.full_name || email);
        await supabase
          .from("profiles")
          .update({ linked_student_id: childId })
          .eq("id", parent.id);
        return {
          ok: true,
          childId,
          childName,
          message: `Linked read-only portal to ${childName} (${email}).`,
        };
      }

      if (error && !isMissingTableError(error)) {
        // RLS on profiles may hide unlinked students until student lists parent_email or Admin links them
        return {
          ok: false,
          message:
            "Student email saved, but student account must either exist as a Student or list your email under Parent Email in Student Settings.",
        };
      }
    } catch {
      // fall through to local device check
    }
  }

  const localChild = await resolveChildFromLocalAccounts(parent, email);
  if (localChild) {
    return {
      ok: true,
      childId: localChild.id,
      childName: localChild.fullName,
      message: `Linked to ${localChild.fullName} (${localChild.email}) on this device.`,
    };
  }

  return {
    ok: false,
    message:
      "No registered GYAVU student account matched that email yet. Ask your child to sign up as a Student and add your email in Student Settings.",
  };
}

export async function fetchLinkedChildData(
  parent: UserProfile
): Promise<LinkedChildSnapshot> {
  const storedEmail = await loadStoredLinkedEmail(parent.id);

  const emptySnapshot = (
    child: LinkedChildProfile | null,
    source: "supabase" | "local_cache",
    syncNote: string | null
  ): LinkedChildSnapshot => ({
    child,
    overallMastery: 0,
    weeklyStudyHours: 0,
    streakDays: 0,
    weeklyChaptersCount: 0,
    monthlyChaptersCount: 0,
    weeklyFlashcards: 0,
    monthlyFlashcards: 0,
    weeklyDoubtsSolved: 0,
    mentorshipAttendedCount: 0,
    mentorshipSessions: [],
    subjectBreakdownWeek: buildSubjectStats([], null),
    subjectBreakdownMonth: buildSubjectStats([], null),
    dailyActivity7d: build7DayChart([], []).points,
    testAttempts: [],
    latestTest: null,
    source,
    syncNote,
  });

  if (!isSupabaseConfigured) {
    const localChild = await resolveChildFromLocalAccounts(parent, storedEmail);
    return emptySnapshot(
      localChild,
      "local_cache",
      "Running in local device mode — connect Supabase for live child analytics."
    );
  }

  try {
    // Strictly resolve ONLY the parent's linked student via linked_student_id OR parent_email match
    let childRow: Record<string, unknown> | null = null;

    if (parent.linked_student_id) {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, avatar_url, class_level, target_exam, plan_tier, is_village_student, parent_email, parent_whatsapp"
        )
        .eq("id", parent.linked_student_id)
        .eq("role", "student")
        .maybeSingle();
      if (error && isMissingTableError(error)) {
        const localChild = await resolveChildFromLocalAccounts(parent, storedEmail);
        return emptySnapshot(
          localChild,
          "local_cache",
          "Database migration pending — showing local link cache."
        );
      }
      if (data) childRow = data as Record<string, unknown>;
    }

    if (!childRow) {
      const { data } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, avatar_url, class_level, target_exam, plan_tier, is_village_student, parent_email, parent_whatsapp"
        )
        .eq("role", "student")
        .ilike("parent_email", parent.email.trim())
        .maybeSingle();

      if (data?.id) {
        childRow = data as Record<string, unknown>;
        // Persist linked_student_id onto own parent profile so future RLS lookups resolve seamlessly
        await supabase
          .from("profiles")
          .update({ linked_student_id: String(data.id) })
          .eq("id", parent.id)
          .then(() => {}, () => {});
      }
    }

    if (!childRow && storedEmail) {
      const { data } = await supabase
        .from("profiles")
        .select(
          "id, full_name, email, avatar_url, class_level, target_exam, plan_tier, is_village_student, parent_email, parent_whatsapp"
        )
        .eq("role", "student")
        .eq("email", storedEmail)
        .maybeSingle();
      if (data?.id) {
        childRow = data as Record<string, unknown>;
      }
    }

    if (!childRow) {
      const localChild = await resolveChildFromLocalAccounts(parent, storedEmail);
      return emptySnapshot(localChild, localChild ? "local_cache" : "supabase", null);
    }

    const child: LinkedChildProfile = {
      id: String(childRow.id),
      fullName: String(childRow.full_name || "Linked Student"),
      email: String(childRow.email || ""),
      avatarUrl: childRow.avatar_url ? String(childRow.avatar_url) : null,
      classLevel: String(childRow.class_level || "12"),
      targetExam: String(childRow.target_exam || "JEE Main"),
      planTier: String(childRow.plan_tier || "free"),
      isVillageStudent: Boolean(childRow.is_village_student),
      parentEmail: childRow.parent_email ? String(childRow.parent_email) : null,
      parentWhatsapp: childRow.parent_whatsapp ? String(childRow.parent_whatsapp) : null,
    };

    await saveStoredLinkedEmail(parent.id, child.email);

    const now = Date.now();
    const sevenDaysAgoIso = new Date(now - 7 * 86400000).toISOString();
    const thirtyDaysAgoIso = new Date(now - 30 * 86400000).toISOString();
    const thirtyDaysAgoDate = thirtyDaysAgoIso.slice(0, 10);

    // Query ALL child metrics strictly filtered by .eq("student_id", child.id)
    const [activityRes, flashcardsRes, testsRes, liveTestsRes, meetingsRes, doubtsRes] =
      await Promise.all([
        supabase
          .from("student_material_activity")
          .select("subject, chapter_name, opened_at")
          .eq("student_id", child.id)
          .gte("opened_at", thirtyDaysAgoIso)
          .order("opened_at", { ascending: false })
          .limit(200),
        supabase
          .from("daily_flashcard_usage")
          .select("usage_date, cards_studied")
          .eq("student_id", child.id)
          .gte("usage_date", thirtyDaysAgoDate)
          .order("usage_date", { ascending: false }),
        supabase
          .from("test_attempts")
          .select(
            "id, test_id, personalized_chapters, score, max_score, national_rank, percentile, teacher_feedback, submitted_at"
          )
          .eq("student_id", child.id)
          .order("submitted_at", { ascending: false })
          .limit(25),
        supabase.from("live_tests").select("id, title").limit(60),
        supabase
          .from("teacher_meetings")
          .select("id, teacher_id, title, scheduled_at, status")
          .eq("student_id", child.id)
          .order("scheduled_at", { ascending: false })
          .limit(20),
        supabase
          .from("ai_doubts")
          .select("id, created_at")
          .eq("student_id", child.id)
          .gte("created_at", sevenDaysAgoIso),
      ]);

    const allActivities = (activityRes.data ?? []).map((a) => ({
      subject: String(a.subject || "Physics"),
      chapter_name: String(a.chapter_name || "General Chapter"),
      opened_at: String(a.opened_at),
    }));

    const weekActivities = allActivities.filter(
      (a) => new Date(a.opened_at).getTime() >= now - 7 * 86400000
    );

    const flashcardRows = (flashcardsRes.data ?? []).map((f) => ({
      usage_date: String(f.usage_date),
      cards_studied: Number(f.cards_studied ?? 0),
    }));

    const weekDateCutoff = sevenDaysAgoIso.slice(0, 10);
    const weeklyFlashcards = flashcardRows
      .filter((f) => f.usage_date >= weekDateCutoff)
      .reduce((acc, f) => acc + f.cards_studied, 0);
    const monthlyFlashcards = flashcardRows.reduce((acc, f) => acc + f.cards_studied, 0);

    const liveTestTitleMap = new Map<string, string>();
    (liveTestsRes.data ?? []).forEach((lt) => {
      liveTestTitleMap.set(String(lt.id), String(lt.title || "Sunday All-India Live Test"));
    });

    const testAttempts: ChildTestAttempt[] = (testsRes.data ?? []).map((t, idx) => ({
      id: String(t.id),
      testId: String(t.test_id),
      testTitle:
        liveTestTitleMap.get(String(t.test_id)) ||
        `Sunday All-India Test #${Math.max(1, (testsRes.data?.length ?? 1) - idx)}`,
      score: Number(t.score ?? 0),
      maxScore: Number(t.max_score ?? 100) || 100,
      nationalRank: t.national_rank != null ? Number(t.national_rank) : null,
      percentile: t.percentile != null ? Number(t.percentile) : null,
      personalizedChapters: Array.isArray(t.personalized_chapters)
        ? t.personalized_chapters.map(String)
        : [],
      teacherFeedback: String(t.teacher_feedback ?? ""),
      submittedAt: String(t.submitted_at),
    }));

    // Hydrate mentor names for child's scheduled/completed meetings
    const meetingRows = meetingsRes.data ?? [];
    const teacherIds = Array.from(new Set(meetingRows.map((m) => String(m.teacher_id)).filter(Boolean)));
    const teacherNameMap = new Map<string, string>();
    if (teacherIds.length > 0) {
      const { data: teachersData } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", teacherIds);
      (teachersData ?? []).forEach((t) => {
        teacherNameMap.set(String(t.id), String(t.full_name || "GYAVU Mentor"));
      });
    }

    const mentorshipSessions: ChildMentorshipSession[] = meetingRows.map((m) => ({
      id: String(m.id),
      title: String(m.title || "1:1 Mentorship Session"),
      mentorName: teacherNameMap.get(String(m.teacher_id)) || "GYAVU Mentor",
      scheduledAt: String(m.scheduled_at),
      status: String(m.status || "scheduled"),
    }));

    const mentorshipAttendedCount = mentorshipSessions.filter(
      (s) => s.status === "completed" || s.status === "scheduled"
    ).length;

    const avgTestPct =
      testAttempts.length > 0
        ? testAttempts.reduce((acc, t) => acc + (t.score / Math.max(1, t.maxScore)) * 100, 0) /
          testAttempts.length
        : null;

    const subjectBreakdownWeek = buildSubjectStats(weekActivities, avgTestPct);
    const subjectBreakdownMonth = buildSubjectStats(allActivities, avgTestPct);

    const { points: dailyActivity7d, streakDays } = build7DayChart(weekActivities, flashcardRows);

    const weeklyChaptersCount = new Set(weekActivities.map((a) => `${a.subject}:${a.chapter_name}`))
      .size;
    const monthlyChaptersCount = new Set(allActivities.map((a) => `${a.subject}:${a.chapter_name}`))
      .size;
    const weeklyDoubtsSolved = (doubtsRes.data ?? []).length;

    // Transparent study-hours estimate from verified study sessions, flashcards, tests & mentorship
    const estimatedHours = Number(
      (
        weekActivities.length * 0.45 +
        weeklyFlashcards * 0.03 +
        weeklyDoubtsSolved * 0.15 +
        mentorshipSessions.filter(
          (m) => new Date(m.scheduledAt).getTime() >= now - 7 * 86400000
        ).length *
          1.0
      ).toFixed(1)
    );

    const avgSubjectMastery =
      subjectBreakdownMonth.reduce((acc, s) => acc + s.masteryPercent, 0) / 4;
    const overallMastery = Math.round(
      avgTestPct !== null
        ? avgTestPct * 0.65 + avgSubjectMastery * 0.35
        : Math.min(100, avgSubjectMastery)
    );

    return {
      child,
      overallMastery,
      weeklyStudyHours: estimatedHours,
      streakDays,
      weeklyChaptersCount,
      monthlyChaptersCount,
      weeklyFlashcards,
      monthlyFlashcards,
      weeklyDoubtsSolved,
      mentorshipAttendedCount,
      mentorshipSessions,
      subjectBreakdownWeek,
      subjectBreakdownMonth,
      dailyActivity7d,
      testAttempts,
      latestTest: testAttempts[0] ?? null,
      source: "supabase",
      syncNote: null,
    };
  } catch {
    const localChild = await resolveChildFromLocalAccounts(parent, storedEmail);
    return emptySnapshot(localChild, "local_cache", "Offline mode — unable to refresh live analytics.");
  }
}

export function buildParentWeeklyReportText(snapshot: LinkedChildSnapshot): string {
  const child = snapshot.child;
  if (!child) return "GYAVU Weekly Report — No linked child configured yet.";

  const lines = [
    `GYAVU Weekly Progress Report`,
    `Student: ${child.fullName} (Class ${child.classLevel} · ${child.targetExam})`,
    `Overall Mastery: ${snapshot.overallMastery}%`,
    `Weekly Study Time: ${snapshot.weeklyStudyHours} hrs · Streak: ${snapshot.streakDays} day(s)`,
    `Chapters Covered (7d): ${snapshot.weeklyChaptersCount} · Flashcards: ${snapshot.weeklyFlashcards} · AI Doubts: ${snapshot.weeklyDoubtsSolved}`,
    `1:1 Mentorship Sessions: ${snapshot.mentorshipAttendedCount}`,
  ];

  if (snapshot.latestTest) {
    lines.push(
      `Latest Sunday All-India Test: ${Math.round(snapshot.latestTest.score)}/${Math.round(
        snapshot.latestTest.maxScore
      )}${snapshot.latestTest.nationalRank ? ` · AIR #${snapshot.latestTest.nationalRank}` : ""}${
        snapshot.latestTest.percentile !== null ? ` (${snapshot.latestTest.percentile}%ile)` : ""
      }`
    );
  }

  lines.push(
    "",
    "Subject Breakdown (PCMB):",
    ...snapshot.subjectBreakdownWeek.map(
      (s) =>
        `• ${s.subject}: ${s.masteryPercent}% mastery (${s.chaptersCount} chapter${
          s.chaptersCount === 1 ? "" : "s"
        })`
    ),
    "",
    "Generated via GYAVU Parent Portal"
  );

  return lines.join("\n");
}

// ============================================================================
// Parent Group Tab Layout
// ============================================================================

export default function ParentLayout() {
  const { user, isLoading } = useAuth();
  const { colors, fonts } = useTheme();

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="small" color={colors.teal} />
      </View>
    );
  }

  if (!user) {
    return <Redirect href={"/(auth)" as Href} />;
  }

  if (user.role === "teacher") {
    return <Redirect href={"/(teacher)" as Href} />;
  }

  if (user.role === "student") {
    return <Redirect href={"/(student)" as Href} />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.tabBarBg,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: Platform.OS === "ios" ? 82 : 64,
          paddingTop: 6,
          paddingBottom: Platform.OS === "ios" ? 22 : 8,
        },
        tabBarLabelStyle: {
          fontFamily: fonts.bodySemiBold,
          fontSize: 11,
        },
      }}
      screenListeners={{
        tabPress: () => {
          playSound("tap");
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Overview",
          tabBarIcon: ({ color, size }) => <Home size={size - 2} color={color} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="reports"
        options={{
          title: "Reports",
          tabBarIcon: ({ color, size }) => (
            <BarChart3 size={size - 2} color={color} strokeWidth={2.1} />
          ),
        }}
      />
      <Tabs.Screen
        name="tests"
        options={{
          title: "Test Ranks",
          tabBarIcon: ({ color, size }) => <Award size={size - 2} color={color} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color, size }) => (
            <Settings size={size - 2} color={color} strokeWidth={2.1} />
          ),
        }}
      />
    </Tabs>
  );
}
