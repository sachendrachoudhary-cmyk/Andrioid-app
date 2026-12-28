import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter, type Href } from "expo-router";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  FileText,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Layers,
  Pause,
  Play,
  Send,
  Settings,
  Square,
  Trash2,
  Users,
  Volume2,
} from "lucide-react-native";
import { AppShell, type DrawerNavItem } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { solveAiDoubt, uploadToCloudinary } from "@/lib/api";
import { playSound } from "@/lib/sound";
import { dispatchUserNotification } from "@/lib/notifications";
import { useVoiceReader, type VoiceRate } from "@/lib/voice";
import type { Subject } from "@/data";

const DOUBT_HERO_IMG = require("../../../assets/images/doubt-scanner.jpg");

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

const SUBJECT_LIST: Subject[] = ["Physics", "Chemistry", "Mathematics", "Biology"];
const VOICE_RATES: VoiceRate[] = [0.75, 1.0, 1.25, 1.5];

const SAMPLE_PROMPTS: Array<{ label: string; subject: Subject; prompt: string }> = [
  {
    label: "Kinematics (u=0, a=4, t=5)",
    subject: "Physics",
    prompt: "Find final velocity and displacement for u=0, a=4, t=5",
  },
  {
    label: "Quadratic x² − 5x + 6 = 0",
    subject: "Mathematics",
    prompt: "x^2 - 5x + 6 = 0",
  },
  {
    label: "Ohm's Law (V=12, R=6)",
    subject: "Physics",
    prompt: "Calculate current and power using Ohm's law for V=12, R=6",
  },
];

interface DoubtRecord {
  id: string;
  student_id: string;
  subject: string;
  question_text: string;
  image_url: string | null;
  cloudinary_public_id?: string | null;
  ai_solution: string;
  provider: string;
  created_at: string;
}

interface ParsedSolution {
  steps: string[];
  formulas: string[];
  finalAnswer: string | null;
}

function doubtHistoryKey(userId: string): string {
  return `gyavu_ai_doubts_${userId}`;
}

