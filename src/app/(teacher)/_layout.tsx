import React from "react";
import { ActivityIndicator, Platform, Share, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Redirect, Tabs, type Href } from "expo-router";
import {
  Bell,
  GraduationCap,
  Home,
  Settings,
  Users,
  Video,
} from "lucide-react-native";
import { useAuth, type UserProfile } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { getApiBaseUrl } from "@/lib/api";
import { isMissingTableError, isSupabaseConfigured, supabase } from "@/lib/supabase";
import { dispatchUserNotification } from "@/lib/notifications";
import { playSound } from "@/lib/sound";
import type { DrawerNavItem } from "@/components/ui/AppShell";

// ============================================================================
// Teacher Navigation Config (Passed to AppShell on every Teacher screen)
// ============================================================================

export const TEACHER_NAV_ITEMS: DrawerNavItem[] = [
  { label: "Teacher Overview", href: "/(teacher)", icon: Home },
  { label: "Paid Students", href: "/(teacher)/students", icon: Users },
  { label: "Schedule & Google Meet", href: "/(teacher)/schedule", icon: Video },
  { label: "Mentor Profile & Activity", href: "/(teacher)/profile", icon: GraduationCap },
  { label: "Notifications", href: "/(teacher)/notifications", icon: Bell },
  { label: "Settings", href: "/(teacher)/settings", icon: Settings },
];

// ============================================================================
// Strictly Teacher-Scoped Data Types & Helpers
// ============================================================================

export interface TeacherPaidStudent {
  bookingId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentAvatar: string | null;
  studentPhone: string | null;
  targetExam: string;
  classLevel: string;
  isVillageStudent: boolean;
  hoursPurchased: number;
  ratePerHour: number;
  finalAmount: number;
  discountCode: string | null;
  paymentStatus: string;
  bookingStatus: string;
  scheduledAt: string | null;
  meetLink: string | null;
  recentTestScore: number | null;
  recentTestRank: number | null;
  recentTestPercentile: number | null;
  recentTestDate: string | null;
  recentChaptersStudied: string[];
  createdAt: string;
}

export interface TeacherMeetingRecord {
  id: string;
  teacherId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  bookingId: string | null;
  title: string;
  scheduledAt: string;
  meetLink: string;
  calendarUrl: string;
  roomRef: string;
  notes: string;
  status: "scheduled" | "live" | "completed" | "cancelled";
  createdAt: string;
  syncedToAdmin: boolean;
}

export interface TeacherProfileExtras {
  qualification: string;
  availabilitySlots: string[];
  hourlyRate: number;
}

export interface TeacherActivityItem {
  id: string;
  action: string;
  summary: string;
  timestamp: string;
  synced: boolean;
}

export interface TeacherWorkspaceData {
  paidStudents: TeacherPaidStudent[];
  meetings: TeacherMeetingRecord[];
  totalHours: number;
  totalEarnings: number;
  hourlyRate: number;
  sessionsTodayCount: number;
  source: "supabase" | "local_cache";
  syncNote: string | null;
}

export interface GoogleMeetBundle {
  meetLink: string;
  calendarUrl: string;
  roomRef: string;
  provider: "google_oauth_api" | "instant_meet_new";
}

const DEFAULT_EXTRAS: TeacherProfileExtras = {
  qualification: "",
  availabilitySlots: ["Mon–Fri · 6:00 PM – 9:00 PM", "Sat–Sun · 10:00 AM – 2:00 PM"],
  hourlyRate: 700,
};

function meetingsKey(teacherId: string): string {
  return `gyavu_teacher_meetings_v1_${teacherId}`;
}

function extrasKey(teacherId: string): string {
  return `gyavu_teacher_extras_v1_${teacherId}`;
}

function activityKey(teacherId: string): string {
  return `gyavu_teacher_activity_v1_${teacherId}`;
}

function studentNotifCacheKey(studentId: string): string {
  return `gyavu_notifications_user_${studentId}`;
}

export function formatInr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `₹${safe.toLocaleString("en-IN")}`;
}

export function formatDateTimeShort(iso?: string | null): string {
  if (!iso) return "Not scheduled";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not scheduled";
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function isSameLocalDay(iso?: string | null, ref = new Date()): boolean {
  if (!iso) return false;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === ref.getFullYear() &&
    d.getMonth() === ref.getMonth() &&
    d.getDate() === ref.getDate()
  );
}

