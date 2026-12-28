import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  ChevronRight,
  Clock,
  Link2,
  ShieldCheck,
  TrendingUp,
} from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { playSound } from "@/lib/sound";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import {
  MasteryRingChart,
  SubjectBreakdownBars,
} from "@/components/ui/AnalyticsCharts";
import {
  PARENT_NAV_ITEMS,
  fetchLinkedChildData,
  formatDateShort,
  type LinkedChildSnapshot,
} from "./_layout";

function initials(name?: string | null): string {
  if (!name) return "ST";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "ST";
}

export default function ParentOverviewScreen() {
  const { user } = useAuth();
  const { colors, fonts } = useTheme();
  const router = useRouter();

  const [snapshot, setSnapshot] = useState<LinkedChildSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSnapshot = useCallback(
    async (isRefresh = false) => {
      if (!user) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const data = await fetchLinkedChildData(user);
        setSnapshot(data);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useFocusEffect(
    useCallback(() => {
      loadSnapshot(false);
    }, [loadSnapshot])
  );

  const child = snapshot?.child ?? null;
  const latestTest = snapshot?.latestTest ?? null;

  return (
    <AppShell
      title="Parent Portal"
      subtitle="Read-only live snapshot of your linked child's preparation"
      navItems={PARENT_NAV_ITEMS}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              playSound("tap");
              loadSnapshot(true);
            }}
            tintColor={colors.teal}
          />
        ),
      }}
    >
      {/* Strict Isolation Read-Only Pill */}
      <View
        style={[
          styles.privacyBanner,
          { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
        ]}
      >
        <ShieldCheck size={17} color={colors.tealDark} />
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.text, flex: 1 }}>
          Read-only view strictly isolated to your linked child. No other student records are accessible.
        </Text>
      </View>

      {loading && !snapshot ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, alignItems: "center", paddingVertical: 34 },
          ]}
        >
          <ActivityIndicator size="small" color={colors.teal} />
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.textMuted, marginTop: 10 }}>
            Loading linked child snapshot…
          </Text>
        </View>
      ) : !child ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border, alignItems: "center", paddingVertical: 28 },
          ]}
        >
          <View style={[styles.emptyIcon, { backgroundColor: colors.tealSoft }]}>
            <Link2 size={24} color={colors.tealDark} />
          </View>
          <Text
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 16.5,
              color: colors.text,
              marginTop: 12,
            }}
          >
            Link Your Child&apos;s GYAVU Account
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
            Enter your child&apos;s registered student email in Parent Settings (or have them add your email under Parent Email in Student Settings) to unlock read-only weekly reports and Sunday All-India ranks.
          </Text>
          <SoundPressable
            onPress={() => router.push("/(parent)/settings" as Href)}
            style={[styles.primaryBtn, { backgroundColor: colors.teal }]}
          >
            <Link2 size={16} color={colors.white} />
            <Text style={{ fontFamily: fonts.displayBold, fontSize: 14, color: colors.white }}>
              Link Student in Settings
            </Text>
          </SoundPressable>
        </View>
      ) : (
        <>
          {/* Linked Child Profile Summary */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.childHeader}>
              {child.avatarUrl ? (
                <Image source={{ uri: child.avatarUrl }} style={styles.childAvatar} />
              ) : (
                <View
                  style={[
                    styles.childAvatarFallback,
                    { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                  ]}
                >
                  <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 18, color: colors.tealDark }}>
                    {initials(child.fullName)}
                  </Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <View style={styles.nameBadgeRow}>
                  <Text
                    numberOfLines={1}
                    style={{ fontFamily: fonts.displayExtraBold, fontSize: 17, color: colors.text, flex: 1 }}
                  >
                    {child.fullName}
                  </Text>
                  <View
                    style={[
                      styles.readOnlyTag,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                  >
                    <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 10, color: colors.textMuted }}>
                      READ-ONLY
                    </Text>
                  </View>
                </View>
                <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.textSecondary, marginTop: 2 }}>
                  Class {child.classLevel} · Target: {child.targetExam}
                </Text>
                <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted, marginTop: 2 }}>
                  {child.email} · Plan: {child.planTier.toUpperCase()}
                </Text>
              </View>
            </View>
          </View>

          {/* Overall Mastery Ring + Weekly Study Hours & Streak */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.heroSplit}>
              <MasteryRingChart
                percentage={snapshot?.overallMastery ?? 0}
                size={118}
                strokeWidth={11}
                label="Mastery"
              />
              <View style={styles.heroStatsCol}>
                <View
                  style={[
                    styles.statTile,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <Clock size={16} color={colors.tealDark} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.displayBold, fontSize: 16, color: colors.text }}>
                      {snapshot?.weeklyStudyHours ?? 0} hrs
                    </Text>
                    <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11, color: colors.textMuted }}>
                      This week&apos;s study time
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statTile,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <TrendingUp size={16} color={colors.success} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.displayBold, fontSize: 16, color: colors.text }}>
                      {snapshot?.streakDays ?? 0} day{(snapshot?.streakDays ?? 0) === 1 ? "" : "s"}
                    </Text>
                    <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11, color: colors.textMuted }}>
                      Active study streak
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statTile,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <BookOpen size={16} color={colors.info} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: fonts.displayBold, fontSize: 16, color: colors.text }}>
                      {snapshot?.weeklyChaptersCount ?? 0} chapters · {snapshot?.weeklyFlashcards ?? 0} cards
                    </Text>
                    <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11, color: colors.textMuted }}>
                      Covered in last 7 days
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Latest Sunday All-India Rank Card */}
          <SoundPressable
            onPress={() => router.push("/(parent)/tests" as Href)}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardTopRow}>
              <View style={styles.titleIconRow}>
                <Award size={18} color={colors.tealDark} />
                <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                  Latest Sunday All-India Rank
                </Text>
              </View>
              <ChevronRight size={17} color={colors.textMuted} />
            </View>

            {latestTest ? (
              <View style={{ marginTop: 10, gap: 8 }}>
                <View style={styles.rankGrid}>
                  <View
                    style={[
                      styles.rankBox,
                      { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                    ]}
                  >
                    <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 20, color: colors.tealDark }}>
                      {latestTest.nationalRank ? `#${latestTest.nationalRank}` : "—"}
                    </Text>
                    <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.textSecondary }}>
                      All-India Rank
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.rankBox,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.displayExtraBold,
                        fontSize: 20,
                        color: latestTest.score < 50 ? colors.warning : colors.text,
                      }}
                    >
                      {Math.round(latestTest.score)}/{Math.round(latestTest.maxScore)}
                    </Text>
                    <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.textMuted }}>
                      Exam Score
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.rankBox,
                      { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                    ]}
                  >
                    <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 20, color: colors.text }}>
                      {latestTest.percentile !== null ? `${latestTest.percentile}%` : "—"}
                    </Text>
                    <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.textMuted }}>
                      Percentile
                    </Text>
                  </View>
                </View>

                <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textMuted }}>
                  {latestTest.testTitle} · Submitted {formatDateShort(latestTest.submittedAt)}
                </Text>

                {latestTest.score < 50 ? (
                  <View
                    style={[
                      styles.guidanceRow,
                      { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                    ]}
                  >
                    <AlertCircle size={15} color={colors.warning} />
                    <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.text, flex: 1 }}>
                      Score below 50/100 — 1:1 teacher mentorship is recommended on GYAVU.
                    </Text>
                  </View>
                ) : null}
              </View>
            ) : (
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 12.5,
                  color: colors.textMuted,
                  marginTop: 8,
                }}
              >
                No Sunday 12 PM All-India Live Test attempted yet. Ranks update automatically right after submission.
              </Text>
            )}
          </SoundPressable>

          {/* Quick Tabs to Reports & Test Ranks */}
          <View style={styles.quickRow}>
            <SoundPressable
              onPress={() => router.push("/(parent)/reports" as Href)}
              style={[
                styles.quickCard,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <BarChart3 size={20} color={colors.tealDark} />
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 14.5, color: colors.text, marginTop: 6 }}>
                Weekly Reports
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textSecondary }}>
                PCMB chapters, cards & share
              </Text>
            </SoundPressable>

            <SoundPressable
              onPress={() => router.push("/(parent)/tests" as Href)}
              style={[
                styles.quickCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Award size={20} color={colors.tealDark} />
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 14.5, color: colors.text, marginTop: 6 }}>
                Test Ranks History
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted }}>
                {snapshot?.testAttempts.length ?? 0} Sunday exam(s) logged
              </Text>
            </SoundPressable>
          </View>

          {/* Subject Mastery Snapshot */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text, marginBottom: 12 }]}>
              PCMB Subject Readiness
            </Text>
            <SubjectBreakdownBars
              items={(snapshot?.subjectBreakdownMonth ?? []).map((s) => ({
                subject: s.subject,
                percent: s.masteryPercent,
                subtitle: `${s.chaptersCount} chapter${s.chaptersCount === 1 ? "" : "s"} studied in last 30 days`,
              }))}
            />
          </View>
        </>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  privacyBanner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryBtn: {
    marginTop: 16,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  childHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  childAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
  },
  childAvatarFallback: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  nameBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  readOnlyTag: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  heroSplit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  heroStatsCol: {
    flex: 1,
    gap: 8,
  },
  statTile: {
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  cardTitle: {
    fontSize: 15.5,
  },
  rankGrid: {
    flexDirection: "row",
    gap: 8,
  },
  rankBox: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  guidanceRow: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  quickRow: {
    flexDirection: "row",
    gap: 10,
  },
  quickCard: {
    flex: 1,
    borderRadius: 15,
    borderWidth: 1,
    padding: 14,
    gap: 3,
  },
});
