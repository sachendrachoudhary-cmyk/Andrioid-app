import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "expo-router";
import {
  Activity,
  Check,
  CheckCircle2,
  Clock,
  GraduationCap,
  IndianRupee,
  Plus,
  ShieldCheck,
  X,
} from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { dispatchUserNotification } from "@/lib/notifications";
import { playSound } from "@/lib/sound";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import {
  TEACHER_NAV_ITEMS,
  fetchTeacherActivityLogs,
  formatDateTimeShort,
  formatInr,
  loadTeacherExtras,
  logTeacherActivity,
  saveTeacherExtras,
  type TeacherActivityItem,
} from "./_layout";

const PCMB_SUBJECTS = ["Physics", "Chemistry", "Mathematics", "Biology"] as const;

const EXAM_TRACKS = [
  "JEE Main",
  "JEE Advanced",
  "NEET",
  "IISER",
  "NEST",
  "Class 11–12 Boards",
] as const;

const PRESET_AVAILABILITY = [
  "Mon–Fri · 6:00 PM – 9:00 PM",
  "Mon–Fri · 7:00 AM – 9:00 AM",
  "Sat–Sun · 10:00 AM – 2:00 PM",
  "Sunday Post-Test · 2:00 PM – 8:00 PM",
];

function stripMetaFromBio(raw?: string | null): string {
  if (!raw) return "";
  return raw.replace(/\n*\[Qualification:[^\]]*\]/g, "").replace(/\n*\[Availability:[^\]]*\]/g, "").trim();
}

function extractQualificationFromBio(raw?: string | null): string {
  if (!raw) return "";
  const m = raw.match(/\[Qualification:\s*([^\]]+)\]/);
  return m?.[1]?.trim() ?? "";
}