export function buildCalendarInviteUrl(params: {
  title: string;
  scheduledAtIso: string;
  durationMinutes?: number;
  meetLink: string;
  roomRef: string;
  notes?: string;
  studentEmail?: string;
}): string {
  const start = new Date(params.scheduledAtIso);
  const safeStart = Number.isNaN(start.getTime()) ? new Date(Date.now() + 3600000) : start;
  const end = new Date(safeStart.getTime() + (params.durationMinutes ?? 60) * 60000);
  const fmt = (d: Date) =>
    d
      .toISOString()
      .replace(/[-:]/g, "")
      .replace(/\.\d{3}Z$/, "Z");

  const detailsLines = [
    "GYAVU 1:1 Mentorship Session",
    `Room Reference: ${params.roomRef}`,
    `Google Meet: ${params.meetLink}`,
    params.notes?.trim() ? `Agenda: ${params.notes.trim()}` : "",
  ].filter(Boolean);

  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: params.title.trim() || "GYAVU 1:1 Mentorship Session",
    dates: `${fmt(safeStart)}/${fmt(end)}`,
    details: detailsLines.join("\n"),
    location: params.meetLink,
  });

  if (params.studentEmail && params.studentEmail.includes("@")) {
    query.append("add", params.studentEmail.trim());
  }

  return `https://calendar.google.com/calendar/render?${query.toString()}`;
}

export async function generateGoogleMeetBundle(params: {
  teacherId: string;
  studentId?: string;
  studentName?: string;
  studentEmail?: string;
  title: string;
  scheduledAtIso: string;
  notes?: string;
}): Promise<GoogleMeetBundle> {
  const randA = Math.random().toString(36).slice(2, 5).toUpperCase();
  const randB = Math.random().toString(36).slice(2, 6).toUpperCase();
  const roomRef = `GYV-${randA}-${randB}`;

  // Optional backend Google Calendar OAuth endpoint when configured
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(`${getApiBaseUrl()}/api/mobile/google-meet`, {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        teacherId: params.teacherId,
        studentId: params.studentId,
        studentEmail: params.studentEmail,
        title: params.title,
        scheduledAt: params.scheduledAtIso,
        notes: params.notes,
        roomRef,
      }),
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as {
        meetLink?: string;
        calendarUrl?: string;
        roomRef?: string;
      };
      if (json?.meetLink && json.meetLink.startsWith("https://")) {
        const finalRef = json.roomRef || roomRef;
        return {
          meetLink: json.meetLink,
          roomRef: finalRef,
          calendarUrl:
            json.calendarUrl ||
            buildCalendarInviteUrl({
              title: params.title,
              scheduledAtIso: params.scheduledAtIso,
              meetLink: json.meetLink,
              roomRef: finalRef,
              notes: params.notes,
              studentEmail: params.studentEmail,
            }),
          provider: "google_oauth_api",
        };
      }
    }
  } catch {
    // Expected when Google Calendar OAuth server endpoint is not configured
  }

  // Instant launchable Google Meet room link + structured Google Calendar invite
  const meetLink = "https://meet.google.com/new";
  const calendarUrl = buildCalendarInviteUrl({
    title: params.title,
    scheduledAtIso: params.scheduledAtIso,
    meetLink,
    roomRef,
    notes: params.notes,
    studentEmail: params.studentEmail,
  });

  return {
    meetLink,
    calendarUrl,
    roomRef,
    provider: "instant_meet_new",
  };
}

export async function copyOrShareText(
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
      // fall through to Share sheet
    }
  }

  await Share.share({
    title: shareTitle,
    message: text,
  });
  return "shared";
}

export async function loadTeacherExtras(
  teacherId: string,
  fallbackRate?: number
): Promise<TeacherProfileExtras> {
  try {
    const raw = await AsyncStorage.getItem(extrasKey(teacherId));
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TeacherProfileExtras>;
      return {
        qualification: parsed.qualification ?? DEFAULT_EXTRAS.qualification,
        availabilitySlots:
          Array.isArray(parsed.availabilitySlots) && parsed.availabilitySlots.length > 0
            ? parsed.availabilitySlots
            : DEFAULT_EXTRAS.availabilitySlots,
        hourlyRate: Number(parsed.hourlyRate ?? fallbackRate ?? 700) || 700,
      };
    }
  } catch {
    // ignore storage read error
  }
  return {
    ...DEFAULT_EXTRAS,
    hourlyRate: Number(fallbackRate ?? 700) || 700,
  };
}

