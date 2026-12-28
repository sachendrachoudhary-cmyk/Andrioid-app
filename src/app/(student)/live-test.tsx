import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, type Href } from "expo-router";
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  BellRing,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Flag,
  GraduationCap,
  Grid,
  Home,
  Layers,
  Play,
  RotateCcw,
  Settings,
  Trophy,
  Users,
  X,
  XCircle,
} from "lucide-react-native";
import { AppShell, type DrawerNavItem } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import {
  MasteryRingChart,
  SubjectBreakdownBars,
  type SubjectBarItem,
} from "@/components/ui/AnalyticsCharts";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  generatePersonalizedLiveTest,
  submitLiveTestAttempt,
  type LiveTestQuestion,
} from "@/lib/api";
import { playSound } from "@/lib/sound";
import {
  dispatchUserNotification,
  getNotificationsEnabledPref,
  scheduleSundayTestReminder,
} from "@/lib/notifications";
import { buildPersonalizedTestQuestions, type ExamName } from "@/data";

const SUNDAY_HERO_IMG = require("../../../assets/images/sunday-test.jpg");

const STUDENT_NAV_ITEMS: DrawerNavItem[] = [
  { label: "Student Home", href: "/(student)", icon: Home },
  { label: "NCERT Notes & Diagrams", href: "/(student)/ncert", icon: BookOpen },
  { label: "PYQ Vault (2015–2026)", href: "/(student)/pyq", icon: FileText },
  { label: "Flashcards & Cheat Sheets", href: "/(student)/flashcards", icon: Layers },
  { label: "AI Teacher & Scanner", href: "/(student)/ai-teacher", icon: Camera },
  { label: "Sunday All-India Test", href: "/(student)/live-test", icon: Award, badge: "12 PM" },
  { label: "1:1 Mentorship (₹700/hr)", href: "/(student)/mentorship", icon: Users },
  { label: "My Courses & Live Classes", href: "/(student)/courses", icon: GraduationCap },
  { label: "Parent Weekly Report", href: "/(student)/parent-report", icon: BarChart3 },
  { label: "Notifications", href: "/(student)/notifications", icon: Bell },
  { label: "Settings & Profile", href: "/(student)/settings", icon: Settings },
];

interface WeeklyActivityEntry {
  subject: string;
  chapter_name: string;
}

interface ReviewQuestionItem {
  number: number;
  id: string;
  subject: string;
  chapter: string;
  question: string;
  options: string[];
  selectedIndex: number | null;
  correctIndex: number;
  status: "correct" | "incorrect" | "unanswered";
  marksAwarded: number;
  maxMarks: number;
  explanation: string;
}

interface TestResultState {
  attemptId: string;
  score: number;
  maxScore: number;
  nationalRank: number;
  totalParticipants: number;
  percentile: number;
  recommendMentorship: boolean;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  subjectBars: SubjectBarItem[];
  weakChapters: string[];
  review: ReviewQuestionItem[];
  submittedAt: string;
}

interface StoredAttemptSummary {
  attemptId: string;
  score: number;
  maxScore: number;
  nationalRank: number;
  percentile: number;
  submittedAt: string;
  chapters: string[];
}

function attemptsCacheKey(userId: string): string {
  return `gyavu_test_attempts_${userId}`;
}

function getNextSundayNoonIst(): { targetMs: number; isLiveWindow: boolean } {
  // IST is UTC + 5:30 (19800000 ms)
  const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
  const nowUtc = Date.now();
  const nowIst = new Date(nowUtc + IST_OFFSET_MS);

  const day = nowIst.getUTCDay(); // 0 = Sunday
  const hour = nowIst.getUTCHours();
  const minute = nowIst.getUTCMinutes();

  // Live window: Sunday 12:00 PM – 1:30 PM IST
  const isLiveWindow =
    day === 0 && ((hour === 12) || (hour === 13 && minute <= 30));

  const targetIst = new Date(nowIst);
  const daysToAdd =
    day === 0 && (hour < 12 || (hour === 12 && minute === 0))
      ? 0
      : (7 - day) % 7 || 7;
  targetIst.setUTCDate(nowIst.getUTCDate() + daysToAdd);
  targetIst.setUTCHours(12, 0, 0, 0);

  return {
    targetMs: targetIst.getTime() - IST_OFFSET_MS,
    isLiveWindow,
  };
}

