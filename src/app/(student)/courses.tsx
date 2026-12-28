import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, type Href } from "expo-router";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  ExternalLink,
  FileText,
  GraduationCap,
  Home,
  Layers,
  Settings,
  Users,
  Video,
} from "lucide-react-native";
import { AppShell, type DrawerNavItem } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { playSound } from "@/lib/sound";
import { dispatchUserNotification } from "@/lib/notifications";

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

interface CourseModule {
  id: string;
  title: string;
  chapter: string;
  duration: string;
}

interface EnrolledCourse {
  id: string;
  title: string;
  description: string;
  subject: string;
  exam_target: string;
  assigned_by_admin: boolean;
  published_to_all: boolean;
  modules: CourseModule[];
}

interface LiveMentorshipSession {
  id: string;
  title: string;
  teacher_name: string;
  scheduled_at: string;
  meet_link: string;
  status: string;
  notes: string;
  hours?: number;
}

const CURATED_ADMIN_COURSES: EnrolledCourse[] = [
  {
    id: "course-ncert-2027-phys",
    title: "Class 11 & 12 Physics — 2027–2028 Mastery Track",
    description:
      "Structured NCERT derivations, high-yield JEE/NEET numericals, and weekly Sunday test alignment.",
    subject: "Physics",
    exam_target: "JEE Main / NEET",
    assigned_by_admin: true,
    published_to_all: true,
    modules: [
      { id: "p1", title: "Units, Errors & Dimensional Analysis", chapter: "Units and Measurements", duration: "2 hrs" },
      { id: "p2", title: "Kinematics & Relative Velocity", chapter: "Motion in a Straight Line", duration: "3 hrs" },
      { id: "p3", title: "Electrostatics & Gauss's Law", chapter: "Electric Charges and Fields", duration: "3.5 hrs" },
      { id: "p4", title: "Current Electricity & Kirchhoff Circuits", chapter: "Current Electricity", duration: "3 hrs" },
    ],
  },
  {
    id: "course-ncert-2027-chem",
    title: "Physical, Organic & Inorganic Chemistry Blueprint",
    description:
      "Complete NCERT reaction pathways, equilibrium numericals, and rapid revision cheat sheets.",
    subject: "Chemistry",
    exam_target: "JEE / NEET / IISER",
    assigned_by_admin: true,
    published_to_all: true,
    modules: [
      { id: "c1", title: "Mole Concept & Stoichiometry", chapter: "Some Basic Concepts of Chemistry", duration: "2.5 hrs" },
      { id: "c2", title: "Chemical Thermodynamics & Enthalpy", chapter: "Thermodynamics", duration: "3 hrs" },
      { id: "c3", title: "Electrochemistry & Nernst Equation", chapter: "Electrochemistry", duration: "3 hrs" },
      { id: "c4", title: "Aldehydes, Ketones & Named Reactions", chapter: "Aldehydes, Ketones and Carboxylic Acids", duration: "3.5 hrs" },
    ],
  },
  {
    id: "course-ncert-2027-iiser",
    title: "IISER IAT, NEST & BSc-MSc Dual Research Track",
    description:
      "Cross-disciplinary PCMB problem-solving designed specifically for IISER and NISER entrance exams.",
    subject: "Mathematics",
    exam_target: "IISER / NEST",
    assigned_by_admin: true,
    published_to_all: true,
    modules: [
      { id: "m1", title: "Limits, Continuity & Differentiability", chapter: "Continuity and Differentiability", duration: "3 hrs" },
      { id: "m2", title: "Definite Integrals & Symmetry Properties", chapter: "Integrals", duration: "3.5 hrs" },
      { id: "m3", title: "Molecular Basis of Inheritance", chapter: "Molecular Basis of Inheritance", duration: "2.5 hrs" },
    ],
  },
];

function progressStorageKey(userId: string): string {
  return `gyavu_course_progress_${userId}`;
}

function bookingsStorageKey(userId: string): string {
  return `gyavu_mentorship_bookings_${userId}`;
}