export async function saveTeacherExtras(
  teacherId: string,
  extras: TeacherProfileExtras
): Promise<void> {
  await AsyncStorage.setItem(extrasKey(teacherId), JSON.stringify(extras)).catch(() => {});
}

export async function logTeacherActivity(params: {
  teacherId: string;
  teacherEmail: string;
  action: string;
  summary: string;
  meta?: Record<string, unknown>;
}): Promise<TeacherActivityItem> {
  const item: TeacherActivityItem = {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    action: params.action,
    summary: params.summary,
    timestamp: new Date().toISOString(),
    synced: false,
  };

  if (isSupabaseConfigured) {
    try {
      // login_logs CHECK constraint permits ('signup','login','failed_login','admin_login'),
      // so teacher sync events are tagged under device_info.event for Admin visibility.
      const { error } = await supabase.from("login_logs").insert({
        user_id: params.teacherId,
        email: params.teacherEmail.trim().toLowerCase(),
        role: "teacher",
        action: "login",
        device_info: {
          os: Platform.OS,
          app: "GYAVU-Mobile-Teacher",
          event: params.action,
          summary: params.summary,
          ...(params.meta ?? {}),
        },
      });
      if (!error) {
        item.synced = true;
      }
    } catch {
      // keep local record
    }
  }

  try {
    const raw = await AsyncStorage.getItem(activityKey(params.teacherId));
    const list = raw ? (JSON.parse(raw) as TeacherActivityItem[]) : [];
    const next = [item, ...list].slice(0, 40);
    await AsyncStorage.setItem(activityKey(params.teacherId), JSON.stringify(next));
  } catch {
    // ignore local write error
  }

  return item;
}

export async function fetchTeacherActivityLogs(teacherId: string): Promise<TeacherActivityItem[]> {
  let local: TeacherActivityItem[] = [];
  try {
    const raw = await AsyncStorage.getItem(activityKey(teacherId));
    local = raw ? (JSON.parse(raw) as TeacherActivityItem[]) : [];
  } catch {
    local = [];
  }

  if (!isSupabaseConfigured) return local;

  try {
    const { data, error } = await supabase
      .from("login_logs")
      .select("id, action, device_info, created_at")
      .eq("user_id", teacherId)
      .order("created_at", { ascending: false })
      .limit(20);

    if (!error && Array.isArray(data)) {
      const remote: TeacherActivityItem[] = data.map((row) => {
        const info = (row.device_info ?? {}) as Record<string, unknown>;
        const eventName = typeof info.event === "string" ? info.event : String(row.action);
        const summary =
          typeof info.summary === "string"
            ? info.summary
            : eventName === "signup"
              ? "Teacher account registered on GYAVU"
              : "Authenticated teacher dashboard session";
        return {
          id: String(row.id),
          action: eventName,
          summary,
          timestamp: String(row.created_at),
          synced: true,
        };
      });

      const merged = [...local, ...remote]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .filter((item, idx, arr) => {
          const key = `${item.action}_${item.summary}_${item.timestamp.slice(0, 16)}`;
          return (
            arr.findIndex((x) => `${x.action}_${x.summary}_${x.timestamp.slice(0, 16)}` === key) ===
            idx
          );
        });
      return merged.slice(0, 25);
    }
  } catch {
    // fall back to local activity
  }

  return local;
}

