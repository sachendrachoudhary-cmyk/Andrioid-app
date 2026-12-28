import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { WebView, type WebViewMessageEvent } from "react-native-webview";
import { useLocalSearchParams, useRouter, type Href } from "expo-router";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileText,
  GraduationCap,
  Home,
  Info,
  Layers,
  Settings,
  ShieldCheck,
  Tag,
  Users,
  Video,
  X,
} from "lucide-react-native";
import { AppShell, type DrawerNavItem } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { useTheme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import {
  createMentorshipOrder,
  getApiBaseUrl,
  getCheckoutWebViewUrl,
  verifyMentorshipPayment,
  type MentorshipOrderRequest,
} from "@/lib/api";
import { playSound } from "@/lib/sound";
import { dispatchUserNotification } from "@/lib/notifications";
import { SUBJECTS, type Subject } from "@/data";

const MENTORSHIP_HERO_IMG = require("../../../assets/images/mentorship-live.jpg");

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

const RATE_PER_HOUR_INR = 700;
const HOUR_OPTIONS = [1, 2, 3, 4, 5];
const TIME_SLOTS = [
  { label: "06:30 AM IST", hour: 6, minute: 30 },
  { label: "04:30 PM IST", hour: 16, minute: 30 },
  { label: "06:00 PM IST", hour: 18, minute: 0 },
  { label: "07:30 PM IST", hour: 19, minute: 30 },
  { label: "09:00 PM IST", hour: 21, minute: 0 },
];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface MentorProfile {
  id: string;
  full_name: string;
  avatar_url?: string | null;
  subjects: string[];
  experience_years: number;
  hourly_rate: number;
  bio: string;
  credential: string;
  isLiveDb?: boolean;
}

const CURATED_FALLBACK_MENTORS: MentorProfile[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    full_name: "Dr. Arvind Kulkarni",
    subjects: ["Physics"],
    experience_years: 11,
    hourly_rate: 700,
    credential: "M.Tech, IIT Delhi · JEE & IISER Physics Mentor",
    bio: "Specializes in Mechanics, Rotational Dynamics, Electrodynamics, and rapid numerical error elimination.",
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    full_name: "Dr. Meenakshi Nair",
    subjects: ["Biology", "Chemistry"],
    experience_years: 9,
    hourly_rate: 700,
    credential: "MBBS, AIIMS New Delhi · NEET Biology & Organic",
    bio: "NCERT line-by-line mastery for Human Physiology, Genetics, Biotechnology, and assertion-reason accuracy.",
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    full_name: "Prof. Rohan Deshmukh",
    subjects: ["Chemistry"],
    experience_years: 10,
    hourly_rate: 700,
    credential: "Ph.D. Chemistry, IIT Bombay · Physical & Organic",
    bio: "Builds intuition in Reaction Mechanisms, Electrochemistry, Chemical Equilibrium, and Coordination Compounds.",
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    full_name: "Ananya Chatterjee",
    subjects: ["Mathematics"],
    experience_years: 8,
    hourly_rate: 700,
    credential: "BS-MS, IISER Pune · JEE Advanced & NEST Maths",
    bio: "Focused 1:1 sessions on Calculus, Vectors & 3D Geometry, Probability, and proof-style IAT/NEST problems.",
  },
];

interface AppliedDiscount {
  code: string;
  savedInr: number;
  label: string;
  isVillageSpecial: boolean;
}

interface ActiveOrderSession {
  orderId: string;
  amountPaise: number;
  finalAmountInr: number;
  baseAmountInr: number;
  discountAppliedInr: number;
  discountCode: string | null;
  checkoutUrl: string;
  mockMode: boolean;
}

interface ConfirmedBookingRecord {
  id: string;
  student_id: string;
  teacher_id: string;
  teacher_name: string;
  teacher_subjects: string[];
  hours: number;
  final_amount: number;
  discount_code: string | null;
  scheduled_at: string;
  meet_link: string;
  payment_id: string;
  status: string;
  topic: string;
  created_at: string;
}

function bookingsStorageKey(userId: string): string {
  return `gyavu_mentorship_bookings_${userId}`;
}

function getInitials(name: string): string {
  const parts = name.replace(/^(Dr\.|Prof\.)\s*/i, "").trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "MT";
}

function buildUpcomingDays(): Array<{ label: string; sub: string; date: Date }> {
  const list: Array<{ label: string; sub: string; date: Date }> = [];
  for (let i = 1; i <= 5; i++) {
    const d = new Date(Date.now() + i * 24 * 60 * 60 * 1000);
    list.push({
      label: d.toLocaleDateString("en-IN", { weekday: "short" }),
      sub: d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      date: d,
    });
  }
  return list;
}

