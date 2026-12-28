import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Layers,
  Search,
  Video,
  Volume2,
  X,
  ZoomIn,
} from "lucide-react-native";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { playSound } from "@/lib/sound";
import { dispatchUserNotification } from "@/lib/notifications";
import { formatBytes, useOfflineLibrary } from "@/lib/offline";
import { speakShortText, stopAllSpeech } from "@/lib/voice";
import {
  EXAM_NAMES,
  getPyqYears,
  PYQ_CATALOG,
  SUBJECTS,
  type ClassLevel,
  type Difficulty,
  type ExamName,
  type PyqItem,
  type Subject,
} from "@/data";

const PAGE_SIZE = 20;
const DIFFICULTIES: Array<Difficulty | "All"> = ["All", "Easy", "Medium", "Hard"];
const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

async function recordPyqActivity(userId: string | undefined, subject: string, chapterName: string) {
  if (!userId) return;
  const nowIso = new Date().toISOString();
  try {
    const key = `gyavu_student_activity_${userId}`;
    const raw = await AsyncStorage.getItem(key);
    const list: Array<{ subject: string; chapter_name: string; opened_at: string }> = raw
      ? JSON.parse(raw)
      : [];
    await AsyncStorage.setItem(
      key,
      JSON.stringify([
        { subject, chapter_name: chapterName, opened_at: nowIso },
        ...list,
      ].slice(0, 160))
    );
  } catch {
    // ignore storage error
  }

  if (isSupabaseConfigured) {
    await supabase
      .from("student_material_activity")
      .insert({
        student_id: userId,
        material_id: null,
        subject,
        chapter_name: chapterName,
        opened_at: nowIso,
      })
      .then(() => {}, () => {});
  }
}

