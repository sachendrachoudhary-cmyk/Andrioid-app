import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Redirect, useRouter, type Href } from "expo-router";
import Svg, { Path } from "react-native-svg";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  GraduationCap,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
  Users,
} from "lucide-react-native";
import { useAuth, type UserRole } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { playSound } from "@/lib/sound";
import { dispatchUserNotification } from "@/lib/notifications";
import { GyavuLogo } from "@/components/ui/GyavuLogo";
import { SunMoonThemeToggle } from "@/components/ui/SunMoonThemeToggle";
import { SoundPressable } from "@/components/ui/SoundPressable";

type AuthMode = "signin" | "signup";

const ROLE_OPTIONS: Array<{
  role: UserRole;
  label: string;
  caption: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}> = [
  { role: "student", label: "Student", caption: "11–12 & Exams", icon: GraduationCap },
  { role: "teacher", label: "Teacher", caption: "1:1 Mentors", icon: Users },
  { role: "parent", label: "Parent", caption: "Child Reports", icon: ShieldCheck },
];

const CLASS_LEVELS = [
  { value: "11", label: "Class 11" },
  { value: "12", label: "Class 12" },
  { value: "Entrance", label: "Dropper / Dual" },
] as const;

const TARGET_EXAMS = [
  "JEE Main",
  "JEE Advanced",
  "NEET",
  "IISER",
  "NEST",
  "BSc-MSc Dual",
] as const;

const TEACHER_SUBJECTS = ["Physics", "Chemistry", "Mathematics", "Biology"] as const;

function routeForRole(role: UserRole): Href {
  if (role === "teacher") return "/(teacher)" as Href;
  if (role === "parent") return "/(parent)" as Href;
  return "/(student)" as Href;
}

function GoogleGLogo({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
      />
      <Path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
      />
      <Path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
      />
      <Path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </Svg>
  );
}

