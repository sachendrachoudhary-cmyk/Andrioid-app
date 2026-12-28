import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  FlatList,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import {
  AlertTriangle,
  Award,
  Bell,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSearch,
  FileText,
  GraduationCap,
  Home,
  Layers,
  Lock,
  Pause,
  Play,
  RotateCcw,
  ScanLine,
  Search,
  Settings,
  Share2,
  Shuffle,
  Square,
  Users,
  Volume2,
  X,
  ZoomIn,
  BarChart3,
} from "lucide-react-native";
import { AppShell, type DrawerNavItem } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { playSound } from "@/lib/sound";
import { dispatchUserNotification } from "@/lib/notifications";
import { useOfflineLibrary } from "@/lib/offline";
import { useVoiceReader, type VoiceRate } from "@/lib/voice";
import {
  CHEAT_SHEETS_SEED,
  FLASHCARDS_SEED,
  STUDY_MATERIALS,
  SUBJECTS,
  getChapterBundle,
  type CheatSheetFormula,
  type CheatSheetItem,
  type FlashcardItem,
  type StudyMaterialItem,
  type Subject,
} from "@/data";

const STUDENT_NAV_ITEMS: DrawerNavItem[] = [
  { label: "Student Home", href: "/(student)", icon: Home },
  { label: "NCERT Notes & Diagrams", href: "/(student)/ncert", icon: BookOpen },
  { label: "PYQ Vault (2015–2026)", href: "/(student)/pyq", icon: FileText },
  { label: "Flashcards & Cheat Sheets", href: "/(student)/flashcards", icon: Layers },
  { label: "AI Teacher & Scanner", href: "/(student)/ai-teacher", icon: Camera },
  { label: "Sunday All-India Test", href: "/(student)/live-test", icon: Award, badge: "12 PM" },
  { label: "1:1 Mentorship (₹700/hr)", href: "/(student)/mentorship", icon: Users },
  { label: "My Courses & Live Classes", href: "/(student)/courses", icon: GraduationCap },
  { label: "Parent Weekly Report", href: "/(student)/parent-report", icon: BarChart3 },
  { label: "Notifications", href: "/(student)/notifications", icon: Bell },
  { label: "Settings & Profile", href: "/(student)/settings", icon: Settings },
];

const FREE_DAILY_LIMIT = 10;
const VOICE_RATES: VoiceRate[] = [0.75, 1.0, 1.25, 1.5];

interface SelectedMaterialContext {
  id: string;
  title: string;
  subject: Subject;
  chapter: string;
  classLevel: string;
  pdfUrl: string | null;
  imageUrl: string | null;
  summary: string;
  contentMarkdown: string;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function usageStorageKey(userId: string, dateStr: string): string {
  return `gyavu_daily_flashcard_usage_${userId}_${dateStr}`;
}

function normalizeSubject(raw?: string): Subject {
  const s = (raw ?? "").trim().toLowerCase();
  if (s.includes("chem")) return "Chemistry";
  if (s.includes("math")) return "Mathematics";
  if (s.includes("bio")) return "Biology";
  return "Physics";
}

function buildFallbackDeck(ctx: SelectedMaterialContext): FlashcardItem[] {
  const bundle = getChapterBundle(ctx.subject, ctx.chapter);
  const directById = FLASHCARDS_SEED.filter((f) => f.material_id === ctx.id);
  const byChapter = bundle.flashcards;
  const combined: FlashcardItem[] = [];
  const seen = new Set<string>();

  for (const item of [...directById, ...byChapter]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      combined.push(item);
    }
  }

  // Enrich from cheat sheet formulas if chapter has fewer than 6 cards
  if (combined.length < 6 && bundle.cheatSheet) {
    bundle.cheatSheet.formulas.forEach((fm, idx) => {
      const synthId = `synth-fm-${ctx.id}-${idx}`;
      if (!seen.has(synthId)) {
        seen.add(synthId);
        combined.push({
          id: synthId,
          material_id: ctx.id,
          subject: ctx.subject,
          class_level: (ctx.classLevel as "11" | "12" | "Entrance") || "12",
          chapter_number: bundle.cheatSheet?.chapter_number ?? 1,
          chapter_name: ctx.chapter,
          front_text: `Recall the NCERT formula for: ${fm.name}`,
          back_text: `${fm.expression}${fm.units ? `  [${fm.units}]` : ""}${
            fm.note ? `\nNote: ${fm.note}` : ""
          }`,
          diagram_url: bundle.cheatSheet?.pdf_or_image_url || ctx.imageUrl,
          mastery_level: 0,
          exam_tags: ["JEE Main", "NEET", "IISER"],
        });
      }
    });
  }

  if (combined.length < 4 && bundle.cheatSheet) {
    bundle.cheatSheet.common_traps.forEach((trap, idx) => {
      const synthId = `synth-trap-${ctx.id}-${idx}`;
      if (!seen.has(synthId)) {
        seen.add(synthId);
        combined.push({
          id: synthId,
          material_id: ctx.id,
          subject: ctx.subject,
          class_level: (ctx.classLevel as "11" | "12" | "Entrance") || "12",
          chapter_number: bundle.cheatSheet?.chapter_number ?? 1,
          chapter_name: ctx.chapter,
          front_text: `Common Exam Trap in ${ctx.chapter} (#${idx + 1}): What mistake must you avoid?`,
          back_text: trap,
          diagram_url: ctx.imageUrl,
          mastery_level: 0,
          exam_tags: ["JEE Main", "NEET"],
        });
      }
    });
  }

  if (combined.length === 0) {
    const subjectCards = FLASHCARDS_SEED.filter((f) => f.subject === ctx.subject).slice(0, 8);
    if (subjectCards.length > 0) return subjectCards;
    return [
      {
        id: `fallback-${ctx.id}-1`,
        material_id: ctx.id,
        subject: ctx.subject,
        class_level: "12",
        chapter_number: 1,
        chapter_name: ctx.chapter,
        front_text: `State the primary governing principle in ${ctx.chapter}.`,
        back_text:
          ctx.summary ||
          `Review NCERT core definitions, SI unit relations, and boundary conditions for ${ctx.chapter}.`,
        diagram_url: ctx.imageUrl,
        mastery_level: 0,
        exam_tags: ["JEE Main", "NEET"],
      },
    ];
  }

  return combined;
}