export default function StudentPyqScreen() {
  const { colors, fonts } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const {
    items: offlineItems,
    downloadingIds,
    download,
    open: openOffline,
    isOffline,
  } = useOfflineLibrary();

  const [remotePyqs, setRemotePyqs] = useState<PyqItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [examFilter, setExamFilter] = useState<ExamName | "All">("All");
  const [subjectFilter, setSubjectFilter] = useState<Subject | "All">("All");
  const [yearFilter, setYearFilter] = useState<number | "All">("All");
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | "All">("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});
  const [pickedOptions, setPickedOptions] = useState<Record<string, number>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [zoomDiagram, setZoomDiagram] = useState<{ uri: string; title: string } | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      stopAllSpeech();
    };
  }, []);

  const fetchLivePyqs = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const { data, error } = await supabase
        .from("pyqs")
        .select("*")
        .eq("is_verified", true)
        .order("exam_year", { ascending: false })
        .limit(400);

      if (!error && Array.isArray(data)) {
        const mapped: PyqItem[] = data.map((row) => ({
          id: String(row.id),
          subject: (row.subject as Subject) || "Physics",
          class_level: (row.class_level as ClassLevel) || "12",
          exam_name: (row.exam_name as ExamName) || "JEE Main",
          exam_year: Number(row.exam_year ?? 2025),
          difficulty: (row.difficulty as Difficulty) || "Medium",
          chapter_name: String(row.chapter_name ?? ""),
          question_text: String(row.question_text ?? ""),
          options: Array.isArray(row.options) ? (row.options as string[]) : [],
          correct_option_index: Number(row.correct_option_index ?? 0),
          solution_text: String(row.solution_text ?? ""),
          pdf_url: String(row.pdf_url ?? ""),
          image_url: String(row.image_url ?? ""),
          video_url: String(row.video_url ?? ""),
          cloudinary_public_id: String(row.cloudinary_public_id ?? ""),
          is_verified: true,
        }));
        setRemotePyqs(mapped);
      }
    } catch {
      // fall back cleanly to verified catalog
    }
  }, []);

  useEffect(() => {
    fetchLivePyqs();
  }, [fetchLivePyqs]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchLivePyqs();
    setRefreshing(false);
  }, [fetchLivePyqs]);

  const allPyqs = useMemo(() => {
    if (remotePyqs.length === 0) return PYQ_CATALOG;
    const seen = new Set<string>();
    const merged: PyqItem[] = [];
    for (const item of [...remotePyqs, ...PYQ_CATALOG]) {
      const k = `${item.exam_name}|${item.exam_year}|${item.question_text.slice(0, 60)}`;
      if (seen.has(k)) continue;
      seen.add(k);
      merged.push(item);
    }
    return merged;
  }, [remotePyqs]);

  const availableYears = useMemo(() => {
    const set = new Set<number>(getPyqYears());
    for (const p of remotePyqs) set.add(p.exam_year);
    return Array.from(set).sort((a, b) => b - a);
  }, [remotePyqs]);

  const filteredPyqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allPyqs.filter((item) => {
      if (examFilter !== "All" && item.exam_name !== examFilter) return false;
      if (subjectFilter !== "All" && item.subject !== subjectFilter) return false;
      if (yearFilter !== "All" && item.exam_year !== yearFilter) return false;
      if (difficultyFilter !== "All" && item.difficulty !== difficultyFilter) return false;
      if (q) {
        const hay =
          `${item.question_text} ${item.chapter_name} ${item.exam_name} ${item.subject} ${item.exam_year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allPyqs, examFilter, subjectFilter, yearFilter, difficultyFilter, searchQuery]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [examFilter, subjectFilter, yearFilter, difficultyFilter, searchQuery]);

  const pagedPyqs = useMemo(
    () => filteredPyqs.slice(0, visibleCount),
    [filteredPyqs, visibleCount]
  );

  const difficultyPalette = (diff: Difficulty) => {
    if (diff === "Easy") return { bg: colors.successSoft, fg: colors.success };
    if (diff === "Hard") return { bg: colors.dangerSoft, fg: colors.danger };
    return { bg: colors.warningSoft, fg: colors.warning };
  };

  const toggleSolution = (item: PyqItem) => {
    setExpandedSolutions((prev) => {
      const next = !prev[item.id];
      if (next) {
        recordPyqActivity(user?.id, item.subject, item.chapter_name);
      }
      return { ...prev, [item.id]: next };
    });
  };

  const handleOptionSelect = (item: PyqItem, idx: number) => {
    if (pickedOptions[item.id] !== undefined) return;
    const isCorrect = idx === item.correct_option_index;
    playSound(isCorrect ? "success" : "alert");
    setPickedOptions((prev) => ({ ...prev, [item.id]: idx }));
    setExpandedSolutions((prev) => ({ ...prev, [item.id]: true }));
    recordPyqActivity(user?.id, item.subject, item.chapter_name);
  };

  const handleToggleReadSolution = (item: PyqItem) => {
    if (speakingId === item.id) {
      stopAllSpeech();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(item.id);
    speakShortText(`${item.exam_name} ${item.exam_year} ${item.chapter_name}. ${item.solution_text}`);
  };

  const handleOpenPdf = async (item: PyqItem) => {
    if (!item.pdf_url) return;
    recordPyqActivity(user?.id, item.subject, item.chapter_name);
    await WebBrowser.openBrowserAsync(item.pdf_url).catch(() => {});
  };

  const handleOfflinePyq = async (item: PyqItem) => {
    const existing = offlineItems.find((o) => o.id === item.id);
    if (existing) {
      playSound("tap");
      await openOffline(existing).catch(() => {});
      return;
    }
    const targetUrl = item.pdf_url || item.image_url;
    if (!targetUrl) {
      playSound("alert");
      return;
    }
    try {
      const rec = await download({
        id: item.id,
        title: `${item.exam_name}_${item.exam_year}_${item.chapter_name}`,
        subject: item.subject,
        chapter: item.chapter_name,
        resourceType: "pyq",
        remoteUrl: targetUrl,
      });
      if (user?.id) {
        await dispatchUserNotification({
          userId: user.id,
          title: "PYQ Saved Offline",
          body: `${item.exam_name} ${item.exam_year} (${item.chapter_name}) downloaded (${formatBytes(
            rec.sizeBytes
          )}).`,
          category: "offline",
          soundKey: "success",
          metadata: { route: "/(student)/pyq" },
        }).catch(() => {});
      }
      setStatusNotice(`Saved ${item.exam_name} ${item.exam_year} paper offline.`);
    } catch {
      playSound("alert");
      setStatusNotice("Could not download file offline. You can still view it online.");
    }
  };

  const handleOpenVideo = async (item: PyqItem) => {
    if (!item.video_url) return;
    recordPyqActivity(user?.id, item.subject, item.chapter_name);
    const canOpen = await Linking.canOpenURL(item.video_url).catch(() => false);
    if (canOpen) {
      await Linking.openURL(item.video_url).catch(() => {});
    } else {
      await WebBrowser.openBrowserAsync(item.video_url).catch(() => {});
    }
  };

  const goToFlashcardsOrCheatSheet = (item: PyqItem, mode: "flashcards" | "cheatsheet") => {
    stopAllSpeech();
    setSpeakingId(null);
    recordPyqActivity(user?.id, item.subject, item.chapter_name);
    const title = `${item.exam_name} ${item.exam_year}: ${item.chapter_name}`;
    router.push(
      `/(student)/flashcards?materialId=${encodeURIComponent(
        item.id
      )}&mode=${mode}&title=${encodeURIComponent(title)}&subject=${encodeURIComponent(
        item.subject
      )}&chapter=${encodeURIComponent(item.chapter_name)}` as Href
    );
  };

  const hasFilters =
    examFilter !== "All" ||
    subjectFilter !== "All" ||
    yearFilter !== "All" ||
    difficultyFilter !== "All" ||
    Boolean(searchQuery.trim());

  const resetFilters = () => {
    setExamFilter("All");
    setSubjectFilter("All");
    setYearFilter("All");
    setDifficultyFilter("All");
    setSearchQuery("");
  };

  const renderHeader = () => (
    <View style={styles.headerWrap}>
      <View>
        <Text
          style={{
            fontFamily: fonts.displayExtraBold,
            fontSize: 22,
            color: colors.text,
            letterSpacing: -0.4,
          }}
        >
          PYQ Vault (2015–2026)
        </Text>
        <Text
          style={{
            fontFamily: fonts.bodyRegular,
            fontSize: 12.5,
            color: colors.textMuted,
            marginTop: 2,
          }}
        >
          Class 11–12, JEE Main & Adv, NEET, IISER, NEST & BSc-MSc Dual
        </Text>
      </View>

      {/* Search */}
      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Search size={17} color={colors.textMuted} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search PYQs by keyword, chapter, exam, or year..."
          placeholderTextColor={colors.placeholder}
          style={[styles.searchInput, { color: colors.text, fontFamily: fonts.bodyRegular }]}
        />
        {searchQuery ? (
          <SoundPressable onPress={() => setSearchQuery("")} style={{ padding: 4 }}>
            <X size={16} color={colors.textMuted} />
          </SoundPressable>
        ) : null}
      </View>

      {/* Exam Filter Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {(["All", ...EXAM_NAMES] as const).map((ex) => {
          const active = examFilter === ex;
          return (
            <SoundPressable
              key={ex}
              onPress={() => setExamFilter(ex)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? colors.teal : colors.surface,
                  borderColor: active ? colors.teal : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: active ? fonts.bodySemiBold : fonts.bodyMedium,
                  fontSize: 12,
                  color: active ? colors.white : colors.textSecondary,
                }}
              >
                {ex === "All" ? "All Exams" : ex}
              </Text>
            </SoundPressable>
          );
        })}
      </ScrollView>

      {/* Subject & Difficulty Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {(["All", ...SUBJECTS] as const).map((subj) => {
          const active = subjectFilter === subj;
          return (
            <SoundPressable
              key={subj}
              onPress={() => setSubjectFilter(subj)}
              style={[
                styles.subChip,
                {
                  backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
                  borderColor: active ? colors.teal : colors.border,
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
                {subj === "All" ? "All Subjects" : subj}
              </Text>
            </SoundPressable>
          );
        })}

        <View style={[styles.vDivider, { backgroundColor: colors.border }]} />

        {DIFFICULTIES.map((diff) => {
          const active = difficultyFilter === diff;
          const pal = diff !== "All" ? difficultyPalette(diff) : null;
          return (
            <SoundPressable
              key={diff}
              onPress={() => setDifficultyFilter(diff)}
              style={[
                styles.subChip,
                {
                  backgroundColor: active
                    ? pal
                      ? pal.bg
                      : colors.tealSoft
                    : colors.surface,
                  borderColor: active
                    ? pal
                      ? pal.fg
                      : colors.teal
                    : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: active ? fonts.bodySemiBold : fonts.bodyMedium,
                  fontSize: 12,
                  color: active
                    ? pal
                      ? pal.fg
                      : colors.tealDark
                    : colors.textSecondary,
                }}
              >
                {diff === "All" ? "Any Difficulty" : diff}
              </Text>
            </SoundPressable>
          );
        })}
      </ScrollView>

      {/* Year-wise Filter Strip (2026 down to 2015) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        <SoundPressable
          onPress={() => setYearFilter("All")}
          style={[
            styles.yearPill,
            {
              backgroundColor: yearFilter === "All" ? colors.tealSoft : colors.surface,
              borderColor: yearFilter === "All" ? colors.teal : colors.border,
            },
          ]}
        >
          <Text
            style={{
              fontFamily: yearFilter === "All" ? fonts.bodySemiBold : fonts.bodyMedium,
              fontSize: 11.5,
              color: yearFilter === "All" ? colors.tealDark : colors.textMuted,
            }}
          >
            All Years
          </Text>
        </SoundPressable>

        {availableYears.map((yr) => {
          const active = yearFilter === yr;
          return (
            <SoundPressable
              key={yr}
              onPress={() => setYearFilter(yr)}
              style={[
                styles.yearPill,
                {
                  backgroundColor: active ? colors.tealSoft : colors.surface,
                  borderColor: active ? colors.teal : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: active ? fonts.displayBold : fonts.bodyMedium,
                  fontSize: 11.5,
                  color: active ? colors.tealDark : colors.textSecondary,
                }}
              >
                {yr}
              </Text>
            </SoundPressable>
          );
        })}
      </ScrollView>

      {/* Result Counter & Reset */}
      <View style={styles.resultsRow}>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.textMuted }}>
          Showing {pagedPyqs.length} of {filteredPyqs.length} verified PYQs
        </Text>
        {hasFilters ? (
          <SoundPressable onPress={resetFilters}>
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.tealDark }}>
              Reset filters
            </Text>
          </SoundPressable>
        ) : null}
      </View>

      {statusNotice ? (
        <View
          style={[
            styles.noticeBanner,
            { backgroundColor: colors.successSoft, borderColor: colors.success },
          ]}
        >
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.success, flex: 1 }}>
            {statusNotice}
          </Text>
          <SoundPressable onPress={() => setStatusNotice(null)}>
            <X size={14} color={colors.success} />
          </SoundPressable>
        </View>
      ) : null}
    </View>
  );

  const renderPyqCard = ({ item }: { item: PyqItem }) => {
    const pal = difficultyPalette(item.difficulty);
    const expanded = Boolean(expandedSolutions[item.id]);
    const picked = pickedOptions[item.id];
    const downloaded = isOffline(item.id);
    const downloading = Boolean(downloadingIds[item.id]);

    return (
      <View
        style={[
          styles.pyqCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {/* Top Meta Pills */}
        <View style={styles.cardHeaderRow}>
          <View style={styles.pillsWrap}>
            <View
              style={[
                styles.pill,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text
                style={{ fontFamily: fonts.displayBold, fontSize: 11, color: colors.tealDark }}
              >
                {item.exam_name} · {item.exam_year}
              </Text>
            </View>
            <View style={[styles.pill, { backgroundColor: pal.bg, borderColor: pal.fg }]}>
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 11, color: pal.fg }}>
                {item.difficulty}
              </Text>
            </View>
            <View
              style={[
                styles.pill,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.textSecondary }}>
                {item.subject}
              </Text>
            </View>
          </View>

          {downloaded ? (
            <View
              style={[
                styles.pill,
                { backgroundColor: colors.successSoft, borderColor: colors.success },
              ]}
            >
              <CheckCircle2 size={11} color={colors.success} />
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 10.5, color: colors.success }}>
                Offline
              </Text>
            </View>
          ) : null}
        </View>

        <Text
          style={{
            fontFamily: fonts.bodySemiBold,
            fontSize: 12,
            color: colors.textMuted,
          }}
        >
          Chapter: {item.chapter_name}
        </Text>

        {/* Question Text */}
        <Text
          style={{
            fontFamily: fonts.bodySemiBold,
            fontSize: 14.5,
            color: colors.text,
            lineHeight: 21,
          }}
        >
          {item.question_text}
        </Text>

        {/* Cloudinary Diagram Preview */}
        {item.image_url ? (
          <SoundPressable
            onPress={() =>
              setZoomDiagram({
                uri: item.image_url,
                title: `${item.exam_name} ${item.exam_year} · ${item.chapter_name}`,
              })
            }
            style={[
              styles.diagramBox,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Image
              source={{ uri: item.image_url }}
              style={styles.diagramImg}
              resizeMode="contain"
            />
            <View
              style={[
                styles.zoomBadge,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <ZoomIn size={12} color={colors.text} />
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 10.5, color: colors.text }}>
                Zoom
              </Text>
            </View>
          </SoundPressable>
        ) : null}

        {/* Interactive MCQ Options when available */}
        {item.options && item.options.length > 0 ? (
          <View style={{ gap: 7 }}>
            {item.options.map((opt, idx) => {
              const answered = picked !== undefined;
              const isCorrect = idx === item.correct_option_index;
              const isWrongPick = answered && picked === idx && !isCorrect;
              const bg = !answered
                ? colors.surfaceAlt
                : isCorrect
                  ? colors.successSoft
                  : isWrongPick
                    ? colors.dangerSoft
                    : colors.surfaceAlt;
              const border = !answered
                ? colors.border
                : isCorrect
                  ? colors.success
                  : isWrongPick
                    ? colors.danger
                    : colors.border;

              return (
                <SoundPressable
                  key={`${item.id}-opt-${idx}`}
                  sound="none"
                  onPress={() => handleOptionSelect(item, idx)}
                  style={[styles.optRow, { backgroundColor: bg, borderColor: border }]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 12,
                      color:
                        answered && isCorrect
                          ? colors.success
                          : isWrongPick
                            ? colors.danger
                            : colors.textSecondary,
                      width: 22,
                    }}
                  >
                    ({OPTION_LETTERS[idx] ?? idx + 1})
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 13.5,
                      color: colors.text,
                      flex: 1,
                    }}
                  >
                    {opt}
                  </Text>
                </SoundPressable>
              );
            })}
          </View>
        ) : null}

        {/* Expandable Step-by-Step Solution Toggle */}
        <SoundPressable
          onPress={() => toggleSolution(item)}
          style={[
            styles.solutionToggle,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
          ]}
        >
          <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.tealDark }}>
            {expanded ? "Hide Step-by-Step Solution" : "View Step-by-Step Solution"}
          </Text>
          {expanded ? (
            <ChevronUp size={16} color={colors.tealDark} />
          ) : (
            <ChevronDown size={16} color={colors.tealDark} />
          )}
        </SoundPressable>

        {expanded ? (
          <View
            style={[
              styles.solutionPanel,
              { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
            ]}
          >
            <View style={styles.solutionHeadRow}>
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 13, color: colors.tealDark }}>
                Worked Solution
              </Text>
              <SoundPressable
                onPress={() => handleToggleReadSolution(item)}
                style={[
                  styles.listenPill,
                  { backgroundColor: colors.surface, borderColor: colors.tealBorder },
                ]}
              >
                <Volume2 size={13} color={colors.tealDark} />
                <Text
                  style={{ fontFamily: fonts.bodySemiBold, fontSize: 11, color: colors.tealDark }}
                >
                  {speakingId === item.id ? "Stop" : "Listen"}
                </Text>
              </SoundPressable>
            </View>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 13,
                color: colors.text,
                marginTop: 6,
                lineHeight: 19.5,
              }}
            >
              {item.solution_text}
            </Text>
          </View>
        ) : null}

        {/* Media Row: Past Paper PDF | Save Offline | Video Solution */}
        <View style={styles.mediaActionRow}>
          {item.pdf_url ? (
            <SoundPressable
              onPress={() => handleOpenPdf(item)}
              style={[
                styles.mediaBtn,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <ExternalLink size={13.5} color={colors.text} />
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text }}>
                Paper PDF
              </Text>
            </SoundPressable>
          ) : null}

          <SoundPressable
            onPress={() => handleOfflinePyq(item)}
            disabled={downloading}
            style={[
              styles.mediaBtn,
              {
                backgroundColor: downloaded ? colors.successSoft : colors.surfaceAlt,
                borderColor: downloaded ? colors.success : colors.border,
              },
            ]}
          >
            {downloading ? (
              <ActivityIndicator size="small" color={colors.teal} />
            ) : downloaded ? (
              <Check size={13.5} color={colors.success} />
            ) : (
              <Download size={13.5} color={colors.text} />
            )}
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12,
                color: downloaded ? colors.success : colors.text,
              }}
            >
              {downloaded ? "Open Offline" : "Offline"}
            </Text>
          </SoundPressable>

          {item.video_url ? (
            <SoundPressable
              onPress={() => handleOpenVideo(item)}
              style={[
                styles.mediaBtn,
                { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
              ]}
            >
              <Video size={13.5} color={colors.danger} />
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.danger }}>
                Video
              </Text>
            </SoundPressable>
          ) : null}
        </View>

        {/* Direct Flashcards & Cheat Sheet Buttons BELOW EVERY PYQ Item */}
        <View style={[styles.bridgeRow, { borderTopColor: colors.border }]}>
          <SoundPressable
            onPress={() => goToFlashcardsOrCheatSheet(item, "flashcards")}
            style={[
              styles.bridgeBtn,
              { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
            ]}
          >
            <Layers size={14} color={colors.tealDark} />
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.tealDark }}>
              Flashcards
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={() => goToFlashcardsOrCheatSheet(item, "cheatsheet")}
            style={[
              styles.bridgeBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <FileText size={14} color={colors.text} />
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text }}>
              Cheat Sheet
            </Text>
          </SoundPressable>
        </View>
      </View>
    );
  };

  return (
    <AppShell scrollable={false} padded={false}>
      <FlatList
        data={pagedPyqs}
        keyExtractor={(item) => item.id}
        renderItem={renderPyqCard}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (visibleCount < filteredPyqs.length) {
            setVisibleCount((prev) => Math.min(filteredPyqs.length, prev + PAGE_SIZE));
          }
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.teal} />
        }
        ListFooterComponent={
          visibleCount < filteredPyqs.length ? (
            <SoundPressable
              onPress={() =>
                setVisibleCount((prev) => Math.min(filteredPyqs.length, prev + PAGE_SIZE))
              }
              style={[
                styles.loadMoreBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text
                style={{ fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.tealDark }}
              >
                Load more PYQs ({filteredPyqs.length - visibleCount} remaining)
              </Text>
            </SoundPressable>
          ) : undefined
        }
        ListEmptyComponent={
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <FileText size={24} color={colors.textMuted} />
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 15,
                color: colors.text,
                marginTop: 10,
              }}
            >
              No PYQs match these filters
            </Text>
            <SoundPressable
              onPress={resetFilters}
              style={[
                styles.resetEmptyBtn,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text
                style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.tealDark }}
              >
                Reset All Filters
              </Text>
            </SoundPressable>
          </View>
        }
      />

      {/* Full-Screen Diagram Preview Modal */}
      <Modal
        visible={Boolean(zoomDiagram)}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomDiagram(null)}
      >
        <SafeAreaView
          style={[styles.zoomOverlay, { backgroundColor: colors.overlay }]}
          edges={["top", "bottom", "left", "right"]}
        >
          {zoomDiagram ? (
            <View
              style={[
                styles.zoomSheet,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <View style={[styles.zoomHeader, { borderBottomColor: colors.border }]}>
                <Text
                  numberOfLines={1}
                  style={{ fontFamily: fonts.displayBold, fontSize: 14.5, color: colors.text, flex: 1 }}
                >
                  {zoomDiagram.title}
                </Text>
                <SoundPressable
                  onPress={() => setZoomDiagram(null)}
                  style={[
                    styles.iconCircle,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <X size={18} color={colors.text} />
                </SoundPressable>
              </View>
              <Image
                source={{ uri: zoomDiagram.uri }}
                style={styles.zoomImage}
                resizeMode="contain"
              />
            </View>
          ) : null}
        </SafeAreaView>
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 38,
    gap: 12,
  },
  headerWrap: {
    gap: 10,
    marginBottom: 4,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 12,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
  },
  filterRow: {
    gap: 7,
    alignItems: "center",
    paddingVertical: 1,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  subChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  yearPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  vDivider: {
    width: 1,
    height: 18,
    marginHorizontal: 2,
  },
  resultsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  noticeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
  },
  pyqCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  pillsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    flex: 1,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  diagramBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
    position: "relative",
  },
  diagramImg: {
    width: "100%",
    height: 140,
  },
  zoomBadge: {
    position: "absolute",
    right: 8,
    bottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  optRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  solutionToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  solutionPanel: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
  },
  solutionHeadRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  listenPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  mediaActionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  mediaBtn: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  bridgeRow: {
    flexDirection: "row",
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  bridgeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  loadMoreBtn: {
    paddingVertical: 13,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    marginTop: 4,
  },
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 26,
    alignItems: "center",
    marginTop: 10,
  },
  resetEmptyBtn: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
  },
  zoomOverlay: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
  },
  zoomSheet: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  zoomHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  zoomImage: {
    width: "100%",
    height: 340,
    marginVertical: 12,
  },
});
