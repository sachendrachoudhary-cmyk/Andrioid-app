import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useLocalSearchParams } from "expo-router";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  ExternalLink,
  Link2,
  Share2,
  ShieldCheck,
  Users,
  Video,
  X,
} from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { playSound } from "@/lib/sound";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import {
  TEACHER_NAV_ITEMS,
  buildCalendarInviteUrl,
  fetchTeacherWorkspaceData,
  formatDateTimeShort,
  generateGoogleMeetBundle,
  saveScheduledMeeting,
  updateMeetingStatus,
  type TeacherMeetingRecord,
  type TeacherPaidStudent,
} from "./_layout";

const TIME_SLOTS = [
  { label: "09:00 AM", hours: 9, minutes: 0 },
  { label: "11:00 AM", hours: 11, minutes: 0 },
  { label: "02:00 PM", hours: 14, minutes: 0 },
  { label: "04:30 PM", hours: 16, minutes: 30 },
  { label: "06:00 PM", hours: 18, minutes: 0 },
  { label: "07:30 PM", hours: 19, minutes: 30 },
  { label: "09:00 PM", hours: 21, minutes: 0 },
];

type MeetingTab = "upcoming" | "completed" | "all";

function getUpcomingDays(count = 7): Array<{ key: string; dayLabel: string; dateNum: string; date: Date }> {
  const result = [];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  for (let i = 0; i < count; i += 1) {
    const d = new Date(base.getTime() + i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
      d.getDate()
    ).padStart(2, "0")}`;
    const dayLabel =
      i === 0
        ? "Today"
        : i === 1
          ? "Tmrw"
          : d.toLocaleDateString("en-IN", { weekday: "short" });
    const dateNum = d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
    result.push({ key, dayLabel, dateNum, date: d });
  }
  return result;
}

function combineDateAndTime(dateKey: string, time24: string): string {
  const [yStr, mStr, dStr] = dateKey.split("-");
  const [hStr, minStr] = time24.split(":");
  const y = Number(yStr);
  const m = Number(mStr);
  const d = Number(dStr);
  const h = Number(hStr);
  const min = Number(minStr);
  if (
    Number.isFinite(y) &&
    Number.isFinite(m) &&
    Number.isFinite(d) &&
    Number.isFinite(h) &&
    Number.isFinite(min)
  ) {
    const dt = new Date(y, m - 1, d, h, min, 0, 0);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toISOString();
    }
  }
  return new Date(Date.now() + 3600000).toISOString();
}

export default function TeacherScheduleScreen() {
  const { user } = useAuth();
  const { colors, fonts } = useTheme();
  const params = useLocalSearchParams<{
    studentId?: string;
    bookingId?: string;
    studentName?: string;
    studentEmail?: string;
  }>();

  const days = useMemo(() => getUpcomingDays(7), []);

  const [paidStudents, setPaidStudents] = useState<TeacherPaidStudent[]>([]);
  const [meetings, setMeetings] = useState<TeacherMeetingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedStudentId, setSelectedStudentId] = useState<string>("");
  const [selectedBookingId, setSelectedBookingId] = useState<string>("");
  const [selectedDateKey, setSelectedDateKey] = useState<string>(days[0]?.key ?? "");
  const [selectedTime24, setSelectedTime24] = useState<string>("18:00");
  const [title, setTitle] = useState<string>("1:1 Doubt Clearing & Exam Strategy");
  const [notes, setNotes] = useState<string>("");

  const [meetLink, setMeetLink] = useState<string>("");
  const [calendarUrl, setCalendarUrl] = useState<string>("");
  const [roomRef, setRoomRef] = useState<string>("");
  const [generatingMeet, setGeneratingMeet] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "info" | "error";
    text: string;
  } | null>(null);
  const [meetingTab, setMeetingTab] = useState<MeetingTab>("upcoming");

  const loadWorkspace = useCallback(
    async (isRefresh = false) => {
      if (!user) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchTeacherWorkspaceData(user);
        setPaidStudents(res.paidStudents);
        setMeetings(res.meetings);
        if (res.paidStudents.length > 0 && !selectedStudentId && !params.studentId) {
          setSelectedStudentId(res.paidStudents[0].studentId);
          setSelectedBookingId(res.paidStudents[0].bookingId);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [params.studentId, selectedStudentId, user]
  );

  useFocusEffect(
    useCallback(() => {
      loadWorkspace(false);
    }, [loadWorkspace])
  );

  useEffect(() => {
    if (params.studentId) {
      setSelectedStudentId(String(params.studentId));
      if (params.bookingId) {
        setSelectedBookingId(String(params.bookingId));
      }
    }
  }, [params.bookingId, params.studentId]);

  const activeStudent = useMemo(() => {
    const match = paidStudents.find(
      (s) =>
        (selectedBookingId && s.bookingId === selectedBookingId) ||
        s.studentId === selectedStudentId
    );
    if (match) return match;
    if (params.studentId && params.studentName) {
      return {
        bookingId: params.bookingId ?? "",
        studentId: String(params.studentId),
        studentName: String(params.studentName),
        studentEmail: String(params.studentEmail ?? ""),
        targetExam: "JEE / NEET",
        hoursPurchased: 1,
      };
    }
    return null;
  }, [paidStudents, params.bookingId, params.studentEmail, params.studentId, params.studentName, selectedBookingId, selectedStudentId]);

  const scheduledAtIso = useMemo(
    () => combineDateAndTime(selectedDateKey, selectedTime24),
    [selectedDateKey, selectedTime24]
  );

  const handleAutoGenerateMeet = async () => {
    if (!user) return;
    setGeneratingMeet(true);
    try {
      const bundle = await generateGoogleMeetBundle({
        teacherId: user.id,
        studentId: activeStudent?.studentId,
        studentName: activeStudent?.studentName,
        studentEmail: activeStudent?.studentEmail,
        title: title.trim() || "1:1 GYAVU Mentorship Session",
        scheduledAtIso,
        notes,
      });
      setMeetLink(bundle.meetLink);
      setCalendarUrl(bundle.calendarUrl);
      setRoomRef(bundle.roomRef);
      playSound("success");
      setStatusBanner({
        type: "info",
        text:
          bundle.provider === "google_oauth_api"
            ? `Google Calendar OAuth Meet room generated (${bundle.roomRef}).`
            : `Instant Google Meet room (${bundle.roomRef}) + Calendar invite ready! Tap Save & Sync to notify student & Admin.`,
      });
    } finally {
      setGeneratingMeet(false);
    }
  };

  const handleSaveMeeting = async () => {
    if (!user) return;
    if (!activeStudent) {
      playSound("alert");
      setStatusBanner({
        type: "error",
        text: "Select a paid student first. Only paid mentorship students can be scheduled here.",
      });
      return;
    }

    setSaving(true);
    setStatusBanner(null);
    try {
      let finalMeetLink = meetLink.trim();
      let finalCalUrl = calendarUrl.trim();
      let finalRef = roomRef.trim();

      if (!finalMeetLink) {
        const generated = await generateGoogleMeetBundle({
          teacherId: user.id,
          studentId: activeStudent.studentId,
          studentName: activeStudent.studentName,
          studentEmail: activeStudent.studentEmail,
          title: title.trim() || "1:1 GYAVU Mentorship Session",
          scheduledAtIso,
          notes,
        });
        finalMeetLink = generated.meetLink;
        finalCalUrl = generated.calendarUrl;
        finalRef = generated.roomRef;
        setMeetLink(finalMeetLink);
        setCalendarUrl(finalCalUrl);
        setRoomRef(finalRef);
      } else if (!finalCalUrl) {
        finalRef = finalRef || `GYV-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        finalCalUrl = buildCalendarInviteUrl({
          title: title.trim() || "1:1 GYAVU Mentorship Session",
          scheduledAtIso,
          meetLink: finalMeetLink,
          roomRef: finalRef,
          notes,
          studentEmail: activeStudent.studentEmail,
        });
      }

      const result = await saveScheduledMeeting({
        teacher: user,
        studentId: activeStudent.studentId,
        studentName: activeStudent.studentName,
        studentEmail: activeStudent.studentEmail,
        bookingId: activeStudent.bookingId || null,
        title: title.trim() || "1:1 Mentorship Session",
        scheduledAtIso,
        meetLink: finalMeetLink,
        calendarUrl: finalCalUrl,
        roomRef: finalRef,
        notes,
      });

      setStatusBanner({
        type: "success",
        text: result.syncedToAdmin
          ? `Saved & synced to Admin + ${activeStudent.studentName}! Private alerts dispatched.`
          : `Saved locally for ${activeStudent.studentName}. Will sync to Admin when Supabase is online.`,
      });
      setNotes("");
      await loadWorkspace(false);
    } catch {
      playSound("alert");
      setStatusBanner({
        type: "error",
        text: "Could not save meeting. Please verify the date and try again.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateMeetingStatus = (
    meeting: TeacherMeetingRecord,
    nextStatus: "completed" | "cancelled"
  ) => {
    if (!user) return;
    Alert.alert(
      nextStatus === "completed" ? "Complete Session?" : "Cancel Session?",
      `${meeting.title} with ${meeting.studentName}`,
      [
        { text: "Keep", style: "cancel" },
        {
          text: nextStatus === "completed" ? "Mark Completed" : "Cancel Meeting",
          style: nextStatus === "cancelled" ? "destructive" : "default",
          onPress: async () => {
            await updateMeetingStatus({ teacher: user, meeting, nextStatus });
            await loadWorkspace(false);
          },
        },
      ]
    );
  };

  const filteredMeetings = useMemo(() => {
    return meetings.filter((m) => {
      if (meetingTab === "upcoming") return m.status === "scheduled" || m.status === "live";
      if (meetingTab === "completed") return m.status === "completed";
      return true;
    });
  }, [meetingTab, meetings]);

  const handleShareMeet = async () => {
    if (!meetLink) return;
    playSound("tap");
    await Share.share({
      title: title || "GYAVU 1:1 Mentorship Meet Link",
      message: [
        `GYAVU 1:1 Mentorship Session`,
        `Topic: ${title || "Mentorship Session"}`,
        `Time: ${formatDateTimeShort(scheduledAtIso)}`,
        roomRef ? `Room Ref: ${roomRef}` : "",
        `Join Google Meet: ${meetLink}`,
        calendarUrl ? `Add to Google Calendar: ${calendarUrl}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
  };

  return (
    <AppShell
      title="Schedule & Google Meet"
      subtitle="Pick a paid student, set slot, auto-generate Google Meet & sync to Admin"
      navItems={TEACHER_NAV_ITEMS}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              playSound("tap");
              loadWorkspace(true);
            }}
            tintColor={colors.teal}
          />
        ),
      }}
    >
      {statusBanner ? (
        <View
          style={[
            styles.banner,
            {
              backgroundColor:
                statusBanner.type === "success"
                  ? colors.successSoft
                  : statusBanner.type === "error"
                    ? colors.dangerSoft
                    : colors.tealSoft,
              borderColor:
                statusBanner.type === "success"
                  ? colors.success
                  : statusBanner.type === "error"
                    ? colors.danger
                    : colors.tealBorder,
            },
          ]}
        >
          <ShieldCheck
            size={17}
            color={
              statusBanner.type === "success"
                ? colors.success
                : statusBanner.type === "error"
                  ? colors.danger
                  : colors.tealDark
            }
          />
          <Text
            style={{
              fontFamily: fonts.bodyMedium,
              fontSize: 12.5,
              color: colors.text,
              flex: 1,
            }}
          >
            {statusBanner.text}
          </Text>
          <SoundPressable onPress={() => setStatusBanner(null)}>
            <X size={15} color={colors.textMuted} />
          </SoundPressable>
        </View>
      ) : null}

      {/* Step 1: Select Paid Student */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.stepLabel, { fontFamily: fonts.bodySemiBold, color: colors.tealDark }]}>
          STEP 1 · PAID STUDENT
        </Text>
        <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
          Select Paid Mentorship Student
        </Text>

        {loading && paidStudents.length === 0 ? (
          <ActivityIndicator size="small" color={colors.teal} style={{ marginTop: 12 }} />
        ) : paidStudents.length === 0 && !activeStudent ? (
          <View
            style={[
              styles.infoBox,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Users size={18} color={colors.textMuted} />
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12.5,
                color: colors.textMuted,
                flex: 1,
                lineHeight: 18,
              }}
            >
              No paid students connected yet. Once a student books your ₹700/hr mentorship, they appear here. You can still test the instant Google Meet generator below.
            </Text>
          </View>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 9, marginTop: 10 }}
          >
            {paidStudents.map((s) => {
              const isSelected =
                s.bookingId === selectedBookingId ||
                (!selectedBookingId && s.studentId === selectedStudentId);
              return (
                <SoundPressable
                  key={s.bookingId}
                  onPress={() => {
                    setSelectedStudentId(s.studentId);
                    setSelectedBookingId(s.bookingId);
                  }}
                  style={[
                    styles.studentPill,
                    {
                      backgroundColor: isSelected ? colors.tealSoft : colors.surfaceAlt,
                      borderColor: isSelected ? colors.teal : colors.border,
                    },
                  ]}
                >
                  <View style={styles.pillTopRow}>
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 13.5,
                        color: colors.text,
                      }}
                    >
                      {s.studentName}
                    </Text>
                    {isSelected ? <Check size={14} color={colors.tealDark} /> : null}
                  </View>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 11.5,
                      color: colors.textMuted,
                      marginTop: 2,
                    }}
                  >
                    {s.targetExam} · {s.hoursPurchased}h paid
                  </Text>
                </SoundPressable>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Step 2: Pick Date, Time & Agenda */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.stepLabel, { fontFamily: fonts.bodySemiBold, color: colors.tealDark }]}>
          STEP 2 · DATE, TIME & AGENDA
        </Text>
        <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
          Choose Session Slot
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, marginTop: 10 }}
        >
          {days.map((d) => {
            const active = selectedDateKey === d.key;
            return (
              <SoundPressable
                key={d.key}
                onPress={() => setSelectedDateKey(d.key)}
                style={[
                  styles.dayChip,
                  {
                    backgroundColor: active ? colors.teal : colors.surfaceAlt,
                    borderColor: active ? colors.teal : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 11,
                    color: active ? colors.white : colors.textMuted,
                  }}
                >
                  {d.dayLabel}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 13,
                    color: active ? colors.white : colors.text,
                    marginTop: 2,
                  }}
                >
                  {d.dateNum}
                </Text>
              </SoundPressable>
            );
          })}
        </ScrollView>

        <View style={styles.slotGrid}>
          {TIME_SLOTS.map((slot) => {
            const val = `${String(slot.hours).padStart(2, "0")}:${String(slot.minutes).padStart(2, "0")}`;
            const active = selectedTime24 === val;
            return (
              <SoundPressable
                key={val}
                onPress={() => setSelectedTime24(val)}
                style={[
                  styles.timeChip,
                  {
                    backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
                    borderColor: active ? colors.teal : colors.border,
                  },
                ]}
              >
                <Clock size={12} color={active ? colors.tealDark : colors.textMuted} />
                <Text
                  style={{
                    fontFamily: active ? fonts.bodySemiBold : fonts.bodyMedium,
                    fontSize: 12,
                    color: active ? colors.tealDark : colors.textSecondary,
                  }}
                >
                  {slot.label}
                </Text>
              </SoundPressable>
            );
          })}
        </View>

        <View style={styles.customDateRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.fieldLabel, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
              Date (YYYY-MM-DD)
            </Text>
            <TextInput
              value={selectedDateKey}
              onChangeText={setSelectedDateKey}
              placeholder="2027-01-15"
              placeholderTextColor={colors.placeholder}
              style={[
                styles.input,
                { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyMedium },
              ]}
            />
          </View>
          <View style={{ width: 112 }}>
            <Text style={[styles.fieldLabel, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
              Time (24h)
            </Text>
            <TextInput
              value={selectedTime24}
              onChangeText={setSelectedTime24}
              placeholder="18:00"
              placeholderTextColor={colors.placeholder}
              style={[
                styles.input,
                { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyMedium },
              ]}
            />
          </View>
        </View>

        <View style={{ marginTop: 10 }}>
          <Text style={[styles.fieldLabel, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Session Title
          </Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., Electrostatics Numericals & PYQ Review"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
            ]}
          />
        </View>

        <View style={{ marginTop: 10 }}>
          <Text style={[styles.fieldLabel, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Agenda / Student Notes
          </Text>
          <TextInput
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
            placeholder="Chapters to cover, weak Sunday test areas, practice sheet targets..."
            placeholderTextColor={colors.placeholder}
            textAlignVertical="top"
            style={[
              styles.textArea,
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
            ]}
          />
        </View>
      </View>

      {/* Step 3: Auto Google Meet Link Generator */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.stepLabel, { fontFamily: fonts.bodySemiBold, color: colors.tealDark }]}>
          STEP 3 · GOOGLE MEET LINK GENERATOR
        </Text>
        <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
          Instant Video Classroom Link
        </Text>
        <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
          One tap generates a launchable Google Meet room + Calendar invite URL with Gyavu room ref.
        </Text>

        <SoundPressable
          onPress={handleAutoGenerateMeet}
          disabled={generatingMeet}
          style={[
            styles.generateBtn,
            { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
          ]}
        >
          {generatingMeet ? (
            <ActivityIndicator size="small" color={colors.tealDark} />
          ) : (
            <Video size={17} color={colors.tealDark} />
          )}
          <Text style={{ fontFamily: fonts.displayBold, fontSize: 14, color: colors.tealDark }}>
            {generatingMeet ? "Generating Google Meet…" : "Auto-Generate Google Meet Link"}
          </Text>
        </SoundPressable>

        <View style={{ marginTop: 10 }}>
          <Text style={[styles.fieldLabel, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Google Meet URL (Editable)
          </Text>
          <View
            style={[
              styles.linkInputWrap,
              { backgroundColor: colors.inputBg, borderColor: colors.border },
            ]}
          >
            <Link2 size={15} color={colors.tealDark} />
            <TextInput
              value={meetLink}
              onChangeText={setMeetLink}
              autoCapitalize="none"
              keyboardType="url"
              placeholder="https://meet.google.com/new"
              placeholderTextColor={colors.placeholder}
              style={{ flex: 1, fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.text }}
            />
          </View>
        </View>

        {meetLink ? (
          <View style={styles.meetPreviewActions}>
            {roomRef ? (
              <View
                style={[
                  styles.refPill,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 11.5, color: colors.textSecondary }}>
                  Ref: {roomRef}
                </Text>
              </View>
            ) : null}

            <SoundPressable
              onPress={() => Linking.openURL(meetLink).catch(() => {})}
              style={[styles.miniBtn, { backgroundColor: colors.teal }]}
            >
              <ExternalLink size={13} color={colors.white} />
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.white }}>
                Open Meet
              </Text>
            </SoundPressable>

            {calendarUrl ? (
              <SoundPressable
                onPress={() => Linking.openURL(calendarUrl).catch(() => {})}
                style={[styles.miniBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, borderWidth: 1 }]}
              >
                <Calendar size={13} color={colors.text} />
                <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text }}>
                  Calendar Invite
                </Text>
              </SoundPressable>
            ) : null}

            <SoundPressable
              onPress={handleShareMeet}
              style={[styles.miniBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border, borderWidth: 1 }]}
            >
              <Share2 size={13} color={colors.text} />
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text }}>
                Share
              </Text>
            </SoundPressable>
          </View>
        ) : null}

        <SoundPressable
          onPress={handleSaveMeeting}
          disabled={saving}
          style={[
            styles.saveBtn,
            { backgroundColor: saving ? colors.textMuted : colors.teal },
          ]}
        >
          {saving ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <CheckCircle2 size={18} color={colors.white} />
          )}
          <Text style={{ fontFamily: fonts.displayBold, fontSize: 14.5, color: colors.white }}>
            {saving ? "Saving & Syncing…" : "Save Meeting & Notify Student + Admin"}
          </Text>
        </SoundPressable>
      </View>

      {/* Scheduled Meetings List */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.listHeader}>
          <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
            Your Scheduled Meetings ({meetings.length})
          </Text>
        </View>

        <View style={styles.tabRow}>
          {(
            [
              { key: "upcoming", label: "Upcoming" },
              { key: "completed", label: "Completed" },
              { key: "all", label: "All" },
            ] as Array<{ key: MeetingTab; label: string }>
          ).map((t) => {
            const active = meetingTab === t.key;
            return (
              <SoundPressable
                key={t.key}
                onPress={() => setMeetingTab(t.key)}
                style={[
                  styles.tabChip,
                  {
                    backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
                    borderColor: active ? colors.tealBorder : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: active ? fonts.bodySemiBold : fonts.bodyMedium,
                    fontSize: 12,
                    color: active ? colors.tealDark : colors.textSecondary,
                  }}
                >
                  {t.label}
                </Text>
              </SoundPressable>
            );
          })}
        </View>

        {filteredMeetings.length === 0 ? (
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12.5,
              color: colors.textMuted,
              textAlign: "center",
              paddingVertical: 18,
            }}
          >
            No meetings in this view yet.
          </Text>
        ) : (
          <View style={{ gap: 10, marginTop: 10 }}>
            {filteredMeetings.map((m) => (
              <View
                key={m.id}
                style={[
                  styles.meetingItem,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <View style={styles.meetingItemTop}>
                  <Text
                    numberOfLines={1}
                    style={{ fontFamily: fonts.displayBold, fontSize: 14, color: colors.text, flex: 1 }}
                  >
                    {m.title}
                  </Text>
                  <View
                    style={[
                      styles.statusTag,
                      {
                        backgroundColor:
                          m.status === "completed"
                            ? colors.successSoft
                            : m.status === "cancelled"
                              ? colors.dangerSoft
                              : colors.tealSoft,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 10.5,
                        color:
                          m.status === "completed"
                            ? colors.success
                            : m.status === "cancelled"
                              ? colors.danger
                              : colors.tealDark,
                      }}
                    >
                      {m.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                <Text
                  style={{
                    fontFamily: fonts.bodyMedium,
                    fontSize: 12.5,
                    color: colors.textSecondary,
                    marginTop: 2,
                  }}
                >
                  {m.studentName} · {formatDateTimeShort(m.scheduledAt)}
                </Text>

                {m.notes ? (
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 12,
                      color: colors.textMuted,
                      marginTop: 3,
                    }}
                  >
                    {m.notes}
                  </Text>
                ) : null}

                <View style={styles.meetingBtnRow}>
                  <SoundPressable
                    onPress={() => {
                      playSound("success");
                      Linking.openURL(m.meetLink).catch(() => {});
                    }}
                    style={[styles.miniBtn, { backgroundColor: colors.teal }]}
                  >
                    <Video size={13} color={colors.white} />
                    <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.white }}>
                      Launch Meet
                    </Text>
                  </SoundPressable>

                  <SoundPressable
                    onPress={() => Linking.openURL(m.calendarUrl).catch(() => {})}
                    style={[
                      styles.miniBtn,
                      { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
                    ]}
                  >
                    <Calendar size={12} color={colors.textSecondary} />
                    <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 11.5, color: colors.textSecondary }}>
                      Calendar
                    </Text>
                  </SoundPressable>

                  {m.status === "scheduled" ? (
                    <>
                      <SoundPressable
                        onPress={() => handleUpdateMeetingStatus(m, "completed")}
                        style={[
                          styles.miniBtn,
                          { backgroundColor: colors.successSoft, borderColor: colors.success, borderWidth: 1 },
                        ]}
                      >
                        <Check size={12} color={colors.success} />
                        <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 11.5, color: colors.success }}>
                          Complete
                        </Text>
                      </SoundPressable>

                      <SoundPressable
                        onPress={() => handleUpdateMeetingStatus(m, "cancelled")}
                        style={[
                          styles.miniBtn,
                          { backgroundColor: colors.dangerSoft, borderColor: colors.danger, borderWidth: 1 },
                        ]}
                      >
                        <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 11.5, color: colors.danger }}>
                          Cancel
                        </Text>
                      </SoundPressable>
                    </>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
  },
  stepLabel: {
    fontSize: 10.5,
    letterSpacing: 0.7,
    marginBottom: 3,
  },
  cardTitle: {
    fontSize: 15.5,
  },
  infoBox: {
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  studentPill: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 13,
    paddingVertical: 10,
    minWidth: 150,
  },
  pillTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  dayChip: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    alignItems: "center",
    minWidth: 68,
  },
  slotGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  timeChip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  customDateRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
  },
  fieldLabel: {
    fontSize: 12,
    marginBottom: 5,
  },
  input: {
    height: 44,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13.5,
  },
  textArea: {
    minHeight: 78,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  generateBtn: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  linkInputWrap: {
    height: 44,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  meetPreviewActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  refPill: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  miniBtn: {
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  saveBtn: {
    marginTop: 14,
    borderRadius: 13,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  listHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tabRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  tabChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  meetingItem: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  meetingItemTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusTag: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  meetingBtnRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
    marginTop: 10,
  },
});
