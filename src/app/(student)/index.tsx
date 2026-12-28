import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import {
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Camera,
  ChevronRight,
  Clock,
  FileText,
  Flame,
  Layers,
  MessageSquare,
  Play,
  Settings,
  Target,
  TrendingUp,
  Users,
  Video,
} from "lucide-react-native";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import {
  MasteryRingChart,
  ProgressBarChart,
  ScoreTrendChart,
  SubjectBreakdownBars,
  type BarDatum,
  type SubjectBarItem,
  type TrendPoint,
} from "@/components/ui/AnalyticsCharts";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useNotifications } from "@/lib/notifications";
import { useOfflineLibrary } from "@/lib/offline";
import {
  CATALOG_SUMMARY,
  getChaptersBySubject,
  SUBJECTS,
  type ClassLevel,
  type ExamName,
  type Subject,
} from "@/data";

const WELCOME_PHOTO = require("../../../assets/images/welcome-student.jpg");
const DOUBT_PHOTO = require("../../../assets/images/doubt-scanner.jpg");
const SUNDAY_PHOTO = require("../../../assets/images/sunday-test.jpg");
const MENTORSHIP_PHOTO = require("../../../assets/images/mentorship-live.jpg");

interface LocalActivityEntry {
  subject: string;
  chapter_name: string;
  opened_at: string;
}

interface PracticeScoreEntry {
  subject: string;
  chapter_name: string;
  correct: number;
  total: number;
  percent: number;
  completed_at: string;
}

interface TestAttemptSummary {
  score: number;
  max_score: number;
  national_rank: number | null;
  percentile: number | null;
  submitted_at: string;
}

function getGreeting(): string {
  const hr = new Date().getHours();
  if (hr < 12) return "Good morning";
  if (hr < 17) return "Good afternoon";
  return "Good evening";
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;
}