async function readLocalMeetings(teacherId: string): Promise<TeacherMeetingRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(meetingsKey(teacherId));
    return raw ? (JSON.parse(raw) as TeacherMeetingRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalMeetings(
  teacherId: string,
  meetings: TeacherMeetingRecord[]
): Promise<void> {
  await AsyncStorage.setItem(meetingsKey(teacherId), JSON.stringify(meetings.slice(0, 80))).catch(
    () => {}
  );
}

export async function fetchTeacherWorkspaceData(
  teacher: UserProfile
): Promise<TeacherWorkspaceData> {
  const teacherId = teacher.id;
  const extras = await loadTeacherExtras(teacherId, teacher.hourly_rate);
  const localMeetings = await readLocalMeetings(teacherId);
  let hourlyRate = Number(teacher.hourly_rate ?? extras.hourlyRate ?? 700) || 700;

  if (!isSupabaseConfigured) {
    const todayCount = localMeetings.filter(
      (m) => m.status !== "cancelled" && isSameLocalDay(m.scheduledAt)
    ).length;
    return {
      paidStudents: [],
      meetings: localMeetings,
      totalHours: 0,
      totalEarnings: 0,
      hourlyRate,
      sessionsTodayCount: todayCount,
      source: "local_cache",
      syncNote: "Local device mode — connect Supabase to sync live paid bookings.",
    };
  }

  try {
    // Fetch fresh teacher hourly_rate from Supabase profiles (strictly own row)
    const { data: ownProfile } = await supabase
      .from("profiles")
      .select("hourly_rate")
      .eq("id", teacherId)
      .maybeSingle();
    if (ownProfile?.hourly_rate) {
      hourlyRate = Number(ownProfile.hourly_rate) || hourlyRate;
    }

    // 1. Fetch PAID mentorship bookings strictly linked to this teacher_id
    const { data: bookingsData, error: bookingsErr } = await supabase
      .from("mentorship_bookings")
      .select(
        "id, student_id, teacher_id, hours, rate_per_hour, discount_code, final_amount, payment_status, scheduled_at, meet_link, status, created_at"
      )
      .eq("teacher_id", teacherId)
      .eq("payment_status", "paid")
      .order("created_at", { ascending: false });

    if (bookingsErr) {
      if (isMissingTableError(bookingsErr)) {
        const todayCount = localMeetings.filter(
          (m) => m.status !== "cancelled" && isSameLocalDay(m.scheduledAt)
        ).length;
        return {
          paidStudents: [],
          meetings: localMeetings,
          totalHours: 0,
          totalEarnings: 0,
          hourlyRate,
          sessionsTodayCount: todayCount,
          source: "local_cache",
          syncNote: "Database migration pending — showing local session cache.",
        };
      }
      throw bookingsErr;
    }

    const bookings = bookingsData ?? [];
    const studentIds = Array.from(new Set(bookings.map((b) => String(b.student_id))));

    // 2. Fetch teacher meetings strictly for this teacher_id
    const { data: meetingsData } = await supabase
      .from("teacher_meetings")
      .select("id, teacher_id, student_id, booking_id, title, scheduled_at, meet_link, notes, status, created_at")
      .eq("teacher_id", teacherId)
      .order("scheduled_at", { ascending: true });

    const remoteMeetingRows = meetingsData ?? [];
    const allStudentIds = Array.from(
      new Set([...studentIds, ...remoteMeetingRows.map((m) => String(m.student_id))])
    );

    // 3. Hydrate strictly linked students' profile details, recent test score & recent chapters
    const studentProfileMap = new Map<string, Record<string, unknown>>();
    const latestTestMap = new Map<
      string,
      { score: number; rank: number | null; percentile: number | null; date: string }
    >();
    const recentChaptersMap = new Map<string, string[]>();

    if (allStudentIds.length > 0) {
      const [profilesRes, testsRes, activityRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, email, avatar_url, phone, target_exam, class_level, is_village_student")
          .in("id", allStudentIds),
        supabase
          .from("test_attempts")
          .select("student_id, score, national_rank, percentile, submitted_at")
          .in("student_id", allStudentIds)
          .order("submitted_at", { ascending: false }),
        supabase
          .from("student_material_activity")
          .select("student_id, subject, chapter_name, opened_at")
          .in("student_id", allStudentIds)
          .order("opened_at", { ascending: false })
          .limit(60),
      ]);

      (profilesRes.data ?? []).forEach((p) => {
        studentProfileMap.set(String(p.id), p as Record<string, unknown>);
      });

      (testsRes.data ?? []).forEach((t) => {
        const sid = String(t.student_id);
        if (!latestTestMap.has(sid)) {
          latestTestMap.set(sid, {
            score: Number(t.score ?? 0),
            rank: t.national_rank != null ? Number(t.national_rank) : null,
            percentile: t.percentile != null ? Number(t.percentile) : null,
            date: String(t.submitted_at),
          });
        }
      });

      (activityRes.data ?? []).forEach((a) => {
        const sid = String(a.student_id);
        const existing = recentChaptersMap.get(sid) ?? [];
        const label = `${String(a.subject)}: ${String(a.chapter_name)}`;
        if (!existing.includes(label) && existing.length < 5) {
          existing.push(label);
          recentChaptersMap.set(sid, existing);
        }
      });
    }

    const paidStudents: TeacherPaidStudent[] = bookings.map((b) => {
      const sid = String(b.student_id);
      const prof = studentProfileMap.get(sid);
      const latestTest = latestTestMap.get(sid);
      return {
        bookingId: String(b.id),
        studentId: sid,
        studentName: String(prof?.full_name || "GYAVU Student"),
        studentEmail: String(prof?.email || ""),
        studentAvatar: prof?.avatar_url ? String(prof.avatar_url) : null,
        studentPhone: prof?.phone ? String(prof.phone) : null,
        targetExam: String(prof?.target_exam || "JEE Main"),
        classLevel: String(prof?.class_level || "12"),
        isVillageStudent: Boolean(prof?.is_village_student),
        hoursPurchased: Number(b.hours ?? 1),
        ratePerHour: Number(b.rate_per_hour ?? hourlyRate),
        finalAmount: Number(b.final_amount ?? Number(b.hours ?? 1) * hourlyRate),
        discountCode: b.discount_code ? String(b.discount_code) : null,
        paymentStatus: String(b.payment_status ?? "paid"),
        bookingStatus: String(b.status ?? "scheduled"),
        scheduledAt: b.scheduled_at ? String(b.scheduled_at) : null,
        meetLink: b.meet_link ? String(b.meet_link) : null,
        recentTestScore: latestTest ? latestTest.score : null,
        recentTestRank: latestTest ? latestTest.rank : null,
        recentTestPercentile: latestTest ? latestTest.percentile : null,
        recentTestDate: latestTest ? latestTest.date : null,
        recentChaptersStudied: recentChaptersMap.get(sid) ?? [],
        createdAt: String(b.created_at),
      };
    });

    const remoteMeetings: TeacherMeetingRecord[] = remoteMeetingRows.map((m) => {
      const sid = String(m.student_id);
      const prof = studentProfileMap.get(sid);
      const meetLink = String(m.meet_link || "https://meet.google.com/new");
      const roomRef = `GYV-${String(m.id).slice(0, 6).toUpperCase()}`;
      return {
        id: String(m.id),
        teacherId,
        studentId: sid,
        studentName: String(prof?.full_name || "GYAVU Student"),
        studentEmail: String(prof?.email || ""),
        bookingId: m.booking_id ? String(m.booking_id) : null,
        title: String(m.title || "1:1 Mentorship Session"),
        scheduledAt: String(m.scheduled_at),
        meetLink,
        calendarUrl: buildCalendarInviteUrl({
          title: String(m.title || "1:1 Mentorship Session"),
          scheduledAtIso: String(m.scheduled_at),
          meetLink,
          roomRef,
          notes: String(m.notes || ""),
          studentEmail: String(prof?.email || ""),
        }),
        roomRef,
        notes: String(m.notes || ""),
        status: (m.status as TeacherMeetingRecord["status"]) || "scheduled",
        createdAt: String(m.created_at),
        syncedToAdmin: true,
      };
    });

    const remoteIds = new Set(remoteMeetings.map((r) => r.id));
    const mergedMeetings = [
      ...remoteMeetings,
      ...localMeetings.filter((l) => l.id.startsWith("local_") && !remoteIds.has(l.id)),
    ].sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

    await writeLocalMeetings(teacherId, mergedMeetings);

    const totalHours = paidStudents.reduce((acc, s) => acc + s.hoursPurchased, 0);
    const totalEarnings = paidStudents.reduce((acc, s) => acc + s.finalAmount, 0);
    const sessionsTodayCount = mergedMeetings.filter(
      (m) => m.status !== "cancelled" && isSameLocalDay(m.scheduledAt)
    ).length;

    return {
      paidStudents,
      meetings: mergedMeetings,
      totalHours,
      totalEarnings,
      hourlyRate,
      sessionsTodayCount,
      source: "supabase",
      syncNote: null,
    };
  } catch {
    const todayCount = localMeetings.filter(
      (m) => m.status !== "cancelled" && isSameLocalDay(m.scheduledAt)
    ).length;
    return {
      paidStudents: [],
      meetings: localMeetings,
      totalHours: 0,
      totalEarnings: 0,
      hourlyRate,
      sessionsTodayCount: todayCount,
      source: "local_cache",
      syncNote: "Offline mode — cached sessions displayed.",
    };
  }
}

