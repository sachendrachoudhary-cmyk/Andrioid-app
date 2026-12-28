import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  RefreshControl,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  Link2,
  Mail,
  MessageCircle,
  Share2,
  Users,
} from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { dispatchUserNotification } from "@/lib/notifications";
import { playSound } from "@/lib/sound";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import {
  ProgressBarChart,
  SubjectBreakdownBars,
} from "@/components/ui/AnalyticsCharts";
import {
  PARENT_NAV_ITEMS,
  buildParentWeeklyReportText,
  fetchLinkedChildData,
  formatDateShort,
  type LinkedChildSnapshot,
} from "./_layout";

type WindowMode = "7d" | "30d";

export default function ParentWeeklyReportsScreen() {
  const { user } = useAuth();
  const { colors, fonts } = useTheme();
  const router = useRouter();

  const [snapshot, setSnapshot] = useState<LinkedChildSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [windowMode, setWindowMode] = useState<WindowMode>("7d");
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  const loadReports = useCallback(
    async (isRefresh = false) => {
      if (!user) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchLinkedChildData(user);
        setSnapshot(res);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useFocusEffect(
    useCallback(() => {
      loadReports(false);
    }, [loadReports])
  );

  const child = snapshot?.child ?? null;
  const activeSubjects =
    windowMode === "7d"
      ? snapshot?.subjectBreakdownWeek ?? []
      : snapshot?.subjectBreakdownMonth ?? [];

  const handleShareWhatsApp = async () => {
    if (!snapshot || !child || !user) return;
    playSound("success");
    const reportText = buildParentWeeklyReportText(snapshot);
    const digits = (user.phone || child.parentWhatsapp || "").replace(/[^0-9]/g, "");
    const encoded = encodeURIComponent(reportText);
    const url = digits
      ? `https://wa.me/${digits}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    await Linking.openURL(url).catch(() => {});
    setShareStatus("Opened WhatsApp with formatted weekly progress report.");
    await dispatchUserNotification({
      userId: user.id,
      title: "Weekly Report Shared via WhatsApp",
      body: `Prepared ${child.fullName}'s weekly PCMB progress summary for WhatsApp.`,
      category: "report",
      soundKey: "success",
    });
  };

  const handleShareEmail = async () => {
    if (!snapshot || !child || !user) return;
    playSound("success");
    const reportText = buildParentWeeklyReportText(snapshot);
    const subject = encodeURIComponent(`GYAVU Weekly Progress Report — ${child.fullName}`);
    const body = encodeURIComponent(reportText);
    const to = encodeURIComponent(user.email || "");
    await Linking.openURL(`mailto:${to}?subject=${subject}&body=${body}`).catch(() => {});
    setShareStatus("Opened email composer with formatted weekly progress report.");
    await dispatchUserNotification({
      userId: user.id,
      title: "Weekly Report Prepared for Email",
      body: `Generated email digest for ${child.fullName}'s weekly performance.`,
      category: "report",
      soundKey: "success",
    });
  };

  const handleNativeShare = async () => {
    if (!snapshot || !child) return;
    playSound("tap");
    await Share.share({
      title: `GYAVU Weekly Report — ${child.fullName}`,
      message: buildParentWeeklyReportText(snapshot),
    });
  };

  return (
    <AppShell
      title="Weekly Progress Reports"
      subtitle="Subject-wise PCMB chapters, flashcards & mentorship attendance"
      navItems={PARENT_NAV_ITEMS}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              playSound("tap");
              loadReports(true);
            }}
            tintColor={colors.teal}
          />
        ),
      }}
    >
      {loading && !snapshot ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, alignItems: "center", paddingVertical: 32 },
          ]}
        >
          <ActivityIndicator size="small" color={colors.teal} />
        </View>
      ) : !child ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, alignItems: "center", paddingVertical: 28 },
          ]}
        >
          <Link2 size={24} color={colors.tealDark} />
          <Text style={{ fontFamily: fonts.displayBold, fontSize: 15.5, color: colors.text, marginTop: 10 }}>
            No Linked Student Yet
          </Text>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12.5,
              color: colors.textMuted,
              textAlign: "center",
              marginTop: 5,
            }}
          >
            Link your child&apos;s email in Parent Settings to view their weekly PCMB report.
          </Text>
          <SoundPressable
            onPress={() => router.push("/(parent)/settings" as Href)}
            style={[styles.primaryBtn, { backgroundColor: colors.teal }]}
          >
            <Text style={{ fontFamily: fonts.displayBold, fontSize: 13.5, color: colors.white }}>
              Go to Parent Settings
            </Text>
          </SoundPressable>
        </View>
      ) : (
        <>
          {/* Time Window Selector */}
          <View style={styles.toggleBar}>
            {(
              [
                { key: "7d", label: "This Week (7 Days)" },
                { key: "30d", label: "Last 30 Days" },
              ] as Array<{ key: WindowMode; label: string }>
            ).map((opt) => {
              const active = windowMode === opt.key;
              return (
                <SoundPressable
                  key={opt.key}
                  onPress={() => setWindowMode(opt.key)}
                  style={[
                    styles.togglePill,
                    {
                      backgroundColor: active ? colors.tealSoft : colors.surface,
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
                    {opt.label}
                  </Text>
                </SoundPressable>
              );
            })}
          </View>

          {/* 4-Metric Weekly Summary Strip */}
          <View style={styles.metricGrid}>
            <View
              style={[
                styles.metricBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.metricVal, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
                {windowMode === "7d"
                  ? snapshot?.weeklyChaptersCount ?? 0
                  : snapshot?.monthlyChaptersCount ?? 0}
              </Text>
              <Text style={[styles.metricLab, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                Chapters Covered
              </Text>
            </View>

            <View
              style={[
                styles.metricBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.metricVal, { fontFamily: fonts.displayExtraBold, color: colors.tealDark }]}>
                {windowMode === "7d"
                  ? snapshot?.weeklyFlashcards ?? 0
                  : snapshot?.monthlyFlashcards ?? 0}
              </Text>
              <Text style={[styles.metricLab, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                Flashcards Studied
              </Text>
            </View>

            <View
              style={[
                styles.metricBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.metricVal, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
                {snapshot?.mentorshipAttendedCount ?? 0}
              </Text>
              <Text style={[styles.metricLab, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                1:1 Mentorship
              </Text>
            </View>

            <View
              style={[
                styles.metricBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.metricVal, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
                {snapshot?.weeklyDoubtsSolved ?? 0}
              </Text>
              <Text style={[styles.metricLab, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                AI Doubts (7d)
              </Text>
            </View>
          </View>

          {/* PCMB Subject Breakdown */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.headerRow}>
              <BookOpen size={17} color={colors.tealDark} />
              <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                PCMB Subject Progress
              </Text>
            </View>

            <View style={{ marginTop: 12 }}>
              <SubjectBreakdownBars
                items={activeSubjects.map((s) => ({
                  subject: s.subject,
                  percent: s.masteryPercent,
                  subtitle:
                    s.chapters.length > 0
                      ? `Covered: ${s.chapters.slice(0, 3).join(", ")}${
                          s.chapters.length > 3 ? ` +${s.chapters.length - 3} more` : ""
                        }`
                      : "No chapters opened in this period yet",
                }))}
              />
            </View>
          </View>

          {/* Daily Study Consistency Chart */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
              7-Day Study Activity Rhythm
            </Text>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
              Combined chapter study logs & flashcard study blocks per day
            </Text>
            <View style={{ marginTop: 10 }}>
              <ProgressBarChart data={snapshot?.dailyActivity7d ?? []} height={155} />
            </View>
          </View>

          {/* Mentorship Sessions Attended */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.headerRow}>
              <Users size={17} color={colors.tealDark} />
              <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                1:1 Mentorship Sessions ({snapshot?.mentorshipSessions.length ?? 0})
              </Text>
            </View>

            {(snapshot?.mentorshipSessions.length ?? 0) === 0 ? (
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 12.5,
                  color: colors.textMuted,
                  marginTop: 8,
                }}
              >
                No 1:1 mentorship sessions recorded yet for {child.fullName}.
              </Text>
            ) : (
              <View style={{ gap: 9, marginTop: 10 }}>
                {snapshot!.mentorshipSessions.slice(0, 6).map((m) => (
                  <View
                    key={m.id}
                    style={[
                      styles.sessionRow,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                  >
                    <Calendar size={15} color={colors.tealDark} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.displayBold, fontSize: 13.5, color: colors.text }}>
                        {m.title}
                      </Text>
                      <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted }}>
                        Mentor: {m.mentorName} · {formatDateShort(m.scheduledAt)}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        {
                          backgroundColor:
                            m.status === "completed" ? colors.successSoft : colors.tealSoft,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 10.5,
                          color: m.status === "completed" ? colors.success : colors.tealDark,
                        }}
                      >
                        {m.status.toUpperCase()}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Share Weekly Report Card (WhatsApp & Email Triggers) */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
              Share Weekly Report
            </Text>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
              Export {child.fullName}&apos;s verified PCMB summary via WhatsApp or Email.
            </Text>

            {shareStatus ? (
              <View
                style={[
                  styles.shareBanner,
                  { backgroundColor: colors.successSoft, borderColor: colors.success },
                ]}
              >
                <CheckCircle2 size={15} color={colors.success} />
                <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.text, flex: 1 }}>
                  {shareStatus}
                </Text>
              </View>
            ) : null}

            <View style={styles.shareBtnRow}>
              <SoundPressable
                onPress={handleShareWhatsApp}
                style={[styles.shareBtn, { backgroundColor: colors.teal }]}
              >
                <MessageCircle size={15} color={colors.white} />
                <Text style={{ fontFamily: fonts.displayBold, fontSize: 13, color: colors.white }}>
                  WhatsApp
                </Text>
              </SoundPressable>

              <SoundPressable
                onPress={handleShareEmail}
                style={[
                  styles.shareBtn,
                  { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder, borderWidth: 1 },
                ]}
              >
                <Mail size={15} color={colors.tealDark} />
                <Text style={{ fontFamily: fonts.displayBold, fontSize: 13, color: colors.tealDark }}>
                  Email
                </Text>
              </SoundPressable>

              <SoundPressable
                onPress={handleNativeShare}
                style={[
                  styles.shareIconBtn,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
                accessibilityLabel="Share via other apps"
              >
                <Share2 size={16} color={colors.textSecondary} />
              </SoundPressable>
            </View>
          </View>
        </>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
  },
  primaryBtn: {
    marginTop: 14,
    borderRadius: 11,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  toggleBar: {
    flexDirection: "row",
    gap: 9,
  },
  togglePill: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: "center",
  },
  metricGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  metricBox: {
    width: "48%",
    flexGrow: 1,
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
  },
  metricVal: {
    fontSize: 20,
  },
  metricLab: {
    fontSize: 11.5,
    marginTop: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  cardTitle: {
    fontSize: 15.5,
  },
  sessionRow: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statusPill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  shareBanner: {
    marginTop: 10,
    borderRadius: 10,
    borderWidth: 1,
    padding: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  shareBtnRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  shareBtn: {
    flex: 1,
    borderRadius: 11,
    paddingVertical: 11,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  shareIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