export default function AuthScreen() {
  const { colors, fonts } = useTheme();
  const { user, isLoading, signIn, signUp, signInWithGoogle } = useAuth();
  const router = useRouter();

  const [role, setRole] = useState<UserRole>("student");
  const [authMode, setAuthMode] = useState<AuthMode>("signin");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  // Student-specific fields
  const [classLevel, setClassLevel] = useState<string>("12");
  const [targetExam, setTargetExam] = useState<string>("JEE Main");
  const [isVillageStudent, setIsVillageStudent] = useState(false);
  const [parentWhatsapp, setParentWhatsapp] = useState("");
  const [parentEmail, setParentEmail] = useState("");

  // Teacher-specific fields
  const [teacherSubjects, setTeacherSubjects] = useState<string[]>(["Physics"]);
  const [experienceYears, setExperienceYears] = useState("4");

  // Parent-specific fields
  const [linkedStudentEmail, setLinkedStudentEmail] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [switchBanner, setSwitchBanner] = useState<string | null>(null);
  const [suggestedRole, setSuggestedRole] = useState<UserRole | null>(null);

  const roleTitle = useMemo(() => {
    if (role === "teacher") return "Teacher";
    if (role === "parent") return "Parent";
    return "Student";
  }, [role]);

  if (!isLoading && user) {
    return <Redirect href={routeForRole(user.role)} />;
  }

  const handleSelectRole = (nextRole: UserRole) => {
    setRole(nextRole);
    setErrorMsg(null);
    setSuggestedRole(null);
  };

  const handleSwitchMode = (nextMode: AuthMode) => {
    setAuthMode(nextMode);
    setErrorMsg(null);
    setSuggestedRole(null);
    if (nextMode === "signin") {
      setSwitchBanner(null);
    }
  };

  const toggleTeacherSubject = (subj: string) => {
    setTeacherSubjects((prev) => {
      if (prev.includes(subj)) {
        return prev.length > 1 ? prev.filter((s) => s !== subj) : prev;
      }
      return [...prev, subj];
    });
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSwitchBanner(null);
    setSuggestedRole(null);
    setGoogleSubmitting(true);
    try {
      const parsedExp = Math.max(0, Math.min(50, Number.parseInt(experienceYears, 10) || 0));
      const res = await signInWithGoogle({
        role,
        classLevel: role === "student" ? classLevel : undefined,
        targetExam: role === "student" ? targetExam : undefined,
        isVillageStudent: role === "student" ? isVillageStudent : false,
        parentWhatsapp: role === "student" ? parentWhatsapp.trim() || undefined : undefined,
        parentEmail: role === "student" ? parentEmail.trim().toLowerCase() || undefined : undefined,
        subjects: role === "teacher" ? teacherSubjects : undefined,
        experienceYears: role === "teacher" ? parsedExp : undefined,
        linkedStudentEmail: role === "parent" ? linkedStudentEmail.trim().toLowerCase() || undefined : undefined,
      });

      if (res.ok && res.profile) {
        playSound("success");
        await dispatchUserNotification({
          userId: res.profile.id,
          title: "Signed in with Google",
          body: `Welcome, ${res.profile.full_name}. Your private ${res.profile.role} dashboard is ready.`,
          category: "account",
          soundKey: "success",
        }).catch(() => {});
        router.replace(routeForRole(res.profile.role));
        return;
      }

      if (!res.ok) {
        playSound("alert");
        const msgLower = (res.message ?? "").toLowerCase();
        if (msgLower.includes("teacher") && role !== "teacher") {
          setSuggestedRole("teacher");
        } else if (msgLower.includes("parent") && role !== "parent") {
          setSuggestedRole("parent");
        } else if (msgLower.includes("student") && role !== "student") {
          setSuggestedRole("student");
        }
        setErrorMsg(res.message ?? "Google Sign-In could not be completed.");
      }
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    setErrorMsg(null);
    setSuggestedRole(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      playSound("alert");
      setErrorMsg("Enter a valid email address to continue.");
      return;
    }
    if (!password || password.length < 6) {
      playSound("alert");
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    if (authMode === "signup") {
      if (!fullName.trim()) {
        playSound("alert");
        setErrorMsg("Enter your full name to create your profile.");
        return;
      }
      if (role === "parent" && !linkedStudentEmail.trim().includes("@")) {
        playSound("alert");
        setErrorMsg("Enter your child's registered GYAVU student email to link their portal.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (authMode === "signin") {
        const res = await signIn({
          email: cleanEmail,
          password,
          expectedRole: role,
        });

        if (res.ok && res.profile) {
          playSound("success");
          await dispatchUserNotification({
            userId: res.profile.id,
            title: "Signed in to GYAVU",
            body: `Welcome back, ${res.profile.full_name}. Your private ${res.profile.role} dashboard is ready.`,
            category: "account",
            soundKey: "success",
          }).catch(() => {});
          router.replace(routeForRole(res.profile.role));
          return;
        }

        playSound("alert");

        // Critical: cleanly detect unregistered email and switch immediately to Sign Up
        if (res.needsSignUp) {
          setAuthMode("signup");
          setSwitchBanner(
            `No account exists for ${cleanEmail} yet. Complete your ${roleTitle} details below to register — returning logins will load your private dashboard.`
          );
          setErrorMsg(null);
          return;
        }

        // Detect role mismatch suggestion
        const msgLower = (res.message ?? "").toLowerCase();
        if (msgLower.includes("teacher") && role !== "teacher") {
          setSuggestedRole("teacher");
        } else if (msgLower.includes("parent") && role !== "parent") {
          setSuggestedRole("parent");
        } else if (msgLower.includes("student") && role !== "student") {
          setSuggestedRole("student");
        }

        setErrorMsg(res.message ?? "Unable to sign in. Check your credentials.");
      } else {
        const parsedExp = Math.max(0, Math.min(50, Number.parseInt(experienceYears, 10) || 0));
        const res = await signUp({
          email: cleanEmail,
          password,
          fullName: fullName.trim(),
          role,
          phone: phone.trim() || undefined,
          classLevel: role === "student" ? classLevel : undefined,
          targetExam: role === "student" ? targetExam : undefined,
          isVillageStudent: role === "student" ? isVillageStudent : false,
          parentWhatsapp: role === "student" ? parentWhatsapp.trim() || undefined : undefined,
          parentEmail: role === "student" ? parentEmail.trim().toLowerCase() || undefined : undefined,
          subjects: role === "teacher" ? teacherSubjects : undefined,
          experienceYears: role === "teacher" ? parsedExp : undefined,
          linkedStudentEmail: role === "parent" ? linkedStudentEmail.trim().toLowerCase() : undefined,
        });

        if (res.ok && res.profile) {
          playSound("success");
          await dispatchUserNotification({
            userId: res.profile.id,
            title: "Welcome to GYAVU",
            body: `Your ${res.profile.role} account is active for the 2027–2028 exam cycle.`,
            category: "welcome",
            soundKey: "success",
          }).catch(() => {});
          router.replace(routeForRole(res.profile.role));
          return;
        }

        playSound("alert");
        setErrorMsg(res.message ?? "Could not complete registration. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      edges={["top", "left", "right", "bottom"]}
      style={[styles.safeRoot, { backgroundColor: colors.background }]}
    >
      {/* Top Brand Bar with SunMoonThemeToggle */}
      <View
        style={[
          styles.topHeader,
          { backgroundColor: colors.surface, borderBottomColor: colors.border },
        ]}
      >
        <GyavuLogo height={28} />
        <View style={styles.headerRight}>
          <View
            style={[
              styles.cycleBadge,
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
              2027–2028
            </Text>
          </View>
          <SunMoonThemeToggle size={38} duration={780} />
        </View>
      </View>

      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
      >
        <ScrollView
          style={styles.flexOne}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {/* Editorial Intro */}
          <View style={styles.heroHeader}>
            <Text
              style={{
                fontFamily: fonts.displayExtraBold,
                fontSize: 26,
                color: colors.text,
                letterSpacing: -0.6,
              }}
            >
              Learn Smarter. Rise Higher.
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 14,
                color: colors.textMuted,
                marginTop: 5,
                lineHeight: 20,
              }}
            >
              Select your role to access your private GYAVU workspace.
            </Text>
          </View>

          {/* 3-Role Selector Cards Side-by-Side */}
          <View style={styles.roleRow}>
            {ROLE_OPTIONS.map((item) => {
              const IconComp = item.icon;
              const active = role === item.role;
              return (
                <SoundPressable
                  key={item.role}
                  onPress={() => handleSelectRole(item.role)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.roleCard,
                    {
                      backgroundColor: active ? colors.tealSoft : colors.surface,
                      borderColor: active ? colors.teal : colors.border,
                      borderWidth: active ? 1.5 : 1,
                    },
                  ]}
                >
                  <View style={styles.roleTopRow}>
                    <View
                      style={[
                        styles.roleIconWrap,
                        {
                          backgroundColor: active ? colors.teal : colors.surfaceAlt,
                        },
                      ]}
                    >
                      <IconComp
                        size={17}
                        color={active ? colors.white : colors.textSecondary}
                        strokeWidth={2.1}
                      />
                    </View>
                    {active ? (
                      <View style={[styles.checkDot, { backgroundColor: colors.teal }]}>
                        <Check size={11} color={colors.white} strokeWidth={3} />
                      </View>
                    ) : null}
                  </View>
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 14,
                      color: active ? colors.text : colors.textSecondary,
                      marginTop: 10,
                    }}
                  >
                    {item.label}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 11,
                      color: active ? colors.tealDark : colors.textMuted,
                      marginTop: 2,
                    }}
                  >
                    {item.caption}
                  </Text>
                </SoundPressable>
              );
            })}
          </View>

          {/* Main Auth Card */}
          <View
            style={[
              styles.authCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            {/* Sign In / Sign Up Mode Switch */}
            <View
              style={[
                styles.segmentedWrap,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              {(["signin", "signup"] as const).map((m) => {
                const active = authMode === m;
                return (
                  <SoundPressable
                    key={m}
                    onPress={() => handleSwitchMode(m)}
                    style={[
                      styles.segmentBtn,
                      active
                        ? {
                            backgroundColor: colors.surface,
                            borderColor: colors.borderStrong,
                            borderWidth: 1,
                          }
                        : null,
                    ]}
                  >
                    <Text
                      style={{
                        fontFamily: active ? fonts.displayBold : fonts.bodyMedium,
                        fontSize: 13.5,
                        color: active ? colors.text : colors.textMuted,
                      }}
                    >
                      {m === "signin" ? `${roleTitle} Sign In` : `${roleTitle} Sign Up`}
                    </Text>
                  </SoundPressable>
                );
              })}
            </View>

            {/* New-User Auto-Switch Notice */}
            {switchBanner ? (
              <View
                style={[
                  styles.bannerBox,
                  { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                ]}
              >
                <AlertCircle size={17} color={colors.tealDark} style={{ marginTop: 1 }} />
                <View style={styles.flexOne}>
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 12.5,
                      color: colors.text,
                      lineHeight: 18,
                    }}
                  >
                    {switchBanner}
                  </Text>
                  <SoundPressable
                    onPress={() => handleSwitchMode("signin")}
                    style={{ marginTop: 6, alignSelf: "flex-start" }}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 12,
                        color: colors.tealDark,
                      }}
                    >
                      Typed the wrong email? Return to Sign In
                    </Text>
                  </SoundPressable>
                </View>
              </View>
            ) : null}

            {/* Error Banner */}
            {errorMsg ? (
              <View
                style={[
                  styles.bannerBox,
                  { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
                ]}
              >
                <AlertCircle size={17} color={colors.danger} style={{ marginTop: 1 }} />
                <View style={styles.flexOne}>
                  <Text
                    style={{
                      fontFamily: fonts.bodyMedium,
                      fontSize: 12.5,
                      color: colors.danger,
                      lineHeight: 18,
                    }}
                  >
                    {errorMsg}
                  </Text>
                  {suggestedRole ? (
                    <SoundPressable
                      onPress={() => handleSelectRole(suggestedRole)}
                      style={[
                        styles.inlineActionPill,
                        { backgroundColor: colors.surface, borderColor: colors.danger },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 12,
                          color: colors.danger,
                        }}
                      >
                        Switch to {suggestedRole.charAt(0).toUpperCase() + suggestedRole.slice(1)}
                      </Text>
                    </SoundPressable>
                  ) : null}
                </View>
              </View>
            ) : null}

            {/* Full Name (Sign Up only) */}
            {authMode === "signup" ? (
              <View style={styles.fieldGroup}>
                <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                  Full Name
                </Text>
                <View
                  style={[
                    styles.inputWrap,
                    { backgroundColor: colors.inputBg, borderColor: colors.border },
                  ]}
                >
                  <User size={17} color={colors.textMuted} />
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder={
                      role === "teacher"
                        ? "Dr. Arvind Verma"
                        : role === "parent"
                          ? "Sunita Sharma"
                          : "Aarav Sharma"
                    }
                    placeholderTextColor={colors.placeholder}
                    autoCapitalize="words"
                    style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
                  />
                </View>
              </View>
            ) : null}

            {/* Email */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                Email Address
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: colors.inputBg, borderColor: colors.border },
                ]}
              >
                <Mail size={17} color={colors.textMuted} />
                <TextInput
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@example.com"
                  placeholderTextColor={colors.placeholder}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.fieldGroup}>
              <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                Password
              </Text>
              <View
                style={[
                  styles.inputWrap,
                  { backgroundColor: colors.inputBg, borderColor: colors.border },
                ]}
              >
                <Lock size={17} color={colors.textMuted} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Minimum 6 characters"
                  placeholderTextColor={colors.placeholder}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
                />
                <SoundPressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  accessibilityLabel={showPassword ? "Hide password" : "Show password"}
                  style={{ padding: 4 }}
                >
                  {showPassword ? (
                    <EyeOff size={17} color={colors.textMuted} />
                  ) : (
                    <Eye size={17} color={colors.textMuted} />
                  )}
                </SoundPressable>
              </View>
            </View>

            {/* Role-Specific Sign Up Controls */}
            {authMode === "signup" && role === "student" ? (
              <View style={styles.roleFieldsWrap}>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                    Class / Track
                  </Text>
                  <View style={styles.chipRow}>
                    {CLASS_LEVELS.map((cl) => {
                      const active = classLevel === cl.value;
                      return (
                        <SoundPressable
                          key={cl.value}
                          onPress={() => setClassLevel(cl.value)}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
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
                            {cl.label}
                          </Text>
                        </SoundPressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                    Target Exam
                  </Text>
                  <View style={styles.chipRow}>
                    {TARGET_EXAMS.map((exam) => {
                      const active = targetExam === exam;
                      return (
                        <SoundPressable
                          key={exam}
                          onPress={() => setTargetExam(exam)}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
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
                            {exam}
                          </Text>
                        </SoundPressable>
                      );
                    })}
                  </View>
                </View>

                {/* Village Student Scholarship Option */}
                <View
                  style={[
                    styles.switchRow,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <View style={styles.flexOne}>
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 13.5,
                        color: colors.text,
                      }}
                    >
                      Village / Rural Student
                    </Text>
                    <Text
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 11.5,
                        color: colors.textMuted,
                        marginTop: 2,
                      }}
                    >
                      Unlocks scholarship discounts on 1:1 live mentorship.
                    </Text>
                  </View>
                  <Switch
                    value={isVillageStudent}
                    onValueChange={(v) => {
                      playSound("tap");
                      setIsVillageStudent(v);
                    }}
                    trackColor={{ false: colors.borderStrong, true: colors.teal }}
                    thumbColor={colors.white}
                  />
                </View>

                {/* Optional Parent Contact (Used by Weekly Parent Report) */}
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                    Parent WhatsApp (Optional)
                  </Text>
                  <View
                    style={[
                      styles.inputWrap,
                      { backgroundColor: colors.inputBg, borderColor: colors.border },
                    ]}
                  >
                    <Phone size={16} color={colors.textMuted} />
                    <TextInput
                      value={parentWhatsapp}
                      onChangeText={setParentWhatsapp}
                      placeholder="+91 98765 43210"
                      placeholderTextColor={colors.placeholder}
                      keyboardType="phone-pad"
                      style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                    Parent Email (Optional)
                  </Text>
                  <View
                    style={[
                      styles.inputWrap,
                      { backgroundColor: colors.inputBg, borderColor: colors.border },
                    ]}
                  >
                    <Mail size={16} color={colors.textMuted} />
                    <TextInput
                      value={parentEmail}
                      onChangeText={setParentEmail}
                      placeholder="parent@example.com"
                      placeholderTextColor={colors.placeholder}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
                    />
                  </View>
                </View>
              </View>
            ) : null}

            {authMode === "signup" && role === "teacher" ? (
              <View style={styles.roleFieldsWrap}>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                    Subjects You Teach
                  </Text>
                  <View style={styles.chipRow}>
                    {TEACHER_SUBJECTS.map((subj) => {
                      const active = teacherSubjects.includes(subj);
                      return (
                        <SoundPressable
                          key={subj}
                          onPress={() => toggleTeacherSubject(subj)}
                          style={[
                            styles.chip,
                            {
                              backgroundColor: active ? colors.tealSoft : colors.surfaceAlt,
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
                            {subj}
                          </Text>
                        </SoundPressable>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                    Teaching Experience (Years)
                  </Text>
                  <View
                    style={[
                      styles.inputWrap,
                      { backgroundColor: colors.inputBg, borderColor: colors.border },
                    ]}
                  >
                    <GraduationCap size={17} color={colors.textMuted} />
                    <TextInput
                      value={experienceYears}
                      onChangeText={setExperienceYears}
                      placeholder="e.g. 5"
                      placeholderTextColor={colors.placeholder}
                      keyboardType="number-pad"
                      style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                    Phone Number (Optional)
                  </Text>
                  <View
                    style={[
                      styles.inputWrap,
                      { backgroundColor: colors.inputBg, borderColor: colors.border },
                    ]}
                  >
                    <Phone size={16} color={colors.textMuted} />
                    <TextInput
                      value={phone}
                      onChangeText={setPhone}
                      placeholder="+91 98765 43210"
                      placeholderTextColor={colors.placeholder}
                      keyboardType="phone-pad"
                      style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
                    />
                  </View>
                </View>
              </View>
            ) : null}

            {authMode === "signup" && role === "parent" ? (
              <View style={styles.roleFieldsWrap}>
                <View style={styles.fieldGroup}>
                  <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
                    Linked Student Email
                  </Text>
                  <View
                    style={[
                      styles.inputWrap,
                      { backgroundColor: colors.inputBg, borderColor: colors.border },
                    ]}
                  >
                    <Mail size={17} color={colors.textMuted} />
                    <TextInput
                      value={linkedStudentEmail}
                      onChangeText={setLinkedStudentEmail}
                      placeholder="student@example.com"
                      placeholderTextColor={colors.placeholder}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
                    />
                  </View>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 11.5,
                      color: colors.textMuted,
                      marginTop: 5,
                    }}
                  >
                    Strictly links read-only access to your child's progress & Sunday ranks.
                  </Text>
                </View>
              </View>
            ) : null}

            {/* Primary Submit CTA */}
            <SoundPressable
              onPress={handleSubmit}
              disabled={submitting || googleSubmitting}
              sound="tap"
              style={[
                styles.primaryBtn,
                {
                  backgroundColor: colors.teal,
                  opacity: submitting || googleSubmitting ? 0.72 : 1,
                },
              ]}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <>
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 15,
                      color: colors.white,
                    }}
                  >
                    {authMode === "signin"
                      ? `Continue as ${roleTitle}`
                      : `Create ${roleTitle} Account`}
                  </Text>
                  <ArrowRight size={18} color={colors.white} strokeWidth={2.4} />
                </>
              )}
            </SoundPressable>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              <Text
                style={{
                  fontFamily: fonts.bodyMedium,
                  fontSize: 12,
                  color: colors.textMuted,
                }}
              >
                or continue with
              </Text>
              <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
            </View>

            {/* Google Sign-In CTA (Student / Teacher / Parent) */}
            <SoundPressable
              onPress={handleGoogleSignIn}
              disabled={submitting || googleSubmitting}
              sound="tap"
              accessibilityRole="button"
              accessibilityLabel={`Continue with Google as ${roleTitle}`}
              style={[
                styles.googleBtn,
                {
                  backgroundColor: colors.inputBg,
                  borderColor: colors.borderStrong,
                  opacity: submitting || googleSubmitting ? 0.72 : 1,
                },
              ]}
            >
              {googleSubmitting ? (
                <ActivityIndicator size="small" color={colors.teal} />
              ) : (
                <>
                  <GoogleGLogo size={18} />
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 14.5,
                      color: colors.text,
                    }}
                  >
                    Continue with Google ({roleTitle})
                  </Text>
                </>
              )}
            </SoundPressable>

            {/* Quick Mode Footer Link */}
            <View style={styles.modeFooter}>
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 13,
                  color: colors.textMuted,
                }}
              >
                {authMode === "signin" ? "New to GYAVU?" : "Already registered?"}
              </Text>
              <SoundPressable
                onPress={() => handleSwitchMode(authMode === "signin" ? "signup" : "signin")}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 13,
                    color: colors.tealDark,
                  }}
                >
                  {authMode === "signin" ? "Create an account" : "Sign in instead"}
                </Text>
              </SoundPressable>
            </View>
          </View>

          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 11.5,
              color: colors.textMuted,
              textAlign: "center",
              marginTop: 18,
              lineHeight: 17,
            }}
          >
            Role-isolated private dashboards · Login logs synced securely for Class 11–12, JEE, NEET, IISER & NEST.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  flexOne: {
    flex: 1,
  },
  topHeader: {
    height: 60,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  cycleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 40,
  },
  heroHeader: {
    marginBottom: 16,
  },
  roleRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  roleCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
  },
  roleTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  roleIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  checkDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  authCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  segmentedWrap: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  bannerBox: {
    flexDirection: "row",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "flex-start",
  },
  inlineActionPill: {
    marginTop: 8,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12.5,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    paddingVertical: 0,
  },
  roleFieldsWrap: {
    gap: 14,
    paddingTop: 2,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  googleBtn: {
    height: 48,
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  modeFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingTop: 4,
  },
});
