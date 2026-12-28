import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import {
  AlertCircle,
  Award,
  Calendar,
  ChevronRight,
  Link2,
  TrendingUp,
} from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { playSound } from "@/lib/sound";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { ScoreTrendChart, type TrendPoint } from "@/components/ui/AnalyticsCharts";
import {
  PARENT_NAV_ITEMS,
  fetchLinkedChildData,
  formatDateShort,
  type LinkedChildSnapshot,
} from "./_layout";

export default function ParentTestRanksScreen() {
  const { user } = useAuth();
  const { colors, fonts } = useTheme();
  const router = useRouter();

  const [snapshot, setSnapshot] = useState<LinkedChildSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadTests = useCallback(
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
      loadTests(false);
    }, [loadTests])
  );

  const attempts = snapshot?.testAttempts ?? [];

  const summary = useMemo(() => {
    if (attempts.length === 0) {
      return { bestRank: null, avgScore: 0, bestPercentile: null };
    }
    const ranks = attempts
      .map((a) => a.nationalRank)
      .filter((r): r is number => r !== null && r > 0);
    const pcts = attempts
      .map((a) => a.percentile)
      .filter((p): p is number => p !== null);
    const avgScore = Math.round(
      attempts.reduce((acc, a) => acc + a.score, 0) / attempts.length
    );
    return {
      bestRank: ranks.length > 0 ? Math.min(...ranks) : null,
      avgScore,
      bestPercentile: pcts.length > 0 ? Math.max(...pcts) : null,
    };
  }, [attempts]);

  const trendPoints = useMemo<TrendPoint[]>(() => {
    if (attempts.length === 0) return [];
    // Plot chronologically oldest -> newest
    return [...attempts]
      .reverse()
      .slice(-8)
      .map((a, idx) => ({
        label: `T${idx + 1}`,
        score: a.score,
      }));
  }, [attempts]);

  const child = snapshot?.child ?? null;

  return (
    <AppShell
      title="Sunday All-India Tests"
      subtitle="Score out of 100, national rank, percentile & performance trend"
      navItems={PARENT_NAV_ITEMS}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              playSound("tap");
              loadTests(true);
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
            Link Student Account First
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
            Add your child&apos;s student email in Parent Settings to inspect their Sunday All-India Test scores and ranks.
          </Text>
          <SoundPressable
            onPress={() => router.push("/(parent)/settings" as Href)}
            style={[styles.primaryBtn, { backgroundColor: colors.teal }]}
          >
            <Text style={{ fontFamily: fonts.displayBold, fontSize: 13.5, color: colors.white }}>
              Open Parent Settings
            </Text>
          </SoundPressable>
        </View>
      ) : (
        <>
          {/* KPI Highlights */}
          <View style={styles.kpiRow}>
            <View
              style={[
                styles.kpiBox,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text style={[styles.kpiVal, { fontFamily: fonts.displayExtraBold, color: colors.tealDark }]}>
                {summary.bestRank ? `#${summary.bestRank}` : "—"}
              </Text>
              <Text style={[styles.kpiLab, { fontFamily: fonts.bodyMedium, color: colors.textSecondary }]}>
                Best AIR
              </Text>
            </View>

            <View
              style={[
                styles.kpiBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.kpiVal, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
                {attempts.length > 0 ? `${summary.avgScore}/100` : "—"}
              </Text>
              <Text style={[styles.kpiLab, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                Avg Score
              </Text>
            </View>

            <View
              style={[
                styles.kpiBox,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.kpiVal, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
                {summary.bestPercentile !== null ? `${summary.bestPercentile}%` : "—"}
              </Text>
              <Text style={[styles.kpiLab, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
                Top %ile
              </Text>
            </View>
          </View>

          {/* Score Trend Chart */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.headerRow}>
              <TrendingUp size={17} color={colors.tealDark} />
              <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                Sunday Test Score Trend (Out of 100)
              </Text>
            </View>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
              Dashed amber line marks the 50/100 benchmark for 1:1 mentorship support.
            </Text>

            {trendPoints.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <Calendar size={20} color={colors.textMuted} />
                <Text style={{ fontFamily: fonts.displaySemiBold, fontSize: 13.5, color: colors.text, marginTop: 6 }}>
                  Awaiting First Sunday 12 PM Test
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
                  Every Sunday at 12:00 PM IST, {child.fullName} gets a personalized 100-mark All-India test built from their weekly chapters.
                </Text>
              </View>
            ) : (
              <View style={{ marginTop: 10 }}>
                <ScoreTrendChart points={trendPoints} maxScore={100} height={180} />
              </View>
            )}
          </View>

          {/* Full Chronological Test History */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.headerRow}>
              <Award size={17} color={colors.tealDark} />
              <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
                All Test Attempts ({attempts.length})
              </Text>
            </View>

            {attempts.length === 0 ? (
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 12.5,
                  color: colors.textMuted,
                  marginTop: 10,
                }}
              >
                Completed Sunday All-India Live Tests will appear here with National Rank and teacher remarks.
              </Text>
            ) : (
              <View style={{ gap: 10, marginTop: 12 }}>
                {attempts.map((attempt) => {
                  const isExpanded = expandedId === attempt.id;
                  const lowScore = attempt.score < 50;
                  const scoreColor =
                    attempt.score >= 75
                      ? colors.success
                      : attempt.score >= 50
                        ? colors.tealDark
                        : colors.warning;

                  return (
                    <SoundPressable
                      key={attempt.id}
                      onPress={() => setExpandedId(isExpanded ? null : attempt.id)}
                      style={[
                        styles.attemptCard,
                        { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                      ]}
                    >
                      <View style={styles.attemptTop}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontFamily: fonts.displayBold, fontSize: 14, color: colors.text }}>
                            {attempt.testTitle}
                          </Text>
                          <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted, marginTop: 2 }}>
                            {formatDateShort(attempt.submittedAt)}
                          </Text>
                        </View>
                        <View style={{ alignItems: "flex-end" }}>
                          <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 17, color: scoreColor }}>
                            {Math.round(attempt.score)} / {Math.round(attempt.maxScore)}
                          </Text>
                          <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 11, color: colors.textSecondary }}>
                            {attempt.nationalRank ? `AIR #${attempt.nationalRank}` : "Ranked"}
                            {attempt.percentile !== null ? ` · ${attempt.percentile}%ile` : ""}
                          </Text>
                        </View>
                      </View>

                      {lowScore ? (
                        <View
                          style={[
                            styles.warnPill,
                            { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                          ]}
                        >
                          <AlertCircle size={13} color={colors.warning} />
                          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.text, flex: 1 }}>
                            Below 50/100 — 1:1 teacher mentorship advised for weak chapters.
                          </Text>
                        </View>
                      ) : null}

                      <View style={styles.expandHintRow}>
                        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11.5, color: colors.tealDark }}>
                          {isExpanded ? "Hide chapters & remarks" : "Tap for tested chapters & remarks"}
                        </Text>
                        <ChevronRight
                          size={14}
                          color={colors.tealDark}
                          style={{ transform: [{ rotate: isExpanded ? "90deg" : "0deg" }] }}
                        />
                      </View>

                      {isExpanded ? (
                        <View style={[styles.expandedArea, { borderTopColor: colors.border }]}>
                          {attempt.personalizedChapters.length > 0 ? (
                            <View>
                              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text }}>
                                Personalized Chapters Tested
                              </Text>
                              <View style={styles.chipWrap}>
                                {attempt.personalizedChapters.map((ch) => (
                                  <View
                                    key={ch}
                                    style={[
                                      styles.chapterPill,
                                      { backgroundColor: colors.surface, borderColor: colors.border },
                                    ]}
                                  >
                                    <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textSecondary }}>
                                      {ch}
                                    </Text>
                                  </View>
                                ))}
                              </View>
                            </View>
                          ) : null}

                          <View style={{ marginTop: 8 }}>
                            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text }}>
                              Teacher / Admin Feedback
                            </Text>
                            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
                              {attempt.teacherFeedback.trim() ||
                                "Consistent Sunday attendance builds exam speed and accuracy."}
                            </Text>
                          </View>
                        </View>
                      ) : null}
                    </SoundPressable>
                  );
                })}
              </View>
            )}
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
  kpiRow: {
    flexDirection: "row",
    gap: 9,
  },
  kpiBox: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  kpiVal: {
    fontSize: 18,
  },
  kpiLab: {
    fontSize: 11,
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
  emptyBox: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    padding: 18,
    alignItems: "center",
  },
  attemptCard: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  attemptTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  warnPill: {
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  expandHintRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  expandedArea: {
    borderTopWidth: 1,
    paddingTop: 10,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  chapterPill: {
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
