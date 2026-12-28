import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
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
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import {
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  HardDrive,
  Layers,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Search,
  SkipBack,
  SkipForward,
  Square,
  Volume2,
  X,
} from "lucide-react-native";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { playSound } from "@/lib/sound";
import { dispatchUserNotification } from "@/lib/notifications";
import { formatBytes, useOfflineLibrary } from "@/lib/offline";
import { useVoiceReader, type VoiceRate } from "@/lib/voice";
import {
  EXAM_NAMES,
  getChapterBundle,
  getPracticeQuestions,
  PRACTICE_BANK,
  STUDY_MATERIALS,
  SUBJECTS,
  type ClassLevel,
  type ExamName,
  type PracticeQuestion,
  type ResourceType,
  type StudyMaterialItem,
  type Subject,
} from "@/data";

const PAGE_SIZE = 20;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const RESOURCE_FILTERS: Array<{ value: ResourceType | "All"; label: string }> = [
  { value: "All", label: "All Types" },
  { value: "ncert_pdf", label: "NCERT PDFs" },
  { value: "concept_notes", label: "Concept Notes" },
  { value: "diagram", label: "Diagrams" },
  { value: "cheat_sheet", label: "Cheat Sheets" },
  { value: "practice_set", label: "Practice Sets" },
];

const CLASS_FILTERS: Array<{ value: ClassLevel | "All"; label: string }> = [
  { value: "All", label: "All Classes" },
  { value: "11", label: "Class 11" },
  { value: "12", label: "Class 12" },
  { value: "Entrance", label: "Entrance" },
];

const EXAM_FILTERS: Array<ExamName | "All"> = [
  "All",
  ...EXAM_NAMES.filter((e) => e !== "Class 11" && e !== "Class 12"),
];

const VOICE_RATES: VoiceRate[] = [0.75, 1.0, 1.25, 1.5];
const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

function resourceLabel(type: ResourceType): string {
  switch (type) {
    case "ncert_pdf":
      return "NCERT PDF";
    case "concept_notes":
      return "Concept Notes";
    case "diagram":
      return "Diagram";
    case "cheat_sheet":
      return "Cheat Sheet";
    case "practice_set":
      return "Practice Set";
    default:
      return "Material";
  }
}

async function logMaterialActivity(params: {
  userId?: string;
  materialId?: string | null;
  subject: string;
  chapterName: string;
}) {
  if (!params.userId) return;
  const nowIso = new Date().toISOString();

  // 1. Always log to per-user local activity cache for instant Analytics & Sunday Test
  try {
    const key = `gyavu_student_activity_${params.userId}`;
    const raw = await AsyncStorage.getItem(key);
    const list: Array<{ subject: string; chapter_name: string; opened_at: string }> = raw
      ? JSON.parse(raw)
      : [];
    const next = [
      { subject: params.subject, chapter_name: params.chapterName, opened_at: nowIso },
      ...list,
    ].slice(0, 160);
    await AsyncStorage.setItem(key, JSON.stringify(next));
  } catch {
    // ignore storage error
  }

  // 2. Sync to Supabase student_material_activity (safe FK handling)
  if (isSupabaseConfigured) {
    const validUuid = params.materialId && UUID_REGEX.test(params.materialId)
      ? params.materialId
      : null;
    try {
      const { error } = await supabase.from("student_material_activity").insert({
        student_id: params.userId,
        material_id: validUuid,
        subject: params.subject,
        chapter_name: params.chapterName,
        opened_at: nowIso,
      });
      if (error && validUuid) {
        // Retry with material_id=null if local catalog row is not seeded in Supabase yet
        await supabase
          .from("student_material_activity")
          .insert({
            student_id: params.userId,
            material_id: null,
            subject: params.subject,
            chapter_name: params.chapterName,
            opened_at: nowIso,
          })
          .then(() => {}, () => {});
      }
    } catch {
      // non-blocking telemetry
    }
  }
}