export default function TeacherProfileScreen() {
  const { user, syncStatus, updateProfile, refreshProfile } = useAuth();
  const { colors, fonts } = useTheme();

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [subjects, setSubjects] = useState<string[]>(
    Array.isArray(user?.subjects) && user.subjects.length > 0 ? user.subjects : ["Physics"]
  );
  const [targetExam, setTargetExam] = useState(user?.target_exam || "JEE Main");
  const [qualification, setQualification] = useState("");
  const [experienceYears, setExperienceYears] = useState(String(user?.experience_years ?? 3));
  const [hourlyRate, setHourlyRate] = useState(String(user?.hourly_rate ?? 700));
  const [bio, setBio] = useState(stripMetaFromBio(user?.bio));
  const [availabilitySlots, setAvailabilitySlots] = useState<string[]>([
    "Mon–Fri · 6:00 PM – 9:00 PM",
    "Sat–Sun · 10:00 AM – 2:00 PM",
  ]);
  const [customSlot, setCustomSlot] = useState("");

  const [activityLogs, setActivityLogs] = useState<TeacherActivityItem[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const hydrate = useCallback(
    async (isRefresh = false) => {
      if (!user) return;
      if (isRefresh) setRefreshing(true);
      else setLoadingLogs(true);
      try {
        if (isRefresh) {
          await refreshProfile();
        }
        const [extras, logs] = await Promise.all([
          loadTeacherExtras(user.id, user.hourly_rate),
          fetchTeacherActivityLogs(user.id),
        ]);
        setQualification(extras.qualification || extractQualificationFromBio(user.bio));
        setAvailabilitySlots(extras.availabilitySlots);
        setHourlyRate(String(user.hourly_rate ?? extras.hourlyRate ?? 700));
        setActivityLogs(logs);
      } finally {
        setLoadingLogs(false);
        setRefreshing(false);
      }
    },
    [refreshProfile, user]
  );

  useEffect(() => {
    if (!user) return;
    setFullName(user.full_name ?? "");
    setPhone(user.phone ?? "");
    if (Array.isArray(user.subjects) && user.subjects.length > 0) {
      setSubjects(user.subjects);
    }
    setTargetExam(user.target_exam || "JEE Main");
    setExperienceYears(String(user.experience_years ?? 0));
    setBio(stripMetaFromBio(user.bio));
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      hydrate(false);
    }, [hydrate])
  );

  const toggleSubject = (subj: string) => {
    setSubjects((prev) => {
      if (prev.includes(subj)) {
        return prev.length > 1 ? prev.filter((s) => s !== subj) : prev;
      }
      return [...prev, subj];
    });
  };

  const toggleSlot = (slot: string) => {
    setAvailabilitySlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const addCustomSlot = () => {
    const clean = customSlot.trim();
    if (!clean) return;
    if (!availabilitySlots.includes(clean)) {
      setAvailabilitySlots((prev) => [...prev, clean]);
    }
    setCustomSlot("");
    playSound("tap");
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    const cleanName = fullName.trim();
    if (!cleanName) {
      playSound("alert");
      setSaveMessage({ type: "error", text: "Please enter your full name." });
      return;
    }

    const parsedRate = Math.max(0, Number(hourlyRate.replace(/[^0-9.]/g, "")) || 700);
    const parsedExp = Math.max(0, Math.round(Number(experienceYears.replace(/[^0-9]/g, "")) || 0));

    setSaving(true);
    setSaveMessage(null);
    try {
      const cleanBio = bio.trim();
      const metaParts = [
        cleanBio,
        qualification.trim() ? `[Qualification: ${qualification.trim()}]` : "",
        availabilitySlots.length > 0 ? `[Availability: ${availabilitySlots.join(" | ")}]` : "",
      ].filter(Boolean);
      const composedBio = metaParts.join("\n");

      await saveTeacherExtras(user.id, {
        qualification: qualification.trim(),
        availabilitySlots,
        hourlyRate: parsedRate,
      });

      await updateProfile({
        full_name: cleanName,
        phone: phone.trim() || null,
        subjects,
        target_exam: targetExam,
        experience_years: parsedExp,
        hourly_rate: parsedRate,
        bio: composedBio,
      });

      // Explicitly sync hourly_rate + mentor columns directly to Supabase profiles so Admin /admin/teachers/[id] reflects immediately
      let cloudSynced = false;
      if (isSupabaseConfigured) {
        const { error } = await supabase
          .from("profiles")
          .update({
            full_name: cleanName,
            phone: phone.trim() || null,
            subjects,
            target_exam: targetExam,
            experience_years: parsedExp,
            hourly_rate: parsedRate,
            bio: composedBio,
          })
          .eq("id", user.id);
        cloudSynced = !error;
      }

      await logTeacherActivity({
        teacherId: user.id,
        teacherEmail: user.email,
        action: "profile_updated",
        summary: `Updated mentor profile (${subjects.join(", ")} · ${formatInr(parsedRate)}/hr · ${parsedExp} yrs exp)`,
        meta: {
          subjects,
          hourly_rate: parsedRate,
          experience_years: parsedExp,
          qualification: qualification.trim(),
        },
      });

      await dispatchUserNotification({
        userId: user.id,
        title: "Mentor Profile Synced",
        body: `Your ${subjects.join("/")} profile (${formatInr(parsedRate)}/hr) is updated and synced to Admin.`,
        category: "profile",
        soundKey: "success",
      });

      const refreshedLogs = await fetchTeacherActivityLogs(user.id);
      setActivityLogs(refreshedLogs);

      setSaveMessage({
        type: "success",
        text: cloudSynced
          ? "Saved & synced live to Supabase profiles — visible immediately in Admin Panel."
          : "Profile saved on device — cloud sync will update automatically when online.",
      });
    } catch {
      playSound("alert");
      setSaveMessage({ type: "error", text: "Unable to save profile right now. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell
      title="Mentor Profile"
      subtitle="Subjects, bio, hourly rate & activity synced straight to Admin"
      navItems={TEACHER_NAV_ITEMS}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              playSound("tap");
              hydrate(true);
            }}
            tintColor={colors.teal}
          />
        ),
      }}
    >
      {/* Live Admin Sync Badge */}
      <View
        style={[
          styles.syncRow,
          {
            backgroundColor: syncStatus === "synced" ? colors.successSoft : colors.warningSoft,
            borderColor: syncStatus === "synced" ? colors.tealBorder : colors.warning,
          },
        ]}
      >
        <ShieldCheck
          size={17}
          color={syncStatus === "synced" ? colors.success : colors.warning}
        />
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.text, flex: 1 }}>
          {syncStatus === "synced"
            ? "Synced with Admin Panel (/admin/teachers) & Student Mentorship Directory."
            : "Local cache active — changes sync to Admin as soon as Supabase connects."}
        </Text>
      </View>

      {saveMessage ? (
        <View
          style={[
            styles.feedbackBox,
            {
              backgroundColor: saveMessage.type === "success" ? colors.successSoft : colors.dangerSoft,
              borderColor: saveMessage.type === "success" ? colors.success : colors.danger,
            },
          ]}
        >
          <CheckCircle2
            size={16}
            color={saveMessage.type === "success" ? colors.success : colors.danger}
          />
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.text, flex: 1 }}>
            {saveMessage.text}
          </Text>
          <SoundPressable onPress={() => setSaveMessage(null)}>
            <X size={15} color={colors.textMuted} />
          </SoundPressable>
        </View>
      ) : null}

      {/* Core Mentor Identity & Rate */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.cardHeader}>
          <GraduationCap size={18} color={colors.tealDark} />
          <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
            Faculty Details & Pricing
          </Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Full Name
          </Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Dr. / Prof. Full Name"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
            ]}
          />
        </View>

        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
              Qualification
            </Text>
            <TextInput
              value={qualification}
              onChangeText={setQualification}
              placeholder="e.g., B.Tech IIT Delhi"
              placeholderTextColor={colors.placeholder}
              style={[
                styles.input,
                { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
              ]}
            />
          </View>
          <View style={{ width: 110 }}>
            <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
              Exp (Years)
            </Text>
            <TextInput
              value={experienceYears}
              onChangeText={setExperienceYears}
              keyboardType="numeric"
              placeholder="5"
              placeholderTextColor={colors.placeholder}
              style={[
                styles.input,
                { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyMedium },
              ]}
            />
          </View>
        </View>

        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
              Hourly Rate (₹/hr)
            </Text>
            <View
              style={[
                styles.iconInput,
                { backgroundColor: colors.inputBg, borderColor: colors.border },
              ]}
            >
              <IndianRupee size={15} color={colors.tealDark} />
              <TextInput
                value={hourlyRate}
                onChangeText={setHourlyRate}
                keyboardType="numeric"
                placeholder="700"
                placeholderTextColor={colors.placeholder}
                style={{ flex: 1, fontFamily: fonts.displayBold, fontSize: 14.5, color: colors.text }}
              />
            </View>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11, color: colors.textMuted, marginTop: 3 }}>
              Standard GYAVU mentorship rate: ₹700/hr
            </Text>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
              Phone / Contact
            </Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="+91 98XXXXXXXX"
              placeholderTextColor={colors.placeholder}
              style={[
                styles.input,
                { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
              ]}
            />
          </View>
        </View>

        {/* PCMB Subjects Taught */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            PCMB Subjects Taught
          </Text>
          <View style={styles.chipWrap}>
            {PCMB_SUBJECTS.map((subj) => {
              const active = subjects.includes(subj);
              return (
                <SoundPressable
                  key={subj}
                  onPress={() => toggleSubject(subj)}
                  style={[
                    styles.selectChip,
                    {
                      backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
                      borderColor: active ? colors.teal : colors.border,
                    },
                  ]}
                >
                  {active ? <Check size={13} color={colors.tealDark} /> : null}
                  <Text
                    style={{
                      fontFamily: active ? fonts.bodySemiBold : fonts.bodyMedium,
                      fontSize: 13,
                      color: active ? colors.tealDark : colors.textSecondary,
                    }}
                  >
                    {subj}
                  </Text>
                </SoundPressable>
              );
            })}
          </View>
        </View>

        {/* Primary Exam Track */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Primary Exam Specialization
          </Text>
          <View style={styles.chipWrap}>
            {EXAM_TRACKS.map((exam) => {
              const active = targetExam === exam;
              return (
                <SoundPressable
                  key={exam}
                  onPress={() => setTargetExam(exam)}
                  style={[
                    styles.selectChip,
                    {
                      backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
                      borderColor: active ? colors.teal : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: active ? fonts.bodySemiBold : fonts.bodyMedium,
                      fontSize: 12.5,
                      color: active ? colors.tealDark : colors.textSecondary,
                    }}
                  >
                    {exam}
                  </Text>
                </SoundPressable>
              );
            })}
          </View>
        </View>

        {/* Mentor Bio */}
        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Mentor Bio & Teaching Approach
          </Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            placeholder="Share your NCERT mastery method, rank mentoring track record, and how you help students jump from <50 to 85+ in Sunday tests..."
            placeholderTextColor={colors.placeholder}
            style={[
              styles.textArea,
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
            ]}
          />
        </View>
      </View>

      {/* Weekly Availability Slots */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.cardHeader}>
          <Clock size={18} color={colors.tealDark} />
          <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
            Availability Slots
          </Text>
        </View>

        <View style={styles.slotList}>
          {Array.from(new Set([...PRESET_AVAILABILITY, ...availabilitySlots])).map((slot) => {
            const active = availabilitySlots.includes(slot);
            return (
              <SoundPressable
                key={slot}
                onPress={() => toggleSlot(slot)}
                style={[
                  styles.slotRow,
                  {
                    backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
                    borderColor: active ? colors.tealBorder : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: active ? fonts.bodySemiBold : fonts.bodyRegular,
                    fontSize: 13,
                    color: active ? colors.tealDark : colors.textSecondary,
                    flex: 1,
                  }}
                >
                  {slot}
                </Text>
                {active ? <Check size={15} color={colors.tealDark} /> : null}
              </SoundPressable>
            );
          })}
        </View>

        <View style={styles.addSlotRow}>
          <TextInput
            value={customSlot}
            onChangeText={setCustomSlot}
            placeholder="Add custom slot (e.g., Wed · 8–10 PM)"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              {
                flex: 1,
                backgroundColor: colors.inputBg,
                borderColor: colors.border,
                color: colors.text,
                fontFamily: fonts.bodyRegular,
              },
            ]}
          />
          <SoundPressable
            onPress={addCustomSlot}
            style={[styles.addBtn, { backgroundColor: colors.teal }]}
          >
            <Plus size={17} color={colors.white} />
          </SoundPressable>
        </View>

        <SoundPressable
          onPress={handleSaveProfile}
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
            {saving ? "Syncing to Admin…" : "Save Profile & Sync to Admin"}
          </Text>
        </SoundPressable>
      </View>

      {/* Activity Log Synced to Admin */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.cardHeader}>
          <Activity size={18} color={colors.tealDark} />
          <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
            Teacher Activity Log (Admin Synced)
          </Text>
        </View>

        {loadingLogs && activityLogs.length === 0 ? (
          <ActivityIndicator size="small" color={colors.teal} style={{ marginTop: 12 }} />
        ) : activityLogs.length === 0 ? (
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12.5,
              color: colors.textMuted,
              marginTop: 8,
            }}
          >
            Profile updates, scheduled meetings, and logins will appear here automatically.
          </Text>
        ) : (
          <View style={{ gap: 8, marginTop: 10 }}>
            {activityLogs.slice(0, 12).map((log) => (
              <View
                key={log.id}
                style={[
                  styles.logRow,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.text }}>
                    {log.summary}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 11,
                      color: colors.textMuted,
                      marginTop: 2,
                    }}
                  >
                    {formatDateTimeShort(log.timestamp)} · {log.action.replace(/_/g, " ")}
                  </Text>
                </View>
                <View
                  style={[
                    styles.syncDotPill,
                    { backgroundColor: log.synced ? colors.successSoft : colors.warningSoft },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 10,
                      color: log.synced ? colors.success : colors.warning,
                    }}
                  >
                    {log.synced ? "SYNCED" : "LOCAL"}
                  </Text>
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
  syncRow: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  feedbackBox: {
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
    gap: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  cardTitle: {
    fontSize: 15.5,
  },
  fieldGroup: {
    gap: 5,
  },
  twoCol: {
    flexDirection: "row",
    gap: 10,
  },
  label: {
    fontSize: 12,
    marginBottom: 4,
  },
  input: {
    height: 44,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13.5,
  },
  iconInput: {
    height: 44,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  selectChip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  textArea: {
    minHeight: 92,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  slotList: {
    gap: 8,
  },
  slotRow: {
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  addSlotRow: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtn: {
    borderRadius: 13,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  logRow: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  syncDotPill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
});