function buildCheatSheetForContext(ctx: SelectedMaterialContext): CheatSheetItem {
  const bundle = getChapterBundle(ctx.subject, ctx.chapter);
  if (bundle.cheatSheet) return bundle.cheatSheet;

  const bySubject = CHEAT_SHEETS_SEED.find(
    (c) =>
      c.subject === ctx.subject &&
      c.chapter_name.toLowerCase().includes(ctx.chapter.toLowerCase())
  );
  if (bySubject) return bySubject;

  const extractedFormulas: CheatSheetFormula[] = [
    {
      name: `${ctx.chapter} Core Relation`,
      expression: "Identify SI variables → Apply conservation / NCERT law → Verify dimensions",
      units: "SI Units",
      note: "Extracted from selected study material",
    },
  ];

  const lines = (ctx.contentMarkdown || ctx.summary || "")
    .split(/\n+/)
    .map((l) => l.replace(/^[#*\-\s]+/, "").trim())
    .filter((l) => l.length > 18)
    .slice(0, 5);

  return {
    id: `cs-${ctx.id}`,
    material_id: ctx.id,
    title: `${ctx.chapter} — High-Yield Cheat Sheet`,
    subject: ctx.subject,
    class_level: (ctx.classLevel as "11" | "12" | "Entrance") || "12",
    chapter_number: 1,
    chapter_name: ctx.chapter,
    formulas: extractedFormulas,
    key_points:
      lines.length > 0
        ? lines
        : [
            `Anchor every numerical in ${ctx.chapter} to the official NCERT definitions and graphs.`,
            `Verify limiting cases and sign conventions before locking an MCQ option.`,
          ],
    common_traps: [
      `Mixing CGS and SI units mid-derivation in ${ctx.chapter} numericals.`,
      `Ignoring domain constraints or exception cases noted in NCERT tables.`,
    ],
    exam_tips: [
      `Revise this one-page formula sheet 24 hours before Sunday's 12 PM All-India Live Test.`,
    ],
    pdf_or_image_url: ctx.imageUrl || ctx.pdfUrl || "",
  };
}

function buildPrintableSheetText(sheet: CheatSheetItem): string {
  const lines: string[] = [
    `GYAVU HIGH-YIELD CHEAT SHEET (2027-2028)`,
    `========================================`,
    `Title: ${sheet.title}`,
    `Subject: ${sheet.subject} | Class ${sheet.class_level} | Chapter ${sheet.chapter_number}: ${sheet.chapter_name}`,
    ``,
    `1. ESSENTIAL FORMULAS`,
    `---------------------`,
    ...sheet.formulas.map(
      (f, i) =>
        `${i + 1}. ${f.name}: ${f.expression}${f.units ? ` [${f.units}]` : ""}${
          f.note ? ` — ${f.note}` : ""
        }`
    ),
    ``,
    `2. HIGH-YIELD KEY POINTS`,
    `------------------------`,
    ...sheet.key_points.map((p, i) => `${i + 1}. ${p}`),
    ``,
    `3. COMMON EXAM TRAPS TO AVOID`,
    `-----------------------------`,
    ...sheet.common_traps.map((t, i) => `• ${t}`),
    ``,
    `4. RAPID EXAM TIPS`,
    `------------------`,
    ...sheet.exam_tips.map((tip) => `• ${tip}`),
  ];
  return lines.join("\n");
}

export default function FlashcardsAndCheatSheetsScreen() {
  const { colors, fonts, radii } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{
    materialId?: string;
    mode?: string;
    title?: string;
    subject?: string;
    chapter?: string;
  }>();

  const offlineLib = useOfflineLibrary();

  // Deduplicated picker catalog: one crisp entry per NCERT chapter PDF / material
  const materialCatalog = useMemo<SelectedMaterialContext[]>(() => {
    const map = new Map<string, SelectedMaterialContext>();
    for (const item of STUDY_MATERIALS) {
      const key = `${item.subject}::${item.chapter_name}`;
      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          id: item.id,
          title: item.title,
          subject: item.subject,
          chapter: item.chapter_name,
          classLevel: item.class_level,
          pdfUrl: item.pdf_url,
          imageUrl: item.image_url,
          summary: item.summary,
          contentMarkdown: item.content_markdown,
        });
      } else {
        if (item.resource_type === "ncert_pdf" && item.pdf_url) {
          existing.pdfUrl = item.pdf_url;
          existing.id = item.id;
        }
        if (!existing.imageUrl && item.image_url) {
          existing.imageUrl = item.image_url;
        }
        if (item.resource_type === "concept_notes" && item.content_markdown) {
          existing.contentMarkdown = item.content_markdown;
        }
      }
    }
    return Array.from(map.values());
  }, []);

  const initialMaterial = useMemo<SelectedMaterialContext>(() => {
    if (params.materialId) {
      const exact = STUDY_MATERIALS.find((m) => m.id === params.materialId);
      if (exact) {
        return {
          id: exact.id,
          title: params.title || exact.title,
          subject: exact.subject,
          chapter: params.chapter || exact.chapter_name,
          classLevel: exact.class_level,
          pdfUrl: exact.pdf_url,
          imageUrl: exact.image_url,
          summary: exact.summary,
          contentMarkdown: exact.content_markdown,
        };
      }
    }
    if (params.chapter) {
      const subj = normalizeSubject(params.subject);
      const byChap = materialCatalog.find(
        (m) =>
          m.subject === subj &&
          m.chapter.toLowerCase() === params.chapter?.toLowerCase()
      );
      if (byChap) return byChap;
      return {
        id: params.materialId || `custom-${Date.now()}`,
        title: params.title || `${params.chapter} — NCERT Study Material`,
        subject: subj,
        chapter: params.chapter,
        classLevel: "12",
        pdfUrl: null,
        imageUrl: null,
        summary: `High-yield flashcards and formula cheat sheet extracted for ${params.chapter}.`,
        contentMarkdown: "",
      };
    }
    return (
      materialCatalog[0] ?? {
        id: "default-units",
        title: "Units and Measurements",
        subject: "Physics",
        chapter: "Units and Measurements",
        classLevel: "11",
        pdfUrl: null,
        imageUrl: null,
        summary: "Dimensions, significant figures, and percentage error propagation.",
        contentMarkdown: "",
      }
    );
  }, [params.materialId, params.title, params.subject, params.chapter, materialCatalog]);

  const [selectedMaterial, setSelectedMaterial] = useState<SelectedMaterialContext>(initialMaterial);
  const [activeMode, setActiveMode] = useState<"flashcards" | "cheatsheet">(
    params.mode === "cheatsheet" ? "cheatsheet" : "flashcards"
  );

  // Picker modal state
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSubject, setPickerSubject] = useState<Subject | "All">("All");
  const [pickerQuery, setPickerQuery] = useState("");

  // PDF & Concept Scanner animation state
  const [isScanning, setIsScanning] = useState(false);
  const [scanStage, setScanStage] = useState(0);
  const scanLineAnim = useRef(new Animated.Value(0)).current;
  const scanLoopRef = useRef<Animated.CompositeAnimation | null>(null);

  // Tier & daily 10-card quota state
  const [isUnlimited, setIsUnlimited] = useState<boolean>(
    user?.plan_tier === "mentorship" || user?.plan_tier === "pro"
  );
  const [dailyUsed, setDailyUsed] = useState<number>(0);
  const [quotaLoaded, setQuotaLoaded] = useState(false);

  // Flashcard deck & 3D flip animation state
  const [deck, setDeck] = useState<FlashcardItem[]>(() => buildFallbackDeck(initialMaterial));
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>({});
  const [learningIds, setLearningIds] = useState<Record<string, boolean>>({});
  const [sessionCountedIds, setSessionCountedIds] = useState<Record<string, boolean>>({});
  const [zoomImageUrl, setZoomImageUrl] = useState<string | null>(null);
  const flipAnim = useRef(new Animated.Value(0)).current;

  // Offline printable sheet state
  const [savingSheet, setSavingSheet] = useState(false);
  const [savedLocalUri, setSavedLocalUri] = useState<string | null>(null);

  const cheatSheet = useMemo(
    () => buildCheatSheetForContext(selectedMaterial),
    [selectedMaterial]
  );

  const voiceText = useMemo(() => {
    const parts = [
      `${cheatSheet.title}. ${cheatSheet.subject}, Chapter ${cheatSheet.chapter_number}.`,
      ...cheatSheet.formulas.map(
        (f) => `Formula: ${f.name}. ${f.expression}. ${f.note ?? ""}`
      ),
      ...cheatSheet.key_points.map((k, idx) => `Key point ${idx + 1}: ${k}`),
      ...cheatSheet.common_traps.map((t) => `Common exam trap: ${t}`),
      ...cheatSheet.exam_tips.map((tip) => `Exam tip: ${tip}`),
    ];
    return parts.join("\n");
  }, [cheatSheet]);

  const voice = useVoiceReader(voiceText);

  const runPdfConceptScan = useCallback(
    (target: SelectedMaterialContext, nextMode?: "flashcards" | "cheatsheet") => {
      voice.stop();
      setSelectedMaterial(target);
      if (nextMode) setActiveMode(nextMode);
      setIsScanning(true);
      setScanStage(0);
      setCardIndex(0);
      setIsFlipped(false);
      flipAnim.setValue(0);
      setSavedLocalUri(null);
      playSound("tap");

      scanLineAnim.setValue(0);
      scanLoopRef.current?.stop();
      scanLoopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(scanLineAnim, {
            toValue: 1,
            duration: 620,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(scanLineAnim, {
            toValue: 0,
            duration: 620,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      scanLoopRef.current.start();

      const t1 = setTimeout(() => setScanStage(1), 380);
      const t2 = setTimeout(() => setScanStage(2), 780);
      const t3 = setTimeout(() => {
        scanLoopRef.current?.stop();
        const generated = buildFallbackDeck(target);
        setDeck(generated);
        setIsScanning(false);
        playSound("success");
      }, 1150);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        scanLoopRef.current?.stop();
      };
    },
    [flipAnim, scanLineAnim, voice]
  );

  // React to incoming deep link / route params from Screen 1 NCERT or Screen 2 PYQ
  const lastParamKeyRef = useRef<string>("");
  useEffect(() => {
    const paramKey = `${params.materialId ?? ""}|${params.chapter ?? ""}|${params.mode ?? ""}`;
    if (paramKey !== "||" && paramKey !== lastParamKeyRef.current) {
      lastParamKeyRef.current = paramKey;
      const targetMode = params.mode === "cheatsheet" ? "cheatsheet" : "flashcards";
      runPdfConceptScan(initialMaterial, targetMode);
    }
  }, [params.materialId, params.chapter, params.mode, initialMaterial, runPdfConceptScan]);

  // Load tier status & daily flashcard usage from AsyncStorage + Supabase
  useEffect(() => {
    let active = true;
    const uid = user?.id ?? "guest";
    const today = getTodayDateString();

    (async () => {
      let unlimited = user?.plan_tier === "mentorship" || user?.plan_tier === "pro";
      let localCount = 0;

      try {
        const stored = await AsyncStorage.getItem(usageStorageKey(uid, today));
        if (stored) localCount = Math.max(0, Number(stored) || 0);
      } catch {
        // ignore
      }

      if (isSupabaseConfigured && user?.id) {
        try {
          const [usageRes, bookingRes, enrollRes] = await Promise.all([
            supabase
              .from("daily_flashcard_usage")
              .select("cards_studied")
              .eq("student_id", user.id)
              .eq("usage_date", today)
              .maybeSingle(),
            supabase
              .from("mentorship_bookings")
              .select("id")
              .eq("student_id", user.id)
              .eq("payment_status", "paid")
              .limit(1),
            supabase
              .from("course_enrollments")
              .select("id")
              .eq("student_id", user.id)
              .limit(1),
          ]);

          if (usageRes.data && typeof usageRes.data.cards_studied === "number") {
            localCount = Math.max(localCount, usageRes.data.cards_studied);
          }
          if (
            (bookingRes.data && bookingRes.data.length > 0) ||
            (enrollRes.data && enrollRes.data.length > 0)
          ) {
            unlimited = true;
          }
        } catch {
          // keep local state
        }
      }

      if (active) {
        setIsUnlimited(unlimited);
        setDailyUsed(localCount);
        setQuotaLoaded(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [user?.id, user?.plan_tier]);

  const recordCardStudied = useCallback(
    async (cardId: string) => {
      if (sessionCountedIds[cardId]) return;
      setSessionCountedIds((prev) => ({ ...prev, [cardId]: true }));
      const nextCount = dailyUsed + 1;
      setDailyUsed(nextCount);

      const uid = user?.id ?? "guest";
      const today = getTodayDateString();
      await AsyncStorage.setItem(usageStorageKey(uid, today), String(nextCount)).catch(
        () => {}
      );

      if (isSupabaseConfigured && user?.id) {
        supabase
          .from("daily_flashcard_usage")
          .upsert(
            {
              student_id: user.id,
              usage_date: today,
              cards_studied: nextCount,
            },
            { onConflict: "student_id,usage_date" }
          )
          .then(() => {}, () => {});
      }
    },
    [dailyUsed, sessionCountedIds, user?.id]
  );

  const isLockedByQuota = !isUnlimited && quotaLoaded && dailyUsed >= FREE_DAILY_LIMIT;
  const currentCard = deck[cardIndex] ?? null;

  const toggleFlip = () => {
    if (!currentCard) return;
    if (isLockedByQuota && !isFlipped && !sessionCountedIds[currentCard.id]) {
      playSound("alert");
      return;
    }
    const nextFlipped = !isFlipped;
    playSound("tap");
    setIsFlipped(nextFlipped);
    Animated.spring(flipAnim, {
      toValue: nextFlipped ? 180 : 0,
      friction: 8,
      tension: 18,
      useNativeDriver: true,
    }).start();

    if (nextFlipped) {
      recordCardStudied(currentCard.id);
    }
  };

  const goToCard = (nextIdx: number) => {
    if (deck.length === 0) return;
    const clamped = ((nextIdx % deck.length) + deck.length) % deck.length;
    setCardIndex(clamped);
    setIsFlipped(false);
    flipAnim.setValue(0);
  };

  const handleMarkResponse = async (status: "learning" | "mastered") => {
    if (!currentCard) return;
    if (isLockedByQuota && !sessionCountedIds[currentCard.id]) {
      playSound("alert");
      return;
    }

    await recordCardStudied(currentCard.id);

    if (status === "mastered") {
      playSound("success");
      setMasteredIds((prev) => ({ ...prev, [currentCard.id]: true }));
      setLearningIds((prev) => {
        const next = { ...prev };
        delete next[currentCard.id];
        return next;
      });
    } else {
      playSound("tap");
      setLearningIds((prev) => ({ ...prev, [currentCard.id]: true }));
    }

    // Check if full deck is now mastered
    const nextMasteredCount =
      Object.keys(masteredIds).length + (status === "mastered" && !masteredIds[currentCard.id] ? 1 : 0);

    if (status === "mastered" && nextMasteredCount === deck.length && user?.id) {
      dispatchUserNotification({
        userId: user.id,
        title: `Flashcards Mastered: ${selectedMaterial.chapter}`,
        body: `You mastered all ${deck.length} cards for ${selectedMaterial.subject} — ${selectedMaterial.chapter}. Ready for Sunday's 12 PM test!`,
        category: "flashcards",
        soundKey: "success",
      }).catch(() => {});
    }

    if (cardIndex < deck.length - 1) {
      goToCard(cardIndex + 1);
    } else {
      goToCard(0);
    }
  };

  const handleShuffle = () => {
    playSound("tap");
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setDeck(shuffled);
    setCardIndex(0);
    setIsFlipped(false);
    flipAnim.setValue(0);
  };

  const handleSaveCheatSheetOffline = async () => {
    setSavingSheet(true);
    try {
      // 1. Download remote NCERT PDF / diagram asset via shared offline manager if URL exists
      const remoteUrl = selectedMaterial.pdfUrl || cheatSheet.pdf_or_image_url;
      if (remoteUrl && remoteUrl.startsWith("http") && Platform.OS !== "web") {
        await offlineLib
          .download({
            id: `cs_asset_${cheatSheet.id}`,
            title: cheatSheet.title,
            subject: cheatSheet.subject,
            chapter: cheatSheet.chapter_name,
            resourceType: remoteUrl.toLowerCase().endsWith(".pdf")
              ? "ncert_pdf"
              : "cheat_sheet",
            remoteUrl,
          })
          .catch(() => null);
      }

      // 2. Also write a crisp printable offline text sheet directly to device storage
      if (Platform.OS !== "web") {
        const dir = new Directory(Paths.document, "gyavu_offline");
        if (!dir.exists) {
          dir.create({ idempotent: true, intermediates: true });
        }
        const safeName = `${cheatSheet.subject}_${cheatSheet.chapter_name}`
          .replace(/[^a-zA-Z0-9_-]+/g, "_")
          .slice(0, 60);
        const sheetFile = new File(dir, `${safeName}_CheatSheet.txt`);
        sheetFile.write(buildPrintableSheetText(cheatSheet));
        setSavedLocalUri(sheetFile.uri);
      }

      playSound("success");
      if (user?.id) {
        await dispatchUserNotification({
          userId: user.id,
          title: "Cheat Sheet Saved Offline",
          body: `${cheatSheet.subject} · ${cheatSheet.chapter_name} formula sheet is now stored on your device for offline revision.`,
          category: "offline",
          soundKey: "success",
        });
      }
      Alert.alert(
        "Saved for Offline Revision",
        `${cheatSheet.chapter_name} cheat sheet has been saved to your device storage.`
      );
    } catch (err) {
      playSound("alert");
      Alert.alert(
        "Offline Save Notice",
        err instanceof Error ? err.message : "Could not write offline file on this device."
      );
    } finally {
      setSavingSheet(false);
    }
  };

  const handleShareSavedSheet = async () => {
    if (!savedLocalUri) return;
    playSound("tap");
    try {
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(savedLocalUri, {
          dialogTitle: cheatSheet.title,
          mimeType: "text/plain",
        });
      }
    } catch {
      // ignore share cancel
    }
  };

  const filteredCatalog = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return materialCatalog.filter((m) => {
      if (pickerSubject !== "All" && m.subject !== pickerSubject) return false;
      if (q) {
        const hay = `${m.title} ${m.chapter} ${m.subject}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [materialCatalog, pickerQuery, pickerSubject]);

  const frontRotateY = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ["0deg", "180deg"],
  });
  const backRotateY = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ["180deg", "360deg"],
  });
  const scanTranslateY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 118],
  });

  const masteredCount = deck.filter((c) => masteredIds[c.id]).length;
  const remainingFree = Math.max(0, FREE_DAILY_LIMIT - dailyUsed);
  const isSheetAssetOffline =
    Boolean(savedLocalUri) || offlineLib.isOffline(`cs_asset_${cheatSheet.id}`);

  const scanSteps = [
    "Reading NCERT PDF & chapter concepts",
    "Extracting high-yield formulas & exam traps",
    "Assembling 3D flashcard deck & cheat sheet",
  ];

  return (
    <AppShell
      title="Flashcards & Cheat Sheets"
      subtitle="Scan any NCERT PDF or chapter into interactive flip cards and a printable one-page formula sheet."
      navItems={STUDENT_NAV_ITEMS}
    >
      {/* Active Material Bar + PDF Picker Trigger */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.pill,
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
                  {selectedMaterial.subject} · Class {selectedMaterial.classLevel}
                </Text>
              </View>
              <View
                style={[
                  styles.pill,
                  {
                    backgroundColor: isUnlimited ? colors.successSoft : colors.surfaceAlt,
                    borderColor: isUnlimited ? colors.success : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 11,
                    color: isUnlimited ? colors.success : colors.textSecondary,
                  }}
                >
                  {isUnlimited
                    ? "Unlimited Deck"
                    : `${Math.min(dailyUsed, FREE_DAILY_LIMIT)}/${FREE_DAILY_LIMIT} Free Today`}
                </Text>
              </View>
            </View>
            <Text
              numberOfLines={2}
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 16,
                color: colors.text,
                marginTop: 8,
              }}
            >
              {selectedMaterial.chapter}
            </Text>
          </View>
        </View>

        <View style={styles.materialActionRow}>
          <SoundPressable
            onPress={() => setPickerOpen(true)}
            style={[
              styles.secondaryBtn,
              { flex: 1, backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <FileSearch size={16} color={colors.text} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 13,
                color: colors.text,
              }}
            >
              Pick PDF / Chapter
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={() => runPdfConceptScan(selectedMaterial)}
            style={[
              styles.primarySmallBtn,
              { backgroundColor: colors.teal },
            ]}
          >
            <ScanLine size={16} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 13,
                color: "#FFFFFF",
              }}
            >
              Scan PDF
            </Text>
          </SoundPressable>
        </View>
      </View>

      {/* Mode Switcher: Flashcards | Cheat Sheet */}
      <View
        style={[
          styles.segmentedTrack,
          { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
        ]}
      >
        <SoundPressable
          onPress={() => {
            voice.stop();
            setActiveMode("flashcards");
          }}
          style={[
            styles.segmentedBtn,
            activeMode === "flashcards"
              ? { backgroundColor: colors.surface, borderColor: colors.tealBorder }
              : { borderColor: "transparent" },
          ]}
        >
          <Layers
            size={16}
            color={activeMode === "flashcards" ? colors.tealDark : colors.textMuted}
          />
          <Text
            style={{
              fontFamily:
                activeMode === "flashcards" ? fonts.displayBold : fonts.bodyMedium,
              fontSize: 13.5,
              color: activeMode === "flashcards" ? colors.text : colors.textMuted,
            }}
          >
            Flashcard Game ({deck.length})
          </Text>
        </SoundPressable>

        <SoundPressable
          onPress={() => setActiveMode("cheatsheet")}
          style={[
            styles.segmentedBtn,
            activeMode === "cheatsheet"
              ? { backgroundColor: colors.surface, borderColor: colors.tealBorder }
              : { borderColor: "transparent" },
          ]}
        >
          <FileText
            size={16}
            color={activeMode === "cheatsheet" ? colors.tealDark : colors.textMuted}
          />
          <Text
            style={{
              fontFamily:
                activeMode === "cheatsheet" ? fonts.displayBold : fonts.bodyMedium,
              fontSize: 13.5,
              color: activeMode === "cheatsheet" ? colors.text : colors.textMuted,
            }}
          >
            Cheat Sheet
          </Text>
        </SoundPressable>
      </View>

      {/* Animated PDF & Concept Scan Sequence */}
      {isScanning ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.tealBorder },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 15.5,
                color: colors.text,
              }}
            >
              Scanning PDF & Extracting Concepts
            </Text>
            <ActivityIndicator size="small" color={colors.teal} />
          </View>

          <View
            style={[
              styles.scanPreviewBox,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <View style={[styles.docLine, { width: "68%", backgroundColor: colors.borderStrong }]} />
            <View style={[styles.docLine, { width: "92%", backgroundColor: colors.border }]} />
            <View style={[styles.docLine, { width: "84%", backgroundColor: colors.border }]} />
            <View style={[styles.docLine, { width: "74%", backgroundColor: colors.border }]} />
            <View style={[styles.docLine, { width: "58%", backgroundColor: colors.border }]} />

            <Animated.View
              style={[
                styles.scanBeam,
                {
                  backgroundColor: colors.teal,
                  transform: [{ translateY: scanTranslateY }],
                },
              ]}
            />
          </View>

          <View style={{ gap: 8, marginTop: 12 }}>
            {scanSteps.map((label, idx) => {
              const done = scanStage > idx;
              const current = scanStage === idx;
              return (
                <View key={label} style={styles.scanStepRow}>
                  <CheckCircle2
                    size={16}
                    color={done ? colors.success : current ? colors.teal : colors.borderStrong}
                  />
                  <Text
                    style={{
                      fontFamily: current || done ? fonts.bodySemiBold : fonts.bodyRegular,
                      fontSize: 13,
                      color: done || current ? colors.text : colors.textMuted,
                    }}
                  >
                    {label}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      ) : activeMode === "flashcards" ? (
        <>
          {/* Progress & Controls Header */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.rowBetween}>
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 14,
                  color: colors.text,
                }}
              >
                Card {deck.length > 0 ? cardIndex + 1 : 0} of {deck.length}
              </Text>
              <View style={styles.inlineRow}>
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 12.5,
                    color: colors.success,
                  }}
                >
                  {masteredCount} Mastered
                </Text>
                <SoundPressable
                  onPress={handleShuffle}
                  style={[
                    styles.miniIconBtn,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <Shuffle size={14} color={colors.text} />
                </SoundPressable>
              </View>
            </View>

            <View
              style={[
                styles.progressTrack,
                { backgroundColor: colors.surfaceAlt, marginTop: 10 },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    backgroundColor: colors.teal,
                    width: `${deck.length > 0 ? ((cardIndex + 1) / deck.length) * 100 : 0}%`,
                  },
                ]}
              />
            </View>

            {!isUnlimited ? (
              <View style={[styles.rowBetween, { marginTop: 10 }]}>
                <Text
                  style={{
                    fontFamily: fonts.bodyRegular,
                    fontSize: 12,
                    color: remainingFree <= 2 ? colors.warning : colors.textMuted,
                  }}
                >
                  {remainingFree > 0
                    ? `${remainingFree} free card flips remaining today`
                    : "Daily 10-card free limit reached"}
                </Text>
                <SoundPressable
                  onPress={() => router.push("/(student)/mentorship" as Href)}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 12,
                      color: colors.tealDark,
                    }}
                  >
                    Unlock Unlimited →
                  </Text>
                </SoundPressable>
              </View>
            ) : null}
          </View>

          {/* Daily Limit Upgrade Gate (when Free user hits 10/10) */}
          {isLockedByQuota ? (
            <View
              style={[
                styles.card,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.warning,
                  padding: 20,
                },
              ]}
            >
              <View
                style={[
                  styles.lockBadge,
                  { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                ]}
              >
                <Lock size={18} color={colors.warning} />
              </View>
              <Text
                style={{
                  fontFamily: fonts.displayExtraBold,
                  fontSize: 18,
                  color: colors.text,
                  marginTop: 12,
                }}
              >
                Daily 10-Card Free Limit Reached
              </Text>
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 13.5,
                  color: colors.textSecondary,
                  lineHeight: 20,
                  marginTop: 6,
                }}
              >
                You studied 10 flashcards today. Book a 1:1 Mentorship session (₹700/hr) or apply a Village Student scholarship discount code to unlock Unlimited flashcards across all 118 NCERT chapters.
              </Text>

              <View style={{ gap: 10, marginTop: 16 }}>
                <SoundPressable
                  sound="notify"
                  onPress={() => router.push("/(student)/mentorship" as Href)}
                  style={[styles.fullPrimaryBtn, { backgroundColor: colors.teal }]}
                >
                  <Users size={17} color="#FFFFFF" />
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 14,
                      color: "#FFFFFF",
                    }}
                  >
                    Unlock Unlimited via 1:1 Mentorship
                  </Text>
                </SoundPressable>

                <SoundPressable
                  onPress={() =>
                    router.push("/(student)/mentorship?focusDiscount=1" as Href)
                  }
                  style={[
                    styles.secondaryBtn,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 13.5,
                      color: colors.text,
                    }}
                  >
                    Apply Village / Discount Code
                  </Text>
                </SoundPressable>

                <SoundPressable
                  onPress={() => setActiveMode("cheatsheet")}
                  style={{ alignSelf: "center", paddingVertical: 6 }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 13,
                      color: colors.tealDark,
                    }}
                  >
                    Continue reading {selectedMaterial.chapter} Cheat Sheet →
                  </Text>
                </SoundPressable>
              </View>
            </View>
          ) : currentCard ? (
            <>
              {/* 3D Interactive Flip Flashcard */}
              <SoundPressable
                sound="none"
                onPress={toggleFlip}
                accessibilityLabel="Flip flashcard"
                style={styles.flipContainer}
              >
                {/* FRONT FACE */}
                <Animated.View
                  style={[
                    styles.flipFace,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      transform: [{ perspective: 1100 }, { rotateY: frontRotateY }],
                    },
                  ]}
                  pointerEvents={isFlipped ? "none" : "auto"}
                >
                  <View style={styles.rowBetween}>
                    <View
                      style={[
                        styles.pill,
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
                        QUESTION · {currentCard.subject}
                      </Text>
                    </View>
                    {masteredIds[currentCard.id] ? (
                      <View
                        style={[
                          styles.pill,
                          { backgroundColor: colors.successSoft, borderColor: colors.success },
                        ]}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 11,
                            color: colors.success,
                          }}
                        >
                          Mastered
                        </Text>
                      </View>
                    ) : learningIds[currentCard.id] ? (
                      <View
                        style={[
                          styles.pill,
                          { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                        ]}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 11,
                            color: colors.warning,
                          }}
                        >
                          Reviewing
                        </Text>
                      </View>
                    ) : null}
                  </View>

                  <View style={styles.cardCenterBody}>
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 18,
                        color: colors.text,
                        lineHeight: 26,
                      }}
                    >
                      {currentCard.front_text}
                    </Text>

                    {currentCard.diagram_url ? (
                      <SoundPressable
                        onPress={() => setZoomImageUrl(currentCard.diagram_url)}
                        style={[
                          styles.diagramThumbWrap,
                          { borderColor: colors.border, backgroundColor: colors.surfaceAlt },
                        ]}
                      >
                        <Image
                          source={{ uri: currentCard.diagram_url }}
                          style={styles.diagramThumb}
                          resizeMode="contain"
                        />
                        <View
                          style={[
                            styles.zoomBadge,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                          ]}
                        >
                          <ZoomIn size={13} color={colors.text} />
                          <Text
                            style={{
                              fontFamily: fonts.bodySemiBold,
                              fontSize: 11,
                              color: colors.text,
                            }}
                          >
                            Inspect Diagram
                          </Text>
                        </View>
                      </SoundPressable>
                    ) : null}
                  </View>

                  <View style={[styles.flipHintBar, { borderTopColor: colors.border }]}>
                    <RotateCcw size={14} color={colors.tealDark} />
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 12.5,
                        color: colors.tealDark,
                      }}
                    >
                      Tap card to reveal answer & derivation
                    </Text>
                  </View>
                </Animated.View>

                {/* BACK FACE */}
                <Animated.View
                  style={[
                    styles.flipFace,
                    styles.flipFaceBack,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.tealBorder,
                      transform: [{ perspective: 1100 }, { rotateY: backRotateY }],
                    },
                  ]}
                  pointerEvents={isFlipped ? "auto" : "none"}
                >
                  <View style={styles.rowBetween}>
                    <View
                      style={[
                        styles.pill,
                        { backgroundColor: colors.successSoft, borderColor: colors.success },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 11,
                          color: colors.success,
                        }}
                      >
                        ANSWER & CONCEPT
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: fonts.bodyMedium,
                        fontSize: 11.5,
                        color: colors.textMuted,
                      }}
                    >
                      {currentCard.chapter_name}
                    </Text>
                  </View>

                  <View style={styles.cardCenterBody}>
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 16,
                        color: colors.text,
                        lineHeight: 24,
                      }}
                    >
                      {currentCard.back_text}
                    </Text>

                    {currentCard.exam_tags?.length ? (
                      <View style={[styles.badgeRow, { marginTop: 14 }]}>
                        {currentCard.exam_tags.slice(0, 4).map((tag) => (
                          <View
                            key={tag}
                            style={[
                              styles.pill,
                              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                            ]}
                          >
                            <Text
                              style={{
                                fontFamily: fonts.bodyMedium,
                                fontSize: 10.5,
                                color: colors.textSecondary,
                              }}
                            >
                              {tag}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </View>

                  <View style={[styles.flipHintBar, { borderTopColor: colors.border }]}>
                    <RotateCcw size={14} color={colors.textMuted} />
                    <Text
                      style={{
                        fontFamily: fonts.bodyMedium,
                        fontSize: 12,
                        color: colors.textMuted,
                      }}
                    >
                      Tap card to view question again
                    </Text>
                  </View>
                </Animated.View>
              </SoundPressable>

              {/* Still Learning vs Mastered Controls */}
              <View style={styles.feedbackRow}>
                <SoundPressable
                  sound="none"
                  onPress={() => handleMarkResponse("learning")}
                  style={[
                    styles.responseBtn,
                    { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                  ]}
                >
                  <RotateCcw size={17} color={colors.warning} />
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 14,
                      color: colors.warning,
                    }}
                  >
                    Still Learning
                  </Text>
                </SoundPressable>

                <SoundPressable
                  sound="none"
                  onPress={() => handleMarkResponse("mastered")}
                  style={[
                    styles.responseBtn,
                    { backgroundColor: colors.teal, borderColor: colors.teal },
                  ]}
                >
                  <Check size={17} color="#FFFFFF" />
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 14,
                      color: "#FFFFFF",
                    }}
                  >
                    Mastered
                  </Text>
                </SoundPressable>
              </View>

              {/* Prev / Next Navigation */}
              <View style={styles.rowBetween}>
                <SoundPressable
                  onPress={() => goToCard(cardIndex - 1)}
                  style={[
                    styles.navStepBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <ChevronLeft size={16} color={colors.text} />
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 13,
                      color: colors.text,
                    }}
                  >
                    Previous
                  </Text>
                </SoundPressable>

                <SoundPressable
                  onPress={() => goToCard(cardIndex + 1)}
                  style={[
                    styles.navStepBtn,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 13,
                      color: colors.text,
                    }}
                  >
                    Next Card
                  </Text>
                  <ChevronRight size={16} color={colors.text} />
                </SoundPressable>
              </View>
            </>
          ) : null}
        </>
      ) : (
        /* CHEAT SHEET GENERATOR VIEW */
        <View style={{ gap: 14 }}>
          {/* Voice Reader + Offline Download Action Bar */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.tealBorder },
            ]}
          >
            <View style={styles.rowBetween}>
              <View style={styles.inlineRow}>
                <Volume2 size={17} color={colors.tealDark} />
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 14,
                    color: colors.text,
                  }}
                >
                  Voice Cheat Sheet Reader
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: fonts.bodyMedium,
                  fontSize: 11.5,
                  color: colors.textMuted,
                }}
              >
                Line {Math.min(voice.currentLineIndex + 1, Math.max(1, voice.lines.length))}/
                {Math.max(1, voice.lines.length)}
              </Text>
            </View>

            {voice.isSpeaking || voice.isPaused ? (
              <View
                style={[
                  styles.activeVoiceLine,
                  { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodyMedium,
                    fontSize: 12.5,
                    color: colors.text,
                    lineHeight: 18,
                  }}
                >
                  {voice.lines[voice.currentLineIndex] || ""}
                </Text>
              </View>
            ) : null}

            <View style={styles.voiceControlsRow}>
              <SoundPressable
                onPress={() =>
                  voice.isSpeaking
                    ? voice.pause()
                    : voice.isPaused
                    ? voice.resume()
                    : voice.play(0)
                }
                style={[styles.primarySmallBtn, { backgroundColor: colors.teal }]}
              >
                {voice.isSpeaking ? (
                  <Pause size={15} color="#FFFFFF" />
                ) : (
                  <Play size={15} color="#FFFFFF" />
                )}
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 12.5,
                    color: "#FFFFFF",
                  }}
                >
                  {voice.isSpeaking ? "Pause" : voice.isPaused ? "Resume" : "Read Aloud"}
                </Text>
              </SoundPressable>

              {voice.isSpeaking || voice.isPaused ? (
                <SoundPressable
                  onPress={() => voice.stop()}
                  style={[
                    styles.miniIconBtn,
                    { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
                  ]}
                >
                  <Square size={13} color={colors.danger} />
                </SoundPressable>
              ) : null}

              <View style={styles.rateGroup}>
                {VOICE_RATES.map((r) => {
                  const active = voice.rate === r;
                  return (
                    <SoundPressable
                      key={r}
                      onPress={() => voice.setRate(r)}
                      style={[
                        styles.rateChip,
                        {
                          backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
                          borderColor: active ? colors.tealBorder : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 11,
                          color: active ? colors.tealDark : colors.textMuted,
                        }}
                      >
                        {r}x
                      </Text>
                    </SoundPressable>
                  );
                })}
              </View>
            </View>

            {/* Offline Download & Share Printable Sheet */}
            <View style={[styles.materialActionRow, { marginTop: 12 }]}>
              <SoundPressable
                sound="none"
                disabled={savingSheet}
                onPress={handleSaveCheatSheetOffline}
                style={[
                  styles.secondaryBtn,
                  {
                    flex: 1,
                    backgroundColor: isSheetAssetOffline ? colors.successSoft : colors.surfaceAlt,
                    borderColor: isSheetAssetOffline ? colors.success : colors.border,
                  },
                ]}
              >
                {savingSheet ? (
                  <ActivityIndicator size="small" color={colors.teal} />
                ) : (
                  <Download
                    size={16}
                    color={isSheetAssetOffline ? colors.success : colors.text}
                  />
                )}
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 13,
                    color: isSheetAssetOffline ? colors.success : colors.text,
                  }}
                >
                  {isSheetAssetOffline ? "Saved Offline · Update" : "Download Offline Sheet"}
                </Text>
              </SoundPressable>

              {savedLocalUri ? (
                <SoundPressable
                  onPress={handleShareSavedSheet}
                  style={[
                    styles.miniIconBtn,
                    {
                      height: 40,
                      width: 44,
                      backgroundColor: colors.tealSoft,
                      borderColor: colors.tealBorder,
                    },
                  ]}
                >
                  <Share2 size={16} color={colors.tealDark} />
                </SoundPressable>
              ) : null}
            </View>
          </View>

          {/* Single-Page High-Yield Formula Sheet */}
          <View
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 17,
                color: colors.text,
              }}
            >
              {cheatSheet.title}
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12.5,
                color: colors.textMuted,
                marginTop: 2,
              }}
            >
              {cheatSheet.subject} · Class {cheatSheet.class_level} · Ch. {cheatSheet.chapter_number}
            </Text>

            {cheatSheet.pdf_or_image_url ? (
              <SoundPressable
                onPress={() => setZoomImageUrl(cheatSheet.pdf_or_image_url)}
                style={[
                  styles.diagramThumbWrap,
                  {
                    marginTop: 12,
                    borderColor: colors.border,
                    backgroundColor: colors.surfaceAlt,
                  },
                ]}
              >
                <Image
                  source={{ uri: cheatSheet.pdf_or_image_url }}
                  style={styles.diagramThumb}
                  resizeMode="contain"
                />
                <View
                  style={[
                    styles.zoomBadge,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <ZoomIn size={13} color={colors.text} />
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 11,
                      color: colors.text,
                    }}
                  >
                    Zoom Diagram
                  </Text>
                </View>
              </SoundPressable>
            ) : null}

            {/* Core Formulas */}
            <Text
              style={[
                styles.sectionLabel,
                { fontFamily: fonts.displayBold, color: colors.text, marginTop: 16 },
              ]}
            >
              High-Yield Formulas
            </Text>
            <View style={{ gap: 10, marginTop: 8 }}>
              {cheatSheet.formulas.map((fm, idx) => (
                <View
                  key={`${fm.name}-${idx}`}
                  style={[
                    styles.formulaBox,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.rowBetween}>
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 13,
                        color: colors.text,
                        flex: 1,
                      }}
                    >
                      {fm.name}
                    </Text>
                    {fm.units ? (
                      <Text
                        style={{
                          fontFamily: fonts.bodyMedium,
                          fontSize: 11,
                          color: colors.textMuted,
                        }}
                      >
                        [{fm.units}]
                      </Text>
                    ) : null}
                  </View>
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 14.5,
                      color: colors.tealDark,
                      marginTop: 5,
                    }}
                  >
                    {fm.expression}
                  </Text>
                  {fm.note ? (
                    <Text
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 12,
                        color: colors.textSecondary,
                        marginTop: 4,
                      }}
                    >
                      {fm.note}
                    </Text>
                  ) : null}
                </View>
              ))}
            </View>

            {/* Key Points */}
            <Text
              style={[
                styles.sectionLabel,
                { fontFamily: fonts.displayBold, color: colors.text, marginTop: 18 },
              ]}
            >
              NCERT Key Takeaways
            </Text>
            <View style={{ gap: 8, marginTop: 8 }}>
              {cheatSheet.key_points.map((pt, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <View style={[styles.bulletDot, { backgroundColor: colors.teal }]} />
                  <Text
                    style={{
                      flex: 1,
                      fontFamily: fonts.bodyRegular,
                      fontSize: 13.5,
                      color: colors.textSecondary,
                      lineHeight: 20,
                    }}
                  >
                    {pt}
                  </Text>
                </View>
              ))}
            </View>

            {/* Exam Traps */}
            {cheatSheet.common_traps.length > 0 ? (
              <View
                style={[
                  styles.trapCard,
                  {
                    backgroundColor: colors.warningSoft,
                    borderColor: colors.warning,
                    marginTop: 16,
                  },
                ]}
              >
                <View style={styles.inlineRow}>
                  <AlertTriangle size={16} color={colors.warning} />
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 13.5,
                      color: colors.warning,
                    }}
                  >
                    Common Exam Traps
                  </Text>
                </View>
                <View style={{ gap: 6, marginTop: 8 }}>
                  {cheatSheet.common_traps.map((trap, idx) => (
                    <Text
                      key={idx}
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 13,
                        color: colors.text,
                        lineHeight: 19,
                      }}
                    >
                      • {trap}
                    </Text>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Exam Tips */}
            {cheatSheet.exam_tips.length > 0 ? (
              <View
                style={[
                  styles.trapCard,
                  {
                    backgroundColor: colors.tealSoft,
                    borderColor: colors.tealBorder,
                    marginTop: 12,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 13.5,
                    color: colors.tealDark,
                  }}
                >
                  High-Speed Exam Tips
                </Text>
                <View style={{ gap: 6, marginTop: 6 }}>
                  {cheatSheet.exam_tips.map((tip, idx) => (
                    <Text
                      key={idx}
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 13,
                        color: colors.text,
                        lineHeight: 19,
                      }}
                    >
                      • {tip}
                    </Text>
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        </View>
      )}

      {/* Study Material / PDF Picker Modal */}
      <Modal
        visible={pickerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerOpen(false)}
      >
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
                borderTopLeftRadius: radii.xl,
                borderTopRightRadius: radii.xl,
              },
            ]}
          >
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <View>
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 16.5,
                    color: colors.text,
                  }}
                >
                  Select NCERT PDF / Chapter
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.bodyRegular,
                    fontSize: 12,
                    color: colors.textMuted,
                  }}
                >
                  Scan any chapter to generate flashcards & cheat sheet
                </Text>
              </View>
              <SoundPressable
                onPress={() => setPickerOpen(false)}
                style={[
                  styles.miniIconBtn,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <X size={17} color={colors.text} />
              </SoundPressable>
            </View>

            <View style={{ padding: 14, gap: 10 }}>
              <View
                style={[
                  styles.searchBox,
                  { backgroundColor: colors.inputBg, borderColor: colors.border },
                ]}
              >
                <Search size={16} color={colors.textMuted} />
                <TextInput
                  value={pickerQuery}
                  onChangeText={setPickerQuery}
                  placeholder="Search chapter or subject..."
                  placeholderTextColor={colors.placeholder}
                  style={{
                    flex: 1,
                    fontFamily: fonts.bodyRegular,
                    fontSize: 14,
                    color: colors.text,
                    paddingVertical: 8,
                  }}
                />
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {(["All", ...SUBJECTS] as Array<"All" | Subject>).map((subj) => {
                  const active = pickerSubject === subj;
                  return (
                    <SoundPressable
                      key={subj}
                      onPress={() => setPickerSubject(subj)}
                      style={[
                        styles.filterChip,
                        {
                          backgroundColor: active ? colors.teal : colors.surfaceAlt,
                          borderColor: active ? colors.teal : colors.border,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 12.5,
                          color: active ? "#FFFFFF" : colors.textSecondary,
                        }}
                      >
                        {subj}
                      </Text>
                    </SoundPressable>
                  );
                })}
              </ScrollView>
            </View>

            <FlatList
              data={filteredCatalog}
              keyExtractor={(item) => `${item.subject}-${item.chapter}-${item.id}`}
              style={{ maxHeight: 420 }}
              contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 24, gap: 8 }}
              initialNumToRender={16}
              renderItem={({ item }) => {
                const isSelected =
                  item.subject === selectedMaterial.subject &&
                  item.chapter === selectedMaterial.chapter;
                return (
                  <SoundPressable
                    onPress={() => {
                      setPickerOpen(false);
                      runPdfConceptScan(item);
                    }}
                    style={[
                      styles.pickerRow,
                      {
                        backgroundColor: isSelected ? colors.tealSoft : colors.surfaceAlt,
                        borderColor: isSelected ? colors.tealBorder : colors.border,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontFamily: fonts.displayBold,
                          fontSize: 14,
                          color: colors.text,
                        }}
                      >
                        {item.chapter}
                      </Text>
                      <Text
                        style={{
                          fontFamily: fonts.bodyRegular,
                          fontSize: 12,
                          color: colors.textMuted,
                          marginTop: 2,
                        }}
                      >
                        {item.subject} · Class {item.classLevel}
                        {item.pdfUrl ? " · NCERT PDF Ready" : ""}
                      </Text>
                    </View>
                    <ScanLine
                      size={17}
                      color={isSelected ? colors.tealDark : colors.textMuted}
                    />
                  </SoundPressable>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Diagram Zoom Modal */}
      <Modal
        visible={Boolean(zoomImageUrl)}
        transparent
        animationType="fade"
        onRequestClose={() => setZoomImageUrl(null)}
      >
        <View style={[styles.zoomModalWrap, { backgroundColor: "rgba(10, 14, 20, 0.9)" }]}>
          <SoundPressable
            onPress={() => setZoomImageUrl(null)}
            style={[
              styles.zoomCloseBtn,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <X size={20} color={colors.text} />
          </SoundPressable>
          {zoomImageUrl ? (
            <Image
              source={{ uri: zoomImageUrl }}
              style={styles.zoomFullImage}
              resizeMode="contain"
            />
          ) : null}
        </View>
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 15,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  materialActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 12,
  },
  secondaryBtn: {
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  primarySmallBtn: {
    height: 42,
    borderRadius: 12,
    paddingHorizontal: 15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  fullPrimaryBtn: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  segmentedTrack: {
    flexDirection: "row",
    borderWidth: 1,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  segmentedBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  scanPreviewBox: {
    height: 124,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
    padding: 16,
    justifyContent: "space-between",
    overflow: "hidden",
  },
  docLine: {
    height: 10,
    borderRadius: 6,
  },
  scanBeam: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 3,
    top: 2,
    opacity: 0.9,
  },
  scanStepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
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
  miniIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  lockBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  flipContainer: {
    minHeight: 330,
    position: "relative",
  },
  flipFace: {
    minHeight: 330,
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    justifyContent: "space-between",
    backfaceVisibility: "hidden",
  },
  flipFaceBack: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardCenterBody: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: 14,
  },
  diagramThumbWrap: {
    marginTop: 14,
    borderRadius: 12,
    borderWidth: 1,
    height: 128,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },
  diagramThumb: {
    width: "100%",
    height: "100%",
  },
  zoomBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  flipHintBar: {
    borderTopWidth: 1,
    paddingTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  feedbackRow: {
    flexDirection: "row",
    gap: 10,
  },
  responseBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  navStepBtn: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  activeVoiceLine: {
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  voiceControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  rateGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginLeft: "auto",
  },
  rateChip: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  sectionLabel: {
    fontSize: 14.5,
  },
  formulaBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  bulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },
  trapCard: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  modalSheet: {
    borderTopWidth: 1,
    maxHeight: "82%",
  },
  modalHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  searchBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  pickerRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  zoomModalWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  zoomCloseBtn: {
    position: "absolute",
    top: 48,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  zoomFullImage: {
    width: "100%",
    height: "75%",
  },
});