function parseSyllabusModules(raw: unknown, subject: string): CourseModule[] {
  if (!Array.isArray(raw) || raw.length === 0) {
    return [
      {
        id: "mod-1",
        title: `${subject} Core NCERT Concept Module`,
        chapter: subject,
        duration: "2.5 hrs",
      },
      {
        id: "mod-2",
        title: `${subject} High-Yield PYQ & Numericals`,
        chapter: subject,
        duration: "3 hrs",
      },
    ];
  }
  return raw.map((entry, idx) => {
    if (typeof entry === "string") {
      return {
        id: `mod-${idx + 1}`,
        title: entry,
        chapter: entry,
        duration: "2 hrs",
      };
    }
    const obj = (entry ?? {}) as Record<string, unknown>;
    const title = String(obj.title ?? obj.name ?? obj.chapter ?? `Module ${idx + 1}`);
    return {
      id: String(obj.id ?? `mod-${idx + 1}`),
      title,
      chapter: String(obj.chapter ?? title),
      duration: String(obj.duration ?? "2 hrs"),
    };
  });
}

export default function MyCoursesScreen() {
  const { colors, fonts } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"courses" | "sessions">("courses");
  const [courses, setCourses] = useState<EnrolledCourse[]>([]);
  const [sessions, setSessions] = useState<LiveMentorshipSession[]>([]);
  const [completedModules, setCompletedModules] = useState<Record<string, boolean>>({});
  const [expandedCourses, setExpandedCourses] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const uid = user?.id ?? "guest";

    // 1. Load persisted module progress
    try {
      const progRaw = await AsyncStorage.getItem(progressStorageKey(uid));
      if (progRaw) setCompletedModules(JSON.parse(progRaw) as Record<string, boolean>);
    } catch {
      // ignore
    }

    // 2. Load local cached mentorship bookings (from Screen 6 offline/online checkout)
    let localSessions: LiveMentorshipSession[] = [];
    try {
      const bkRaw = await AsyncStorage.getItem(bookingsStorageKey(uid));
      if (bkRaw) {
        const parsed = JSON.parse(bkRaw) as Array<{
          id: string;
          teacher_name?: string;
          hours?: number;
          scheduled_at: string;
          meet_link?: string;
          status?: string;
          topic?: string;
        }>;
        localSessions = parsed.map((b) => ({
          id: b.id,
          title: b.topic || `1:1 Mentorship (${b.hours ?? 1} hr)`,
          teacher_name: b.teacher_name || "GYAVU Mentor",
          scheduled_at: b.scheduled_at,
          meet_link: b.meet_link || "https://meet.google.com/new",
          status: b.status || "scheduled",
          notes: "Booked via GYAVU Mentorship",
          hours: b.hours,
        }));
      }
    } catch {
      localSessions = [];
    }

    let fetchedCourses: EnrolledCourse[] = [];
    let fetchedSessions: LiveMentorshipSession[] = [];

    if (isSupabaseConfigured && user?.id) {
      try {
        // Fetch published_to_all courses, student's enrollments, teacher_meetings, and mentorship_bookings
        const [pubCoursesRes, enrollRes, meetingsRes, bookingsRes, teachersRes] =
          await Promise.all([
            supabase
              .from("courses")
              .select("*")
              .eq("published_to_all", true)
              .order("created_at", { ascending: false }),
            supabase
              .from("course_enrollments")
              .select("course_id, assigned_by_admin, courses(*)")
              .eq("student_id", user.id),
            supabase
              .from("teacher_meetings")
              .select("*")
              .eq("student_id", user.id)
              .order("scheduled_at", { ascending: true }),
            supabase
              .from("mentorship_bookings")
              .select("*")
              .eq("student_id", user.id)
              .order("created_at", { ascending: false }),
            supabase
              .from("profiles")
              .select("id, full_name")
              .eq("role", "teacher"),
          ]);

        const teacherNameMap = new Map<string, string>();
        if (!teachersRes.error && Array.isArray(teachersRes.data)) {
          for (const t of teachersRes.data) {
            teacherNameMap.set(String(t.id), String(t.full_name || "GYAVU Mentor"));
          }
        }

        const courseMap = new Map<string, EnrolledCourse>();

        if (!enrollRes.error && Array.isArray(enrollRes.data)) {
          for (const row of enrollRes.data) {
            const c = row.courses as unknown as Record<string, unknown> | null;
            if (!c || !c.id) continue;
            const id = String(c.id);
            const subject = String(c.subject ?? "Physics");
            courseMap.set(id, {
              id,
              title: String(c.title ?? "GYAVU Course"),
              description: String(c.description ?? ""),
              subject,
              exam_target: String(c.exam_target ?? "JEE / NEET"),
              assigned_by_admin: Boolean(row.assigned_by_admin),
              published_to_all: Boolean(c.published_to_all),
              modules: parseSyllabusModules(c.syllabus, subject),
            });
          }
        }

        if (!pubCoursesRes.error && Array.isArray(pubCoursesRes.data)) {
          for (const c of pubCoursesRes.data) {
            const id = String(c.id);
            if (!courseMap.has(id)) {
              const subject = String(c.subject ?? "Physics");
              courseMap.set(id, {
                id,
                title: String(c.title ?? "GYAVU Course"),
                description: String(c.description ?? ""),
                subject,
                exam_target: String(c.exam_target ?? "JEE / NEET"),
                assigned_by_admin: false,
                published_to_all: true,
                modules: parseSyllabusModules(c.syllabus, subject),
              });
            }
          }
        }

        fetchedCourses = Array.from(courseMap.values());

        // Merge teacher_meetings + mentorship_bookings
        const sessionMap = new Map<string, LiveMentorshipSession>();

        if (!meetingsRes.error && Array.isArray(meetingsRes.data)) {
          for (const m of meetingsRes.data) {
            const key = String(m.booking_id || m.id);
            sessionMap.set(key, {
              id: String(m.id),
              title: String(m.title ?? "1:1 Live Mentorship Class"),
              teacher_name:
                teacherNameMap.get(String(m.teacher_id)) || "GYAVU Mentor",
              scheduled_at: String(m.scheduled_at),
              meet_link: String(m.meet_link || "https://meet.google.com/new"),
              status: String(m.status ?? "scheduled"),
              notes: String(m.notes ?? ""),
            });
          }
        }

        if (!bookingsRes.error && Array.isArray(bookingsRes.data)) {
          for (const b of bookingsRes.data) {
            const key = String(b.id);
            if (!sessionMap.has(key)) {
              sessionMap.set(key, {
                id: key,
                title: `1:1 Mentorship Session (${Number(b.hours ?? 1)} hr)`,
                teacher_name:
                  teacherNameMap.get(String(b.teacher_id)) || "GYAVU Mentor",
                scheduled_at: String(b.scheduled_at || b.created_at),
                meet_link: String(b.meet_link || "https://meet.google.com/new"),
                status: String(b.status ?? "scheduled"),
                notes: b.discount_code
                  ? `Paid ₹${b.final_amount} · Code ${b.discount_code}`
                  : `Paid ₹${b.final_amount}`,
                hours: Number(b.hours ?? 1),
              });
            }
          }
        }

        fetchedSessions = Array.from(sessionMap.values());
      } catch {
        // fall back cleanly
      }
    }

    const finalCourses =
      fetchedCourses.length > 0 ? fetchedCourses : CURATED_ADMIN_COURSES;

    // Deduplicate local + remote mentorship sessions
    const seenIds = new Set(fetchedSessions.map((s) => s.id));
    const mergedSessions = [
      ...fetchedSessions,
      ...localSessions.filter((l) => !seenIds.has(l.id)),
    ].sort(
      (a, b) =>
        new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime()
    );

    setCourses(finalCourses);
    setSessions(mergedSessions);
    if (finalCourses.length > 0) {
      setExpandedCourses((prev) =>
        Object.keys(prev).length === 0 ? { [finalCourses[0].id]: true } : prev
      );
    }
    setLoading(false);
    setRefreshing(false);
  }, [user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleModuleComplete = async (courseId: string, moduleId: string) => {
    const key = `${courseId}::${moduleId}`;
    const nextVal = !completedModules[key];
    playSound(nextVal ? "success" : "tap");
    const updated = { ...completedModules, [key]: nextVal };
    setCompletedModules(updated);
    const uid = user?.id ?? "guest";
    await AsyncStorage.setItem(progressStorageKey(uid), JSON.stringify(updated)).catch(
      () => {}
    );
  };

  const handleJoinMeet = async (session: LiveMentorshipSession) => {
    const url = session.meet_link?.startsWith("http")
      ? session.meet_link
      : "https://meet.google.com/new";
    playSound("notify");

    if (user?.id) {
      dispatchUserNotification({
        userId: user.id,
        title: `Joined Live Class: ${session.teacher_name}`,
        body: `Opened Google Meet for "${session.title}".`,
        category: "mentorship",
        soundKey: "notify",
      }).catch(() => {});
    }

    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        "Unable to Open Google Meet",
        `Copy and open this meeting link in your browser:\n${url}`
      );
    }
  };

  const overallCourseStats = useMemo(() => {
    let total = 0;
    let done = 0;
    for (const c of courses) {
      for (const m of c.modules) {
        total += 1;
        if (completedModules[`${c.id}::${m.id}`]) done += 1;
      }
    }
    return {
      total,
      done,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  }, [courses, completedModules]);

  return (
    <AppShell
      title="My Courses & Live Classes"
      subtitle="Admin-published study tracks and your scheduled 1:1 Google Meet mentorship sessions."
      navItems={STUDENT_NAV_ITEMS}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            tintColor={colors.teal}
          />
        ),
      }}
    >
      {/* Quick Overview Strip */}
      <View style={styles.summaryStrip}>
        <View
          style={[
            styles.statTile,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 20, color: colors.text }}>
            {courses.length}
          </Text>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.textMuted }}>
            Active Courses
          </Text>
        </View>
        <View
          style={[
            styles.statTile,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 20, color: colors.tealDark }}>
            {overallCourseStats.pct}%
          </Text>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.textMuted }}>
            Syllabus Done
          </Text>
        </View>
        <View
          style={[
            styles.statTile,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 20, color: colors.text }}>
            {sessions.length}
          </Text>
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.textMuted }}>
            1:1 Meet Links
          </Text>
        </View>
      </View>

      {/* Tab Switcher */}
      <View
        style={[
          styles.segmentedTrack,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <SoundPressable
          onPress={() => setActiveTab("courses")}
          style={[
            styles.segmentedBtn,
            activeTab === "courses"
              ? { backgroundColor: colors.surface, borderColor: colors.tealBorder }
              : { borderColor: "transparent" },
          ]}
        >
          <GraduationCap
            size={16}
            color={activeTab === "courses" ? colors.tealDark : colors.textMuted}
          />
          <Text
            style={{
              fontFamily: activeTab === "courses" ? fonts.displayBold : fonts.bodyMedium,
              fontSize: 13.5,
              color: activeTab === "courses" ? colors.text : colors.textMuted,
            }}
          >
            Courses ({courses.length})
          </Text>
        </SoundPressable>

        <SoundPressable
          onPress={() => setActiveTab("sessions")}
          style={[
            styles.segmentedBtn,
            activeTab === "sessions"
              ? { backgroundColor: colors.surface, borderColor: colors.tealBorder }
              : { borderColor: "transparent" },
          ]}
        >
          <Video
            size={16}
            color={activeTab === "sessions" ? colors.tealDark : colors.textMuted}
          />
          <Text
            style={{
              fontFamily: activeTab === "sessions" ? fonts.displayBold : fonts.bodyMedium,
              fontSize: 13.5,
              color: activeTab === "sessions" ? colors.text : colors.textMuted,
            }}
          >
            1:1 Live Meet ({sessions.length})
          </Text>
        </SoundPressable>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.teal} style={{ marginVertical: 28 }} />
      ) : activeTab === "courses" ? (
        <View style={{ gap: 12 }}>
          {courses.map((course) => {
            const doneCount = course.modules.filter(
              (m) => completedModules[`${course.id}::${m.id}`]
            ).length;
            const pct =
              course.modules.length > 0
                ? Math.round((doneCount / course.modules.length) * 100)
                : 0;
            const expanded = Boolean(expandedCourses[course.id]);

            return (
              <View
                key={course.id}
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
                          fontSize: 10.5,
                          color: colors.tealDark,
                        }}
                      >
                        {course.subject} · {course.exam_target}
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
                          fontSize: 10.5,
                          color: colors.textSecondary,
                        }}
                      >
                        {course.assigned_by_admin ? "Assigned to You" : "Admin Published"}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 16,
                    color: colors.text,
                    marginTop: 10,
                  }}
                >
                  {course.title}
                </Text>

                {course.description ? (
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 12.5,
                      color: colors.textMuted,
                      marginTop: 4,
                      lineHeight: 18,
                    }}
                  >
                    {course.description}
                  </Text>
                ) : null}

                {/* Progress Bar */}
                <View style={{ marginTop: 12 }}>
                  <View style={styles.rowBetween}>
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 12,
                        color: colors.textSecondary,
                      }}
                    >
                      {doneCount} of {course.modules.length} modules completed
                    </Text>
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 12.5,
                        color: colors.tealDark,
                      }}
                    >
                      {pct}%
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.progressTrack,
                      { backgroundColor: colors.surfaceAlt, marginTop: 6 },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressFill,
                        { backgroundColor: colors.teal, width: `${pct}%` },
                      ]}
                    />
                  </View>
                </View>

                {/* Expand Syllabus Modules Toggle */}
                <SoundPressable
                  onPress={() =>
                    setExpandedCourses((prev) => ({
                      ...prev,
                      [course.id]: !prev[course.id],
                    }))
                  }
                  style={[
                    styles.expandBar,
                    { borderTopColor: colors.border, marginTop: 12 },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 13,
                      color: colors.text,
                    }}
                  >
                    Syllabus Modules ({course.modules.length})
                  </Text>
                  {expanded ? (
                    <ChevronUp size={17} color={colors.textMuted} />
                  ) : (
                    <ChevronDown size={17} color={colors.textMuted} />
                  )}
                </SoundPressable>

                {expanded ? (
                  <View style={{ gap: 8, marginTop: 8 }}>
                    {course.modules.map((mod) => {
                      const done = Boolean(completedModules[`${course.id}::${mod.id}`]);
                      return (
                        <View
                          key={mod.id}
                          style={[
                            styles.moduleRow,
                            {
                              backgroundColor: done ? colors.successSoft : colors.surfaceAlt,
                              borderColor: done ? colors.success : colors.border,
                            },
                          ]}
                        >
                          <SoundPressable
                            sound="none"
                            onPress={() => toggleModuleComplete(course.id, mod.id)}
                            style={styles.moduleCheckArea}
                          >
                            {done ? (
                              <CheckCircle2 size={18} color={colors.success} />
                            ) : (
                              <Circle size={18} color={colors.textMuted} />
                            )}
                            <View style={{ flex: 1 }}>
                              <Text
                                style={{
                                  fontFamily: fonts.bodySemiBold,
                                  fontSize: 13,
                                  color: colors.text,
                                  textDecorationLine: done ? "line-through" : "none",
                                }}
                              >
                                {mod.title}
                              </Text>
                              <Text
                                style={{
                                  fontFamily: fonts.bodyRegular,
                                  fontSize: 11,
                                  color: colors.textMuted,
                                }}
                              >
                                {mod.duration}
                              </Text>
                            </View>
                          </SoundPressable>

                          <View style={styles.inlineRow}>
                            <SoundPressable
                              onPress={() =>
                                router.push(
                                  `/(student)/flashcards?mode=flashcards&subject=${encodeURIComponent(
                                    course.subject
                                  )}&chapter=${encodeURIComponent(mod.chapter)}&title=${encodeURIComponent(
                                    mod.title
                                  )}` as Href
                                )
                              }
                              style={[
                                styles.microActionBtn,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                              ]}
                            >
                              <Layers size={12} color={colors.tealDark} />
                              <Text
                                style={{
                                  fontFamily: fonts.bodySemiBold,
                                  fontSize: 11,
                                  color: colors.tealDark,
                                }}
                              >
                                Cards
                              </Text>
                            </SoundPressable>
                            <SoundPressable
                              onPress={() =>
                                router.push(
                                  `/(student)/flashcards?mode=cheatsheet&subject=${encodeURIComponent(
                                    course.subject
                                  )}&chapter=${encodeURIComponent(mod.chapter)}&title=${encodeURIComponent(
                                    mod.title
                                  )}` as Href
                                )
                              }
                              style={[
                                styles.microActionBtn,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                              ]}
                            >
                              <FileText size={12} color={colors.textSecondary} />
                              <Text
                                style={{
                                  fontFamily: fonts.bodySemiBold,
                                  fontSize: 11,
                                  color: colors.textSecondary,
                                }}
                              >
                                Sheet
                              </Text>
                            </SoundPressable>
                          </View>
                        </View>
                      );
                    })}

                    <SoundPressable
                      onPress={() => router.push("/(student)/ncert" as Href)}
                      style={[
                        styles.studyActionRow,
                        { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                      ]}
                    >
                      <BookOpen size={15} color={colors.tealDark} />
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 12.5,
                          color: colors.tealDark,
                        }}
                      >
                        Open Full {course.subject} NCERT Library & PDFs →
                      </Text>
                    </SoundPressable>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : (
        /* BOOKED 1:1 MENTORSHIP SESSIONS & GOOGLE MEET LINKS */
        <View style={{ gap: 12 }}>
          {sessions.length === 0 ? (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  alignItems: "center",
                  padding: 22,
                },
              ]}
            >
              <View
                style={[
                  styles.emptyIconCircle,
                  { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                ]}
              >
                <Video size={22} color={colors.tealDark} />
              </View>
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 16,
                  color: colors.text,
                  marginTop: 12,
                }}
              >
                No 1:1 Mentorship Sessions Yet
              </Text>
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 13,
                  color: colors.textMuted,
                  textAlign: "center",
                  marginTop: 6,
                  lineHeight: 19,
                }}
              >
                Book a 1:1 session with a top GYAVU mentor at ₹700/hr. Teacher-scheduled times and one-tap Google Meet join links appear right here.
              </Text>
              <SoundPressable
                onPress={() => router.push("/(student)/mentorship" as Href)}
                style={[
                  styles.joinMeetBtn,
                  { backgroundColor: colors.teal, marginTop: 16, width: "100%" },
                ]}
              >
                <Users size={16} color="#FFFFFF" />
                <Text style={{ fontFamily: fonts.displayBold, fontSize: 14, color: "#FFFFFF" }}>
                  Book 1:1 Mentorship (₹700/hr)
                </Text>
              </SoundPressable>
            </View>
          ) : (
            sessions.map((session) => {
              const isCompleted = session.status === "completed";
              return (
                <View
                  key={session.id}
                  style={[
                    styles.card,
                    {
                      backgroundColor: colors.surface,
                      borderColor: isCompleted ? colors.border : colors.tealBorder,
                    },
                  ]}
                >
                  <View style={styles.rowBetween}>
                    <View
                      style={[
                        styles.pill,
                        {
                          backgroundColor: isCompleted
                            ? colors.surfaceAlt
                            : colors.successSoft,
                          borderColor: isCompleted ? colors.border : colors.success,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 11,
                          color: isCompleted ? colors.textMuted : colors.success,
                        }}
                      >
                        {session.status.toUpperCase()}
                      </Text>
                    </View>
                    {session.hours ? (
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 12,
                          color: colors.textMuted,
                        }}
                      >
                        {session.hours} hr session
                      </Text>
                    ) : null}
                  </View>

                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 16,
                      color: colors.text,
                      marginTop: 8,
                    }}
                  >
                    {session.title}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyMedium,
                      fontSize: 13,
                      color: colors.tealDark,
                      marginTop: 2,
                    }}
                  >
                    Mentor: {session.teacher_name}
                  </Text>

                  <View
                    style={[
                      styles.schedulePillRow,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                  >
                    <Calendar size={14} color={colors.textSecondary} />
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 12.5,
                        color: colors.text,
                      }}
                    >
                      {new Date(session.scheduled_at).toLocaleString("en-IN", {
                        weekday: "short",
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Text>
                  </View>

                  {session.notes ? (
                    <Text
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 12,
                        color: colors.textMuted,
                        marginTop: 8,
                      }}
                    >
                      {session.notes}
                    </Text>
                  ) : null}

                  <SoundPressable
                    sound="none"
                    onPress={() => handleJoinMeet(session)}
                    style={[
                      styles.joinMeetBtn,
                      { backgroundColor: colors.teal, marginTop: 12 },
                    ]}
                  >
                    <Video size={17} color="#FFFFFF" />
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 14,
                        color: "#FFFFFF",
                      }}
                    >
                      Join Google Meet
                    </Text>
                    <ExternalLink size={14} color="#FFFFFF" />
                  </SoundPressable>
                </View>
              );
            })
          )}

          {sessions.length > 0 ? (
            <SoundPressable
              onPress={() => router.push("/(student)/mentorship" as Href)}
              style={[
                styles.outlineActionBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Users size={16} color={colors.tealDark} />
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 13.5,
                  color: colors.tealDark,
                }}
              >
                Book Another 1:1 Session (₹700/hr)
              </Text>
            </SoundPressable>
          ) : null}
        </View>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  summaryStrip: {
    flexDirection: "row",
    gap: 8,
  },
  statTile: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  segmentedTrack: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segmentedBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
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
    flexWrap: "wrap",
    gap: 6,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  progressTrack: {
    height: 7,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  expandBar: {
    borderTopWidth: 1,
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  moduleRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    gap: 8,
  },
  moduleCheckArea: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  microActionBtn: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  studyActionRow: {
    marginTop: 4,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  schedulePillRow: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  joinMeetBtn: {
    height: 46,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  outlineActionBtn: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
});