function formatCountdown(msRemaining: number): {
  days: string;
  hours: string;
  mins: string;
  secs: string;
} {
  const safe = Math.max(0, Math.floor(msRemaining / 1000));
  const d = Math.floor(safe / 86400);
  const h = Math.floor((safe % 86400) / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return {
    days: String(d).padStart(2, "0"),
    hours: String(h).padStart(2, "0"),
    mins: String(m).padStart(2, "0"),
    secs: String(s).padStart(2, "0"),
  };
}

function formatExamTimer(secondsLeft: number): string {
  const safe = Math.max(0, secondsLeft);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function LiveTestScreen() {
  const { colors, fonts } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  // Lobby countdown & reminder status
  const [countdown, setCountdown] = useState(() => {
    const { targetMs, isLiveWindow } = getNextSundayNoonIst();
    return { ...formatCountdown(targetMs - Date.now()), isLiveWindow };
  });
  const [reminderActive, setReminderActive] = useState(false);
  const [schedulingReminder, setSchedulingReminder] = useState(false);

  // Weekly activity & past attempts
  const [weeklyChapters, setWeeklyChapters] = useState<WeeklyActivityEntry[]>([]);
  const [pastAttempts, setPastAttempts] = useState<StoredAttemptSummary[]>([]);
  const [loadingLobby, setLoadingLobby] = useState(true);

  // Exam session state
  const [phase, setPhase] = useState<"lobby" | "exam" | "result">("lobby");
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [testId, setTestId] = useState<string>("");
  const [testTitle, setTestTitle] = useState<string>("Sunday All-India Live Test");
  const [personalizedChapters, setPersonalizedChapters] = useState<string[]>([]);
  const [questions, setQuestions] = useState<LiveTestQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [markedReview, setMarkedReview] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(60 * 60);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Results & critical <50 Mentorship modal
  const [result, setResult] = useState<TestResultState | null>(null);
  const [showReviewList, setShowReviewList] = useState(false);
  const [lowScoreModalOpen, setLowScoreModalOpen] = useState(false);

  // Live 1-second Sunday 12 PM IST countdown ticker
  useEffect(() => {
    const id = setInterval(() => {
      const { targetMs, isLiveWindow } = getNextSundayNoonIst();
      setCountdown({ ...formatCountdown(targetMs - Date.now()), isLiveWindow });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Load lobby data (reminder status, 7-day student_material_activity, past attempts)
  useEffect(() => {
    let active = true;
    const uid = user?.id ?? "guest";

    (async () => {
      setLoadingLobby(true);
      const enabled = await getNotificationsEnabledPref();
      if (active) setReminderActive(enabled);

      // Load local attempts cache
      let localAttempts: StoredAttemptSummary[] = [];
      try {
        const raw = await AsyncStorage.getItem(attemptsCacheKey(uid));
        if (raw) localAttempts = JSON.parse(raw) as StoredAttemptSummary[];
      } catch {
        localAttempts = [];
      }

      let chapters: WeeklyActivityEntry[] = [];

      if (isSupabaseConfigured && user?.id) {
        const sevenDaysAgo = new Date(
          Date.now() - 7 * 24 * 60 * 60 * 1000
        ).toISOString();

        try {
          const [actRes, attRes] = await Promise.all([
            supabase
              .from("student_material_activity")
              .select("subject, chapter_name")
              .eq("student_id", user.id)
              .gte("opened_at", sevenDaysAgo)
              .order("opened_at", { ascending: false })
              .limit(40),
            supabase
              .from("test_attempts")
              .select("id, score, max_score, national_rank, percentile, submitted_at, personalized_chapters")
              .eq("student_id", user.id)
              .order("submitted_at", { ascending: false })
              .limit(8),
          ]);

          if (!actRes.error && Array.isArray(actRes.data)) {
            const seen = new Set<string>();
            for (const row of actRes.data) {
              const key = `${row.subject}::${row.chapter_name}`;
              if (row.chapter_name && !seen.has(key)) {
                seen.add(key);
                chapters.push({
                  subject: String(row.subject ?? "Physics"),
                  chapter_name: String(row.chapter_name),
                });
              }
            }
          }

          if (!attRes.error && Array.isArray(attRes.data) && attRes.data.length > 0) {
            const remoteAttempts: StoredAttemptSummary[] = attRes.data.map((r) => ({
              attemptId: String(r.id),
              score: Number(r.score ?? 0),
              maxScore: Number(r.max_score ?? 100),
              nationalRank: Number(r.national_rank ?? 1),
              percentile: Number(r.percentile ?? 50),
              submittedAt: String(r.submitted_at),
              chapters: Array.isArray(r.personalized_chapters)
                ? (r.personalized_chapters as string[])
                : [],
            }));
            const seenIds = new Set(remoteAttempts.map((a) => a.attemptId));
            localAttempts = [
              ...remoteAttempts,
              ...localAttempts.filter((a) => !seenIds.has(a.attemptId)),
            ].slice(0, 10);
          }
        } catch {
          // keep local data
        }
      }

      if (active) {
        setWeeklyChapters(chapters);
        setPastAttempts(localAttempts);
        setLoadingLobby(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleVerifyReminder = async () => {
    setSchedulingReminder(true);
    playSound("tap");
    try {
      await scheduleSundayTestReminder();
      setReminderActive(true);
      playSound("success");
      if (user?.id) {
        await dispatchUserNotification({
          userId: user.id,
          title: "Sunday 12 PM All-India Test Reminder Active",
          body: "You will be notified every Sunday at 11:45 AM IST before your personalized 100-mark paper goes live.",
          category: "sunday_test",
          soundKey: "notify",
        });
      }
      Alert.alert(
        "Sunday Reminder Verified",
        "Prior alert scheduled for Sunday 11:45 AM IST (15 minutes before the 12:00 PM All-India Test)."
      );
    } catch {
      Alert.alert(
        "Reminder Note",
        "Enable notifications in Settings to receive Sunday 11:45 AM IST prior alerts."
      );
    } finally {
      setSchedulingReminder(false);
    }
  };

  const handleStartTest = async () => {
    setGenerating(true);
    playSound("tap");
    try {
      const targetExam = (user?.target_exam as ExamName) || "JEE Main";
      const studiedNames = weeklyChapters.map((w) => w.chapter_name);

      // 1. Try personalized backend generator first
      const serverPaper = await generatePersonalizedLiveTest({
        studentId: user?.id ?? "guest",
        targetExam,
      });

      if (serverPaper && Array.isArray(serverPaper.questions) && serverPaper.questions.length > 0) {
        setTestId(serverPaper.testId);
        setTestTitle(serverPaper.title);
        setPersonalizedChapters(
          serverPaper.personalizedChapters?.length
            ? serverPaper.personalizedChapters
            : studiedNames.length
            ? studiedNames
            : Array.from(new Set(serverPaper.questions.map((q) => q.chapter))).slice(0, 8)
        );
        setQuestions(serverPaper.questions);
        setSecondsLeft((serverPaper.durationMinutes || 60) * 60);
      } else {
        // 2. Local fallback personalized 25-question (100-mark) paper from student's studied chapters
        const localBank = buildPersonalizedTestQuestions(studiedNames, targetExam, 25);
        const mapped: LiveTestQuestion[] = localBank.map((q) => ({
          id: q.id,
          subject: q.subject,
          chapter: q.chapter_name,
          question: q.question_text,
          options: q.options,
          correctIndex: q.correct_index,
          marks: 4,
          explanation: q.explanation,
        }));

        setTestId(`sunday-local-${new Date().toISOString().slice(0, 10)}`);
        setTestTitle(
          countdown.isLiveWindow
            ? "Sunday 12 PM All-India Live Test"
            : "Personalized 100-Mark All-India Practice Test"
        );
        setPersonalizedChapters(
          studiedNames.length > 0
            ? studiedNames
            : Array.from(new Set(mapped.map((q) => q.chapter))).slice(0, 8)
        );
        setQuestions(mapped);
        setSecondsLeft(60 * 60);
      }

      setAnswers({});
      setMarkedReview({});
      setCurrentIdx(0);
      setResult(null);
      setShowReviewList(false);
      setLowScoreModalOpen(false);
      setPhase("exam");
      playSound("notify");
    } catch (err) {
      playSound("alert");
      Alert.alert(
        "Could Not Start Test",
        err instanceof Error ? err.message : "Please try again."
      );
    } finally {
      setGenerating(false);
    }
  };

  const executeSubmit = useCallback(async () => {
    if (submitting || questions.length === 0) return;
    setSubmitting(true);
    setPaletteOpen(false);

    try {
      // Compute local fallback score & review when questions carry correctIndex
      const hasClientKeys = questions.every((q) => typeof q.correctIndex === "number");
      let localScore = 0;
      let localMax = 0;
      let localCorrect = 0;
      let localIncorrect = 0;
      let localUnanswered = 0;
      const localSubjectMap: Record<string, { scored: number; max: number; correct: number; total: number }> = {};
      const localWeakMap: Record<string, { missed: number; total: number }> = {};

      const localReview: ReviewQuestionItem[] = questions.map((q, idx) => {
        const marks = q.marks || 4;
        localMax += marks;
        const sel = typeof answers[q.id] === "number" ? answers[q.id] : null;
        const corr = typeof q.correctIndex === "number" ? q.correctIndex : 0;

        if (!localSubjectMap[q.subject]) {
          localSubjectMap[q.subject] = { scored: 0, max: 0, correct: 0, total: 0 };
        }
        localSubjectMap[q.subject].max += marks;
        localSubjectMap[q.subject].total += 1;

        if (!localWeakMap[q.chapter]) {
          localWeakMap[q.chapter] = { missed: 0, total: 0 };
        }
        localWeakMap[q.chapter].total += 1;

        let status: "correct" | "incorrect" | "unanswered" = "unanswered";
        if (sel === null) {
          localUnanswered += 1;
          localWeakMap[q.chapter].missed += 1;
        } else if (sel === corr) {
          status = "correct";
          localScore += marks;
          localCorrect += 1;
          localSubjectMap[q.subject].scored += marks;
          localSubjectMap[q.subject].correct += 1;
        } else {
          status = "incorrect";
          localIncorrect += 1;
          localWeakMap[q.chapter].missed += 1;
        }

        return {
          number: idx + 1,
          id: q.id,
          subject: q.subject,
          chapter: q.chapter,
          question: q.question,
          options: q.options,
          selectedIndex: sel,
          correctIndex: corr,
          status,
          marksAwarded: status === "correct" ? marks : 0,
          maxMarks: marks,
          explanation:
            q.explanation || "Review the NCERT chapter derivation and standard formula.",
        };
      });

      const normalizedLocalScore =
        localMax > 0 ? Math.round((localScore / localMax) * 100) : 0;

      // Pass questions metadata alongside standard payload so backend authoritative grading works
      const extendedPayload = {
        testId,
        studentId: user?.id ?? "guest",
        personalizedChapters,
        answers,
        score: hasClientKeys ? normalizedLocalScore : 0,
        maxScore: 100,
        questions,
      };

      const apiRes = (await submitLiveTestAttempt(extendedPayload)) as unknown as Record<
        string,
        unknown
      >;

      const finalScore = Number(apiRes.score ?? normalizedLocalScore);
      const maxScore = Number(apiRes.maxScore ?? 100);
      const nationalRank = Number(apiRes.nationalRank ?? 1);
      const totalParticipants = Number(apiRes.totalParticipants ?? 12480);
      const percentile = Number(apiRes.percentile ?? 50);
      const recommendMentorship =
        typeof apiRes.recommendMentorship === "boolean"
          ? apiRes.recommendMentorship
          : finalScore < 50;

      // Prefer authoritative server breakdown/review when provided
      const serverReview = Array.isArray(apiRes.questionReview)
        ? (apiRes.questionReview as ReviewQuestionItem[])
        : localReview;

      const serverSubjectBreakdown = Array.isArray(apiRes.subjectBreakdown)
        ? (
            apiRes.subjectBreakdown as Array<{
              subject: string;
              scoredMarks: number;
              maxMarks: number;
              correct: number;
              incorrect: number;
              unanswered: number;
            }>
          ).map<SubjectBarItem>((s) => ({
            subject: s.subject,
            percent: s.maxMarks > 0 ? (s.scoredMarks / s.maxMarks) * 100 : 0,
            subtitle: `${s.scoredMarks}/${s.maxMarks} marks · ${s.correct} correct`,
          }))
        : Object.entries(localSubjectMap).map<SubjectBarItem>(([subj, stat]) => ({
            subject: subj,
            percent: stat.max > 0 ? (stat.scored / stat.max) * 100 : 0,
            subtitle: `${stat.scored}/${stat.max} marks · ${stat.correct}/${stat.total} correct`,
          }));

      const weakChapters = Array.isArray(apiRes.weakChapters)
        ? (apiRes.weakChapters as string[])
        : Object.entries(localWeakMap)
            .filter(([, st]) => st.missed > 0)
            .sort((a, b) => b[1].missed / b[1].total - a[1].missed / a[1].total)
            .slice(0, 4)
            .map(([ch]) => ch);

      const builtResult: TestResultState = {
        attemptId: String(apiRes.attemptId ?? `att_${Date.now()}`),
        score: finalScore,
        maxScore,
        nationalRank,
        totalParticipants,
        percentile,
        recommendMentorship,
        correctCount: Number(apiRes.correctCount ?? localCorrect),
        incorrectCount: Number(apiRes.incorrectCount ?? localIncorrect),
        unansweredCount: Number(apiRes.unansweredCount ?? localUnanswered),
        subjectBars: serverSubjectBreakdown,
        weakChapters,
        review: serverReview,
        submittedAt: String(apiRes.submittedAt ?? new Date().toISOString()),
      };

      setResult(builtResult);
      setPhase("result");

      // Persist attempt locally for Screen 8 Parent Weekly Report & Analytics
      const uid = user?.id ?? "guest";
      const summaryEntry: StoredAttemptSummary = {
        attemptId: builtResult.attemptId,
        score: builtResult.score,
        maxScore: builtResult.maxScore,
        nationalRank: builtResult.nationalRank,
        percentile: builtResult.percentile,
        submittedAt: builtResult.submittedAt,
        chapters: personalizedChapters,
      };
      const updatedAttempts = [
        summaryEntry,
        ...pastAttempts.filter((a) => a.attemptId !== summaryEntry.attemptId),
      ].slice(0, 12);
      setPastAttempts(updatedAttempts);
      await AsyncStorage.setItem(
        attemptsCacheKey(uid),
        JSON.stringify(updatedAttempts)
      ).catch(() => {});

      // CRITICAL < 50 MARKS POPUP + ALERT SOUND + PRIVATE NOTIFICATION
      if (builtResult.score < 50 || builtResult.recommendMentorship) {
        playSound("alert");
        setLowScoreModalOpen(true);
        if (user?.id) {
          dispatchUserNotification({
            userId: user.id,
            title: `Sunday Test: ${builtResult.score}/100 — 1:1 Mentorship Recommended`,
            body: `You ranked AIR #${builtResult.nationalRank} (${builtResult.percentile}%ile). Book 1:1 live classes with top GYAVU mentors to jump past 75+/100.`,
            category: "live_test",
            soundKey: "alert",
          }).catch(() => {});
        }
      } else {
        playSound("success");
        if (user?.id) {
          dispatchUserNotification({
            userId: user.id,
            title: `Sunday Test Result: ${builtResult.score}/100 (AIR #${builtResult.nationalRank})`,
            body: `Strong performance! ${builtResult.percentile} percentile across ${builtResult.totalParticipants.toLocaleString("en-IN")} students.`,
            category: "live_test",
            soundKey: "success",
          }).catch(() => {});
        }
      }
    } catch (err) {
      playSound("alert");
      Alert.alert(
        "Submission Issue",
        err instanceof Error ? err.message : "Could not grade test."
      );
    } finally {
      setSubmitting(false);
    }
  }, [answers, pastAttempts, personalizedChapters, questions, submitting, testId, user?.id]);

  // Exam timer countdown
  useEffect(() => {
    if (phase !== "exam") return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          executeSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, executeSubmit]);

  const confirmSubmit = () => {
    const answeredCount = Object.keys(answers).length;
    const unanswered = questions.length - answeredCount;
    playSound("tap");
    Alert.alert(
      "Submit 100-Mark Test?",
      unanswered > 0
        ? `You have answered ${answeredCount}/${questions.length} questions (${unanswered} unanswered). Submit now for your All-India Rank?`
        : `All ${questions.length} questions answered! Submit now to compute your All-India Rank?`,
      [
        { text: "Keep Reviewing", style: "cancel" },
        { text: "Submit Test", style: "default", onPress: () => executeSubmit() },
      ]
    );
  };

  const currentQuestion = questions[currentIdx] ?? null;
  const answeredCount = Object.keys(answers).length;
  const reviewCount = Object.values(markedReview).filter(Boolean).length;

  const groupedWeeklySubjects = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const entry of weeklyChapters) {
      if (!map[entry.subject]) map[entry.subject] = [];
      if (!map[entry.subject].includes(entry.chapter_name)) {
        map[entry.subject].push(entry.chapter_name);
      }
    }
    return map;
  }, [weeklyChapters]);

  return (
    <AppShell
      title="Sunday All-India Live Test"
      subtitle="100-mark personalized national ranking test every Sunday at 12:00 PM IST."
      navItems={STUDENT_NAV_ITEMS}
    >
      {phase === "lobby" ? (
        <>
          {/* Hero Banner with Sunday Test Photo */}
          <View
            style={[
              styles.heroCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Image
              source={SUNDAY_HERO_IMG}
              style={styles.heroImg}
              resizeMode="cover"
            />
            <View style={{ padding: 15 }}>
              <View style={styles.rowBetween}>
                <View
                  style={[
                    styles.pill,
                    {
                      backgroundColor: countdown.isLiveWindow
                        ? colors.successSoft
                        : colors.tealSoft,
                      borderColor: countdown.isLiveWindow
                        ? colors.success
                        : colors.tealBorder,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 11,
                      color: countdown.isLiveWindow ? colors.success : colors.tealDark,
                    }}
                  >
                    {countdown.isLiveWindow
                      ? "LIVE NOW · SUNDAY 12 PM IST"
                      : "NEXT LIVE · SUNDAY 12:00 PM IST"}
                  </Text>
                </View>

                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 12.5,
                    color: colors.textSecondary,
                  }}
                >
                  100 Marks · 60 Min
                </Text>
              </View>

              {/* Countdown Grid */}
              <View style={styles.countdownRow}>
                {[
                  { label: "DAYS", value: countdown.days },
                  { label: "HRS", value: countdown.hours },
                  { label: "MIN", value: countdown.mins },
                  { label: "SEC", value: countdown.secs },
                ].map((unit) => (
                  <View
                    key={unit.label}
                    style={[
                      styles.countdownTile,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.displayExtraBold,
                        fontSize: 20,
                        color: colors.text,
                      }}
                    >
                      {unit.value}
                    </Text>
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 10,
                        color: colors.textMuted,
                        marginTop: 2,
                      }}
                    >
                      {unit.label}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Prior Sunday Notification Badge & Button */}
              <View
                style={[
                  styles.reminderRow,
                  {
                    backgroundColor: reminderActive ? colors.successSoft : colors.warningSoft,
                    borderColor: reminderActive ? colors.success : colors.warning,
                  },
                ]}
              >
                <BellRing
                  size={16}
                  color={reminderActive ? colors.success : colors.warning}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 12.5,
                      color: colors.text,
                    }}
                  >
                    {reminderActive
                      ? "Sunday 11:45 AM IST Reminder Active"
                      : "Sunday 12 PM Reminder Not Set"}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 11,
                      color: colors.textSecondary,
                    }}
                  >
                    Alerts you 15 minutes before the national paper unlocks
                  </Text>
                </View>
                <SoundPressable
                  sound="none"
                  disabled={schedulingReminder}
                  onPress={handleVerifyReminder}
                  style={[
                    styles.verifyBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  {schedulingReminder ? (
                    <ActivityIndicator size="small" color={colors.teal} />
                  ) : (
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 11.5,
                        color: colors.tealDark,
                      }}
                    >
                      {reminderActive ? "Verify" : "Enable"}
                    </Text>
                  )}
                </SoundPressable>
              </View>

              {/* Start Personalized Test CTA */}
              <SoundPressable
                sound="none"
                disabled={generating}
                onPress={handleStartTest}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: colors.teal, marginTop: 14 },
                ]}
              >
                {generating ? (
                  <>
                    <ActivityIndicator size="small" color="#FFFFFF" />
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 14.5,
                        color: "#FFFFFF",
                      }}
                    >
                      Assembling Your 100-Mark Paper…
                    </Text>
                  </>
                ) : (
                  <>
                    <Play size={17} color="#FFFFFF" />
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 14.5,
                        color: "#FFFFFF",
                      }}
                    >
                      {countdown.isLiveWindow
                        ? "Enter Sunday Live Test (100 Marks)"
                        : "Start Personalized Test Now (100 Marks)"}
                    </Text>
                  </>
                )}
              </SoundPressable>
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 11.5,
                  color: colors.textMuted,
                  textAlign: "center",
                  marginTop: 7,
                }}
              >
                25 questions × 4 marks = 100 marks · Instant All-India Rank & Percentile
              </Text>
            </View>
          </View>

          {/* Weekly Studied Syllabus Driving This Test */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 15,
                  color: colors.text,
                }}
              >
                Your Weekly Personalized Syllabus
              </Text>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 12,
                  color: colors.tealDark,
                }}
              >
                {weeklyChapters.length} chapters logged
              </Text>
            </View>

            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12.5,
                color: colors.textMuted,
                marginTop: 4,
                lineHeight: 18,
              }}
            >
              Every Sunday test is uniquely generated from the NCERT chapters you opened this week ({user?.target_exam || "JEE Main"}).
            </Text>

            {loadingLobby ? (
              <ActivityIndicator
                size="small"
                color={colors.teal}
                style={{ marginVertical: 14 }}
              />
            ) : weeklyChapters.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodyMedium,
                    fontSize: 12.5,
                    color: colors.textSecondary,
                    lineHeight: 18,
                  }}
                >
                  No NCERT chapters logged in the last 7 days yet — your test will automatically assemble a balanced 100-mark {user?.target_exam || "JEE Main"} diagnostic paper across PCMB.
                </Text>
                <SoundPressable
                  onPress={() => router.push("/(student)/ncert" as Href)}
                  style={{ marginTop: 8, alignSelf: "flex-start" }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 12.5,
                      color: colors.tealDark,
                    }}
                  >
                    Open NCERT Chapters to customize Sunday's paper →
                  </Text>
                </SoundPressable>
              </View>
            ) : (
              <View style={{ gap: 10, marginTop: 12 }}>
                {Object.entries(groupedWeeklySubjects).map(([subj, chList]) => (
                  <View key={subj}>
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 12,
                        color: colors.textSecondary,
                        marginBottom: 6,
                      }}
                    >
                      {subj}
                    </Text>
                    <View style={styles.chipWrap}>
                      {chList.map((ch) => (
                        <View
                          key={`${subj}-${ch}`}
                          style={[
                            styles.pill,
                            {
                              backgroundColor: colors.tealSoft,
                              borderColor: colors.tealBorder,
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontFamily: fonts.bodyMedium,
                              fontSize: 11.5,
                              color: colors.tealDark,
                            }}
                          >
                            {ch}
                          </Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Past Sunday Attempts */}
          {pastAttempts.length > 0 ? (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 15,
                  color: colors.text,
                  marginBottom: 10,
                }}
              >
                Recent All-India Results
              </Text>
              <View style={{ gap: 8 }}>
                {pastAttempts.slice(0, 4).map((att) => (
                  <View
                    key={att.attemptId}
                    style={[
                      styles.attemptRow,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                  >
                    <View>
                      <Text
                        style={{
                          fontFamily: fonts.displayBold,
                          fontSize: 14,
                          color: att.score < 50 ? colors.warning : colors.text,
                        }}
                      >
                        {att.score} / {att.maxScore} Marks
                      </Text>
                      <Text
                        style={{
                          fontFamily: fonts.bodyRegular,
                          fontSize: 11.5,
                          color: colors.textMuted,
                        }}
                      >
                        {new Date(att.submittedAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text
                        style={{
                          fontFamily: fonts.displayBold,
                          fontSize: 13.5,
                          color: colors.tealDark,
                        }}
                      >
                        AIR #{att.nationalRank.toLocaleString("en-IN")}
                      </Text>
                      <Text
                        style={{
                          fontFamily: fonts.bodyMedium,
                          fontSize: 11.5,
                          color: colors.textSecondary,
                        }}
                      >
                        {att.percentile}%ile
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </>
      ) : phase === "exam" && currentQuestion ? (
        /* FULL EXAM INTERFACE */
        <>
          {/* Sticky Status Bar */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.tealBorder },
            ]}
          >
            <View style={styles.rowBetween}>
              <View style={styles.inlineRow}>
                <Clock
                  size={16}
                  color={secondsLeft < 300 ? colors.danger : colors.tealDark}
                />
                <Text
                  style={{
                    fontFamily: fonts.displayExtraBold,
                    fontSize: 16,
                    color: secondsLeft < 300 ? colors.danger : colors.text,
                  }}
                >
                  {formatExamTimer(secondsLeft)}
                </Text>
              </View>

              <View style={styles.inlineRow}>
                <SoundPressable
                  onPress={() => setPaletteOpen(true)}
                  style={[
                    styles.smallOutlineBtn,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <Grid size={14} color={colors.text} />
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 12,
                      color: colors.text,
                    }}
                  >
                    {answeredCount}/{questions.length}
                  </Text>
                </SoundPressable>

                <SoundPressable
                  sound="none"
                  disabled={submitting}
                  onPress={confirmSubmit}
                  style={[styles.submitSmallBtn, { backgroundColor: colors.teal }]}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 12.5,
                        color: "#FFFFFF",
                      }}
                    >
                      Submit
                    </Text>
                  )}
                </SoundPressable>
              </View>
            </View>

            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 11.5,
                color: colors.textMuted,
                marginTop: 6,
              }}
            >
              {testTitle} · {reviewCount} marked for review
            </Text>
          </View>

          {/* Active Question Card */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <View style={styles.inlineRow}>
                <View
                  style={[
                    styles.pill,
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
                    Q{currentIdx + 1} of {questions.length}
                  </Text>
                </View>
                <View
                  style={[
                    styles.pill,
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
                    {currentQuestion.subject}
                  </Text>
                </View>
              </View>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 12,
                  color: colors.success,
                }}
              >
                +{currentQuestion.marks || 4} Marks
              </Text>
            </View>

            <Text
              style={{
                fontFamily: fonts.bodyMedium,
                fontSize: 11.5,
                color: colors.textMuted,
                marginTop: 6,
              }}
            >
              Chapter: {currentQuestion.chapter}
            </Text>

            <Text
              style={{
                fontFamily: fonts.displaySemiBold,
                fontSize: 16,
                color: colors.text,
                lineHeight: 24,
                marginTop: 12,
              }}
            >
              {currentQuestion.question}
            </Text>

            {/* Options A–D */}
            <View style={{ gap: 10, marginTop: 16 }}>
              {currentQuestion.options.map((opt, optIdx) => {
                const selected = answers[currentQuestion.id] === optIdx;
                const letter = String.fromCharCode(65 + optIdx);
                return (
                  <SoundPressable
                    key={`${currentQuestion.id}-${optIdx}`}
                    sound="tap"
                    onPress={() =>
                      setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optIdx }))
                    }
                    style={[
                      styles.optionRow,
                      {
                        backgroundColor: selected ? colors.tealSoft : colors.surfaceAlt,
                        borderColor: selected ? colors.teal : colors.border,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.optionCircle,
                        {
                          backgroundColor: selected ? colors.teal : colors.surface,
                          borderColor: selected ? colors.teal : colors.borderStrong,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.displayBold,
                          fontSize: 12.5,
                          color: selected ? "#FFFFFF" : colors.text,
                        }}
                      >
                        {letter}
                      </Text>
                    </View>
                    <Text
                      style={{
                        flex: 1,
                        fontFamily: selected ? fonts.bodySemiBold : fonts.bodyRegular,
                        fontSize: 14,
                        color: colors.text,
                        lineHeight: 20,
                      }}
                    >
                      {opt}
                    </Text>
                  </SoundPressable>
                );
              })}
            </View>

            {/* Clear + Mark for Review Row */}
            <View style={[styles.rowBetween, { marginTop: 16 }]}>
              <SoundPressable
                onPress={() =>
                  setAnswers((prev) => {
                    const next = { ...prev };
                    delete next[currentQuestion.id];
                    return next;
                  })
                }
                style={[
                  styles.smallOutlineBtn,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <RotateCcw size={13} color={colors.textSecondary} />
                <Text
                  style={{
                    fontFamily: fonts.bodyMedium,
                    fontSize: 12,
                    color: colors.textSecondary,
                  }}
                >
                  Clear
                </Text>
              </SoundPressable>

              <SoundPressable
                onPress={() =>
                  setMarkedReview((prev) => ({
                    ...prev,
                    [currentQuestion.id]: !prev[currentQuestion.id],
                  }))
                }
                style={[
                  styles.smallOutlineBtn,
                  {
                    backgroundColor: markedReview[currentQuestion.id]
                      ? colors.warningSoft
                      : colors.surfaceAlt,
                    borderColor: markedReview[currentQuestion.id]
                      ? colors.warning
                      : colors.border,
                  },
                ]}
              >
                <Flag
                  size={13}
                  color={
                    markedReview[currentQuestion.id]
                      ? colors.warning
                      : colors.textSecondary
                  }
                />
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 12,
                    color: markedReview[currentQuestion.id]
                      ? colors.warning
                      : colors.textSecondary,
                  }}
                >
                  {markedReview[currentQuestion.id] ? "Marked" : "Mark for Review"}
                </Text>
              </SoundPressable>
            </View>
          </View>

          {/* Bottom Exam Navigation */}
          <View style={styles.rowBetween}>
            <SoundPressable
              disabled={currentIdx === 0}
              onPress={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              style={[
                styles.navBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: currentIdx === 0 ? 0.45 : 1,
                },
              ]}
            >
              <ChevronLeft size={16} color={colors.text} />
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 13.5,
                  color: colors.text,
                }}
              >
                Previous
              </Text>
            </SoundPressable>

            {currentIdx < questions.length - 1 ? (
              <SoundPressable
                onPress={() =>
                  setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))
                }
                style={[styles.navBtn, { backgroundColor: colors.teal, borderColor: colors.teal }]}
              >
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 13.5,
                    color: "#FFFFFF",
                  }}
                >
                  Save & Next
                </Text>
                <ChevronRight size={16} color="#FFFFFF" />
              </SoundPressable>
            ) : (
              <SoundPressable
                sound="none"
                onPress={confirmSubmit}
                style={[styles.navBtn, { backgroundColor: colors.teal, borderColor: colors.teal }]}
              >
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 13.5,
                    color: "#FFFFFF",
                  }}
                >
                  Finish & Rank
                </Text>
              </SoundPressable>
            )}
          </View>
        </>
      ) : result ? (
        /* RESULTS & ALL-INDIA RANK DASHBOARD */
        <>
          <View
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor:
                  result.score < 50 ? colors.warning : colors.tealBorder,
              },
            ]}
          >
            <View style={styles.resultTopRow}>
              <MasteryRingChart
                percentage={(result.score / Math.max(1, result.maxScore)) * 100}
                size={110}
                strokeWidth={10}
                label="Score %"
                accentColor={result.score < 50 ? colors.warning : colors.teal}
              />
              <View style={{ flex: 1, gap: 6 }}>
                <View style={styles.inlineRow}>
                  <Trophy
                    size={16}
                    color={result.score < 50 ? colors.warning : colors.tealDark}
                  />
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 12,
                      color: result.score < 50 ? colors.warning : colors.tealDark,
                    }}
                  >
                    ALL-INDIA LIVE RESULT
                  </Text>
                </View>
                <Text
                  style={{
                    fontFamily: fonts.displayExtraBold,
                    fontSize: 26,
                    color: colors.text,
                  }}
                >
                  {result.score} / {result.maxScore}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 14,
                    color: colors.tealDark,
                  }}
                >
                  AIR #{result.nationalRank.toLocaleString("en-IN")} · {result.percentile}%ile
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.bodyRegular,
                    fontSize: 11.5,
                    color: colors.textMuted,
                  }}
                >
                  Among {result.totalParticipants.toLocaleString("en-IN")} students nationwide
                </Text>
              </View>
            </View>

            <View style={styles.statsTripleRow}>
              <View
                style={[
                  styles.statMiniBox,
                  { backgroundColor: colors.successSoft, borderColor: colors.success },
                ]}
              >
                <Text style={{ fontFamily: fonts.displayBold, fontSize: 17, color: colors.success }}>
                  {result.correctCount}
                </Text>
                <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.textSecondary }}>
                  Correct
                </Text>
              </View>
              <View
                style={[
                  styles.statMiniBox,
                  { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
                ]}
              >
                <Text style={{ fontFamily: fonts.displayBold, fontSize: 17, color: colors.danger }}>
                  {result.incorrectCount}
                </Text>
                <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.textSecondary }}>
                  Incorrect
                </Text>
              </View>
              <View
                style={[
                  styles.statMiniBox,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <Text style={{ fontFamily: fonts.displayBold, fontSize: 17, color: colors.text }}>
                  {result.unansweredCount}
                </Text>
                <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.textSecondary }}>
                  Skipped
                </Text>
              </View>
            </View>

            {result.score < 50 ? (
              <SoundPressable
                sound="notify"
                onPress={() => router.push("/(student)/mentorship" as Href)}
                style={[
                  styles.primaryBtn,
                  { backgroundColor: colors.warning, marginTop: 14 },
                ]}
              >
                <Users size={17} color="#FFFFFF" />
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 14,
                    color: "#FFFFFF",
                  }}
                >
                  Book 1:1 Live Mentorship (Recommended)
                </Text>
              </SoundPressable>
            ) : null}
          </View>

          {/* Subject Breakdown */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 15,
                color: colors.text,
                marginBottom: 12,
              }}
            >
              Subject-Wise Breakdown
            </Text>
            <SubjectBreakdownBars items={result.subjectBars} />

            {result.weakChapters.length > 0 ? (
              <View style={{ marginTop: 14 }}>
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 12.5,
                    color: colors.textSecondary,
                    marginBottom: 6,
                  }}
                >
                  Priority Chapters to Revise
                </Text>
                <View style={styles.chipWrap}>
                  {result.weakChapters.map((ch) => (
                    <View
                      key={ch}
                      style={[
                        styles.pill,
                        { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 11.5,
                          color: colors.warning,
                        }}
                      >
                        {ch}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : null}
          </View>

          {/* Answer Review Toggle & List */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <SoundPressable
              onPress={() => setShowReviewList((v) => !v)}
              style={styles.rowBetween}
            >
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 15,
                  color: colors.text,
                }}
              >
                Detailed Answer Key & Explanations ({result.review.length})
              </Text>
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 12.5,
                  color: colors.tealDark,
                }}
              >
                {showReviewList ? "Hide" : "Expand"}
              </Text>
            </SoundPressable>

            {showReviewList ? (
              <View style={{ gap: 12, marginTop: 14 }}>
                {result.review.map((item) => (
                  <View
                    key={item.id}
                    style={[
                      styles.reviewItem,
                      {
                        backgroundColor: colors.surfaceAlt,
                        borderColor:
                          item.status === "correct"
                            ? colors.success
                            : item.status === "incorrect"
                            ? colors.danger
                            : colors.border,
                      },
                    ]}
                  >
                    <View style={styles.rowBetween}>
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 11.5,
                          color: colors.textMuted,
                        }}
                      >
                        Q{item.number} · {item.subject} · {item.chapter}
                      </Text>
                      <View style={styles.inlineRow}>
                        {item.status === "correct" ? (
                          <CheckCircle2 size={14} color={colors.success} />
                        ) : item.status === "incorrect" ? (
                          <XCircle size={14} color={colors.danger} />
                        ) : null}
                        <Text
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 11.5,
                            color:
                              item.status === "correct"
                                ? colors.success
                                : item.status === "incorrect"
                                ? colors.danger
                                : colors.textMuted,
                          }}
                        >
                          {item.status === "correct"
                            ? `+${item.marksAwarded}`
                            : item.status === "incorrect"
                            ? "0"
                            : "Skipped"}
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 13.5,
                        color: colors.text,
                        marginTop: 6,
                        lineHeight: 19,
                      }}
                    >
                      {item.question}
                    </Text>

                    <Text
                      style={{
                        fontFamily: fonts.bodyMedium,
                        fontSize: 12.5,
                        color: colors.success,
                        marginTop: 6,
                      }}
                    >
                      Correct Answer:{" "}
                      {item.options[item.correctIndex] ??
                        `Option ${String.fromCharCode(65 + item.correctIndex)}`}
                    </Text>

                    {item.selectedIndex !== null &&
                    item.selectedIndex !== item.correctIndex ? (
                      <Text
                        style={{
                          fontFamily: fonts.bodyMedium,
                          fontSize: 12.5,
                          color: colors.danger,
                          marginTop: 2,
                        }}
                      >
                        Your Choice:{" "}
                        {item.options[item.selectedIndex] ??
                          `Option ${String.fromCharCode(65 + item.selectedIndex)}`}
                      </Text>
                    ) : null}

                    <Text
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 12,
                        color: colors.textSecondary,
                        marginTop: 6,
                        lineHeight: 17,
                      }}
                    >
                      {item.explanation}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>

          <View style={styles.rowBetween}>
            <SoundPressable
              onPress={() => setPhase("lobby")}
              style={[
                styles.navBtn,
                { flex: 1, backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 13.5,
                  color: colors.text,
                }}
              >
                Back to Test Lobby
              </Text>
            </SoundPressable>
            <SoundPressable
              onPress={() => router.push("/(student)/parent-report" as Href)}
              style={[
                styles.navBtn,
                { flex: 1, backgroundColor: colors.teal, borderColor: colors.teal },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 13.5,
                  color: "#FFFFFF",
                }}
              >
                Share with Parent
              </Text>
            </SoundPressable>
          </View>
        </>
      ) : null}

      {/* Question Palette Modal */}
      <Modal
        visible={paletteOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPaletteOpen(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.paletteSheet,
              { backgroundColor: colors.surface, borderTopColor: colors.border },
            ]}
          >
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 16,
                  color: colors.text,
                }}
              >
                Question Palette ({answeredCount}/{questions.length} Answered)
              </Text>
              <SoundPressable
                onPress={() => setPaletteOpen(false)}
                style={[
                  styles.smallIconBtn,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <X size={17} color={colors.text} />
              </SoundPressable>
            </View>

            <View style={styles.paletteGrid}>
              {questions.map((q, idx) => {
                const isAnswered = typeof answers[q.id] === "number";
                const isMarked = Boolean(markedReview[q.id]);
                const isCurrent = idx === currentIdx;
                return (
                  <SoundPressable
                    key={q.id}
                    onPress={() => {
                      setCurrentIdx(idx);
                      setPaletteOpen(false);
                    }}
                    style={[
                      styles.paletteCell,
                      {
                        backgroundColor: isMarked
                          ? colors.warningSoft
                          : isAnswered
                          ? colors.teal
                          : colors.surfaceAlt,
                        borderColor: isCurrent
                          ? colors.text
                          : isMarked
                          ? colors.warning
                          : isAnswered
                          ? colors.teal
                          : colors.border,
                        borderWidth: isCurrent ? 2 : 1,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 13,
                        color: isMarked
                          ? colors.warning
                          : isAnswered
                          ? "#FFFFFF"
                          : colors.text,
                      }}
                    >
                      {idx + 1}
                    </Text>
                  </SoundPressable>
                );
              })}
            </View>

            <View style={styles.legendRow}>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.tealDark }}>
                ● Answered
              </Text>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.warning }}>
                ● Marked
              </Text>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.textMuted }}>
                ○ Pending
              </Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* CRITICAL < 50 MARKS 1:1 MENTORSHIP RECOMMENDATION POPUP */}
      <Modal
        visible={lowScoreModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLowScoreModalOpen(false)}
      >
        <View style={[styles.centerModalOverlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.mentorshipPopup,
              { backgroundColor: colors.surface, borderColor: colors.warning },
            ]}
          >
            <View style={styles.rowBetween}>
              <View
                style={[
                  styles.alertBadge,
                  { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                ]}
              >
                <AlertTriangle size={20} color={colors.warning} />
              </View>
              <SoundPressable
                onPress={() => setLowScoreModalOpen(false)}
                style={[
                  styles.smallIconBtn,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <X size={17} color={colors.text} />
              </SoundPressable>
            </View>

            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 19,
                color: colors.text,
                marginTop: 14,
              }}
            >
              Score Below 50/100 — Get 1:1 Mentor Support
            </Text>

            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 13.5,
                color: colors.textSecondary,
                lineHeight: 20,
                marginTop: 8,
              }}
            >
              You scored{" "}
              <Text style={{ fontFamily: fonts.displayBold, color: colors.warning }}>
                {result?.score ?? 0} / 100
              </Text>{" "}
              (AIR #{result?.nationalRank.toLocaleString("en-IN")}). Students scoring under 50 improve fastest with Live Online Classes & 1:1 Mentorship from GYAVU's top teachers at ₹700/hr (plus Village Student discounts & Unlimited Flashcards included).
            </Text>

            {result?.weakChapters && result.weakChapters.length > 0 ? (
              <View
                style={[
                  styles.weakFocusBox,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 11.5,
                    color: colors.textMuted,
                  }}
                >
                  RECOMMENDED 1:1 FOCUS CHAPTERS
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 13,
                    color: colors.text,
                    marginTop: 4,
                  }}
                >
                  {result.weakChapters.join(" · ")}
                </Text>
              </View>
            ) : null}

            <SoundPressable
              sound="notify"
              onPress={() => {
                setLowScoreModalOpen(false);
                router.push("/(student)/mentorship" as Href);
              }}
              style={[
                styles.primaryBtn,
                { backgroundColor: colors.teal, marginTop: 16 },
              ]}
            >
              <Users size={17} color="#FFFFFF" />
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 14.5,
                  color: "#FFFFFF",
                }}
              >
                Explore 1:1 Mentorship & Live Classes
              </Text>
            </SoundPressable>

            <SoundPressable
              onPress={() => {
                setLowScoreModalOpen(false);
                setShowReviewList(true);
              }}
              style={{ alignSelf: "center", paddingVertical: 10, marginTop: 4 }}
            >
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 13,
                  color: colors.textMuted,
                }}
              >
                Review My Answers First
              </Text>
            </SoundPressable>
          </View>
        </View>
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderWidth: 1,
    borderRadius: 18,
    overflow: "hidden",
  },
  heroImg: {
    width: "100%",
    height: 156,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 15,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  countdownRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  countdownTile: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  reminderRow: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  verifyBtn: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  primaryBtn: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyBox: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  attemptRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  smallOutlineBtn: {
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  submitSmallBtn: {
    height: 36,
    borderRadius: 10,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  optionRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  optionCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  navBtn: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  resultTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  statsTripleRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  statMiniBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  reviewItem: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  paletteSheet: {
    borderTopWidth: 1,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingBottom: 28,
  },
  modalHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  smallIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  paletteGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    gap: 10,
  },
  paletteCell: {
    width: 46,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  legendRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 18,
    paddingHorizontal: 16,
  },
  centerModalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  mentorshipPopup: {
    width: "100%",
    maxWidth: 400,
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 20,
  },
  alertBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  weakFocusBox: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
  },
});