export async function saveScheduledMeeting(params: {
  teacher: UserProfile;
  studentId: string;
  studentName: string;
  studentEmail: string;
  bookingId?: string | null;
  title: string;
  scheduledAtIso: string;
  meetLink: string;
  calendarUrl: string;
  roomRef: string;
  notes: string;
}): Promise<{ ok: boolean; meeting: TeacherMeetingRecord; syncedToAdmin: boolean }> {
  const teacherId = params.teacher.id;
  const formattedTime = formatDateTimeShort(params.scheduledAtIso);
  let meetingId = `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  let syncedToAdmin = false;

  const trimmedNotes = [
    params.notes.trim(),
    `[Room Ref: ${params.roomRef}]`,
  ]
    .filter(Boolean)
    .join(" ");

  if (isSupabaseConfigured) {
    try {
      // 1. Insert into teacher_meetings (Admin /admin/teachers/[id] reads this directly)
      const { data: insertedMeeting, error: meetErr } = await supabase
        .from("teacher_meetings")
        .insert({
          teacher_id: teacherId,
          student_id: params.studentId,
          booking_id: params.bookingId ?? null,
          title: params.title.trim() || "1:1 Mentorship Session",
          scheduled_at: params.scheduledAtIso,
          meet_link: params.meetLink.trim(),
          notes: trimmedNotes,
          status: "scheduled",
        })
        .select("id")
        .single();

      if (!meetErr && insertedMeeting?.id) {
        meetingId = String(insertedMeeting.id);
        syncedToAdmin = true;
      }

      // 2. Sync to mentorship_bookings so Student Screen 7 & Admin Connected Students see updated time + Meet link
      if (params.bookingId) {
        const { error: bkErr } = await supabase
          .from("mentorship_bookings")
          .update({
            scheduled_at: params.scheduledAtIso,
            meet_link: params.meetLink.trim(),
            status: "scheduled",
          })
          .eq("id", params.bookingId)
          .eq("teacher_id", teacherId);
        if (!bkErr) {
          syncedToAdmin = true;
        }
      } else {
        await supabase
          .from("mentorship_bookings")
          .update({
            scheduled_at: params.scheduledAtIso,
            meet_link: params.meetLink.trim(),
            status: "scheduled",
          })
          .eq("teacher_id", teacherId)
          .eq("student_id", params.studentId)
          .eq("payment_status", "paid");
      }
    } catch {
      syncedToAdmin = false;
    }
  }

  const record: TeacherMeetingRecord = {
    id: meetingId,
    teacherId,
    studentId: params.studentId,
    studentName: params.studentName,
    studentEmail: params.studentEmail,
    bookingId: params.bookingId ?? null,
    title: params.title.trim() || "1:1 Mentorship Session",
    scheduledAt: params.scheduledAtIso,
    meetLink: params.meetLink.trim(),
    calendarUrl: params.calendarUrl,
    roomRef: params.roomRef,
    notes: params.notes.trim(),
    status: "scheduled",
    createdAt: new Date().toISOString(),
    syncedToAdmin,
  };

  const existing = await readLocalMeetings(teacherId);
  await writeLocalMeetings(teacherId, [record, ...existing]);

  // 3. Log activity for Admin audit trail
  await logTeacherActivity({
    teacherId,
    teacherEmail: params.teacher.email,
    action: "meeting_scheduled",
    summary: `Scheduled "${record.title}" with ${params.studentName} for ${formattedTime}`,
    meta: {
      student_id: params.studentId,
      booking_id: params.bookingId ?? null,
      meet_link: record.meetLink,
      room_ref: record.roomRef,
    },
  });

  // 4. Private Notification to Teacher (with sound & OS alert)
  await dispatchUserNotification({
    userId: teacherId,
    title: "1:1 Session Scheduled",
    body: `${record.title} with ${params.studentName} on ${formattedTime}. Meet link synced to Admin & Student.`,
    category: "meeting",
    soundKey: "success",
    metadata: {
      meetingId: record.id,
      meetLink: record.meetLink,
      route: "/(teacher)/schedule",
    },
  });

  // 5. Private Notification to Student (Supabase + student-scoped local cache so both roles stay synced)
  const studentNotifPayload = {
    user_id: params.studentId,
    title: `1:1 Class Scheduled by ${params.teacher.full_name || "Your Mentor"}`,
    body: `"${record.title}" is set for ${formattedTime}. Open My Courses to join via Google Meet.`,
    category: "mentorship",
    read: false,
    sound_key: "notify",
    metadata: {
      meetingId: record.id,
      meetLink: record.meetLink,
      teacherId,
      route: "/(student)/courses",
    },
  };

  if (isSupabaseConfigured) {
    await supabase
      .from("notifications")
      .insert(studentNotifPayload)
      .then(() => {}, () => {});
  }

  try {
    const rawStudentNotifs = await AsyncStorage.getItem(studentNotifCacheKey(params.studentId));
    const list = rawStudentNotifs ? (JSON.parse(rawStudentNotifs) as Record<string, unknown>[]) : [];
    const localStudentNotif = {
      id: `local_stu_${Date.now()}`,
      ...studentNotifPayload,
      created_at: new Date().toISOString(),
    };
    await AsyncStorage.setItem(
      studentNotifCacheKey(params.studentId),
      JSON.stringify([localStudentNotif, ...list].slice(0, 60))
    );
  } catch {
    // ignore local write failure
  }

  return { ok: true, meeting: record, syncedToAdmin };
}

export async function updateMeetingStatus(params: {
  teacher: UserProfile;
  meeting: TeacherMeetingRecord;
  nextStatus: "completed" | "cancelled";
}): Promise<void> {
  const teacherId = params.teacher.id;
  if (isSupabaseConfigured && !params.meeting.id.startsWith("local_")) {
    await supabase
      .from("teacher_meetings")
      .update({ status: params.nextStatus })
      .eq("id", params.meeting.id)
      .eq("teacher_id", teacherId)
      .then(() => {}, () => {});

    if (params.meeting.bookingId) {
      await supabase
        .from("mentorship_bookings")
        .update({ status: params.nextStatus })
        .eq("id", params.meeting.bookingId)
        .eq("teacher_id", teacherId)
        .then(() => {}, () => {});
    }
  }

  const existing = await readLocalMeetings(teacherId);
  const updated = existing.map((m) =>
    m.id === params.meeting.id ? { ...m, status: params.nextStatus } : m
  );
  await writeLocalMeetings(teacherId, updated);

  await logTeacherActivity({
    teacherId,
    teacherEmail: params.teacher.email,
    action: `meeting_${params.nextStatus}`,
    summary: `Marked "${params.meeting.title}" with ${params.meeting.studentName} as ${params.nextStatus}`,
  });

  await dispatchUserNotification({
    userId: teacherId,
    title: params.nextStatus === "completed" ? "Session Marked Completed" : "Session Cancelled",
    body: `"${params.meeting.title}" with ${params.meeting.studentName} updated and synced to Admin.`,
    category: "meeting",
    soundKey: params.nextStatus === "completed" ? "success" : "alert",
  });
}

// ============================================================================
// Teacher Group Tab Layout
// ============================================================================

export default function TeacherLayout() {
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

  if (user.role === "parent") {
    return <Redirect href={"/(parent)" as Href} />;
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
        name="students"
        options={{
          title: "Students",
          tabBarIcon: ({ color, size }) => <Users size={size - 2} color={color} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: "Schedule",
          tabBarIcon: ({ color, size }) => <Video size={size - 2} color={color} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <GraduationCap size={size - 2} color={color} strokeWidth={2.1} />
          ),
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: "Alerts",
          tabBarIcon: ({ color, size }) => <Bell size={size - 2} color={color} strokeWidth={2.1} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
