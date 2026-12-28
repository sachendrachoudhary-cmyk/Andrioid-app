import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  IndianRupee,
  Mail,
  Phone,
  Search,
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
  fetchTeacherWorkspaceData,
  formatDateTimeShort,
  formatInr,
  type TeacherPaidStudent,
} from "./_layout";

type FilterKey = "all" | "scheduled" | "unscheduled" | "village";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "ST";
}

export default function TeacherPaidStudentsScreen() {
  const { user } = useAuth();
  const { colors, fonts } = useTheme();
  const router = useRouter();

  const [students, setStudents] = useState<TeacherPaidStudent[]>([]);
  const [totalHours, setTotalHours] = useState(0);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [selected, setSelected] = useState<TeacherPaidStudent | null>(null);

  const loadStudents = useCallback(
    async (isRefresh = false) => {
      if (!user) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const res = await fetchTeacherWorkspaceData(user);
        setStudents(res.paidStudents);
        setTotalHours(res.totalHours);
        setTotalEarnings(res.totalEarnings);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useFocusEffect(
    useCallback(() => {
      loadStudents(false);
    }, [loadStudents])
  );

  const filteredStudents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return students.filter((s) => {
      if (filter === "scheduled" && !s.scheduledAt) return false;
      if (filter === "unscheduled" && Boolean(s.scheduledAt)) return false;
      if (filter === "village" && !s.isVillageStudent) return false;
      if (!q) return true;
      return (
        s.studentName.toLowerCase().includes(q) ||
        s.targetExam.toLowerCase().includes(q) ||
        s.classLevel.toLowerCase().includes(q) ||
        s.studentEmail.toLowerCase().includes(q)
      );
    });
  }, [filter, search, students]);

  const handleScheduleForStudent = (student: TeacherPaidStudent) => {
    playSound("success");
    setSelected(null);
    router.push({
      pathname: "/(teacher)/schedule",
      params: {
        studentId: student.studentId,
        bookingId: student.bookingId,
        studentName: student.studentName,
        studentEmail: student.studentEmail,
      },
    } as Href);
  };

  return (
    <AppShell
      title="Paid Students"
      subtitle="Confirmed 1:1 mentorship bookings linked exclusively to your account"
      navItems={TEACHER_NAV_ITEMS}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              playSound("tap");
              loadStudents(true);
            }}
            tintColor={colors.teal}
          />
        ),
      }}
    >
      {/* Summary Strip */}
      <View
        style={[
          styles.summaryRow,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
            {students.length}
          </Text>
          <Text style={[styles.summaryLabel, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
            Paid Bookings
          </Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { fontFamily: fonts.displayExtraBold, color: colors.text }]}>
            {totalHours}h
          </Text>
          <Text style={[styles.summaryLabel, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
            Hours Booked
          </Text>
        </View>
        <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryNum, { fontFamily: fonts.displayExtraBold, color: colors.tealDark }]}>
            {formatInr(totalEarnings)}
          </Text>
          <Text style={[styles.summaryLabel, { fontFamily: fonts.bodyMedium, color: colors.textMuted }]}>
            Verified Paid
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.inputBg, borderColor: colors.border },
        ]}
      >
        <Search size={17} color={colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search student name, exam (JEE/NEET), or class..."
          placeholderTextColor={colors.placeholder}
          style={[
            styles.searchInput,
            { fontFamily: fonts.bodyRegular, color: colors.text },
          ]}
        />
        {search.length > 0 ? (
          <SoundPressable onPress={() => setSearch("")}>
            <X size={16} color={colors.textMuted} />
          </SoundPressable>
        ) : null}
      </View>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {(
          [
            { key: "all", label: "All Paid" },
            { key: "scheduled", label: "Scheduled" },
            { key: "unscheduled", label: "Needs Slot" },
            { key: "village", label: "Village Scholars" },
          ] as Array<{ key: FilterKey; label: string }>
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <SoundPressable
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? colors.tealSoft : colors.surface,
                  borderColor: active ? colors.tealBorder : colors.border,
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
                {tab.label}
              </Text>
            </SoundPressable>
          );
        })}
      </ScrollView>

      {/* Roster List */}
      {loading && students.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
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
            Loading paid students…
          </Text>
        </View>
      ) : filteredStudents.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.emptyIcon, { backgroundColor: colors.tealSoft }]}>
            <Users size={22} color={colors.tealDark} />
          </View>
          <Text
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 15,
              color: colors.text,
              marginTop: 10,
            }}
          >
            {students.length === 0 ? "No Paid Students Connected Yet" : "No Students Match Filter"}
          </Text>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12.5,
              color: colors.textMuted,
              textAlign: "center",
              marginTop: 4,
              lineHeight: 18,
            }}
          >
            {students.length === 0
              ? "When students complete a ₹700/hr 1:1 mentorship booking with you, their profile, Sunday test score, and hours appear here automatically."
              : "Try clearing your search or switching filter tabs."}
          </Text>
        </View>
      ) : (
        <View style={{ gap: 11 }}>
          {filteredStudents.map((s) => {
            const needsFocus = s.recentTestScore !== null && s.recentTestScore < 50;
            return (
              <SoundPressable
                key={s.bookingId}
                onPress={() => setSelected(s)}
                style={[
                  styles.studentCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.studentTop}>
                  {s.studentAvatar ? (
                    <Image source={{ uri: s.studentAvatar }} style={styles.avatar} />
                  ) : (
                    <View
                      style={[
                        styles.avatarFallback,
                        { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.displayBold,
                          fontSize: 14,
                          color: colors.tealDark,
                        }}
                      >
                        {initials(s.studentName)}
                      </Text>
                    </View>
                  )}

                  <View style={{ flex: 1 }}>
                    <View style={styles.nameRow}>
                      <Text
                        numberOfLines={1}
                        style={{
                          fontFamily: fonts.displayBold,
                          fontSize: 15,
                          color: colors.text,
                          flex: 1,
                        }}
                      >
                        {s.studentName}
                      </Text>
                      <View
                        style={[
                          styles.paidPill,
                          { backgroundColor: colors.successSoft, borderColor: colors.success },
                        ]}
                      >
                        <CheckCircle2 size={11} color={colors.success} />
                        <Text
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 10.5,
                            color: colors.success,
                          }}
                        >
                          PAID
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={{
                        fontFamily: fonts.bodyMedium,
                        fontSize: 12,
                        color: colors.textMuted,
                        marginTop: 2,
                      }}
                    >
                      Class {s.classLevel} · {s.targetExam}
                      {s.isVillageStudent ? " · Village Scholar" : ""}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.metaGrid,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.metaCell}>
                    <Text style={[styles.metaLabel, { fontFamily: fonts.bodyRegular, color: colors.textMuted }]}>
                      Hours & Paid
                    </Text>
                    <Text style={[styles.metaValue, { fontFamily: fonts.displayBold, color: colors.text }]}>
                      {s.hoursPurchased}h · {formatInr(s.finalAmount)}
                    </Text>
                  </View>

                  <View style={styles.metaCell}>
                    <Text style={[styles.metaLabel, { fontFamily: fonts.bodyRegular, color: colors.textMuted }]}>
                      Last Sunday Test
                    </Text>
                    <Text
                      style={[
                        styles.metaValue,
                        {
                          fontFamily: fonts.displayBold,
                          color: needsFocus
                            ? colors.warning
                            : s.recentTestScore !== null
                              ? colors.tealDark
                              : colors.textMuted,
                        },
                      ]}
                    >
                      {s.recentTestScore !== null ? `${Math.round(s.recentTestScore)} / 100` : "Pending"}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardBottomRow}>
                  <View style={styles.scheduleStatus}>
                    <Clock size={13} color={s.scheduledAt ? colors.tealDark : colors.warning} />
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: fonts.bodyMedium,
                        fontSize: 12,
                        color: s.scheduledAt ? colors.textSecondary : colors.warning,
                        flex: 1,
                      }}
                    >
                      {s.scheduledAt
                        ? `Slot: ${formatDateTimeShort(s.scheduledAt)}`
                        : "Tap to schedule 1:1 slot"}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 12,
                      color: colors.tealDark,
                    }}
                  >
                    Details →
                  </Text>
                </View>
              </SoundPressable>
            );
          })}
        </View>
      )}

      {/* Individual Student Detail Sheet */}
      <Modal
        visible={Boolean(selected)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalWrap}>
          <Pressable
            style={[styles.backdrop, { backgroundColor: colors.overlay }]}
            onPress={() => setSelected(null)}
          />
          {selected ? (
            <View
              style={[
                styles.detailSheet,
                { backgroundColor: colors.surface, borderTopColor: colors.border },
              ]}
            >
              <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: fonts.displayBold, fontSize: 17, color: colors.text }}>
                    {selected.studentName}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyMedium,
                      fontSize: 12.5,
                      color: colors.textMuted,
                      marginTop: 2,
                    }}
                  >
                    Class {selected.classLevel} · {selected.targetExam}
                  </Text>
                </View>
                <SoundPressable
                  onPress={() => setSelected(null)}
                  style={[
                    styles.closeCircle,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <X size={18} color={colors.text} />
                </SoundPressable>
              </View>

              <ScrollView
                style={{ maxHeight: 460 }}
                contentContainerStyle={{ padding: 16, gap: 12 }}
                showsVerticalScrollIndicator={false}
              >
                {/* Payment & Package Summary */}
                <View
                  style={[
                    styles.detailBlock,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 13,
                      color: colors.text,
                      marginBottom: 8,
                    }}
                  >
                    Confirmed Mentorship Package
                  </Text>
                  <View style={styles.detailRow}>
                    <Clock size={14} color={colors.tealDark} />
                    <Text style={[styles.detailText, { fontFamily: fonts.bodyMedium, color: colors.textSecondary }]}>
                      {selected.hoursPurchased} hour(s) purchased at {formatInr(selected.ratePerHour)}/hr
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <IndianRupee size={14} color={colors.success} />
                    <Text style={[styles.detailText, { fontFamily: fonts.bodyMedium, color: colors.textSecondary }]}>
                      Amount paid: {formatInr(selected.finalAmount)} ({selected.paymentStatus.toUpperCase()})
                      {selected.discountCode ? ` · Code ${selected.discountCode}` : ""}
                    </Text>
                  </View>
                  {selected.studentEmail ? (
                    <View style={styles.detailRow}>
                      <Mail size={14} color={colors.textMuted} />
                      <Text style={[styles.detailText, { fontFamily: fonts.bodyRegular, color: colors.textMuted }]}>
                        {selected.studentEmail}
                      </Text>
                    </View>
                  ) : null}
                  {selected.studentPhone ? (
                    <View style={styles.detailRow}>
                      <Phone size={14} color={colors.textMuted} />
                      <Text style={[styles.detailText, { fontFamily: fonts.bodyRegular, color: colors.textMuted }]}>
                        {selected.studentPhone}
                      </Text>
                    </View>
                  ) : null}
                </View>

                {/* Learning Needs & Recent Sunday Test */}
                <View
                  style={[
                    styles.detailBlock,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 13,
                      color: colors.text,
                      marginBottom: 8,
                    }}
                  >
                    Academic Snapshot & Learning Needs
                  </Text>

                  <View style={styles.detailRow}>
                    <Award size={15} color={colors.tealDark} />
                    <Text style={[styles.detailText, { fontFamily: fonts.bodySemiBold, color: colors.text }]}>
                      {selected.recentTestScore !== null
                        ? `Latest Sunday Test: ${Math.round(selected.recentTestScore)}/100${
                            selected.recentTestRank ? ` · AIR #${selected.recentTestRank}` : ""
                          }${
                            selected.recentTestPercentile !== null
                              ? ` (${selected.recentTestPercentile}%ile)`
                              : ""
                          }`
                        : "No Sunday All-India Test submitted yet"}
                    </Text>
                  </View>

                  {selected.recentTestScore !== null && selected.recentTestScore < 50 ? (
                    <View
                      style={[
                        styles.alertNote,
                        { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                      ]}
                    >
                      <AlertCircle size={15} color={colors.warning} />
                      <Text
                        style={{
                          fontFamily: fonts.bodyMedium,
                          fontSize: 12,
                          color: colors.text,
                          flex: 1,
                        }}
                      >
                        Scored below 50/100 — prioritize core NCERT concepts and problem-solving drills.
                      </Text>
                    </View>
                  ) : null}

                  <View style={[styles.detailRow, { alignItems: "flex-start", marginTop: 6 }]}>
                    <BookOpen size={15} color={colors.tealDark} style={{ marginTop: 2 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.text }}>
                        Recent Chapters Studied
                      </Text>
                      {selected.recentChaptersStudied.length > 0 ? (
                        <View style={styles.chapterChips}>
                          {selected.recentChaptersStudied.map((ch) => (
                            <View
                              key={ch}
                              style={[
                                styles.chapterPill,
                                { backgroundColor: colors.surface, borderColor: colors.border },
                              ]}
                            >
                              <Text
                                style={{
                                  fontFamily: fonts.bodyRegular,
                                  fontSize: 11.5,
                                  color: colors.textSecondary,
                                }}
                              >
                                {ch}
                              </Text>
                            </View>
                          ))}
                        </View>
                      ) : (
                        <Text
                          style={{
                            fontFamily: fonts.bodyRegular,
                            fontSize: 12,
                            color: colors.textMuted,
                            marginTop: 2,
                          }}
                        >
                          Student has not logged chapter activity this week yet.
                        </Text>
                      )}
                    </View>
                  </View>
                </View>

                {/* Current Scheduled Meeting */}
                {selected.scheduledAt ? (
                  <View
                    style={[
                      styles.detailBlock,
                      { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                    ]}
                  >
                    <View style={styles.detailRow}>
                      <Calendar size={15} color={colors.tealDark} />
                      <Text style={{ fontFamily: fonts.displayBold, fontSize: 13, color: colors.text }}>
                        Current Session: {formatDateTimeShort(selected.scheduledAt)}
                      </Text>
                    </View>
                    {selected.meetLink ? (
                      <SoundPressable
                        onPress={() => {
                          playSound("success");
                          Linking.openURL(selected.meetLink!).catch(() => {});
                        }}
                        style={[styles.inlineMeetBtn, { backgroundColor: colors.surface, borderColor: colors.tealBorder }]}
                      >
                        <Video size={14} color={colors.tealDark} />
                        <Text
                          numberOfLines={1}
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 12,
                            color: colors.tealDark,
                            flex: 1,
                          }}
                        >
                          {selected.meetLink}
                        </Text>
                        <ExternalLink size={13} color={colors.tealDark} />
                      </SoundPressable>
                    ) : null}
                  </View>
                ) : null}

                {/* Primary CTA: Schedule / Update Meeting */}
                <SoundPressable
                  onPress={() => handleScheduleForStudent(selected)}
                  style={[styles.primaryCta, { backgroundColor: colors.teal }]}
                >
                  <Video size={17} color={colors.white} />
                  <Text style={{ fontFamily: fonts.displayBold, fontSize: 14.5, color: colors.white }}>
                    {selected.scheduledAt ? "Update Meeting & Meet Link" : "Schedule Meeting & Meet Link"}
                  </Text>
                </SoundPressable>
              </ScrollView>
            </View>
          ) : null}
        </View>
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  summaryRow: {
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryNum: {
    fontSize: 18,
  },
  summaryLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  summaryDivider: {
    width: 1,
    height: 30,
  },
  searchBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13.5,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },
  emptyIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  studentCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  studentTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  paidPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  metaGrid: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    flexDirection: "row",
    gap: 12,
  },
  metaCell: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 11,
  },
  metaValue: {
    fontSize: 13.5,
    marginTop: 2,
  },
  cardBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  scheduleStatus: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  modalWrap: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  detailSheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    paddingBottom: 22,
  },
  sheetHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  closeCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  detailBlock: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  detailText: {
    fontSize: 12.5,
    flex: 1,
  },
  alertNote: {
    marginTop: 4,
    borderRadius: 10,
    borderWidth: 1,
    padding: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  chapterChips: {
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
  inlineMeetBtn: {
    marginTop: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  primaryCta: {
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
});