export default function StudentNcertScreen() {
  const { colors, fonts } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{ subject?: string; chapter?: string }>();
  const {
    items: offlineItems,
    downloadingIds,
    totalBytes,
    download,
    open: openOffline,
    isOffline,
  } = useOfflineLibrary();

  const [remoteMaterials, setRemoteMaterials] = useState<StudyMaterialItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const [subjectFilter, setSubjectFilter] = useState<Subject | "All">("All");
  const [classFilter, setClassFilter] = useState<ClassLevel | "All">("All");
  const [examFilter, setExamFilter] = useState<ExamName | "All">("All");
  const [typeFilter, setTypeFilter] = useState<ResourceType | "All">("All");
  const [chapterFilter, setChapterFilter] = useState<string | null>(null);
  const [offlineOnly, setOfflineOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Detail + Voice Agent Modal state
  const [activeMaterial, setActiveMaterial] = useState<StudyMaterialItem | null>(null);

  // Chapter Practice MCQ Modal state
  const [practiceContext, setPracticeContext] = useState<{
    subject: Subject;
    chapterName: string;
    questions: PracticeQuestion[];
  } | null>(null);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showHint, setShowHint] = useState(false);
  const [practiceFinished, setPracticeFinished] = useState(false);

  // Honor incoming query params from Student Home Quick Resume / Recommendations
  useEffect(() => {
    if (params.subject && SUBJECTS.includes(params.subject as Subject)) {
      setSubjectFilter(params.subject as Subject);
    }
    if (params.chapter && typeof params.chapter === "string") {
      setChapterFilter(params.chapter);
    }
  }, [params.subject, params.chapter]);

  const fetchLiveMaterials = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    try {
      const { data, error } = await supabase
        .from("study_materials")
        .select("*")
        .eq("is_verified", true)
        .order("chapter_number", { ascending: true })
        .limit(400);

      if (!error && Array.isArray(data)) {
        const mapped: StudyMaterialItem[] = data.map((row) => ({
          id: String(row.id),
          slug: String(row.slug ?? row.id),
          subject: (row.subject as Subject) || "Physics",
          class_level: (row.class_level as ClassLevel) || "12",
          exam_tags: Array.isArray(row.exam_tags) ? (row.exam_tags as ExamName[]) : ["Class 12"],
          chapter_number: Number(row.chapter_number ?? 1),
          chapter_name: String(row.chapter_name ?? ""),
          resource_type: (row.resource_type as ResourceType) || "concept_notes",
          title: String(row.title ?? ""),
          summary: String(row.summary ?? ""),
          content_markdown: String(row.content_markdown ?? ""),
          pdf_url: row.pdf_url ? String(row.pdf_url) : null,
          image_url: row.image_url ? String(row.image_url) : null,
          cloudinary_public_id: row.cloudinary_public_id ? String(row.cloudinary_public_id) : null,
          exam_year: Number(row.exam_year ?? 2027),
          is_verified: true,
        }));
        setRemoteMaterials(mapped);
      }
    } catch {
      // gracefully rely on bundled verified catalog
    }
  }, []);

  useEffect(() => {
    fetchLiveMaterials();
  }, [fetchLiveMaterials]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchLiveMaterials();
    setRefreshing(false);
  }, [fetchLiveMaterials]);

  // Merge live Supabase materials with the 590+ verified catalog items
  const allMaterials = useMemo(() => {
    if (remoteMaterials.length === 0) return STUDY_MATERIALS;
    const seen = new Set<string>();
    const merged: StudyMaterialItem[] = [];
    for (const item of [...remoteMaterials, ...STUDY_MATERIALS]) {
      const key = item.slug || item.id;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(item);
    }
    return merged;
  }, [remoteMaterials]);

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allMaterials.filter((item) => {
      if (subjectFilter !== "All" && item.subject !== subjectFilter) return false;
      if (classFilter !== "All" && item.class_level !== classFilter) return false;
      if (examFilter !== "All" && !item.exam_tags.includes(examFilter)) return false;
      if (typeFilter !== "All" && item.resource_type !== typeFilter) return false;
      if (chapterFilter && item.chapter_name !== chapterFilter) return false;
      if (offlineOnly && !isOffline(item.id)) return false;
      if (q) {
        const hay = `${item.title} ${item.chapter_name} ${item.subject} ${item.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    allMaterials,
    subjectFilter,
    classFilter,
    examFilter,
    typeFilter,
    chapterFilter,
    offlineOnly,
    isOffline,
    searchQuery,
  ]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [subjectFilter, classFilter, examFilter, typeFilter, chapterFilter, offlineOnly, searchQuery]);

  const pagedMaterials = useMemo(
    () => filteredMaterials.slice(0, visibleCount),
    [filteredMaterials, visibleCount]
  );

  // Build readable text for active material's Voice Agent
  const activeReadableText = useMemo(() => {
    if (!activeMaterial) return "";
    const bundle = getChapterBundle(activeMaterial.subject, activeMaterial.chapter_name);
    const parts: string[] = [
      `${activeMaterial.title}.`,
      `${activeMaterial.subject}, Class ${activeMaterial.class_level}, Chapter ${activeMaterial.chapter_number}: ${activeMaterial.chapter_name}.`,
      activeMaterial.summary,
      activeMaterial.content_markdown,
    ];
    if (bundle.cheatSheet?.formulas?.length) {
      parts.push("Key Formulas:");
      for (const f of bundle.cheatSheet.formulas.slice(0, 6)) {
        parts.push(`${f.name}: ${f.expression}. ${f.note ?? ""}`);
      }
    }
    if (bundle.cheatSheet?.key_points?.length) {
      parts.push("High-Yield Takeaways:");
      for (const kp of bundle.cheatSheet.key_points.slice(0, 5)) {
        parts.push(kp);
      }
    }
    return parts.filter(Boolean).join("\n");
  }, [activeMaterial]);

  const voice = useVoiceReader(activeReadableText);

  const openMaterialDetail = (item: StudyMaterialItem) => {
    setActiveMaterial(item);
    logMaterialActivity({
      userId: user?.id,
      materialId: item.id,
      subject: item.subject,
      chapterName: item.chapter_name,
    });
  };

  const closeMaterialDetail = () => {
    voice.stop();
    setActiveMaterial(null);
  };

  const resolveDownloadUrl = (item: StudyMaterialItem): { url: string | null; resType: "ncert_pdf" | "diagram" | "concept_notes" | "cheat_sheet" } => {
    if (item.pdf_url) {
      return {
        url: item.pdf_url,
        resType: item.resource_type === "cheat_sheet" ? "cheat_sheet" : "ncert_pdf",
      };
    }
    const bundle = getChapterBundle(item.subject, item.chapter_name);
    if (bundle.ncertPdf?.pdf_url) {
      return { url: bundle.ncertPdf.pdf_url, resType: "ncert_pdf" };
    }
    if (item.image_url) {
      return { url: item.image_url, resType: "diagram" };
    }
    return { url: null, resType: "concept_notes" };
  };

  const handleOfflineAction = async (item: StudyMaterialItem) => {
    const existing = offlineItems.find((o) => o.id === item.id);
    if (existing) {
      playSound("tap");
      try {
        await openOffline(existing);
      } catch {
        setStatusNotice("Offline file could not be opened on this platform.");
      }
      return;
    }

    const { url, resType } = resolveDownloadUrl(item);
    if (!url) {
      playSound("alert");
      setStatusNotice("No downloadable PDF or diagram URL attached to this material.");
      return;
    }

    try {
      const rec = await download({
        id: item.id,
        title: item.title,
        subject: item.subject,
        chapter: item.chapter_name,
        resourceType: resType,
        remoteUrl: url,
      });
      logMaterialActivity({
        userId: user?.id,
        materialId: item.id,
        subject: item.subject,
        chapterName: item.chapter_name,
      });
      if (user?.id) {
        await dispatchUserNotification({
          userId: user.id,
          title: "Saved for Offline Study",
          body: `${item.title} (${formatBytes(rec.sizeBytes)}) is ready offline anytime.`,
          category: "offline",
          soundKey: "success",
          metadata: { route: "/(student)/ncert" },
        }).catch(() => {});
      }
      setStatusNotice(`Downloaded "${item.chapter_name}" (${formatBytes(rec.sizeBytes)}) for offline access.`);
    } catch {
      playSound("alert");
      setStatusNotice("Offline download failed. Check network connection and try again.");
    }
  };

  const handleOpenPdf = async (item: StudyMaterialItem) => {
    const { url } = resolveDownloadUrl(item);
    if (!url) {
      playSound("alert");
      return;
    }
    logMaterialActivity({
      userId: user?.id,
      materialId: item.id,
      subject: item.subject,
      chapterName: item.chapter_name,
    });
    await WebBrowser.openBrowserAsync(url).catch(() => {});
  };

  const goToFlashcardsOrCheatSheet = (
    item: StudyMaterialItem,
    mode: "flashcards" | "cheatsheet"
  ) => {
    voice.stop();
    setActiveMaterial(null);
    logMaterialActivity({
      userId: user?.id,
      materialId: item.id,
      subject: item.subject,
      chapterName: item.chapter_name,
    });
    const url = `/(student)/flashcards?materialId=${encodeURIComponent(
      item.id
    )}&mode=${mode}&title=${encodeURIComponent(item.title)}&subject=${encodeURIComponent(
      item.subject
    )}&chapter=${encodeURIComponent(item.chapter_name)}`;
    router.push(url as Href);
  };

  const openChapterPractice = (subject: Subject, chapterName: string) => {
    voice.stop();
    setActiveMaterial(null);
    let qs = getPracticeQuestions(subject, chapterName);
    if (qs.length === 0) {
      qs = PRACTICE_BANK.filter((q) => q.subject === subject).slice(0, 5);
    }
    setPracticeContext({ subject, chapterName, questions: qs });
    setPracticeIdx(0);
    setSelectedAnswers({});
    setShowHint(false);
    setPracticeFinished(false);
  };

  const handleSelectPracticeOption = (question: PracticeQuestion, optionIndex: number) => {
    if (selectedAnswers[question.id] !== undefined) return;
    const isCorrect = optionIndex === question.correct_index;
    playSound(isCorrect ? "success" : "alert");
    setSelectedAnswers((prev) => ({ ...prev, [question.id]: optionIndex }));
  };

  const handleFinishPractice = async () => {
    if (!practiceContext) return;
    const total = practiceContext.questions.length;
    const correct = practiceContext.questions.reduce(
      (sum, q) => sum + (selectedAnswers[q.id] === q.correct_index ? 1 : 0),
      0
    );
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

    setPracticeFinished(true);
    playSound(percent >= 60 ? "success" : "notify");

    if (user?.id) {
      try {
        const key = `gyavu_practice_scores_${user.id}`;
        const raw = await AsyncStorage.getItem(key);
        const list = raw ? JSON.parse(raw) : [];
        const next = [
          {
            subject: practiceContext.subject,
            chapter_name: practiceContext.chapterName,
            correct,
            total,
            percent,
            completed_at: new Date().toISOString(),
          },
          ...list,
        ].slice(0, 100);
        await AsyncStorage.setItem(key, JSON.stringify(next));
      } catch {
        // ignore storage error
      }

      logMaterialActivity({
        userId: user.id,
        subject: practiceContext.subject,
        chapterName: practiceContext.chapterName,
      });

      await dispatchUserNotification({
        userId: user.id,
        title: `Chapter Practice: ${percent}%`,
        body: `Scored ${correct}/${total} in ${practiceContext.subject} — ${practiceContext.chapterName}.`,
        category: "practice",
        soundKey: percent >= 60 ? "success" : "notify",
        metadata: { route: "/(student)/ncert" },
      }).catch(() => {});
    }
  };

  const subjectAccent = (s: Subject): string => {
    switch (s) {
      case "Physics":
        return colors.subjectPhysics;
      case "Chemistry":
        return colors.subjectChemistry;
      case "Mathematics":
        return colors.subjectMaths;
      case "Biology":
        return colors.subjectBiology;
    }
  };

  const hasFilters =
    subjectFilter !== "All" ||
    classFilter !== "All" ||
    examFilter !== "All" ||
    typeFilter !== "All" ||
    Boolean(chapterFilter) ||
    offlineOnly ||
    Boolean(searchQuery.trim());

  const resetAllFilters = () => {
    setSubjectFilter("All");
    setClassFilter("All");
    setExamFilter("All");
    setTypeFilter("All");
    setChapterFilter(null);
    setOfflineOnly(false);
    setSearchQuery("");
  };

  const renderListHeader = () => (
    <View style={styles.headerWrap}>
      <View style={styles.headingRow}>
        <View style={styles.flexOne}>
          <Text
            style={{
              fontFamily: fonts.displayExtraBold,
              fontSize: 22,
              color: colors.text,
              letterSpacing: -0.4,
            }}
          >
            NCERT & Study Hub
          </Text>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12.5,
              color: colors.textMuted,
              marginTop: 2,
            }}
          >
            Class 11 & 12 PCMB · Concept Notes, PDFs, Diagrams, Voice & MCQs
          </Text>
        </View>
        <SoundPressable
          onPress={() => setOfflineOnly((prev) => !prev)}
          style={[
            styles.offlineTogglePill,
            {
              backgroundColor: offlineOnly ? colors.teal : colors.surface,
              borderColor: offlineOnly ? colors.teal : colors.border,
            },
          ]}
        >
          <HardDrive size={13} color={offlineOnly ? colors.white : colors.tealDark} />
          <Text
            style={{
              fontFamily: fonts.bodySemiBold,
              fontSize: 11.5,
              color: offlineOnly ? colors.white : colors.text,
            }}
          >
            Offline ({offlineItems.length})
          </Text>
        </SoundPressable>
      </View>

      {/* Search Bar */}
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
          placeholder="Search chapter, formula, or topic (e.g. Electrostatics)..."
          placeholderTextColor={colors.placeholder}
          style={[styles.searchInput, { color: colors.text, fontFamily: fonts.bodyRegular }]}
        />
        {searchQuery ? (
          <SoundPressable onPress={() => setSearchQuery("")} style={{ padding: 4 }}>
            <X size={16} color={colors.textMuted} />
          </SoundPressable>
        ) : null}
      </View>

      {/* Subject Tabs */}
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
              onPress={() => {
                setSubjectFilter(subj);
                if (chapterFilter) setChapterFilter(null);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? colors.teal : colors.surface,
                  borderColor: active ? colors.teal : colors.border,
                },
              ]}
            >
              {subj !== "All" ? (
                <View
                  style={[
                    styles.dot,
                    { backgroundColor: active ? colors.white : subjectAccent(subj) },
                  ]}
                />
              ) : null}
              <Text
                style={{
                  fontFamily: active ? fonts.bodySemiBold : fonts.bodyMedium,
                  fontSize: 12.5,
                  color: active ? colors.white : colors.textSecondary,
                }}
              >
                {subj}
              </Text>
            </SoundPressable>
          );
        })}
      </ScrollView>

      {/* Class + Resource Type Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {CLASS_FILTERS.map((cl) => {
          const active = classFilter === cl.value;
          return (
            <SoundPressable
              key={cl.value}
              onPress={() => setClassFilter(cl.value)}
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
                {cl.label}
              </Text>
            </SoundPressable>
          );
        })}

        <View style={[styles.vDivider, { backgroundColor: colors.border }]} />

        {RESOURCE_FILTERS.map((rf) => {
          const active = typeFilter === rf.value;
          return (
            <SoundPressable
              key={rf.value}
              onPress={() => setTypeFilter(rf.value)}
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
                {rf.label}
              </Text>
            </SoundPressable>
          );
        })}
      </ScrollView>

      {/* Exam Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {EXAM_FILTERS.map((ex) => {
          const active = examFilter === ex;
          return (
            <SoundPressable
              key={ex}
              onPress={() => setExamFilter(ex)}
              style={[
                styles.subChip,
                {
                  backgroundColor: active ? colors.tealSoft : colors.surface,
                  borderColor: active ? colors.teal : colors.border,
                },
              ]}
            >
              <Text
                style={{
                  fontFamily: active ? fonts.bodySemiBold : fonts.bodyMedium,
                  fontSize: 11.5,
                  color: active ? colors.tealDark : colors.textMuted,
                }}
              >
                {ex === "All" ? "All Exams" : ex}
              </Text>
            </SoundPressable>
          );
        })}
      </ScrollView>

      {/* Active Chapter Filter & Count Row */}
      <View style={styles.resultsBar}>
        <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.textMuted }}>
          Showing {pagedMaterials.length} of {filteredMaterials.length} verified resources
          {offlineItems.length > 0 ? ` · ${formatBytes(totalBytes)} offline` : ""}
        </Text>
        {hasFilters ? (
          <SoundPressable onPress={resetAllFilters}>
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.tealDark }}>
              Reset filters
            </Text>
          </SoundPressable>
        ) : null}
      </View>

      {chapterFilter ? (
        <View
          style={[
            styles.activeChapterPill,
            { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
          ]}
        >
          <Text
            numberOfLines={1}
            style={{
              fontFamily: fonts.bodySemiBold,
              fontSize: 12,
              color: colors.tealDark,
              flex: 1,
            }}
          >
            Focused Chapter: {chapterFilter}
          </Text>
          <SoundPressable onPress={() => setChapterFilter(null)} style={{ padding: 2 }}>
            <X size={15} color={colors.tealDark} />
          </SoundPressable>
        </View>
      ) : null}

      {statusNotice ? (
        <View
          style={[
            styles.noticeBanner,
            { backgroundColor: colors.successSoft, borderColor: colors.success },
          ]}
        >
          <Text
            style={{
              fontFamily: fonts.bodyMedium,
              fontSize: 12,
              color: colors.success,
              flex: 1,
            }}
          >
            {statusNotice}
          </Text>
          <SoundPressable onPress={() => setStatusNotice(null)}>
            <X size={14} color={colors.success} />
          </SoundPressable>
        </View>
      ) : null}
    </View>
  );

  const renderMaterialCard = ({ item }: { item: StudyMaterialItem }) => {
    const downloaded = isOffline(item.id);
    const downloading = Boolean(downloadingIds[item.id]);
    const accent = subjectAccent(item.subject);

    return (
      <View
        style={[
          styles.materialCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {/* Top Meta Strip */}
        <View style={styles.cardTopMeta}>
          <View style={styles.cardMetaLeft}>
            <View
              style={[
                styles.subjectTag,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <View style={[styles.dot, { backgroundColor: accent }]} />
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 11,
                  color: colors.text,
                }}
              >
                {item.subject}
              </Text>
            </View>
            <View
              style={[
                styles.smallTag,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.textMuted }}>
                {item.class_level === "Entrance" ? "Entrance" : `Class ${item.class_level}`} · Ch{" "}
                {item.chapter_number}
              </Text>
            </View>
            <View
              style={[
                styles.smallTag,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text
                style={{ fontFamily: fonts.bodySemiBold, fontSize: 10.5, color: colors.tealDark }}
              >
                {resourceLabel(item.resource_type)}
              </Text>
            </View>
          </View>

          {downloaded ? (
            <View
              style={[
                styles.offlineBadge,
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

        {/* Title & Summary */}
        <SoundPressable onPress={() => openMaterialDetail(item)}>
          <Text
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 15.5,
              color: colors.text,
              lineHeight: 21,
            }}
          >
            {item.title}
          </Text>
          <Text
            numberOfLines={2}
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12.5,
              color: colors.textMuted,
              marginTop: 4,
              lineHeight: 18,
            }}
          >
            {item.summary}
          </Text>
        </SoundPressable>

        {/* Scientific Diagram Thumbnail when available */}
        {item.image_url ? (
          <SoundPressable
            onPress={() => openMaterialDetail(item)}
            style={[
              styles.diagramPreviewWrap,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Image
              source={{ uri: item.image_url }}
              style={styles.diagramThumb}
              resizeMode="contain"
            />
          </SoundPressable>
        ) : null}

        {/* Exam Tags */}
        <View style={styles.examTagsRow}>
          {item.exam_tags.slice(0, 4).map((tag) => (
            <View
              key={tag}
              style={[
                styles.examMiniPill,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 10.5, color: colors.textMuted }}>
                {tag}
              </Text>
            </View>
          ))}
        </View>

        {/* Primary Action Row: Read + Voice | Practice MCQs | Offline Download */}
        <View style={styles.cardActionRow}>
          <SoundPressable
            onPress={() => openMaterialDetail(item)}
            style={[styles.primarySmallBtn, { backgroundColor: colors.teal }]}
          >
            <Volume2 size={14} color={colors.white} />
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.white }}>
              Read & Voice
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={() => openChapterPractice(item.subject, item.chapter_name)}
            style={[
              styles.secondarySmallBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <ClipboardCheck size={14} color={colors.text} />
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text }}>
              Practice
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={() => handleOfflineAction(item)}
            disabled={downloading}
            style={[
              styles.secondarySmallBtn,
              {
                backgroundColor: downloaded ? colors.successSoft : colors.surfaceAlt,
                borderColor: downloaded ? colors.success : colors.border,
              },
            ]}
          >
            {downloading ? (
              <ActivityIndicator size="small" color={colors.teal} />
            ) : downloaded ? (
              <Check size={14} color={colors.success} />
            ) : (
              <Download size={14} color={colors.text} />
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
        </View>

        {/* Mandatory Direct Flashcards & Cheat Sheet Strip BELOW EVERY Material */}
        <View style={[styles.studyBridgeRow, { borderTopColor: colors.border }]}>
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

  const currentPracticeQ = practiceContext?.questions[practiceIdx] ?? null;
  const practiceAnsweredCount = practiceContext
    ? practiceContext.questions.filter((q) => selectedAnswers[q.id] !== undefined).length
    : 0;
  const practiceCorrectCount = practiceContext
    ? practiceContext.questions.filter((q) => selectedAnswers[q.id] === q.correct_index).length
    : 0;

  return (
    <AppShell scrollable={false} padded={false}>
      <FlatList
        data={pagedMaterials}
        keyExtractor={(item) => item.id}
        renderItem={renderMaterialCard}
        ListHeaderComponent={renderListHeader}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        onEndReachedThreshold={0.4}
        onEndReached={() => {
          if (visibleCount < filteredMaterials.length) {
            setVisibleCount((prev) => Math.min(filteredMaterials.length, prev + PAGE_SIZE));
          }
        }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.teal} />
        }
        ListFooterComponent={
          visibleCount < filteredMaterials.length ? (
            <SoundPressable
              onPress={() =>
                setVisibleCount((prev) => Math.min(filteredMaterials.length, prev + PAGE_SIZE))
              }
              style={[
                styles.loadMoreBtn,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text
                style={{ fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.tealDark }}
              >
                Load more ({filteredMaterials.length - visibleCount} remaining)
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
            <BookOpen size={24} color={colors.textMuted} />
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 15,
                color: colors.text,
                marginTop: 10,
              }}
            >
              No matching chapters found
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12.5,
                color: colors.textMuted,
                textAlign: "center",
                marginTop: 4,
              }}
            >
              Try clearing a filter or searching another NCERT chapter title.
            </Text>
            <SoundPressable
              onPress={resetAllFilters}
              style={[
                styles.resetEmptyBtn,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.tealDark }}>
                Reset Filters
              </Text>
            </SoundPressable>
          </View>
        }
      />

      {/* Material Reader + Built-In Voice Agent Modal */}
      <Modal
        visible={Boolean(activeMaterial)}
        animationType="slide"
        onRequestClose={closeMaterialDetail}
      >
        {activeMaterial ? (
          <SafeAreaView
            edges={["top", "bottom", "left", "right"]}
            style={[styles.modalRoot, { backgroundColor: colors.background }]}
          >
            {/* Modal Top Bar */}
            <View
              style={[
                styles.modalHeader,
                { backgroundColor: colors.surface, borderBottomColor: colors.border },
              ]}
            >
              <View style={styles.flexOne}>
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 11.5,
                    color: colors.tealDark,
                  }}
                >
                  {activeMaterial.subject} · Class {activeMaterial.class_level} · Ch{" "}
                  {activeMaterial.chapter_number}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 16,
                    color: colors.text,
                    marginTop: 1,
                  }}
                >
                  {activeMaterial.chapter_name}
                </Text>
              </View>
              <SoundPressable
                onPress={closeMaterialDetail}
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <X size={18} color={colors.text} />
              </SoundPressable>
            </View>

            {/* Built-in PDF / Notes Voice Agent Bar */}
            <View
              style={[
                styles.voiceBar,
                { backgroundColor: colors.surface, borderBottomColor: colors.border },
              ]}
            >
              <View style={styles.voiceTopRow}>
                <View style={styles.voiceTitleRow}>
                  <Volume2 size={16} color={colors.teal} />
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 13.5,
                      color: colors.text,
                    }}
                  >
                    Voice Reader Agent
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyMedium,
                      fontSize: 11.5,
                      color: colors.textMuted,
                    }}
                  >
                    {voice.lines.length > 0
                      ? `Line ${voice.currentLineIndex + 1}/${voice.lines.length}`
                      : "Ready"}
                  </Text>
                </View>

                <View style={styles.rateRow}>
                  {VOICE_RATES.map((r) => {
                    const active = voice.rate === r;
                    return (
                      <SoundPressable
                        key={r}
                        onPress={() => voice.setRate(r)}
                        style={[
                          styles.ratePill,
                          {
                            backgroundColor: active ? colors.teal : colors.surfaceAlt,
                            borderColor: active ? colors.teal : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 10.5,
                            color: active ? colors.white : colors.textSecondary,
                          }}
                        >
                          {r}x
                        </Text>
                      </SoundPressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.voiceControlsRow}>
                <SoundPressable
                  onPress={() => voice.prevLine()}
                  style={[
                    styles.voiceCtrlBtn,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                  accessibilityLabel="Previous line"
                >
                  <SkipBack size={15} color={colors.text} />
                </SoundPressable>

                <SoundPressable
                  onPress={() => {
                    if (voice.isSpeaking) {
                      voice.pause();
                    } else if (voice.isPaused) {
                      voice.resume();
                    } else {
                      voice.play();
                    }
                  }}
                  style={[styles.voicePlayBtn, { backgroundColor: colors.teal }]}
                >
                  {voice.isSpeaking ? (
                    <Pause size={15} color={colors.white} />
                  ) : (
                    <Play size={15} color={colors.white} fill={colors.white} />
                  )}
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 12.5,
                      color: colors.white,
                    }}
                  >
                    {voice.isSpeaking ? "Pause" : voice.isPaused ? "Resume" : "Read Aloud"}
                  </Text>
                </SoundPressable>

                <SoundPressable
                  onPress={() => voice.stop()}
                  style={[
                    styles.voiceCtrlBtn,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                  accessibilityLabel="Stop voice reader"
                >
                  <Square size={14} color={colors.text} />
                </SoundPressable>

                <SoundPressable
                  onPress={() => voice.nextLine()}
                  style={[
                    styles.voiceCtrlBtn,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                  accessibilityLabel="Next line"
                >
                  <SkipForward size={15} color={colors.text} />
                </SoundPressable>
              </View>
            </View>

            <ScrollView
              style={styles.flexOne}
              contentContainerStyle={styles.modalScroll}
              showsVerticalScrollIndicator={false}
            >
              {/* Action Strip: Official PDF + Offline Download + Chapter Practice */}
              <View style={styles.modalQuickActions}>
                <SoundPressable
                  onPress={() => handleOpenPdf(activeMaterial)}
                  style={[
                    styles.modalActionBtn,
                    { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                  ]}
                >
                  <ExternalLink size={14} color={colors.tealDark} />
                  <Text
                    style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.tealDark }}
                  >
                    Official PDF
                  </Text>
                </SoundPressable>

                <SoundPressable
                  onPress={() => handleOfflineAction(activeMaterial)}
                  style={[
                    styles.modalActionBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Download size={14} color={colors.text} />
                  <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text }}>
                    {isOffline(activeMaterial.id) ? "Open Offline" : "Save Offline"}
                  </Text>
                </SoundPressable>

                <SoundPressable
                  onPress={() =>
                    openChapterPractice(activeMaterial.subject, activeMaterial.chapter_name)
                  }
                  style={[
                    styles.modalActionBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <ClipboardCheck size={14} color={colors.text} />
                  <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.text }}>
                    Practice MCQs
                  </Text>
                </SoundPressable>
              </View>

              {/* Scientific Diagram */}
              {activeMaterial.image_url ? (
                <View
                  style={[
                    styles.modalDiagramCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 13,
                      color: colors.textSecondary,
                      marginBottom: 8,
                    }}
                  >
                    Verified Chapter Diagram
                  </Text>
                  <Image
                    source={{ uri: activeMaterial.image_url }}
                    style={styles.modalDiagramImage}
                    resizeMode="contain"
                  />
                </View>
              ) : null}

              {/* Interactive Line-by-Line Voice Highlighted Concept Notes */}
              <View
                style={[
                  styles.notesCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 14.5,
                    color: colors.text,
                    marginBottom: 4,
                  }}
                >
                  Interactive Notes (Tap any line to listen)
                </Text>
                <View style={{ gap: 6, marginTop: 6 }}>
                  {voice.lines.map((line, idx) => {
                    const isCurrent =
                      idx === voice.currentLineIndex && (voice.isSpeaking || voice.isPaused);
                    return (
                      <SoundPressable
                        key={`${idx}-${line.slice(0, 12)}`}
                        onPress={() => voice.jumpToLine(idx)}
                        style={[
                          styles.readableLine,
                          {
                            backgroundColor: isCurrent ? colors.tealSoft : "transparent",
                            borderLeftColor: isCurrent ? colors.teal : "transparent",
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontFamily: isCurrent ? fonts.bodySemiBold : fonts.bodyRegular,
                            fontSize: 14,
                            color: isCurrent ? colors.text : colors.textSecondary,
                            lineHeight: 21,
                          }}
                        >
                          {line}
                        </Text>
                      </SoundPressable>
                    );
                  })}
                </View>
              </View>

              {/* Direct Flashcards & Cheat Sheet Buttons */}
              <View style={styles.modalBridgeFooter}>
                <SoundPressable
                  onPress={() => goToFlashcardsOrCheatSheet(activeMaterial, "flashcards")}
                  style={[styles.primarySmallBtn, { backgroundColor: colors.teal, flex: 1 }]}
                >
                  <Layers size={15} color={colors.white} />
                  <Text style={{ fontFamily: fonts.displayBold, fontSize: 13, color: colors.white }}>
                    Generate Flashcards
                  </Text>
                </SoundPressable>
                <SoundPressable
                  onPress={() => goToFlashcardsOrCheatSheet(activeMaterial, "cheatsheet")}
                  style={[
                    styles.secondarySmallBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border, flex: 1 },
                  ]}
                >
                  <FileText size={15} color={colors.text} />
                  <Text style={{ fontFamily: fonts.displayBold, fontSize: 13, color: colors.text }}>
                    Open Cheat Sheet
                  </Text>
                </SoundPressable>
              </View>
            </ScrollView>
          </SafeAreaView>
        ) : null}
      </Modal>

      {/* Interactive Chapter Practice MCQ Modal */}
      <Modal
        visible={Boolean(practiceContext)}
        animationType="slide"
        onRequestClose={() => setPracticeContext(null)}
      >
        {practiceContext ? (
          <SafeAreaView
            edges={["top", "bottom", "left", "right"]}
            style={[styles.modalRoot, { backgroundColor: colors.background }]}
          >
            <View
              style={[
                styles.modalHeader,
                { backgroundColor: colors.surface, borderBottomColor: colors.border },
              ]}
            >
              <View style={styles.flexOne}>
                <Text
                  style={{ fontFamily: fonts.bodySemiBold, fontSize: 11.5, color: colors.tealDark }}
                >
                  CHAPTER PRACTICE · {practiceContext.subject.toUpperCase()}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{ fontFamily: fonts.displayBold, fontSize: 16, color: colors.text }}
                >
                  {practiceContext.chapterName}
                </Text>
              </View>
              <SoundPressable
                onPress={() => setPracticeContext(null)}
                style={[
                  styles.iconCircle,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <X size={18} color={colors.text} />
              </SoundPressable>
            </View>

            <ScrollView
              style={styles.flexOne}
              contentContainerStyle={styles.modalScroll}
              showsVerticalScrollIndicator={false}
            >
              {practiceFinished ? (
                <View
                  style={[
                    styles.summaryCard,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <CheckCircle2 size={38} color={colors.teal} />
                  <Text
                    style={{
                      fontFamily: fonts.displayExtraBold,
                      fontSize: 22,
                      color: colors.text,
                      marginTop: 10,
                    }}
                  >
                    {practiceCorrectCount} / {practiceContext.questions.length} Correct
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 14,
                      color: colors.tealDark,
                      marginTop: 4,
                    }}
                  >
                    {Math.round(
                      (practiceCorrectCount / Math.max(1, practiceContext.questions.length)) * 100
                    )}
                    % Accuracy · Logged to Student Analytics
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 13,
                      color: colors.textMuted,
                      textAlign: "center",
                      marginTop: 8,
                      lineHeight: 19,
                    }}
                  >
                    This chapter has been recorded in your weekly study log for Sunday's 12:00 PM All-India Personalized Live Test.
                  </Text>

                  <View style={styles.summaryBtnRow}>
                    <SoundPressable
                      onPress={() => {
                        setPracticeIdx(0);
                        setSelectedAnswers({});
                        setShowHint(false);
                        setPracticeFinished(false);
                      }}
                      style={[
                        styles.secondarySmallBtn,
                        { backgroundColor: colors.surfaceAlt, borderColor: colors.border, flex: 1 },
                      ]}
                    >
                      <RotateCcw size={15} color={colors.text} />
                      <Text
                        style={{ fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text }}
                      >
                        Retry Quiz
                      </Text>
                    </SoundPressable>

                    <SoundPressable
                      onPress={() => {
                        const subj = practiceContext.subject;
                        const ch = practiceContext.chapterName;
                        setPracticeContext(null);
                        router.push(
                          `/(student)/flashcards?mode=flashcards&subject=${encodeURIComponent(
                            subj
                          )}&chapter=${encodeURIComponent(ch)}&title=${encodeURIComponent(
                            `${subj}: ${ch}`
                          )}` as Href
                        );
                      }}
                      style={[styles.primarySmallBtn, { backgroundColor: colors.teal, flex: 1 }]}
                    >
                      <Layers size={15} color={colors.white} />
                      <Text
                        style={{ fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.white }}
                      >
                        Flashcards
                      </Text>
                    </SoundPressable>
                  </View>
                </View>
              ) : currentPracticeQ ? (
                <View style={{ gap: 14 }}>
                  {/* Progress Bar */}
                  <View style={styles.progressHeader}>
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 13,
                        color: colors.textSecondary,
                      }}
                    >
                      Question {practiceIdx + 1} of {practiceContext.questions.length}
                    </Text>
                    <View
                      style={[
                        styles.smallTag,
                        { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 11,
                          color: colors.tealDark,
                        }}
                      >
                        {currentPracticeQ.difficulty} · {practiceAnsweredCount}/
                        {practiceContext.questions.length} answered
                      </Text>
                    </View>
                  </View>

                  <View style={[styles.progressTrack, { backgroundColor: colors.surfaceAlt }]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          backgroundColor: colors.teal,
                          width: `${
                            ((practiceIdx + 1) / Math.max(1, practiceContext.questions.length)) *
                            100
                          }%`,
                        },
                      ]}
                    />
                  </View>

                  {/* Question Card */}
                  <View
                    style={[
                      styles.questionCard,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 15,
                        color: colors.text,
                        lineHeight: 22,
                      }}
                    >
                      {currentPracticeQ.question_text}
                    </Text>

                    {currentPracticeQ.diagram_url ? (
                      <Image
                        source={{ uri: currentPracticeQ.diagram_url }}
                        style={styles.practiceDiagram}
                        resizeMode="contain"
                      />
                    ) : null}

                    {currentPracticeQ.formula_hint ? (
                      <SoundPressable
                        onPress={() => setShowHint((prev) => !prev)}
                        style={[
                          styles.hintPill,
                          { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                        ]}
                      >
                        <Lightbulb size={14} color={colors.warning} />
                        <Text
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 12,
                            color: colors.warning,
                            flex: 1,
                          }}
                        >
                          {showHint
                            ? `Formula Hint: ${currentPracticeQ.formula_hint}`
                            : "Tap for Formula Hint"}
                        </Text>
                      </SoundPressable>
                    ) : null}
                  </View>

                  {/* Options */}
                  <View style={{ gap: 10 }}>
                    {currentPracticeQ.options.map((opt, idx) => {
                      const picked = selectedAnswers[currentPracticeQ.id];
                      const answered = picked !== undefined;
                      const isCorrect = idx === currentPracticeQ.correct_index;
                      const isWrongPick = answered && picked === idx && !isCorrect;

                      const bg = !answered
                        ? colors.surface
                        : isCorrect
                          ? colors.successSoft
                          : isWrongPick
                            ? colors.dangerSoft
                            : colors.surface;
                      const border = !answered
                        ? colors.border
                        : isCorrect
                          ? colors.success
                          : isWrongPick
                            ? colors.danger
                            : colors.border;

                      return (
                        <SoundPressable
                          key={`${currentPracticeQ.id}-${idx}`}
                          sound="none"
                          onPress={() => handleSelectPracticeOption(currentPracticeQ, idx)}
                          style={[
                            styles.optionCard,
                            { backgroundColor: bg, borderColor: border },
                          ]}
                        >
                          <View
                            style={[
                              styles.optionLetter,
                              {
                                backgroundColor:
                                  answered && isCorrect
                                    ? colors.success
                                    : isWrongPick
                                      ? colors.danger
                                      : colors.surfaceAlt,
                              },
                            ]}
                          >
                            <Text
                              style={{
                                fontFamily: fonts.displayBold,
                                fontSize: 12.5,
                                color:
                                  answered && (isCorrect || isWrongPick)
                                    ? colors.white
                                    : colors.text,
                              }}
                            >
                              {OPTION_LETTERS[idx]}
                            </Text>
                          </View>
                          <Text
                            style={{
                              fontFamily: fonts.bodyMedium,
                              fontSize: 14,
                              color: colors.text,
                              flex: 1,
                              lineHeight: 20,
                            }}
                          >
                            {opt}
                          </Text>
                        </SoundPressable>
                      );
                    })}
                  </View>

                  {/* Explanation once answered */}
                  {selectedAnswers[currentPracticeQ.id] !== undefined ? (
                    <View
                      style={[
                        styles.explanationCard,
                        { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.displayBold,
                          fontSize: 13.5,
                          color: colors.tealDark,
                        }}
                      >
                        Step-by-Step Explanation
                      </Text>
                      <Text
                        style={{
                          fontFamily: fonts.bodyRegular,
                          fontSize: 13.5,
                          color: colors.text,
                          marginTop: 5,
                          lineHeight: 20,
                        }}
                      >
                        {currentPracticeQ.explanation}
                      </Text>
                    </View>
                  ) : null}

                  {/* Stepper Navigation */}
                  <View style={styles.summaryBtnRow}>
                    <SoundPressable
                      disabled={practiceIdx === 0}
                      onPress={() => {
                        setPracticeIdx((p) => Math.max(0, p - 1));
                        setShowHint(false);
                      }}
                      style={[
                        styles.secondarySmallBtn,
                        {
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          opacity: practiceIdx === 0 ? 0.45 : 1,
                          flex: 1,
                        },
                      ]}
                    >
                      <Text
                        style={{ fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.text }}
                      >
                        Previous
                      </Text>
                    </SoundPressable>

                    {practiceIdx < practiceContext.questions.length - 1 ? (
                      <SoundPressable
                        onPress={() => {
                          setPracticeIdx((p) => p + 1);
                          setShowHint(false);
                        }}
                        style={[styles.primarySmallBtn, { backgroundColor: colors.teal, flex: 1 }]}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 13,
                            color: colors.white,
                          }}
                        >
                          Next Question
                        </Text>
                      </SoundPressable>
                    ) : (
                      <SoundPressable
                        onPress={handleFinishPractice}
                        style={[styles.primarySmallBtn, { backgroundColor: colors.teal, flex: 1 }]}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 13,
                            color: colors.white,
                          }}
                        >
                          Finish & Save Score
                        </Text>
                      </SoundPressable>
                    )}
                  </View>
                </View>
              ) : null}
            </ScrollView>
          </SafeAreaView>
        ) : null}
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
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
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  offlineTogglePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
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
    gap: 8,
    alignItems: "center",
    paddingVertical: 1,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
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
  vDivider: {
    width: 1,
    height: 18,
    marginHorizontal: 2,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  resultsBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 2,
  },
  activeChapterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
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
  materialCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardTopMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  cardMetaLeft: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  subjectTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  smallTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  offlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  diagramPreviewWrap: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
    padding: 6,
  },
  diagramThumb: {
    width: "100%",
    height: 128,
  },
  examTagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  examMiniPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  cardActionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  primarySmallBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
  },
  secondarySmallBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  studyBridgeRow: {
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
  modalRoot: {
    flex: 1,
  },
  modalHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  voiceBar: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 10,
  },
  voiceTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  voiceTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  rateRow: {
    flexDirection: "row",
    gap: 5,
  },
  ratePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  voiceControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  voiceCtrlBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  voicePlayBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  modalScroll: {
    padding: 16,
    paddingBottom: 38,
    gap: 14,
  },
  modalQuickActions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  modalActionBtn: {
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  modalDiagramCard: {
    borderRadius: 15,
    borderWidth: 1,
    padding: 12,
  },
  modalDiagramImage: {
    width: "100%",
    height: 210,
  },
  notesCard: {
    borderRadius: 15,
    borderWidth: 1,
    padding: 14,
  },
  readableLine: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderLeftWidth: 3,
  },
  modalBridgeFooter: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  progressHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  questionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 12,
  },
  practiceDiagram: {
    width: "100%",
    height: 150,
  },
  hintPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  optionCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
  },
  optionLetter: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  explanationCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  summaryCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 22,
    alignItems: "center",
  },
  summaryBtnRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    marginTop: 14,
  },
});