function cleanMarkdownInline(line: string): string {
  return line
    .replace(/^#{1,6}\s+/, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}

function parseSolutionText(raw: string): ParsedSolution {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => cleanMarkdownInline(l))
    .filter(Boolean);

  let finalAnswer: string | null = null;
  const formulas: string[] = [];
  const steps: string[] = [];

  for (const line of lines) {
    const lower = line.toLowerCase();
    if (
      lower.startsWith("final answer:") ||
      lower.startsWith("answer:") ||
      lower.includes("final answer:")
    ) {
      const idx = lower.indexOf("answer:");
      finalAnswer = line.slice(idx + "answer:".length).trim() || line;
      continue;
    }

    if (
      lower.startsWith("formula:") ||
      lower.includes(" = ") ||
      line.includes("⇒") ||
      line.includes("v = u") ||
      line.includes("s = u")
    ) {
      if (line.length <= 130 && !formulas.includes(line)) {
        formulas.push(line);
      }
    }

    steps.push(line);
  }

  return { steps, formulas: formulas.slice(0, 4), finalAnswer };
}

export default function AiTeacherScreen() {
  const { colors, fonts } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const [subject, setSubject] = useState<Subject>("Physics");
  const [questionText, setQuestionText] = useState("");
  const [pickedImageUri, setPickedImageUri] = useState<string | null>(null);
  const [pickedImageName, setPickedImageName] = useState<string | undefined>(undefined);
  const [pickedMimeType, setPickedMimeType] = useState<string | undefined>(undefined);

  const [statusPhase, setStatusPhase] = useState<"idle" | "uploading" | "solving">("idle");
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const [activeDoubt, setActiveDoubt] = useState<DoubtRecord | null>(null);
  const [history, setHistory] = useState<DoubtRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const voice = useVoiceReader(activeDoubt?.ai_solution ?? "");

  const loadHistory = useCallback(async () => {
    const uid = user?.id ?? "guest";
    setLoadingHistory(true);
    let localItems: DoubtRecord[] = [];
    try {
      const raw = await AsyncStorage.getItem(doubtHistoryKey(uid));
      if (raw) localItems = JSON.parse(raw) as DoubtRecord[];
    } catch {
      localItems = [];
    }

    if (isSupabaseConfigured && user?.id) {
      try {
        const { data, error } = await supabase
          .from("ai_doubts")
          .select("*")
          .eq("student_id", user.id)
          .order("created_at", { ascending: false })
          .limit(25);

        if (!error && Array.isArray(data)) {
          const remote: DoubtRecord[] = data.map((row) => ({
            id: String(row.id),
            student_id: String(row.student_id),
            subject: String(row.subject ?? "Physics"),
            question_text: String(row.question_text ?? ""),
            image_url: row.image_url ? String(row.image_url) : null,
            cloudinary_public_id: row.cloudinary_public_id
              ? String(row.cloudinary_public_id)
              : null,
            ai_solution: String(row.ai_solution ?? ""),
            provider: String(row.provider ?? "gemini-2.5-flash"),
            created_at: String(row.created_at ?? new Date().toISOString()),
          }));

          const seen = new Set(remote.map((r) => r.id));
          const merged = [
            ...remote,
            ...localItems.filter((l) => !seen.has(l.id)),
          ]
            .sort(
              (a, b) =>
                new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
            )
            .slice(0, 30);

          setHistory(merged);
          await AsyncStorage.setItem(doubtHistoryKey(uid), JSON.stringify(merged)).catch(
            () => {}
          );
          setLoadingHistory(false);
          return;
        }
      } catch {
        // fall through to local
      }
    }

    setHistory(localItems);
    setLoadingHistory(false);
  }, [user?.id]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handlePickCamera = async () => {
    playSound("tap");
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Camera Permission Required",
        "Allow camera access to scan handwritten numericals and NCERT diagrams."
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setPickedImageUri(asset.uri);
      setPickedImageName(asset.fileName ?? `doubt_${Date.now()}.jpg`);
      setPickedMimeType(asset.mimeType ?? "image/jpeg");
      setUploadNotice(null);
      playSound("success");
    }
  };

  const handlePickGallery = async () => {
    playSound("tap");
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Photo Library Permission Required",
        "Allow photo library access to pick a doubt screenshot or textbook picture."
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setPickedImageUri(asset.uri);
      setPickedImageName(asset.fileName ?? `doubt_${Date.now()}.jpg`);
      setPickedMimeType(asset.mimeType ?? "image/jpeg");
      setUploadNotice(null);
      playSound("success");
    }
  };

  const handleSolveDoubt = async () => {
    const trimmed = questionText.trim();
    if (!trimmed && !pickedImageUri) {
      playSound("alert");
      Alert.alert(
        "Add a Question or Photo",
        "Snap a photo of your numerical/concept or type the doubt below."
      );
      return;
    }

    voice.stop();
    setUploadNotice(null);

    let cloudImageUrl: string | undefined;
    let cloudinaryPublicId: string | undefined;

    if (pickedImageUri) {
      setStatusPhase("uploading");
      try {
        const uploaded = await uploadToCloudinary({
          fileUri: pickedImageUri,
          mimeType: pickedMimeType,
          fileName: pickedImageName,
          folder: "gyavu/doubts",
          uploaderId: user?.id,
          uploaderRole: "student",
          uploaderEmail: user?.email,
          contextTag: "doubt",
        });
        cloudImageUrl = uploaded.secureUrl;
        cloudinaryPublicId = uploaded.publicId;
        setUploadNotice("Photo securely archived in Cloudinary Media Library.");
      } catch {
        setUploadNotice(
          "Cloud photo upload unavailable offline — solving with on-device NCERT engine."
        );
      }
    }

    setStatusPhase("solving");
    try {
      const res = await solveAiDoubt({
        studentId: user?.id,
        subject,
        questionText: trimmed || "Solve the question shown in my attached doubt photo.",
        imageUrl: cloudImageUrl,
        cloudinaryPublicId,
      });

      const uid = user?.id ?? "guest";
      const record: DoubtRecord = {
        id: res.doubtId || `doubt_${Date.now()}`,
        student_id: uid,
        subject,
        question_text: trimmed || "Photo Doubt Scan",
        image_url: cloudImageUrl || pickedImageUri || null,
        cloudinary_public_id: cloudinaryPublicId || null,
        ai_solution: res.solution,
        provider: res.provider || "gemini-2.5-flash",
        created_at: new Date().toISOString(),
      };

      setActiveDoubt(record);
      const nextHistory = [record, ...history.filter((h) => h.id !== record.id)].slice(
        0,
        30
      );
      setHistory(nextHistory);
      await AsyncStorage.setItem(doubtHistoryKey(uid), JSON.stringify(nextHistory)).catch(
        () => {}
      );

      playSound("success");
      if (user?.id) {
        await dispatchUserNotification({
          userId: user.id,
          title: `AI Doubt Solved (${subject})`,
          body: `${record.question_text.slice(0, 76)}${
            record.question_text.length > 76 ? "…" : ""
          }`,
          category: "ai_doubt",
          soundKey: "success",
        });
      }

      setQuestionText("");
      setPickedImageUri(null);
    } catch (err) {
      playSound("alert");
      Alert.alert(
        "Solver Error",
        err instanceof Error ? err.message : "Could not solve this doubt right now."
      );
    } finally {
      setStatusPhase("idle");
    }
  };

  const parsedSolution = useMemo(
    () => (activeDoubt ? parseSolutionText(activeDoubt.ai_solution) : null),
    [activeDoubt]
  );

  return (
    <AppShell
      title="AI Teacher & Doubt Scanner"
      subtitle="Snap any numerical or conceptual question for NCERT-verified step-by-step solving."
      navItems={STUDENT_NAV_ITEMS}
    >
      {/* Compact Documentary Hero Strip */}
      <View
        style={[
          styles.heroStrip,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Image source={DOUBT_HERO_IMG} style={styles.heroImage} resizeMode="cover" />
        <View style={styles.heroTextCol}>
          <View
            style={[
              styles.pill,
              {
                alignSelf: "flex-start",
                backgroundColor: colors.tealSoft,
                borderColor: colors.tealBorder,
              },
            ]}
          >
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 10.5,
                color: colors.tealDark,
              }}
            >
              GEMINI 2.5 FLASH + SYMBOLIC SOLVER
            </Text>
          </View>
          <Text
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 15,
              color: colors.text,
              marginTop: 6,
            }}
          >
            Photo & Numerical Doubt Solver
          </Text>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12,
              color: colors.textMuted,
              marginTop: 3,
              lineHeight: 17,
            }}
          >
            Physics, Chemistry, Mathematics & Biology · Voice read-aloud included
          </Text>
        </View>
      </View>

      {/* Doubt Composer Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text
          style={{
            fontFamily: fonts.displayBold,
            fontSize: 13.5,
            color: colors.text,
          }}
        >
          1. Choose Subject
        </Text>
        <View style={styles.subjectRow}>
          {SUBJECT_LIST.map((subj) => {
            const active = subject === subj;
            return (
              <SoundPressable
                key={subj}
                onPress={() => setSubject(subj)}
                style={[
                  styles.subjectChip,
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
        </View>

        <Text
          style={{
            fontFamily: fonts.displayBold,
            fontSize: 13.5,
            color: colors.text,
            marginTop: 14,
          }}
        >
          2. Scan Doubt Photo (Optional)
        </Text>

        <View style={styles.photoBtnRow}>
          <SoundPressable
            sound="none"
            onPress={handlePickCamera}
            style={[
              styles.photoActionBtn,
              { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
            ]}
          >
            <Camera size={17} color={colors.tealDark} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 13,
                color: colors.tealDark,
              }}
            >
              Take Photo
            </Text>
          </SoundPressable>

          <SoundPressable
            sound="none"
            onPress={handlePickGallery}
            style={[
              styles.photoActionBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <ImageIcon size={17} color={colors.text} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 13,
                color: colors.text,
              }}
            >
              From Gallery
            </Text>
          </SoundPressable>
        </View>

        {pickedImageUri ? (
          <View
            style={[
              styles.previewCard,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.tealBorder },
            ]}
          >
            <Image
              source={{ uri: pickedImageUri }}
              style={styles.previewThumb}
              resizeMode="cover"
            />
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 13,
                  color: colors.text,
                }}
              >
                Doubt Photo Attached
              </Text>
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 11.5,
                  color: colors.textMuted,
                  marginTop: 2,
                }}
              >
                Uploads to Cloudinary gyavu/doubts on solve
              </Text>
            </View>
            <SoundPressable
              onPress={() => setPickedImageUri(null)}
              style={[
                styles.iconBtn,
                { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
              ]}
            >
              <Trash2 size={15} color={colors.danger} />
            </SoundPressable>
          </View>
        ) : null}

        <Text
          style={{
            fontFamily: fonts.displayBold,
            fontSize: 13.5,
            color: colors.text,
            marginTop: 14,
          }}
        >
          3. Type Numerical or Concept
        </Text>
        <TextInput
          value={questionText}
          onChangeText={setQuestionText}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          placeholder="e.g., A block starts from rest with a = 4 m/s² for t = 5 s. Find velocity & displacement..."
          placeholderTextColor={colors.placeholder}
          style={[
            styles.textArea,
            {
              backgroundColor: colors.inputBg,
              borderColor: colors.border,
              color: colors.text,
              fontFamily: fonts.bodyRegular,
            },
          ]}
        />

        {/* Quick one-tap example chips */}
        <View style={styles.sampleWrap}>
          {SAMPLE_PROMPTS.map((item) => (
            <SoundPressable
              key={item.label}
              onPress={() => {
                setSubject(item.subject);
                setQuestionText(item.prompt);
              }}
              style={[
                styles.sampleChip,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.bodyMedium,
                  fontSize: 11.5,
                  color: colors.textSecondary,
                }}
              >
                Try: {item.label}
              </Text>
            </SoundPressable>
          ))}
        </View>

        {uploadNotice ? (
          <Text
            style={{
              fontFamily: fonts.bodyMedium,
              fontSize: 12,
              color: colors.tealDark,
              marginTop: 8,
            }}
          >
            {uploadNotice}
          </Text>
        ) : null}

        <SoundPressable
          sound="none"
          disabled={statusPhase !== "idle"}
          onPress={handleSolveDoubt}
          style={[
            styles.solveBtn,
            {
              backgroundColor: colors.teal,
              opacity: statusPhase !== "idle" ? 0.72 : 1,
            },
          ]}
        >
          {statusPhase !== "idle" ? (
            <>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 14.5,
                  color: "#FFFFFF",
                }}
              >
                {statusPhase === "uploading"
                  ? "Uploading Photo to Cloudinary…"
                  : "Solving Step-by-Step…"}
              </Text>
            </>
          ) : (
            <>
              <Send size={16} color="#FFFFFF" />
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 14.5,
                  color: "#FFFFFF",
                }}
              >
                Solve Doubt Step-by-Step
              </Text>
            </>
          )}
        </SoundPressable>
      </View>

      {/* Active Solution Viewer */}
      {activeDoubt && parsedSolution ? (
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.tealBorder },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.inlineRow}>
              <CheckCircle2 size={18} color={colors.success} />
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 15.5,
                  color: colors.text,
                }}
              >
                Step-by-Step Solution
              </Text>
            </View>
            <View
              style={[
                styles.pill,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 10.5,
                  color: colors.textSecondary,
                }}
              >
                {activeDoubt.provider.includes("gemini")
                  ? "Gemini 2.5 Flash"
                  : "NCERT Symbolic"}
              </Text>
            </View>
          </View>

          <Text
            style={{
              fontFamily: fonts.bodySemiBold,
              fontSize: 13,
              color: colors.textSecondary,
              marginTop: 8,
            }}
          >
            {activeDoubt.subject}: {activeDoubt.question_text}
          </Text>

          {activeDoubt.image_url ? (
            <Image
              source={{ uri: activeDoubt.image_url }}
              style={[
                styles.solutionImage,
                { borderColor: colors.border, backgroundColor: colors.surfaceAlt },
              ]}
              resizeMode="contain"
            />
          ) : null}

          {/* Voice Read Aloud Bar */}
          <View
            style={[
              styles.voiceBar,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <SoundPressable
              onPress={() =>
                voice.isSpeaking
                  ? voice.pause()
                  : voice.isPaused
                  ? voice.resume()
                  : voice.play(0)
              }
              style={[styles.voicePlayBtn, { backgroundColor: colors.teal }]}
            >
              {voice.isSpeaking ? (
                <Pause size={14} color="#FFFFFF" />
              ) : (
                <Volume2 size={14} color="#FFFFFF" />
              )}
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 12,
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
                  styles.iconBtn,
                  { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
                ]}
              >
                <Square size={12} color={colors.danger} />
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
                        backgroundColor: active ? colors.tealSoft : colors.surface,
                        borderColor: active ? colors.tealBorder : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 10.5,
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

          {/* Highlighted Formulas */}
          {parsedSolution.formulas.length > 0 ? (
            <View
              style={[
                styles.formulaPanel,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 12,
                  color: colors.tealDark,
                  textTransform: "uppercase",
                  letterSpacing: 0.4,
                }}
              >
                Key Equations Used
              </Text>
              {parsedSolution.formulas.map((fm, idx) => (
                <Text
                  key={idx}
                  style={{
                    fontFamily: fonts.displaySemiBold,
                    fontSize: 13.5,
                    color: colors.text,
                    marginTop: 5,
                  }}
                >
                  {fm}
                </Text>
              ))}
            </View>
          ) : null}

          {/* Step-by-Step Breakdown */}
          <View style={{ gap: 8, marginTop: 12 }}>
            {parsedSolution.steps.map((line, idx) => (
              <Text
                key={idx}
                style={{
                  fontFamily:
                    idx === 0 ? fonts.displayBold : fonts.bodyRegular,
                  fontSize: idx === 0 ? 14.5 : 13.5,
                  color: idx === 0 ? colors.text : colors.textSecondary,
                  lineHeight: 20.5,
                }}
              >
                {line}
              </Text>
            ))}
          </View>

          {/* Final Boxed Answer */}
          {parsedSolution.finalAnswer ? (
            <View
              style={[
                styles.finalBox,
                { backgroundColor: colors.successSoft, borderColor: colors.success },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 11,
                  color: colors.success,
                  textTransform: "uppercase",
                  letterSpacing: 0.6,
                }}
              >
                Final Boxed Answer
              </Text>
              <Text
                style={{
                  fontFamily: fonts.displayExtraBold,
                  fontSize: 16,
                  color: colors.text,
                  marginTop: 4,
                }}
              >
                {parsedSolution.finalAnswer}
              </Text>
            </View>
          ) : null}

          {/* 1:1 Teacher Follow-up Link */}
          <SoundPressable
            onPress={() => router.push("/(student)/mentorship" as Href)}
            style={[
              styles.mentorHintRow,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Users size={16} color={colors.tealDark} />
            <Text
              style={{
                flex: 1,
                fontFamily: fonts.bodyMedium,
                fontSize: 12.5,
                color: colors.textSecondary,
              }}
            >
              Still stuck on this chapter? Book a 1:1 mentor session (₹700/hr)
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12.5,
                color: colors.tealDark,
              }}
            >
              Book →
            </Text>
          </SoundPressable>
        </View>
      ) : null}

      {/* Private Doubt History (Strictly Scoped to This Student) */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={styles.inlineRow}>
            <Clock size={16} color={colors.textSecondary} />
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 15,
                color: colors.text,
              }}
            >
              Your Doubt History
            </Text>
          </View>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12,
              color: colors.textMuted,
            }}
          >
            Private · {history.length} saved
          </Text>
        </View>

        {loadingHistory ? (
          <ActivityIndicator
            size="small"
            color={colors.teal}
            style={{ marginVertical: 18 }}
          />
        ) : history.length === 0 ? (
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 13,
              color: colors.textMuted,
              marginTop: 10,
              lineHeight: 19,
            }}
          >
            No doubts scanned yet. Snap a textbook numerical or try an example above to build your personal revision log.
          </Text>
        ) : (
          <View style={{ gap: 10, marginTop: 12 }}>
            {history.map((item) => {
              const selected = activeDoubt?.id === item.id;
              return (
                <SoundPressable
                  key={item.id}
                  onPress={() => {
                    voice.stop();
                    setActiveDoubt(item);
                  }}
                  style={[
                    styles.historyRow,
                    {
                      backgroundColor: selected ? colors.tealSoft : colors.surfaceAlt,
                      borderColor: selected ? colors.tealBorder : colors.border,
                    },
                  ]}
                >
                  {item.image_url ? (
                    <Image
                      source={{ uri: item.image_url }}
                      style={styles.historyThumb}
                      resizeMode="cover"
                    />
                  ) : null}
                  <View style={{ flex: 1 }}>
                    <View style={styles.rowBetween}>
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 11.5,
                          color: colors.tealDark,
                        }}
                      >
                        {item.subject}
                      </Text>
                      <Text
                        style={{
                          fontFamily: fonts.bodyRegular,
                          fontSize: 11,
                          color: colors.textMuted,
                        }}
                      >
                        {new Date(item.created_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </Text>
                    </View>
                    <Text
                      numberOfLines={2}
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 13.5,
                        color: colors.text,
                        marginTop: 3,
                      }}
                    >
                      {item.question_text}
                    </Text>
                  </View>
                </SoundPressable>
              );
            })}
          </View>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  heroStrip: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
    flexDirection: "row",
    alignItems: "center",
  },
  heroImage: {
    width: 108,
    height: 108,
  },
  heroTextCol: {
    flex: 1,
    padding: 12,
  },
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
    gap: 7,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  subjectRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  subjectChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  photoBtnRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
  },
  photoActionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  previewCard: {
    marginTop: 10,
    borderWidth: 1,
    borderRadius: 12,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  previewThumb: {
    width: 52,
    height: 52,
    borderRadius: 8,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  textArea: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 96,
    fontSize: 14,
  },
  sampleWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 10,
  },
  sampleChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  solveBtn: {
    marginTop: 14,
    height: 48,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  solutionImage: {
    width: "100%",
    height: 150,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 10,
  },
  voiceBar: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 9,
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  voicePlayBtn: {
    height: 34,
    borderRadius: 9,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  rateGroup: {
    flexDirection: "row",
    gap: 5,
    marginLeft: "auto",
  },
  rateChip: {
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 7,
    borderWidth: 1,
  },
  formulaPanel: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  finalBox: {
    marginTop: 14,
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
  },
  mentorHintRow: {
    marginTop: 14,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  historyRow: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  historyThumb: {
    width: 46,
    height: 46,
    borderRadius: 8,
  },
});
