import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  GraduationCap,
  IndianRupee,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
  Video,
} from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { playSound } from "@/lib/sound";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { ProgressBarChart, type BarDatum } from "@/components/ui/AnalyticsCharts";
import {
  TEACHER_NAV_ITEMS,
  fetchTeacherWorkspaceData,
  formatDateTimeShort,
  formatInr,
  isSameLocalDay,
  type TeacherWorkspaceData,
} from "./_layout";

export default function TeacherOverviewScreen() {
  const { user, syncStatus } = useAuth();
  const { colors, fonts, radii } = useTheme();
  const router = useRouter();

  const [data, setData] = useState<TeacherWorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOverview = useCallback(
    async (isRefresh = false) => {
      if (!user) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchTeacherWorkspaceData(user);
        setData(res);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useFocusEffect(
    useCallback(() => {
      loadOverview(false);
    }, [loadOverview])
  );

  const upcomingMeetings = useMemo(() => {
    const now = Date.now() - 30 * 60 * 1000;
    return (data?.meetings ?? [])
      .filter((m) => m.status === "scheduled" || m.status === "live")
      .filter((m) => new Date(m.scheduledAt).getTime() >= now)
      .slice(0, 4);
  }, [data?.meetings]);

  const hoursChartData = useMemo<BarDatum[]>(() => {
    const students = data?.paidStudents ?? [];
    if (students.length === 0) {
      return [
        { label: "Mon", value: 0 },
        { label: "Tue", value: 0 },
        { label: "Wed", value: 0 },
        { label: "Thu", value: 0 },
        { label: "Fri", value: 0 },
      ];
    }
    return students.slice(0, 5).map((s) => ({
      label: s.studentName.split(" ")[0].slice(0, 7),
      value: s.hoursPurchased,
      color: colors.teal,
    }));
  }, [colors.teal, data?.paidStudents]);

  const isAdminSynced = data?.source === "supabase" && syncStatus === "synced";
  const firstName = user?.full_name?.trim().split(/\s+/)[0] || "Mentor";
  const rate = data?.hourlyRate ?? user?.hourly_rate ?? 700;

  const openMeetLink = (url: string) => {
    playSound("success");
    Linking.openURL(url).catch(() => {});
  };

  return (
    <AppShell
      title={`Welcome, ${firstName}`}
      subtitle="1:1 mentorship sessions, paid roster & live Admin sync"
      navItems={TEACHER_NAV_ITEMS}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              playSound("tap");
              loadOverview(true);
            }}
            tintColor={colors.teal}
          />
        ),
      }}
    >
      {/* Sync-to-Admin Status Badge */}
      <View
        style={[
          styles.syncBanner,
          {
            backgroundColor: isAdminSynced ? colors.successSoft : colors.warningSoft,
            borderColor: isAdminSynced ? colors.tealBorder : colors.warning,
            borderRadius: radii.md,
          },
        ]}
      >
        <View style={styles.syncLeft}>
          <ShieldCheck
            size={18}
            color={isAdminSynced ? colors.success : colors.warning}
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 13,
                color: colors.text,
              }}
            >
              {isAdminSynced ? "Synced to Admin Panel Live" : "Local Sync Cache Active"}
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 11.5,
                color: colors.textSecondary,
                marginTop: 1,
              }}
            >
              {data?.syncNote ??
                "Profile, paid students, meetings & activity log stream directly to Admin."}
            </Text>
          </View>
        </View>
        <SoundPressable
          onPress={() => loadOverview(true)}
          style={[
            styles.syncRefreshBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
          accessibilityLabel="Sync now"
        >
          <RefreshCw size={15} color={colors.tealDark} />
        </SoundPressable>
      </View>

      {/* 2x2 KPI Grid */}
      {loading && !data ? (
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              alignItems: "center",
              paddingVertical: 32,
            },
          ]}
        >
          <ActivityIndicator size="small" color={colors.teal} />
          <Text
            style={{
              marginTop: 10,
              fontFamily: fonts.bodyMedium,
              fontSize: 13,
              color: colors.textMuted,
            }}
          >
            Loading your teacher workspace…
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.kpiGrid}>
            <SoundPressable
              onPress={() => router.push("/(teacher)/students" as Href)}
              style={[
                styles.kpiCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.kpiIconBox, { backgroundColor: colors.tealSoft }]}>
                <Users size={18} color={colors.tealDark} />
              </View>
              <Text style={[styles.kpiValue, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
                {data?.paidStudents.length ?? 0}
              </Text>
              <Text style={[styles.kpiLabel, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                Active Paid Students
              </Text>
            </SoundPressable>

            <SoundPressable
              onPress={() => router.push("/(teacher)/schedule" as Href)}
              style={[
                styles.kpiCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.kpiIconBox, { backgroundColor: colors.infoSoft }]}>
                <Calendar size={18} color={colors.info} />
              </View>
              <Text style={[styles.kpiValue, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
                {data?.sessionsTodayCount ?? 0}
              </Text>
              <Text style={[styles.kpiLabel, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                1:1 Sessions Today
              </Text>
            </SoundPressable>

            <View
              style={[
                styles.kpiCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.kpiIconBox, { backgroundColor: colors.warningSoft }]}>
                <Clock size={18} color={colors.warning} />
              </View>
              <Text style={[styles.kpiValue, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
                {data?.totalHours ?? 0} hrs
              </Text>
              <Text style={[styles.kpiLabel, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                Mentorship Hours
              </Text>
            </View>

            <SoundPressable
              onPress={() => router.push("/(teacher)/profile" as Href)}
              style={[
                styles.kpiCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.kpiIconBox, { backgroundColor: colors.successSoft }]}>
                <IndianRupee size={18} color={colors.success} />
              </View>
              <Text style={[styles.kpiValue, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
                {formatInr(data?.totalEarnings ?? 0)}
              </Text>
              <Text style={[styles.kpiLabel, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                Earnings · {formatInr(rate)}/hr
              </Text>
            </SoundPressable>
          </View>

          {/* Quick Actions */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
              Quick Actions
            </Text>
          </View>

          <View style={styles.quickGrid}>
            <SoundPressable
              onPress={() => router.push("/(teacher)/students" as Href)}
              style={[
                styles.quickTile,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Users size={19} color={colors.tealDark} />
              <Text style={[styles.quickTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                Paid Students
              </Text>
              <Text style={[styles.quickSub, { fontFamily: fonts.bodyRegular, color: colors.textMuted }]}>
                Roster & learning needs
              </Text>
            </SoundPressable>

            <SoundPressable
              onPress={() => router.push("/(teacher)/schedule" as Href)}
              style={[
                styles.quickTile,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Video size={19} color={colors.tealDark} />
              <Text style={[styles.quickTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                Schedule Meet
              </Text>
              <Text style={[styles.quickSub, { fontFamily: fonts.bodyRegular, color: colors.textSecondary }]}>
                Auto Google Meet link
              </Text>
            </SoundPressable>

            <SoundPressable
              onPress={() => router.push("/(teacher)/profile" as Href)}
              style={[
                styles.quickTile,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <GraduationCap size={19} color={colors.tealDark} />
              <Text style={[styles.quickTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                Mentor Profile
              </Text>
              <Text style={[styles.quickSub, { fontFamily: fonts.bodyRegular, color: colors.textMuted }]}>
                PCMB, bio & {formatInr(rate)}/hr
              </Text>
            </SoundPressable>

            <SoundPressable
              onPress={() => router.push("/(teacher)/settings" as Href)}
              style={[
                styles.quickTile,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Settings size={19} color={colors.tealDark} />
              <Text style={[styles.quickTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                Settings & Link
              </Text>
              <Text style={[styles.quickSub, { fontFamily: fonts.bodyRegular, color: colors.textMuted }]}>
                Avatar, alerts & app link
              </Text>
            </SoundPressable>
          </View>

          {/* Upcoming 1:1 Sessions */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardTopRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                  Upcoming 1:1 Sessions
                </Text>
                <Text style={[styles.cardSub, { fontFamily: fonts.bodyRegular, color: colors.textMuted }]}>
                  Launch Google Meet directly or update slot
                </Text>
              </View>
              <SoundPressable
                onPress={() => router.push("/(teacher)/schedule" as Href)}
                style={styles.inlineLink}
              >
                <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.tealDark }}>
                  View all
                </Text>
                <ChevronRight size={15} color={colors.tealDark} />
              </SoundPressable>
            </View>

            {upcomingMeetings.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <Calendar size={20} color={colors.textMuted} />
                <Text
                  style={{
                    fontFamily: fonts.displaySemiBold,
                    fontSize: 13.5,
                    color: colors.text,
                    marginTop: 6,
                  }}
                >
                  No upcoming 1:1 classes scheduled
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.bodyRegular,
                    fontSize: 12,
                    color: colors.textMuted,
                    textAlign: "center",
                    marginTop: 3,
                  }}
                >
                  Open Schedule Meet to set a time slot and generate a Google Meet link.
                </Text>
                <SoundPressable
                  onPress={() => router.push("/(teacher)/schedule" as Href)}
                  style={[styles.primarySmallBtn, { backgroundColor: colors.teal }]}
                >
                  <Video size={14} color={colors.white} />
                  <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.white }}>
                    Schedule a Session
                  </Text>
                </SoundPressable>
              </View>
            ) : (
              <View style={{ gap: 10, marginTop: 10 }}>
                {upcomingMeetings.map((m) => {
                  const isToday = isSameLocalDay(m.scheduledAt);
                  return (
                    <View
                      key={m.id}
                      style={[
                        styles.sessionRow,
                        { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <View style={styles.sessionTopLine}>
                          <Text
                            numberOfLines={1}
                            style={{
                              fontFamily: fonts.displayBold,
                              fontSize: 14,
                              color: colors.text,
                              flex: 1,
                            }}
                          >
                            {m.title}
                          </Text>
                          {isToday ? (
                            <View
                              style={[
                                styles.todayPill,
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
                                Today
                              </Text>
                            </View>
                          ) : null}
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
                            numberOfLines={1}
                            style={{
                              fontFamily: fonts.bodyRegular,
                              fontSize: 11.5,
                              color: colors.textMuted,
                              marginTop: 2,
                            }}
                          >
                            {m.notes}
                          </Text>
                        ) : null}
                        <View style={styles.sessionActions}>
                          <SoundPressable
                            onPress={() => openMeetLink(m.meetLink)}
                            style={[styles.meetBtn, { backgroundColor: colors.teal }]}
                          >
                            <Video size={13} color={colors.white} />
                            <Text
                              style={{
                                fontFamily: fonts.bodySemiBold,
                                fontSize: 12,
                                color: colors.white,
                              }}
                            >
                              Join Meet
                            </Text>
                            <ExternalLink size={12} color={colors.white} />
                          </SoundPressable>

                          <SoundPressable
                            onPress={() =>
                              router.push({
                                pathname: "/(teacher)/schedule",
                                params: {
                                  studentId: m.studentId,
                                  bookingId: m.bookingId ?? "",
                                  studentName: m.studentName,
                                  studentEmail: m.studentEmail,
                                },
                              } as Href)
                            }
                            style={[
                              styles.outlineBtn,
                              { backgroundColor: colors.surface, borderColor: colors.border },
                            ]}
                          >
                            <Text
                              style={{
                                fontFamily: fonts.bodySemiBold,
                                fontSize: 12,
                                color: colors.textSecondary,
                              }}
                            >
                              Update Slot
                            </Text>
                          </SoundPressable>
                        </View>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* Hours Booked by Student Chart */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardTopRow}>
              <View>
                <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                  Mentorship Hours Allocation
                </Text>
                <Text style={[styles.cardSub, { fontFamily: fonts.bodyRegular, color: colors.textMuted }]}>
                  Confirmed paid hours per student ({formatInr(rate)}/hr base rate)
                </Text>
              </View>
              <CheckCircle2 size={18} color={colors.teal} />
            </View>
            <View style={{ marginTop: 10 }}>
              <ProgressBarChart data={hoursChartData} height={155} unit="h" />
            </View>
          </View>
        </>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  syncBanner: {
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  syncLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  syncRefreshBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  kpiCard: {
    width: "48%",
    flexGrow: 1,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  kpiIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  kpiValue: {
    fontSize: 21,
    letterSpacing: -0.4,
  },
  kpiLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionHeader: {
    marginTop: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 16,
  },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  quickTile: {
    width: "48%",
    flexGrow: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 4,
  },
  quickTitle: {
    fontSize: 14,
    marginTop: 4,
  },
  quickSub: {
    fontSize: 11.5,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  cardTitle: {
    fontSize: 15.5,
  },
  cardSub: {
    fontSize: 12,
    marginTop: 2,
  },
  inlineLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  emptyBox: {
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
    alignItems: "center",
  },
  primarySmallBtn: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  sessionRow: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  sessionTopLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  todayPill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  sessionActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
  },
  meetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
  },
  outlineBtn: {
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
  },
});