function computeStreakDays(datesIso: string[]): number {
  const set = new Set(datesIso.map(dayKey).filter(Boolean));
  if (set.size === 0) return 1;
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const key = dayKey(cursor.toISOString());
    if (set.has(key)) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return Math.max(1, streak);
}

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function StudentHomeScreen() {
  const { colors, fonts } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const { unreadCount } = useNotifications(user?.id);
  const { items: offlineItems } = useOfflineLibrary();

  const [refreshing, setRefreshing] = useState(false);
  const [activities, setActivities] = useState<LocalActivityEntry[]>([]);
  const [practiceScores, setPracticeScores] = useState<PracticeScoreEntry[]>([]);
  const [testAttempts, setTestAttempts] = useState<TestAttemptSummary[]>([]);
  const [flashcardsWeek, setFlashcardsWeek] = useState(0);

  const loadAnalytics = useCallback(async () => {
    if (!user?.id) return;
    const actKey = `gyavu_student_activity_${user.id}`;
    const pracKey = `gyavu_practice_scores_${user.id}`;

    try {
      const [localActRaw, localPracRaw] = await Promise.all([
        AsyncStorage.getItem(actKey).catch(() => null),
        AsyncStorage.getItem(pracKey).catch(() => null),
      ]);

      const localActs: LocalActivityEntry[] = localActRaw ? JSON.parse(localActRaw) : [];
      const localPracs: PracticeScoreEntry[] = localPracRaw ? JSON.parse(localPracRaw) : [];

      setPracticeScores(localPracs);

      let mergedActs = [...localActs];
      let fetchedTests: TestAttemptSummary[] = [];
      let fcCount = 0;

      if (isSupabaseConfigured) {
        const sinceIso = new Date(Date.now() - 30 * 86400000).toISOString();
        const [actRes, testRes, fcRes] = await Promise.all([
          supabase
            .from("student_material_activity")
            .select("subject, chapter_name, opened_at")
            .eq("student_id", user.id)
            .gte("opened_at", sinceIso)
            .order("opened_at", { ascending: false })
            .limit(120),
          supabase
            .from("test_attempts")
            .select("score, max_score, national_rank, percentile, submitted_at")
            .eq("student_id", user.id)
            .order("submitted_at", { ascending: false })
            .limit(10),
          supabase
            .from("daily_flashcard_usage")
            .select("cards_studied")
            .eq("student_id", user.id)
            .order("usage_date", { ascending: false })
            .limit(7),
        ]);

        if (!actRes.error && Array.isArray(actRes.data)) {
          const remoteActs = actRes.data.map((r) => ({
            subject: String(r.subject),
            chapter_name: String(r.chapter_name),
            opened_at: String(r.opened_at),
          }));
          const seen = new Set<string>();
          mergedActs = [...remoteActs, ...localActs].filter((item) => {
            const k = `${item.subject}|${item.chapter_name}|${item.opened_at.slice(0, 16)}`;
            if (seen.has(k)) return false;
            seen.add(k);
            return true;
          });
          mergedActs.sort(
            (a, b) => new Date(b.opened_at).getTime() - new Date(a.opened_at).getTime()
          );
        }

        if (!testRes.error && Array.isArray(testRes.data)) {
          fetchedTests = testRes.data.map((t) => ({
            score: Number(t.score ?? 0),
            max_score: Number(t.max_score ?? 100),
            national_rank: t.national_rank != null ? Number(t.national_rank) : null,
            percentile: t.percentile != null ? Number(t.percentile) : null,
            submitted_at: String(t.submitted_at),
          }));
        }

        if (!fcRes.error && Array.isArray(fcRes.data)) {
          fcCount = fcRes.data.reduce((sum, row) => sum + Number(row.cards_studied ?? 0), 0);
        }
      }

      setActivities(mergedActs);
      setTestAttempts(fetchedTests);
      setFlashcardsWeek(fcCount);
    } catch {
      // keep existing UI state cleanly
    }
  }, [user?.id]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  useFocusEffect(
    useCallback(() => {
      loadAnalytics();
    }, [loadAnalytics])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  }, [loadAnalytics]);

  const firstName = useMemo(() => {
    const raw = user?.full_name?.trim();
    if (!raw) return "Scholar";
    return raw.split(/\s+/)[0];
  }, [user?.full_name]);

  const targetClass: ClassLevel = useMemo(() => {
    if (user?.class_level === "11") return "11";
    if (user?.class_level === "Entrance") return "Entrance";
    return "12";
  }, [user?.class_level]);

  const targetExam = (user?.target_exam || "JEE Main") as ExamName;

  // Compute subject mastery & analytics
  const analytics = useMemo(() => {
    const uniqueChaptersBySubject: Record<Subject, Set<string>> = {
      Physics: new Set(),
      Chemistry: new Set(),
      Mathematics: new Set(),
      Biology: new Set(),
    };

    for (const a of activities) {
      const s = a.subject as Subject;
      if (uniqueChaptersBySubject[s]) {
        uniqueChaptersBySubject[s].add(a.chapter_name);
      }
    }

    const pracBySubject: Record<Subject, number[]> = {
      Physics: [],
      Chemistry: [],
      Mathematics: [],
      Biology: [],
    };
    const pracByChapter = new Map<string, number>();

    for (const p of practiceScores) {
      const s = p.subject as Subject;
      if (pracBySubject[s]) pracBySubject[s].push(p.percent);
      const prev = pracByChapter.get(`${p.subject}:${p.chapter_name}`);
      if (prev === undefined || p.percent > prev) {
        pracByChapter.set(`${p.subject}:${p.chapter_name}`, p.percent);
      }
    }

    const subjectBars: SubjectBarItem[] = SUBJECTS.map((subj) => {
      const totalCh = Math.max(1, getChaptersBySubject(subj).length);
      const opened = uniqueChaptersBySubject[subj].size;
      const pracs = pracBySubject[subj];
      const avgPrac = pracs.length > 0 ? pracs.reduce((a, b) => a + b, 0) / pracs.length : 0;
      const coveragePct = Math.min(100, (opened / Math.min(totalCh, 18)) * 100);
      // Blend chapter coverage + practice accuracy; baseline reflects active syllabus starting point
      const blended =
        opened === 0 && pracs.length === 0
          ? 0
          : Math.round(pracs.length > 0 ? coveragePct * 0.45 + avgPrac * 0.55 : Math.max(12, coveragePct));

      return {
        subject: subj,
        percent: Math.min(100, blended),
        subtitle:
          opened > 0 || pracs.length > 0
            ? `${opened}/${totalCh} chapters opened${pracs.length > 0 ? ` · ${Math.round(avgPrac)}% practice avg` : ""}`
            : `0/${totalCh} chapters opened — start NCERT Ch 1`,
      };
    });

    const totalUniqueChapters = SUBJECTS.reduce(
      (sum, s) => sum + uniqueChaptersBySubject[s].size,
      0
    );

    const activeSubjectValues = subjectBars.filter((b) => b.percent > 0).map((b) => b.percent);
    const avgTestPct =
      testAttempts.length > 0
        ? testAttempts.reduce((acc, t) => acc + (t.score / Math.max(1, t.max_score)) * 100, 0) /
          testAttempts.length
        : null;

    const overallMastery =
      activeSubjectValues.length > 0 || avgTestPct !== null
        ? Math.round(
            avgTestPct !== null && activeSubjectValues.length > 0
              ? avgTestPct * 0.55 +
                  (activeSubjectValues.reduce((a, b) => a + b, 0) / activeSubjectValues.length) *
                    0.45
              : avgTestPct !== null
                ? avgTestPct
                : activeSubjectValues.reduce((a, b) => a + b, 0) / activeSubjectValues.length
          )
        : 0;

    const latestTest = testAttempts[0] ?? null;
    const predictedPercentile =
      latestTest?.percentile != null
        ? latestTest.percentile
        : overallMastery > 0
          ? Number(Math.min(99.4, Math.max(58.5, 52 + overallMastery * 0.46)).toFixed(1))
          : null;

    const streak = computeStreakDays([
      ...activities.map((a) => a.opened_at),
      ...practiceScores.map((p) => p.completed_at),
      ...testAttempts.map((t) => t.submitted_at),
    ]);

    // 7-day Score Trend points
    const combinedScores: Array<{ label: string; score: number; ts: number }> = [
      ...testAttempts.map((t) => ({
        label: new Date(t.submitted_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        score: Math.round((t.score / Math.max(1, t.max_score)) * 100),
        ts: new Date(t.submitted_at).getTime(),
      })),
      ...practiceScores.map((p) => ({
        label: new Date(p.completed_at).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        score: Math.round(p.percent),
        ts: new Date(p.completed_at).getTime(),
      })),
    ]
      .sort((a, b) => a.ts - b.ts)
      .slice(-7);

    const trendPoints: TrendPoint[] =
      combinedScores.length >= 2
        ? combinedScores.map(({ label, score }) => ({ label, score }))
        : combinedScores.length === 1
          ? [
              { label: "Start", score: Math.max(25, combinedScores[0].score - 12) },
              { label: combinedScores[0].label, score: combinedScores[0].score },
            ]
          : [
              { label: "Day 1", score: 0 },
              { label: "Today", score: 0 },
            ];

    // Weekly study velocity (Mon-Sun counts over last 7 days)
    const now = new Date();
    const dailyCounts = new Map<string, number>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      dailyCounts.set(dayKey(d.toISOString()), 0);
    }

    for (const a of activities) {
      const k = dayKey(a.opened_at);
      if (dailyCounts.has(k)) dailyCounts.set(k, (dailyCounts.get(k) ?? 0) + 1);
    }
    for (const p of practiceScores) {
      const k = dayKey(p.completed_at);
      if (dailyCounts.has(k)) dailyCounts.set(k, (dailyCounts.get(k) ?? 0) + 2);
    }

    const velocityData: BarDatum[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const k = dayKey(d.toISOString());
      const jsDay = d.getDay(); // 0=Sun..6=Sat
      const monIdx = jsDay === 0 ? 6 : jsDay - 1;
      velocityData.push({
        label: WEEKDAY_LABELS[monIdx],
        value: dailyCounts.get(k) ?? 0,
        color: i === 0 ? colors.teal : colors.subjectPhysics,
      });
    }

    // Weak-chapter recommendations tailored to student's target exam
    const relevantSubjects: Subject[] =
      targetExam === "NEET"
        ? ["Biology", "Physics", "Chemistry"]
        : targetExam === "JEE Main" || targetExam === "JEE Advanced"
          ? ["Physics", "Chemistry", "Mathematics"]
          : ["Physics", "Chemistry", "Mathematics", "Biology"];

    const weakCandidates: Array<{
      subject: Subject;
      chapter_name: string;
      class_level: ClassLevel;
      reason: string;
      priorityScore: number;
    }> = [];

    for (const subj of relevantSubjects) {
      const chapters = getChaptersBySubject(subj, targetClass);
      const list = chapters.length > 0 ? chapters : getChaptersBySubject(subj);
      for (const ch of list.slice(0, 6)) {
        const key = `${subj}:${ch.chapter_name}`;
        const pScore = pracByChapter.get(key);
        const visited = uniqueChaptersBySubject[subj].has(ch.chapter_name);
        if (pScore !== undefined && pScore < 75) {
          weakCandidates.push({
            subject: subj,
            chapter_name: ch.chapter_name,
            class_level: ch.class_level,
            reason: `Practice accuracy ${Math.round(pScore)}% — revise notes & re-test`,
            priorityScore: pScore,
          });
        } else if (!visited) {
          weakCandidates.push({
            subject: subj,
            chapter_name: ch.chapter_name,
            class_level: ch.class_level,
            reason: `High-yield Class ${ch.class_level} ${targetExam} chapter not started yet`,
            priorityScore: 80 + ch.chapter_number,
          });
        }
      }
    }

    weakCandidates.sort((a, b) => a.priorityScore - b.priorityScore);
    const recommendations = weakCandidates.slice(0, 3);

    const lastActivity = activities[0] ?? null;
    const quickResume = lastActivity
      ? {
          subject: lastActivity.subject,
          chapter: lastActivity.chapter_name,
          subtitle: `Last opened ${new Date(lastActivity.opened_at).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
          })}`,
        }
      : recommendations[0]
        ? {
            subject: recommendations[0].subject,
            chapter: recommendations[0].chapter_name,
            subtitle: `Recommended start for ${targetExam}`,
          }
        : {
            subject: "Physics",
            chapter: "Units and Measurements",
            subtitle: "Class 11 NCERT Chapter 1",
          };

    return {
      subjectBars,
      overallMastery,
      totalUniqueChapters,
      predictedPercentile,
      streak,
      latestTest,
      trendPoints,
      hasRealScores: combinedScores.length > 0,
      velocityData,
      recommendations,
      quickResume,
    };
  }, [activities, practiceScores, testAttempts, targetClass, targetExam, colors.teal, colors.subjectPhysics]);

  const navigate = (href: string) => {
    router.push(href as Href);
  };

  const openChapterInNcert = (subject: string, chapter: string) => {
    router.push(
      `/(student)/ncert?subject=${encodeURIComponent(subject)}&chapter=${encodeURIComponent(
        chapter
      )}` as Href
    );
  };

  const guideCards = [
    {
      title: "AI Photo Doubt Scanner",
      subtitle: "Snap any PCMB numerical for step-by-step NCERT derivation.",
      cta: "Open AI Teacher",
      image: DOUBT_PHOTO,
      href: "/(student)/ai-teacher",
      tag: "Screen 4",
    },
    {
      title: "Sunday 12 PM All-India Test",
      subtitle: "100-mark personalized exam built from your weekly chapters.",
      cta: "Go to Live Test",
      image: SUNDAY_PHOTO,
      href: "/(student)/live-test",
      tag: "Screen 5 · 12 PM IST",
    },
    {
      title: "1:1 Live Mentorship · ₹700/hr",
      subtitle: "Book top subject mentors & unlock unlimited daily flashcards.",
      cta: "Explore Mentors",
      image: MENTORSHIP_PHOTO,
      href: "/(student)/mentorship",
      tag: "Screen 6",
    },
  ];

  const allScreenLinks = [
    {
      title: "NCERT & Study Hub",
      meta: `${CATALOG_SUMMARY.total_study_materials}+ notes, PDFs & diagrams`,
      href: "/(student)/ncert",
      icon: BookOpen,
      accent: colors.subjectPhysics,
    },
    {
      title: "PYQ Vault (2015–2026)",
      meta: `${CATALOG_SUMMARY.total_pyqs}+ past papers & videos`,
      href: "/(student)/pyq",
      icon: FileText,
      accent: colors.tealDark,
    },
    {
      title: "Flashcards & Cheat Sheets",
      meta: user?.plan_tier === "free" ? "10/day free · Flip & scan" : "Unlimited Pro active",
      href: "/(student)/flashcards",
      icon: Layers,
      accent: colors.subjectMaths,
    },
    {
      title: "AI Teacher & Doubts",
      meta: "Photo OCR & step solver",
      href: "/(student)/ai-teacher",
      icon: Camera,
      accent: colors.subjectBiology,
    },
    {
      title: "Sunday All-India Test",
      meta: "100 marks · National rank",
      href: "/(student)/live-test",
      icon: Award,
      accent: colors.danger,
    },
    {
      title: "1:1 Live Mentorship",
      meta: "₹700/hr · Top faculty",
      href: "/(student)/mentorship",
      icon: Users,
      accent: colors.teal,
    },
    {
      title: "My Courses & Meet",
      meta: "Enrolled batches & links",
      href: "/(student)/courses",
      icon: Video,
      accent: colors.info,
    },
    {
      title: "Parent Weekly Report",
      meta: "WhatsApp & Email digest",
      href: "/(student)/parent-report",
      icon: MessageSquare,
      accent: colors.subjectChemistry,
    },
    {
      title: "Notifications",
      meta: unreadCount > 0 ? `${unreadCount} unread alerts` : "All caught up",
      href: "/(student)/notifications",
      icon: Bell,
      accent: colors.warning,
    },
    {
      title: "Settings & Profile",
      meta: "Avatar, parent info & link",
      href: "/(student)/settings",
      icon: Settings,
      accent: colors.textSecondary,
    },
  ];

  return (
    <AppShell
      scrollable
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.teal}
          />
        ),
      }}
    >
      {/* Documentary Welcome Hero Card */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Image source={WELCOME_PHOTO} style={styles.heroImage} resizeMode="cover" />
        <View style={styles.heroBody}>
          <View style={styles.pillRow}>
            <View
              style={[
                styles.metaPill,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 11,
                  color: colors.tealDark,
                }}
              >
                Class {user?.class_level || "12"} · {targetExam}
              </Text>
            </View>
            <View
              style={[
                styles.metaPill,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.bodyMedium,
                  fontSize: 11,
                  color: colors.textSecondary,
                }}
              >
                {user?.plan_tier === "mentorship"
                  ? "Mentorship Pro"
                  : user?.plan_tier === "pro"
                    ? "Pro Tier"
                    : "2027–2028 Cycle"}
              </Text>
            </View>
            {user?.is_village_student ? (
              <View
                style={[
                  styles.metaPill,
                  { backgroundColor: colors.successSoft, borderColor: colors.success },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 11,
                    color: colors.success,
                  }}
                >
                  Rural Scholar
                </Text>
              </View>
            ) : null}
          </View>

          <Text
            style={{
              fontFamily: fonts.displayExtraBold,
              fontSize: 22,
              color: colors.text,
              letterSpacing: -0.4,
              marginTop: 8,
            }}
          >
            {getGreeting()}, {firstName}
          </Text>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 13.5,
              color: colors.textMuted,
              marginTop: 3,
              lineHeight: 19,
            }}
          >
            {CATALOG_SUMMARY.total_chapters} verified PCMB chapters ready. Stay consistent for Sunday's 12 PM All-India Test.
          </Text>

          {/* Quick Resume Strip */}
          <SoundPressable
            onPress={() =>
              openChapterInNcert(analytics.quickResume.subject, analytics.quickResume.chapter)
            }
            style={[
              styles.resumeBar,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <View style={[styles.resumeIcon, { backgroundColor: colors.teal }]}>
              <Play size={14} color={colors.white} fill={colors.white} />
            </View>
            <View style={styles.flexOne}>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 11,
                  color: colors.tealDark,
                }}
              >
                QUICK RESUME · {analytics.quickResume.subject.toUpperCase()}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 14,
                  color: colors.text,
                  marginTop: 1,
                }}
              >
                {analytics.quickResume.chapter}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 11.5,
                  color: colors.textMuted,
                }}
              >
                {analytics.quickResume.subtitle}
              </Text>
            </View>
            <ChevronRight size={18} color={colors.textMuted} />
          </SoundPressable>
        </View>
      </View>

      {/* 4-Metric Analytics KPI Grid */}
      <View style={styles.kpiGrid}>
        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.kpiTop}>
            <TrendingUp size={16} color={colors.teal} />
            <Text style={[styles.kpiLabel, { color: colors.textMuted, fontFamily: fonts.bodyMedium }]}>
              Predicted %ile
            </Text>
          </View>
          <Text
            style={{
              fontFamily: fonts.displayExtraBold,
              fontSize: 21,
              color: colors.text,
              marginTop: 6,
            }}
          >
            {analytics.predictedPercentile !== null
              ? `${analytics.predictedPercentile}%`
              : "Start"}
          </Text>
          <Text style={[styles.kpiSub, { color: colors.textMuted, fontFamily: fonts.bodyRegular }]}>
            {analytics.latestTest?.national_rank
              ? `AIR #${analytics.latestTest.national_rank}`
              : "All-India projection"}
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.kpiTop}>
            <Flame size={16} color={colors.warning} />
            <Text style={[styles.kpiLabel, { color: colors.textMuted, fontFamily: fonts.bodyMedium }]}>
              Study Streak
            </Text>
          </View>
          <Text
            style={{
              fontFamily: fonts.displayExtraBold,
              fontSize: 21,
              color: colors.text,
              marginTop: 6,
            }}
          >
            {analytics.streak} {analytics.streak === 1 ? "Day" : "Days"}
          </Text>
          <Text style={[styles.kpiSub, { color: colors.textMuted, fontFamily: fonts.bodyRegular }]}>
            {offlineItems.length} saved offline
          </Text>
        </View>

        <View
          style={[
            styles.kpiCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.kpiTop}>
            <BookOpen size={16} color={colors.subjectPhysics} />
            <Text style={[styles.kpiLabel, { color: colors.textMuted, fontFamily: fonts.bodyMedium }]}>
              Chapters Log
            </Text>
          </View>
          <Text
            style={{
              fontFamily: fonts.displayExtraBold,
              fontSize: 21,
              color: colors.text,
              marginTop: 6,
            }}
          >
            {analytics.totalUniqueChapters}
          </Text>
          <Text style={[styles.kpiSub, { color: colors.textMuted, fontFamily: fonts.bodyRegular }]}>
            {flashcardsWeek > 0 ? `${flashcardsWeek} cards this wk` : "Feeds Sunday test"}
          </Text>
        </View>

        <SoundPressable
          onPress={() => navigate("/(student)/live-test")}
          style={[
            styles.kpiCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.kpiTop}>
            <Award size={16} color={colors.danger} />
            <Text style={[styles.kpiLabel, { color: colors.textMuted, fontFamily: fonts.bodyMedium }]}>
              Sunday Score
            </Text>
          </View>
          <Text
            style={{
              fontFamily: fonts.displayExtraBold,
              fontSize: 21,
              color: colors.text,
              marginTop: 6,
            }}
          >
            {analytics.latestTest
              ? `${Math.round(analytics.latestTest.score)}/${Math.round(
                  analytics.latestTest.max_score
                )}`
              : "12 PM"}
          </Text>
          <Text style={[styles.kpiSub, { color: colors.tealDark, fontFamily: fonts.bodySemiBold }]}>
            {analytics.latestTest ? "View rank report →" : "Take live test →"}
          </Text>
        </SoundPressable>
      </View>

      {/* Overall Mastery Ring + Readiness Card */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 16,
                color: colors.text,
              }}
            >
              Overall Exam Readiness
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12,
                color: colors.textMuted,
                marginTop: 2,
              }}
            >
              Live mastery across chapters, MCQs & Sunday tests
            </Text>
          </View>
        </View>

        <View style={styles.masterySplit}>
          <MasteryRingChart
            percentage={analytics.overallMastery}
            size={118}
            strokeWidth={11}
            label="Mastery"
          />
          <View style={styles.masteryMetaCol}>
            <View style={styles.masteryStatLine}>
              <Target size={15} color={colors.teal} />
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 13,
                  color: colors.text,
                }}
              >
                Target: {targetExam}
              </Text>
            </View>
            <View style={styles.masteryStatLine}>
              <Clock size={15} color={colors.subjectPhysics} />
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 12.5,
                  color: colors.textSecondary,
                }}
              >
                {practiceScores.length} chapter quizzes completed
              </Text>
            </View>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12,
                color: colors.textMuted,
                lineHeight: 17,
              }}
            >
              {analytics.overallMastery >= 70
                ? "Strong momentum. Focus on timed Hard PYQs to push past 98%ile."
                : "Open NCERT concept notes and solve chapter MCQs to build your Sunday test profile."}
            </Text>
            <SoundPressable
              onPress={() => navigate("/(student)/ncert")}
              style={[
                styles.smallCtaBtn,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 12,
                  color: colors.tealDark,
                }}
              >
                Open Study Hub
              </Text>
              <ArrowRight size={13} color={colors.tealDark} />
            </SoundPressable>
          </View>
        </View>
      </View>

      {/* 7-Day Study Score Trend */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 16,
                color: colors.text,
              }}
            >
              7-Day Study Score Trend
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12,
                color: colors.textMuted,
                marginTop: 2,
              }}
            >
              {analytics.hasRealScores
                ? "Recent chapter practice & Sunday 100-mark test scores"
                : "Complete a Chapter Practice MCQ or Sunday Test to plot your curve"}
            </Text>
          </View>
        </View>
        <ScoreTrendChart points={analytics.trendPoints} maxScore={100} height={175} />
      </View>

      {/* PCMB Subject Mastery Bars */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 16,
                color: colors.text,
              }}
            >
              PCMB Subject Mastery
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12,
                color: colors.textMuted,
                marginTop: 2,
              }}
            >
              Chapter coverage & practice accuracy across all 4 subjects
            </Text>
          </View>
        </View>
        <SubjectBreakdownBars items={analytics.subjectBars} />
      </View>

      {/* Weekly Study Velocity */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 16,
                color: colors.text,
              }}
            >
              Weekly Study Velocity
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12,
                color: colors.textMuted,
                marginTop: 2,
              }}
            >
              Daily study sessions & quizzes logged over the past 7 days
            </Text>
          </View>
        </View>
        <ProgressBarChart data={analytics.velocityData} height={164} />
      </View>

      {/* Weak-Chapter Recommendations */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <View>
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 16,
                color: colors.text,
              }}
            >
              Recommended Focus Chapters
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12,
                color: colors.textMuted,
                marginTop: 2,
              }}
            >
              Highest-impact chapters to strengthen before Sunday 12 PM
            </Text>
          </View>
        </View>

        <View style={{ gap: 10 }}>
          {analytics.recommendations.map((rec, index) => (
            <SoundPressable
              key={`${rec.subject}-${rec.chapter_name}-${index}`}
              onPress={() => openChapterInNcert(rec.subject, rec.chapter_name)}
              style={[
                styles.recRow,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <View style={styles.flexOne}>
                <View style={styles.recBadgeRow}>
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 11,
                      color: colors.tealDark,
                    }}
                  >
                    {rec.subject} · Class {rec.class_level}
                  </Text>
                </View>
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 14,
                    color: colors.text,
                    marginTop: 2,
                  }}
                >
                  {rec.chapter_name}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.bodyRegular,
                    fontSize: 12,
                    color: colors.textMuted,
                    marginTop: 2,
                  }}
                >
                  {rec.reason}
                </Text>
              </View>
              <View
                style={[
                  styles.recActionPill,
                  { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 11.5,
                    color: colors.tealDark,
                  }}
                >
                  Study
                </Text>
              </View>
            </SoundPressable>
          ))}
        </View>
      </View>

      {/* Authentic Documentary Visual App Guides */}
      <View style={styles.sectionTitleBlock}>
        <Text
          style={{
            fontFamily: fonts.displayExtraBold,
            fontSize: 18,
            color: colors.text,
            letterSpacing: -0.3,
          }}
        >
          GYAVU Study Guide
        </Text>
        <Text
          style={{
            fontFamily: fonts.bodyRegular,
            fontSize: 12.5,
            color: colors.textMuted,
            marginTop: 2,
          }}
        >
          Jump straight into AI doubt solving, live tests, or 1:1 mentorship.
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        {guideCards.map((card) => (
          <SoundPressable
            key={card.href}
            onPress={() => navigate(card.href)}
            style={[
              styles.guideCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Image source={card.image} style={styles.guideThumb} resizeMode="cover" />
            <View style={styles.guideBody}>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 10.5,
                  color: colors.tealDark,
                  textTransform: "uppercase",
                  letterSpacing: 0.4,
                }}
              >
                {card.tag}
              </Text>
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 15,
                  color: colors.text,
                  marginTop: 2,
                }}
              >
                {card.title}
              </Text>
              <Text
                numberOfLines={2}
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 12,
                  color: colors.textMuted,
                  marginTop: 3,
                  lineHeight: 17,
                }}
              >
                {card.subtitle}
              </Text>
              <View style={styles.guideCtaRow}>
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 12.5,
                    color: colors.tealDark,
                  }}
                >
                  {card.cta}
                </Text>
                <ArrowRight size={14} color={colors.tealDark} />
              </View>
            </View>
          </SoundPressable>
        ))}
      </View>

      {/* Complete 10-Tile Student Workspace Navigation Grid */}
      <View style={styles.sectionTitleBlock}>
        <Text
          style={{
            fontFamily: fonts.displayExtraBold,
            fontSize: 18,
            color: colors.text,
            letterSpacing: -0.3,
          }}
        >
          All Student Modules
        </Text>
        <Text
          style={{
            fontFamily: fonts.bodyRegular,
            fontSize: 12.5,
            color: colors.textMuted,
            marginTop: 2,
          }}
        >
          Direct access to every learning tool, report, and setting.
        </Text>
      </View>

      <View style={styles.moduleGrid}>
        {allScreenLinks.map((item) => {
          const IconComp = item.icon;
          return (
            <SoundPressable
              key={item.href}
              onPress={() => navigate(item.href)}
              style={[
                styles.moduleCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View
                style={[
                  styles.moduleIconWrap,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <IconComp size={18} color={item.accent} strokeWidth={2.1} />
              </View>
              <Text
                numberOfLines={2}
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 13.5,
                  color: colors.text,
                  marginTop: 10,
                }}
              >
                {item.title}
              </Text>
              <Text
                numberOfLines={2}
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 11.5,
                  color: colors.textMuted,
                  marginTop: 3,
                  lineHeight: 16,
                }}
              >
                {item.meta}
              </Text>
            </SoundPressable>
          );
        })}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  heroCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 14,
  },
  heroImage: {
    width: "100%",
    height: 164,
  },
  heroBody: {
    padding: 15,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  metaPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  resumeBar: {
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  resumeIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: {
    width: "48.3%",
    flexGrow: 1,
    borderRadius: 15,
    borderWidth: 1,
    padding: 13,
  },
  kpiTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  kpiLabel: {
    fontSize: 12,
  },
  kpiSub: {
    fontSize: 11.5,
    marginTop: 2,
  },
  sectionCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    gap: 14,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  masterySplit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  masteryMetaCol: {
    flex: 1,
    gap: 7,
  },
  masteryStatLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  smallCtaBtn: {
    marginTop: 2,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  recRow: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  recBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  recActionPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  sectionTitleBlock: {
    marginTop: 6,
    marginBottom: 10,
  },
  guideCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
    flexDirection: "row",
  },
  guideThumb: {
    width: 112,
    height: "100%",
    minHeight: 118,
  },
  guideBody: {
    flex: 1,
    padding: 12,
    justifyContent: "center",
  },
  guideCtaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
  },
  moduleGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  moduleCard: {
    width: "48.3%",
    flexGrow: 1,
    borderRadius: 15,
    borderWidth: 1,
    padding: 13,
  },
  moduleIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