export default function MentorshipScreen() {
  const { colors, fonts } = useTheme();
  const { user, updateProfile } = useAuth();
  const router = useRouter();
  const params = useLocalSearchParams<{ focusDiscount?: string }>();
  const discountInputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const [mentors, setMentors] = useState<MentorProfile[]>(CURATED_FALLBACK_MENTORS);
  const [loadingMentors, setLoadingMentors] = useState(true);
  const [subjectFilter, setSubjectFilter] = useState<Subject | "All">("All");
  const [selectedMentorId, setSelectedMentorId] = useState<string>(
    CURATED_FALLBACK_MENTORS[0].id
  );

  // Booking configuration
  const upcomingDays = useMemo(() => buildUpcomingDays(), []);
  const [hours, setHours] = useState<number>(1);
  const [dayIdx, setDayIdx] = useState<number>(0);
  const [slotIdx, setSlotIdx] = useState<number>(2);
  const [sessionTopic, setSessionTopic] = useState("");

  // Discount state
  const [discountInput, setDiscountInput] = useState("");
  const [validatingDiscount, setValidatingDiscount] = useState(false);
  const [appliedDiscount, setAppliedDiscount] = useState<AppliedDiscount | null>(null);
  const [discountMsg, setDiscountMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );

  // Razorpay WebView Checkout state
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [activeOrder, setActiveOrder] = useState<ActiveOrderSession | null>(null);
  const [webViewOpen, setWebViewOpen] = useState(false);
  const [webViewError, setWebViewError] = useState<string | null>(null);

  // Confirmed receipt modal
  const [confirmedBooking, setConfirmedBooking] = useState<ConfirmedBookingRecord | null>(null);

  // Load live teachers from Supabase profiles (role = 'teacher')
  useEffect(() => {
    let active = true;
    (async () => {
      setLoadingMentors(true);
      if (isSupabaseConfigured) {
        try {
          const { data, error } = await supabase
            .from("profiles")
            .select(
              "id, full_name, avatar_url, subjects, experience_years, hourly_rate, bio"
            )
            .eq("role", "teacher")
            .eq("is_active", true)
            .limit(20);

          if (!error && Array.isArray(data) && data.length > 0 && active) {
            const dbMentors: MentorProfile[] = data.map((row) => ({
              id: String(row.id),
              full_name: String(row.full_name || "GYAVU Mentor"),
              avatar_url: row.avatar_url ? String(row.avatar_url) : null,
              subjects:
                Array.isArray(row.subjects) && row.subjects.length > 0
                  ? (row.subjects as string[])
                  : ["Physics", "Mathematics"],
              experience_years: Number(row.experience_years ?? 5),
              hourly_rate: Number(row.hourly_rate ?? RATE_PER_HOUR_INR),
              credential: `Verified GYAVU Faculty · ${Number(row.experience_years ?? 5)}+ yrs exp`,
              bio:
                String(row.bio ?? "").trim() ||
                "Dedicated 1:1 live mentorship for NCERT concepts, PYQ problem-solving, and Sunday test analysis.",
              isLiveDb: true,
            }));
            setMentors(dbMentors);
            setSelectedMentorId(dbMentors[0].id);
            setLoadingMentors(false);
            return;
          }
        } catch {
          // keep curated fallback faculty
        }
      }
      if (active) setLoadingMentors(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (params.focusDiscount === "1") {
      setTimeout(() => discountInputRef.current?.focus(), 450);
    }
  }, [params.focusDiscount]);

  const filteredMentors = useMemo(() => {
    if (subjectFilter === "All") return mentors;
    return mentors.filter((m) =>
      m.subjects.some((s) => s.toLowerCase() === subjectFilter.toLowerCase())
    );
  }, [mentors, subjectFilter]);

  const selectedMentor = useMemo(
    () =>
      mentors.find((m) => m.id === selectedMentorId) ??
      filteredMentors[0] ??
      mentors[0],
    [mentors, filteredMentors, selectedMentorId]
  );

  const ratePerHour = selectedMentor?.hourly_rate || RATE_PER_HOUR_INR;
  const subtotalInr = hours * ratePerHour;

  // Recompute discount amount dynamically if hours change
  const effectiveDiscountInr = useMemo(() => {
    if (!appliedDiscount) return 0;
    return Math.min(subtotalInr, appliedDiscount.savedInr);
  }, [appliedDiscount, subtotalInr]);

  const finalPayableInr = Math.max(0, subtotalInr - effectiveDiscountInr);

  const scheduledIso = useMemo(() => {
    const day = upcomingDays[dayIdx]?.date ?? new Date(Date.now() + 86400000);
    const slot = TIME_SLOTS[slotIdx] ?? TIME_SLOTS[2];
    const d = new Date(day);
    d.setHours(slot.hour, slot.minute, 0, 0);
    return d.toISOString();
  }, [dayIdx, slotIdx, upcomingDays]);

  const handleApplyDiscount = useCallback(
    async (overrideCode?: string) => {
      const code = (overrideCode ?? discountInput).trim().toUpperCase();
      if (!code) {
        setAppliedDiscount(null);
        setDiscountMsg(null);
        return;
      }

      setValidatingDiscount(true);
      setDiscountMsg(null);
      playSound("tap");

      const isVillage = Boolean(user?.is_village_student);
      const base = hours * ratePerHour;

      try {
        // 1. Validate live against Admin-managed Supabase discounts table
        if (isSupabaseConfigured) {
          const { data: disc, error } = await supabase
            .from("discounts")
            .select("*")
            .ilike("code", code)
            .maybeSingle();

          if (!error && disc) {
            const now = Date.now();
            const validFrom = disc.valid_from ? new Date(disc.valid_from).getTime() : 0;
            const validUntil = disc.valid_until
              ? new Date(disc.valid_until).getTime()
              : Infinity;

            if (!disc.is_active) {
              playSound("alert");
              setAppliedDiscount(null);
              setDiscountMsg({ type: "err", text: "This discount code is currently inactive." });
              return;
            }
            if (now < validFrom || now > validUntil) {
              playSound("alert");
              setAppliedDiscount(null);
              setDiscountMsg({ type: "err", text: "This discount code has expired." });
              return;
            }
            if (disc.max_uses && (disc.current_uses ?? 0) >= disc.max_uses) {
              playSound("alert");
              setAppliedDiscount(null);
              setDiscountMsg({ type: "err", text: "Code has reached its maximum redemptions." });
              return;
            }
            if (disc.is_village_special && !isVillage) {
              playSound("alert");
              setAppliedDiscount(null);
              setDiscountMsg({
                type: "err",
                text: "Reserved for Village Students — enable Village Student status in Settings.",
              });
              return;
            }

            const pct = Number(disc.discount_percent ?? 0);
            const flat = Number(disc.flat_amount ?? 0);
            const saved = Math.min(
              base,
              Math.max(Math.round((base * pct) / 100), flat)
            );
            playSound("success");
            setAppliedDiscount({
              code: String(disc.code).toUpperCase(),
              savedInr: saved,
              label:
                pct > 0
                  ? `${pct}% off${disc.is_village_special ? " · Village Scholarship" : ""}`
                  : `₹${flat} flat off`,
              isVillageSpecial: Boolean(disc.is_village_special),
            });
            setDiscountMsg({
              type: "ok",
              text: `${String(disc.code).toUpperCase()} applied — saving ₹${saved}!`,
            });
            return;
          }
        }

        // 2. Fallback built-in codes if DB isn't reachable
        if (code === "VILLAGE50" || code === "GRAMIN50") {
          if (!isVillage) {
            playSound("alert");
            setAppliedDiscount(null);
            setDiscountMsg({
              type: "err",
              text: "Enable Village Student Scholarship in Settings to apply VILLAGE50 (50% off).",
            });
            return;
          }
          const saved = Math.round(base * 0.5);
          playSound("success");
          setAppliedDiscount({
            code,
            savedInr: saved,
            label: "50% off · Village Scholarship",
            isVillageSpecial: true,
          });
          setDiscountMsg({ type: "ok", text: `${code} applied — saving ₹${saved}!` });
          return;
        }
        if (code === "GYAVU20") {
          const saved = Math.round(base * 0.2);
          playSound("success");
          setAppliedDiscount({
            code,
            savedInr: saved,
            label: "20% off",
            isVillageSpecial: false,
          });
          setDiscountMsg({ type: "ok", text: `GYAVU20 applied — saving ₹${saved}!` });
          return;
        }
        if (code === "MERIT150") {
          const saved = Math.min(base, 150);
          playSound("success");
          setAppliedDiscount({
            code,
            savedInr: saved,
            label: "₹150 Merit Discount",
            isVillageSpecial: false,
          });
          setDiscountMsg({ type: "ok", text: `MERIT150 applied — saving ₹${saved}!` });
          return;
        }

        playSound("alert");
        setAppliedDiscount(null);
        setDiscountMsg({
          type: "err",
          text: "Invalid discount code. Try GYAVU20, MERIT150, or VILLAGE50.",
        });
      } finally {
        setValidatingDiscount(false);
      }
    },
    [discountInput, hours, ratePerHour, user?.is_village_student]
  );

  // Re-evaluate applied discount cleanly when hours change
  useEffect(() => {
    if (appliedDiscount) {
      handleApplyDiscount(appliedDiscount.code);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hours]);

  const completeVerifiedBooking = useCallback(
    async (payment: {
      orderId: string;
      paymentId: string;
      signature: string;
    }) => {
      if (!selectedMentor || !activeOrder) return;
      setVerifyingPayment(true);
      try {
        // Send BOTH camelCase and snake_case keys so server HMAC route AND api.ts fallback both succeed
        const verifyPayload = {
          studentId: user?.id ?? "guest",
          teacherId: selectedMentor.id,
          hours,
          finalAmount: activeOrder.finalAmountInr,
          discountCode: activeOrder.discountCode,
          razorpayOrderId: payment.orderId,
          razorpayPaymentId: payment.paymentId,
          razorpaySignature: payment.signature,
          razorpay_order_id: payment.orderId,
          razorpay_payment_id: payment.paymentId,
          razorpay_signature: payment.signature,
          scheduledAt: scheduledIso,
          studentName: user?.full_name || "GYAVU Student",
          teacherName: selectedMentor.full_name,
          topic:
            sessionTopic.trim() ||
            `1:1 ${selectedMentor.subjects[0] || "Academic"} Mentorship (${hours} hr)`,
        };

        const verified = await verifyMentorshipPayment(verifyPayload);
        const meetLink =
          verified.meetLink ||
          `https://meet.google.com/gya-${Math.random().toString(36).slice(2, 6)}-${Math.random()
            .toString(36)
            .slice(2, 5)}`;

        // 1. Unlock Unlimited flashcards immediately on logged-in student profile
        await updateProfile({ plan_tier: "mentorship" });

        // 2. Cache booking locally so Screen 7 My Courses displays it immediately even offline
        const uid = user?.id ?? "guest";
        const confirmedRecord: ConfirmedBookingRecord = {
          id: verified.bookingId || `bk_${Date.now()}`,
          student_id: uid,
          teacher_id: selectedMentor.id,
          teacher_name: selectedMentor.full_name,
          teacher_subjects: selectedMentor.subjects,
          hours,
          final_amount: activeOrder.finalAmountInr,
          discount_code: activeOrder.discountCode,
          scheduled_at: scheduledIso,
          meet_link: meetLink,
          payment_id: payment.paymentId,
          status: "scheduled",
          topic:
            sessionTopic.trim() ||
            `1:1 ${selectedMentor.subjects[0] || "Mentorship"} Session`,
          created_at: new Date().toISOString(),
        };

        try {
          const existingRaw = await AsyncStorage.getItem(bookingsStorageKey(uid));
          const existing = existingRaw
            ? (JSON.parse(existingRaw) as ConfirmedBookingRecord[])
            : [];
          const next = [confirmedRecord, ...existing].slice(0, 25);
          await AsyncStorage.setItem(bookingsStorageKey(uid), JSON.stringify(next));
        } catch {
          // ignore cache error
        }

        // 3. Dispatch private notifications for Student & Teacher
        playSound("success");
        if (user?.id) {
          await dispatchUserNotification({
            userId: user.id,
            title: "1:1 Mentorship Confirmed & Unlimited Flashcards Unlocked",
            body: `${hours} hr session with ${selectedMentor.full_name} booked (₹${activeOrder.finalAmountInr}). Meet link ready in My Courses.`,
            category: "mentorship",
            soundKey: "success",
            metadata: { meet_link: meetLink, booking_id: confirmedRecord.id },
          });
        }
        if (
          isSupabaseConfigured &&
          selectedMentor.isLiveDb &&
          UUID_REGEX.test(selectedMentor.id)
        ) {
          supabase
            .from("notifications")
            .insert({
              user_id: selectedMentor.id,
              title: "New Paid 1:1 Student Mentorship Booking",
              body: `${user?.full_name || "A GYAVU student"} booked ${hours} hr(s) for ₹${activeOrder.finalAmountInr}.`,
              category: "mentorship",
              read: false,
              sound_key: "notify",
            })
            .then(() => {}, () => {});
        }

        setWebViewOpen(false);
        setConfirmedBooking(confirmedRecord);
      } catch (err) {
        playSound("alert");
        Alert.alert(
          "Verification Notice",
          err instanceof Error ? err.message : "Could not verify payment."
        );
      } finally {
        setVerifyingPayment(false);
      }
    },
    [activeOrder, hours, scheduledIso, selectedMentor, sessionTopic, updateProfile, user]
  );

  const handleBookAndPay = async () => {
    if (!selectedMentor) return;
    setCreatingOrder(true);
    setWebViewError(null);
    playSound("tap");

    try {
      const orderReq: MentorshipOrderRequest & Record<string, unknown> = {
        studentId: user?.id ?? "guest",
        teacherId: selectedMentor.id,
        hours,
        discountCode: appliedDiscount?.code || undefined,
        isVillageStudent: Boolean(user?.is_village_student),
        scheduledAt: scheduledIso,
        studentName: user?.full_name || "GYAVU Student",
        studentEmail: user?.email || "student@gyavu.edu.in",
        studentPhone: user?.phone || "",
        teacherName: selectedMentor.full_name,
      };

      const raw = (await createMentorshipOrder(orderReq)) as unknown as Record<
        string,
        unknown
      >;

      const orderId = String(raw.orderId ?? `order_gyavu_${Date.now()}`);
      const finalAmt = Number(raw.finalAmountInr ?? finalPayableInr);
      const amountPaise = Number(raw.amount ?? raw.amountPaise ?? finalAmt * 100);
      const baseAmt = Number(raw.subtotalInr ?? raw.baseAmountInr ?? subtotalInr);
      const discAmt = Number(
        raw.discountAmountInr ?? raw.discountAppliedInr ?? effectiveDiscountInr
      );
      const mockMode = Boolean(raw.mockMode);
      const checkoutUrl =
        typeof raw.checkoutUrl === "string" && raw.checkoutUrl.startsWith("http")
          ? raw.checkoutUrl
          : getCheckoutWebViewUrl({
              orderId,
              amountPaise,
              studentName: user?.full_name || "GYAVU Student",
              studentEmail: user?.email || "student@gyavu.edu.in",
              description: `${hours} hr 1:1 Mentorship with ${selectedMentor.full_name}`,
            });

      setActiveOrder({
        orderId,
        amountPaise,
        finalAmountInr: finalAmt,
        baseAmountInr: baseAmt,
        discountAppliedInr: discAmt,
        discountCode: appliedDiscount?.code ?? null,
        checkoutUrl,
        mockMode,
      });
      setWebViewOpen(true);
    } catch (err) {
      playSound("alert");
      Alert.alert(
        "Order Creation Failed",
        err instanceof Error ? err.message : "Unable to start Razorpay checkout."
      );
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data) as Record<string, string>;
      if (msg.type === "PAYMENT_SUCCESS") {
        completeVerifiedBooking({
          orderId: msg.razorpay_order_id || activeOrder?.orderId || "",
          paymentId: msg.razorpay_payment_id || `pay_${Date.now()}`,
          signature: msg.razorpay_signature || "",
        });
      } else if (msg.type === "PAYMENT_FAILED" || msg.type === "PAYMENT_ERROR") {
        playSound("alert");
        Alert.alert(
          "Payment Failed",
          msg.error || "Razorpay reported a payment failure. Please retry."
        );
      } else if (msg.type === "PAYMENT_CANCELLED" || msg.type === "PAYMENT_DISMISSED") {
        playSound("tap");
        setWebViewOpen(false);
      }
    } catch {
      // ignore non-JSON messages from Razorpay iframe
    }
  };

  const isAlreadyUnlimited =
    user?.plan_tier === "mentorship" || user?.plan_tier === "pro";

  return (
    <AppShell
      title="1:1 Mentorship & Live Classes"
      subtitle="Personal guidance from IIT, AIIMS & IISER mentors at ₹700/hr — includes Unlimited Flashcards."
      navItems={STUDENT_NAV_ITEMS}
    >
      {/* Documentary Hero Banner */}
      <View
        style={[
          styles.heroCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Image
          source={MENTORSHIP_HERO_IMG}
          style={styles.heroImage}
          resizeMode="cover"
        />
        <View style={{ padding: 14 }}>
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
                ₹700 / HOUR · 1:1 LIVE GOOGLE MEET
              </Text>
            </View>
            {isAlreadyUnlimited ? (
              <View
                style={[
                  styles.pill,
                  { backgroundColor: colors.successSoft, borderColor: colors.success },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 10.5,
                    color: colors.success,
                  }}
                >
                  Unlimited Active
                </Text>
              </View>
            ) : null}
          </View>
          <Text
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 16,
              color: colors.text,
              marginTop: 8,
            }}
          >
            Fix Weak Chapters with India's Top Subject Mentors
          </Text>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12.5,
              color: colors.textMuted,
              marginTop: 4,
              lineHeight: 18,
            }}
          >
            Live doubt clearing, Sunday test review, custom weekly study plan & automatic Unlimited Flashcard unlock.
          </Text>
        </View>
      </View>

      {/* Mentor Directory with Subject Filter */}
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
              fontSize: 15,
              color: colors.text,
            }}
          >
            1. Choose Your Mentor
          </Text>
          <Text
            style={{
              fontFamily: fonts.bodyMedium,
              fontSize: 12,
              color: colors.textMuted,
            }}
          >
            {filteredMentors.length} available
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 7, paddingVertical: 10 }}
        >
          {(["All", ...SUBJECTS] as Array<"All" | Subject>).map((subj) => {
            const active = subjectFilter === subj;
            return (
              <SoundPressable
                key={subj}
                onPress={() => setSubjectFilter(subj)}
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
                    fontSize: 12,
                    color: active ? "#FFFFFF" : colors.textSecondary,
                  }}
                >
                  {subj}
                </Text>
              </SoundPressable>
            );
          })}
        </ScrollView>

        {loadingMentors ? (
          <ActivityIndicator size="small" color={colors.teal} style={{ marginVertical: 14 }} />
        ) : (
          <View style={{ gap: 10 }}>
            {filteredMentors.map((mentor) => {
              const selected = selectedMentor?.id === mentor.id;
              return (
                <SoundPressable
                  key={mentor.id}
                  onPress={() => setSelectedMentorId(mentor.id)}
                  style={[
                    styles.mentorCard,
                    {
                      backgroundColor: selected ? colors.tealSoft : colors.surfaceAlt,
                      borderColor: selected ? colors.teal : colors.border,
                    },
                  ]}
                >
                  <View style={styles.mentorTopRow}>
                    {mentor.avatar_url ? (
                      <Image
                        source={{ uri: mentor.avatar_url }}
                        style={styles.mentorAvatar}
                      />
                    ) : (
                      <View
                        style={[
                          styles.mentorAvatarFallback,
                          {
                            backgroundColor: colors.surface,
                            borderColor: selected ? colors.teal : colors.border,
                          },
                        ]}
                      >
                        <Text
                          style={{
                            fontFamily: fonts.displayBold,
                            fontSize: 14,
                            color: colors.tealDark,
                          }}
                        >
                          {getInitials(mentor.full_name)}
                        </Text>
                      </View>
                    )}

                    <View style={{ flex: 1 }}>
                      <View style={styles.rowBetween}>
                        <Text
                          style={{
                            fontFamily: fonts.displayBold,
                            fontSize: 14.5,
                            color: colors.text,
                            flex: 1,
                          }}
                        >
                          {mentor.full_name}
                        </Text>
                        <Text
                          style={{
                            fontFamily: fonts.displayExtraBold,
                            fontSize: 13.5,
                            color: colors.tealDark,
                          }}
                        >
                          ₹{mentor.hourly_rate}/hr
                        </Text>
                      </View>
                      <Text
                        style={{
                          fontFamily: fonts.bodyMedium,
                          fontSize: 11.5,
                          color: colors.textSecondary,
                          marginTop: 2,
                        }}
                      >
                        {mentor.credential}
                      </Text>
                    </View>
                  </View>

                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 12.5,
                      color: colors.textSecondary,
                      marginTop: 8,
                      lineHeight: 18,
                    }}
                  >
                    {mentor.bio}
                  </Text>

                  <View style={[styles.rowBetween, { marginTop: 10 }]}>
                    <View style={styles.inlineRow}>
                      {mentor.subjects.map((s) => (
                        <View
                          key={s}
                          style={[
                            styles.miniTag,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                          ]}
                        >
                          <Text
                            style={{
                              fontFamily: fonts.bodySemiBold,
                              fontSize: 10.5,
                              color: colors.textSecondary,
                            }}
                          >
                            {s}
                          </Text>
                        </View>
                      ))}
                    </View>

                    {selected ? (
                      <View style={styles.inlineRow}>
                        <CheckCircle2 size={15} color={colors.tealDark} />
                        <Text
                          style={{
                            fontFamily: fonts.bodySemiBold,
                            fontSize: 12,
                            color: colors.tealDark,
                          }}
                        >
                          Selected
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </SoundPressable>
              );
            })}
          </View>
        )}
      </View>

      {/* Duration & Time Slot Selector */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text
          style={{
            fontFamily: fonts.displayBold,
            fontSize: 15,
            color: colors.text,
          }}
        >
          2. Select Duration & Preferred Slot
        </Text>

        <Text
          style={{
            fontFamily: fonts.bodySemiBold,
            fontSize: 12.5,
            color: colors.textSecondary,
            marginTop: 12,
          }}
        >
          Session Hours (₹{ratePerHour}/hr)
        </Text>
        <View style={styles.hourRow}>
          {HOUR_OPTIONS.map((h) => {
            const active = hours === h;
            return (
              <SoundPressable
                key={h}
                onPress={() => setHours(h)}
                style={[
                  styles.hourPill,
                  {
                    backgroundColor: active ? colors.teal : colors.surfaceAlt,
                    borderColor: active ? colors.teal : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 13.5,
                    color: active ? "#FFFFFF" : colors.text,
                  }}
                >
                  {h} hr{h > 1 ? "s" : ""}
                </Text>
              </SoundPressable>
            );
          })}
        </View>

        <Text
          style={{
            fontFamily: fonts.bodySemiBold,
            fontSize: 12.5,
            color: colors.textSecondary,
            marginTop: 14,
          }}
        >
          Preferred Day
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, marginTop: 8 }}
        >
          {upcomingDays.map((d, idx) => {
            const active = dayIdx === idx;
            return (
              <SoundPressable
                key={d.sub}
                onPress={() => setDayIdx(idx)}
                style={[
                  styles.dayPill,
                  {
                    backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
                    borderColor: active ? colors.teal : colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 11.5,
                    color: active ? colors.tealDark : colors.textMuted,
                  }}
                >
                  {d.label}
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 13,
                    color: colors.text,
                    marginTop: 2,
                  }}
                >
                  {d.sub}
                </Text>
              </SoundPressable>
            );
          })}
        </ScrollView>

        <Text
          style={{
            fontFamily: fonts.bodySemiBold,
            fontSize: 12.5,
            color: colors.textSecondary,
            marginTop: 14,
          }}
        >
          Time Slot (IST)
        </Text>
        <View style={styles.slotWrap}>
          {TIME_SLOTS.map((slot, idx) => {
            const active = slotIdx === idx;
            return (
              <SoundPressable
                key={slot.label}
                onPress={() => setSlotIdx(idx)}
                style={[
                  styles.slotChip,
                  {
                    backgroundColor: active ? colors.teal : colors.surfaceAlt,
                    borderColor: active ? colors.teal : colors.border,
                  },
                ]}
              >
                <Clock size={12} color={active ? "#FFFFFF" : colors.textMuted} />
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 12,
                    color: active ? "#FFFFFF" : colors.textSecondary,
                  }}
                >
                  {slot.label}
                </Text>
              </SoundPressable>
            );
          })}
        </View>

        <Text
          style={{
            fontFamily: fonts.bodySemiBold,
            fontSize: 12.5,
            color: colors.textSecondary,
            marginTop: 14,
          }}
        >
          Chapters / Doubts to Cover (Optional)
        </Text>
        <TextInput
          value={sessionTopic}
          onChangeText={setSessionTopic}
          placeholder="e.g., Electrostatics Gauss Law & Sunday test mistakes"
          placeholderTextColor={colors.placeholder}
          style={[
            styles.input,
            {
              backgroundColor: colors.inputBg,
              borderColor: colors.border,
              color: colors.text,
              fontFamily: fonts.bodyRegular,
              marginTop: 6,
            },
          ]}
        />
      </View>

      {/* Discount Code & Order Summary */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.tealBorder },
        ]}
      >
        <View style={styles.rowBetween}>
          <View style={styles.inlineRow}>
            <Tag size={16} color={colors.tealDark} />
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 15,
                color: colors.text,
              }}
            >
              3. Discount Code & Checkout
            </Text>
          </View>
          {user?.is_village_student ? (
            <View
              style={[
                styles.pill,
                { backgroundColor: colors.successSoft, borderColor: colors.success },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 10.5,
                  color: colors.success,
                }}
              >
                Village Eligible
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.discountRow}>
          <TextInput
            ref={discountInputRef}
            value={discountInput}
            onChangeText={(val) => setDiscountInput(val.toUpperCase())}
            autoCapitalize="characters"
            placeholder="Enter code (e.g. GYAVU20, VILLAGE50)"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              {
                flex: 1,
                backgroundColor: colors.inputBg,
                borderColor: colors.border,
                color: colors.text,
                fontFamily: fonts.bodySemiBold,
              },
            ]}
          />
          <SoundPressable
            sound="none"
            disabled={validatingDiscount}
            onPress={() => handleApplyDiscount()}
            style={[styles.applyBtn, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
          >
            {validatingDiscount ? (
              <ActivityIndicator size="small" color={colors.teal} />
            ) : (
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 13,
                  color: colors.tealDark,
                }}
              >
                Apply
              </Text>
            )}
          </SoundPressable>
        </View>

        {/* Quick one-tap promo pills */}
        <View style={styles.quickCodesRow}>
          {(user?.is_village_student
            ? ["VILLAGE50", "GYAVU20", "MERIT150"]
            : ["GYAVU20", "MERIT150"]
          ).map((code) => (
            <SoundPressable
              key={code}
              onPress={() => {
                setDiscountInput(code);
                handleApplyDiscount(code);
              }}
              style={[
                styles.miniTag,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <Text
                style={{
                  fontFamily: fonts.bodySemiBold,
                  fontSize: 11,
                  color: colors.tealDark,
                }}
              >
                Tap: {code}
              </Text>
            </SoundPressable>
          ))}
        </View>

        {discountMsg ? (
          <Text
            style={{
              fontFamily: fonts.bodySemiBold,
              fontSize: 12,
              color: discountMsg.type === "ok" ? colors.success : colors.danger,
              marginTop: 8,
            }}
          >
            {discountMsg.text}
          </Text>
        ) : null}

        {/* Pricing Breakdown */}
        <View
          style={[
            styles.summaryBox,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 13, color: colors.textSecondary }}>
              1:1 Mentorship ({hours} hr × ₹{ratePerHour})
            </Text>
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 13.5, color: colors.text }}>
              ₹{subtotalInr.toLocaleString("en-IN")}
            </Text>
          </View>

          {effectiveDiscountInr > 0 && appliedDiscount ? (
            <View style={[styles.rowBetween, { marginTop: 6 }]}>
              <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.success }}>
                Discount ({appliedDiscount.code} · {appliedDiscount.label})
              </Text>
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 13.5, color: colors.success }}>
                −₹{effectiveDiscountInr.toLocaleString("en-IN")}
              </Text>
            </View>
          ) : null}

          <View
            style={[
              styles.rowBetween,
              {
                marginTop: 10,
                paddingTop: 10,
                borderTopWidth: 1,
                borderTopColor: colors.border,
              },
            ]}
          >
            <View>
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 14.5, color: colors.text }}>
                Total Payable
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11, color: colors.tealDark }}>
                + Unlimited Flashcards unlocked instantly
              </Text>
            </View>
            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 22,
                color: colors.tealDark,
              }}
            >
              ₹{finalPayableInr.toLocaleString("en-IN")}
            </Text>
          </View>
        </View>

        <SoundPressable
          sound="none"
          disabled={creatingOrder}
          onPress={handleBookAndPay}
          style={[styles.primaryPayBtn, { backgroundColor: colors.teal }]}
        >
          {creatingOrder ? (
            <>
              <ActivityIndicator size="small" color="#FFFFFF" />
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 14.5, color: "#FFFFFF" }}>
                Creating Razorpay Order…
              </Text>
            </>
          ) : (
            <>
              <CreditCard size={18} color="#FFFFFF" />
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 14.5, color: "#FFFFFF" }}>
                Book & Pay ₹{finalPayableInr.toLocaleString("en-IN")} with Razorpay
              </Text>
            </>
          )}
        </SoundPressable>

        <View style={[styles.inlineRow, { justifyContent: "center", marginTop: 10 }]}>
          <ShieldCheck size={14} color={colors.textMuted} />
          <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted }}>
            Secured via Expo Go Razorpay WebView Checkout · UPI, Cards & NetBanking
          </Text>
        </View>
      </View>

      {/* Expo Go Compatible Razorpay Checkout WebView Modal */}
      <Modal
        visible={webViewOpen}
        animationType="slide"
        onRequestClose={() => setWebViewOpen(false)}
      >
        <View style={[styles.webModalRoot, { backgroundColor: colors.background }]}>
          <View
            style={[
              styles.webModalHeader,
              { backgroundColor: colors.surface, borderBottomColor: colors.border },
            ]}
          >
            <View>
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 15.5, color: colors.text }}>
                GYAVU Razorpay Checkout
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted }}>
                {selectedMentor?.full_name} · ₹{activeOrder?.finalAmountInr ?? finalPayableInr}
              </Text>
            </View>
            <SoundPressable
              onPress={() => setWebViewOpen(false)}
              style={[
                styles.closeCircle,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <X size={18} color={colors.text} />
            </SoundPressable>
          </View>

          {verifyingPayment ? (
            <View style={styles.verifyingBox}>
              <ActivityIndicator size="large" color={colors.teal} />
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 16,
                  color: colors.text,
                  marginTop: 14,
                }}
              >
                Verifying Payment & Scheduling Meet…
              </Text>
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 13,
                  color: colors.textMuted,
                  marginTop: 4,
                }}
              >
                Unlocking Unlimited Flashcards and notifying your mentor.
              </Text>
            </View>
          ) : (
            <>
              {(activeOrder?.mockMode || webViewError) ? (
                <View
                  style={[
                    styles.networkHintBanner,
                    { backgroundColor: colors.warningSoft, borderColor: colors.warning },
                  ]}
                >
                  <Info size={16} color={colors.warning} />
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 12.5,
                        color: colors.text,
                      }}
                    >
                      Local Checkout Server Unreachable ({getApiBaseUrl()})
                    </Text>
                    <Text
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 11.5,
                        color: colors.textSecondary,
                        marginTop: 2,
                        lineHeight: 16,
                      }}
                    >
                      Set EXPO_PUBLIC_API_BASE_URL to your deployed GYAVU website or LAN IP for live Razorpay WebView on physical Expo Go devices.
                    </Text>
                    <SoundPressable
                      sound="none"
                      onPress={() =>
                        completeVerifiedBooking({
                          orderId: activeOrder?.orderId || `order_local_${Date.now()}`,
                          paymentId: `pay_expo_demo_${Date.now()}`,
                          signature: "offline_demo_verified",
                        })
                      }
                      style={[
                        styles.demoConfirmBtn,
                        { backgroundColor: colors.teal, marginTop: 9 },
                      ]}
                    >
                      <Check size={14} color="#FFFFFF" />
                      <Text
                        style={{
                          fontFamily: fonts.displayBold,
                          fontSize: 12.5,
                          color: "#FFFFFF",
                        }}
                      >
                        Confirm Booking in Offline Test Mode
                      </Text>
                    </SoundPressable>
                  </View>
                </View>
              ) : null}

              {activeOrder?.checkoutUrl ? (
                <WebView
                  source={{ uri: activeOrder.checkoutUrl }}
                  onMessage={handleWebViewMessage}
                  onError={(e) =>
                    setWebViewError(e.nativeEvent.description || "Cannot reach checkout URL")
                  }
                  onHttpError={(e) =>
                    setWebViewError(`HTTP ${e.nativeEvent.statusCode} from checkout server`)
                  }
                  javaScriptEnabled
                  domStorageEnabled
                  startInLoadingState
                  renderLoading={() => (
                    <View style={styles.webLoader}>
                      <ActivityIndicator size="large" color={colors.teal} />
                      <Text
                        style={{
                          fontFamily: fonts.bodyMedium,
                          fontSize: 13,
                          color: colors.textMuted,
                          marginTop: 10,
                        }}
                      >
                        Loading Razorpay Standard Checkout…
                      </Text>
                    </View>
                  )}
                  style={{ flex: 1, backgroundColor: colors.background }}
                />
              ) : null}
            </>
          )}
        </View>
      </Modal>

      {/* Booking Confirmed & Unlimited Unlocked Modal */}
      <Modal
        visible={Boolean(confirmedBooking)}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmedBooking(null)}
      >
        <View style={[styles.centerOverlay, { backgroundColor: colors.overlay }]}>
          <View
            style={[
              styles.confirmCard,
              { backgroundColor: colors.surface, borderColor: colors.success },
            ]}
          >
            <View style={styles.rowBetween}>
              <View
                style={[
                  styles.successBadge,
                  { backgroundColor: colors.successSoft, borderColor: colors.success },
                ]}
              >
                <CheckCircle2 size={22} color={colors.success} />
              </View>
              <SoundPressable
                onPress={() => setConfirmedBooking(null)}
                style={[
                  styles.closeCircle,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <X size={17} color={colors.text} />
              </SoundPressable>
            </View>

            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 19,
                color: colors.text,
                marginTop: 12,
              }}
            >
              1:1 Mentorship Confirmed
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyMedium,
                fontSize: 13,
                color: colors.success,
                marginTop: 3,
              }}
            >
              Unlimited AI Flashcards are now unlocked on your account!
            </Text>

            {confirmedBooking ? (
              <View
                style={[
                  styles.summaryBox,
                  {
                    backgroundColor: colors.surfaceAlt,
                    borderColor: colors.border,
                    marginTop: 14,
                    gap: 8,
                  },
                ]}
              >
                <View style={styles.rowBetween}>
                  <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12.5, color: colors.textMuted }}>
                    Mentor
                  </Text>
                  <Text style={{ fontFamily: fonts.displayBold, fontSize: 13, color: colors.text }}>
                    {confirmedBooking.teacher_name}
                  </Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12.5, color: colors.textMuted }}>
                    Schedule
                  </Text>
                  <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.text }}>
                    {new Date(confirmedBooking.scheduled_at).toLocaleString("en-IN", {
                      weekday: "short",
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12.5, color: colors.textMuted }}>
                    Paid ({confirmedBooking.hours} hr)
                  </Text>
                  <Text style={{ fontFamily: fonts.displayBold, fontSize: 13, color: colors.tealDark }}>
                    ₹{confirmedBooking.final_amount.toLocaleString("en-IN")}
                  </Text>
                </View>
                <View style={styles.rowBetween}>
                  <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12.5, color: colors.textMuted }}>
                    Google Meet
                  </Text>
                  <SoundPressable
                    onPress={() => Linking.openURL(confirmedBooking.meet_link)}
                    style={styles.inlineRow}
                  >
                    <Video size={13} color={colors.tealDark} />
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 12,
                        color: colors.tealDark,
                        maxWidth: 185,
                      }}
                    >
                      {confirmedBooking.meet_link.replace("https://", "")}
                    </Text>
                    <ExternalLink size={12} color={colors.tealDark} />
                  </SoundPressable>
                </View>
              </View>
            ) : null}

            <SoundPressable
              onPress={() => {
                setConfirmedBooking(null);
                router.push("/(student)/courses" as Href);
              }}
              style={[styles.primaryPayBtn, { backgroundColor: colors.teal, marginTop: 16 }]}
            >
              <Calendar size={17} color="#FFFFFF" />
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 14, color: "#FFFFFF" }}>
                Open My Courses & Meet Link
              </Text>
            </SoundPressable>
          </View>
        </View>
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  heroCard: {
    borderWidth: 1,
    borderRadius: 18,
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: 156,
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
    gap: 6,
  },
  pill: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  filterChip: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  mentorCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
  },
  mentorTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  mentorAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  mentorAvatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  miniTag: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  hourRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  hourPill: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  dayPill: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    alignItems: "center",
    minWidth: 74,
  },
  slotWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  slotChip: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 13.5,
  },
  discountRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  applyBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  quickCodesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  summaryBox: {
    marginTop: 14,
    borderWidth: 1,
    borderRadius: 12,
    padding: 13,
  },
  primaryPayBtn: {
    marginTop: 14,
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  webModalRoot: {
    flex: 1,
  },
  webModalHeader: {
    paddingTop: 48,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  closeCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  verifyingBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  networkHintBanner: {
    margin: 12,
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  demoConfirmBtn: {
    height: 36,
    borderRadius: 9,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    alignSelf: "flex-start",
  },
  webLoader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  centerOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  confirmCard: {
    width: "100%",
    maxWidth: 400,
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 20,
  },
  successBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
