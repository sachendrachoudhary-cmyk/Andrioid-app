import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Share,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useRouter, type Href } from "expo-router";
import {
  Bell,
  Camera,
  Check,
  Copy,
  ExternalLink,
  HardDrive,
  Link2,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  Share2,
  Trash2,
  User,
  Volume2,
} from "lucide-react-native";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import {
  DEFAULT_APP_CONFIG,
  fetchAppConfig,
  uploadToCloudinary,
  type AppConfigResponse,
} from "@/lib/api";
import {
  getSoundEffectsEnabled,
  playSound,
  setSoundEffectsEnabled,
} from "@/lib/sound";
import {
  dispatchUserNotification,
  useNotifications,
} from "@/lib/notifications";
import {
  clearAllOfflineAssets,
  formatBytes,
  useOfflineLibrary,
} from "@/lib/offline";

const CLASS_OPTIONS = [
  { value: "11", label: "Class 11" },
  { value: "12", label: "Class 12" },
  { value: "Entrance", label: "Dropper / Dual" },
] as const;

const EXAM_OPTIONS = [
  "JEE Main",
  "JEE Advanced",
  "NEET",
  "IISER",
  "NEST",
  "BSc-MSc Dual",
] as const;

function getInitials(name?: string | null): string {
  if (!name) return "GY";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "GY";
}

export default function StudentSettingsScreen() {
  const { colors, fonts } = useTheme();
  const { user, syncStatus, updateProfile, signOut } = useAuth();
  const router = useRouter();
  const { isEnabled: notifEnabled, toggleEnabled: toggleNotifications } = useNotifications(user?.id);
  const { items: offlineItems, totalBytes, refresh: refreshOffline } = useOfflineLibrary();

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [classLevel, setClassLevel] = useState(user?.class_level ?? "12");
  const [targetExam, setTargetExam] = useState(user?.target_exam ?? "JEE Main");
  const [isVillageStudent, setIsVillageStudent] = useState(Boolean(user?.is_village_student));
  const [parentWhatsapp, setParentWhatsapp] = useState(user?.parent_whatsapp ?? "");
  const [parentEmail, setParentEmail] = useState(user?.parent_email ?? "");

  const [soundEnabled, setSoundEnabledState] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "warn"; text: string } | null>(null);

  const [appConfig, setAppConfig] = useState<AppConfigResponse>(DEFAULT_APP_CONFIG);
  const [loadingConfig, setLoadingConfig] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setFullName(user?.full_name ?? "");
    setPhone(user?.phone ?? "");
    setClassLevel(user?.class_level ?? "12");
    setTargetExam(user?.target_exam ?? "JEE Main");
    setIsVillageStudent(Boolean(user?.is_village_student));
    setParentWhatsapp(user?.parent_whatsapp ?? "");
    setParentEmail(user?.parent_email ?? "");
  }, [user]);

  const loadConfig = useCallback(async () => {
    setLoadingConfig(true);
    try {
      const cfg = await fetchAppConfig();
      setAppConfig(cfg);
    } finally {
      setLoadingConfig(false);
    }
  }, []);

  useEffect(() => {
    getSoundEffectsEnabled().then(setSoundEnabledState).catch(() => {});
    loadConfig();
  }, [loadConfig]);

  const handlePickAvatar = async (source: "library" | "camera") => {
    if (!user) return;
    setFeedback(null);

    try {
      if (source === "camera") {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          playSound("alert");
          setFeedback({ kind: "warn", text: "Camera permission is required to capture a photo." });
          return;
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          playSound("alert");
          setFeedback({
            kind: "warn",
            text: "Media library permission is required to choose a profile picture.",
          });
          return;
        }
      }

      const pickerResult =
        source === "camera"
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ["images"],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ["images"],
              allowsEditing: true,
              aspect: [1, 1],
              quality: 0.8,
            });

      if (pickerResult.canceled || !pickerResult.assets?.[0]?.uri) return;
      const asset = pickerResult.assets[0];

      setUploadingAvatar(true);
      try {
        const uploaded = await uploadToCloudinary({
          fileUri: asset.uri,
          mimeType: asset.mimeType ?? "image/jpeg",
          fileName: asset.fileName ?? `avatar_${user.id}.jpg`,
          folder: "gyavu/avatars",
          uploaderId: user.id,
          uploaderRole: "student",
          uploaderEmail: user.email,
          contextTag: "avatar",
        });

        await updateProfile({ avatar_url: uploaded.secureUrl });
        playSound("success");
        await dispatchUserNotification({
          userId: user.id,
          title: "Profile Photo Updated",
          body: "Your avatar was uploaded to Cloudinary and synced to your GYAVU profile.",
          category: "profile",
          soundKey: "success",
        });
        setFeedback({ kind: "ok", text: "Profile image uploaded to Cloudinary & saved." });
      } catch {
        // Fallback so preview still persists cleanly if local API server isn't running yet
        await updateProfile({ avatar_url: asset.uri });
        playSound("notify");
        setFeedback({
          kind: "warn",
          text: "Saved avatar locally on device. Connect GYAVU backend API to sync upload to Cloudinary.",
        });
      }
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    if (!fullName.trim()) {
      playSound("alert");
      setFeedback({ kind: "warn", text: "Full name cannot be empty." });
      return;
    }

    const cleanParentEmail = parentEmail.trim().toLowerCase();
    if (cleanParentEmail && !cleanParentEmail.includes("@")) {
      playSound("alert");
      setFeedback({ kind: "warn", text: "Enter a valid Parent Email address or leave it blank." });
      return;
    }

    setSavingProfile(true);
    setFeedback(null);
    try {
      const res = await updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        class_level: classLevel,
        target_exam: targetExam,
        is_village_student: isVillageStudent,
        parent_whatsapp: parentWhatsapp.trim() || null,
        parent_email: cleanParentEmail || null,
      });

      if (res.ok) {
        playSound("success");
        await dispatchUserNotification({
          userId: user.id,
          title: "Student Settings Saved",
          body: `Updated profile for Class ${classLevel} (${targetExam})${
            parentWhatsapp.trim() ? " & Parent Weekly Report contact." : "."
          }`,
          category: "profile",
          soundKey: "success",
        });
        setFeedback({
          kind: "ok",
          text: res.message || "Profile and parent contact details saved.",
        });
      } else {
        playSound("alert");
        setFeedback({ kind: "warn", text: res.message || "Could not save profile changes." });
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleToggleNotifications = async (next: boolean) => {
    playSound("tap");
    const effective = await toggleNotifications(next);
    if (user?.id) {
      await updateProfile({ notifications_enabled: effective });
    }
    setFeedback({
      kind: "ok",
      text: effective
        ? "Notifications enabled — Sunday 12 PM test alerts active."
        : "Device notifications paused.",
    });
  };

  const handleToggleSound = async (next: boolean) => {
    await setSoundEffectsEnabled(next);
    setSoundEnabledState(next);
    if (next) {
      playSound("success");
    }
  };

  const handleCopyAppLink = async () => {
    const link = appConfig.appDownloadLink;
    let copiedDirectly = false;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(link);
        copiedDirectly = true;
      }
    } catch {
      copiedDirectly = false;
    }

    if (copiedDirectly) {
      playSound("success");
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
      return;
    }

    // On mobile Expo Go, Share sheet provides native Copy + WhatsApp/Telegram sharing cleanly
    try {
      playSound("tap");
      await Share.share({
        title: "Official GYAVU App Link",
        message: `Download GYAVU (${appConfig.examCycle}): ${link}`,
        url: link,
      });
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      // user cancelled share
    }
  };

  const handleShareAppLink = async () => {
    playSound("tap");
    try {
      await Share.share({
        title: "GYAVU — Learn Smarter. Rise Higher.",
        message: `Study NCERT Class 11–12 PCMB, PYQs, AI Doubts & Sunday All-India Live Tests on GYAVU:\n${appConfig.appDownloadLink}`,
        url: appConfig.appDownloadLink,
      });
    } catch {
      // ignore
    }
  };

  const handleClearOffline = () => {
    playSound("alert");
    Alert.alert(
      "Clear Offline Library?",
      `This removes ${offlineItems.length} downloaded study files (${formatBytes(totalBytes)}) from device storage.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear Files",
          style: "destructive",
          onPress: async () => {
            await clearAllOfflineAssets();
            await refreshOffline();
            playSound("notify");
            setFeedback({ kind: "ok", text: "Offline study files cleared from device." });
          },
        },
      ]
    );
  };

  const handleSignOut = () => {
    playSound("alert");
    Alert.alert("Sign Out of GYAVU?", "Your saved progress remains tied to your account.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          router.replace("/(auth)" as Href);
        },
      },
    ]);
  };

  return (
    <AppShell
      title="Settings & Profile"
      subtitle="Manage your avatar, academic track, parent contacts, and app link."
      scrollable
    >
      {/* Inline Feedback Banner */}
      {feedback ? (
        <View
          style={[
            styles.feedbackBanner,
            {
              backgroundColor: feedback.kind === "ok" ? colors.successSoft : colors.warningSoft,
              borderColor: feedback.kind === "ok" ? colors.success : colors.warning,
            },
          ]}
        >
          <Text
            style={{
              fontFamily: fonts.bodySemiBold,
              fontSize: 12.5,
              color: feedback.kind === "ok" ? colors.success : colors.warning,
              lineHeight: 18,
            }}
          >
            {feedback.text}
          </Text>
        </View>
      ) : null}

      {/* Profile Avatar Card (Cloudinary Upload) */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.avatarRow}>
          <View style={styles.avatarOuter}>
            {user?.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={styles.avatarImg} />
            ) : (
              <View
                style={[
                  styles.avatarPlaceholder,
                  { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.displayExtraBold,
                    fontSize: 24,
                    color: colors.tealDark,
                  }}
                >
                  {getInitials(user?.full_name)}
                </Text>
              </View>
            )}
            {uploadingAvatar ? (
              <View style={[styles.avatarSpinner, { backgroundColor: colors.overlay }]}>
                <ActivityIndicator size="small" color={colors.white} />
              </View>
            ) : null}
          </View>

          <View style={styles.flexOne}>
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 17,
                color: colors.text,
              }}
            >
              {user?.full_name || "GYAVU Student"}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12.5,
                color: colors.textMuted,
                marginTop: 2,
              }}
            >
              {user?.email}
            </Text>
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.smallBadge,
                  { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodySemiBold,
                    fontSize: 11,
                    color: colors.tealDark,
                    textTransform: "capitalize",
                  }}
                >
                  {user?.plan_tier || "free"} plan
                </Text>
              </View>
              <View
                style={[
                  styles.smallBadge,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <Text
                  style={{
                    fontFamily: fonts.bodyMedium,
                    fontSize: 11,
                    color: colors.textSecondary,
                  }}
                >
                  {syncStatus === "synced" ? "Cloud Synced" : "Device Cache"}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.avatarActionRow}>
          <SoundPressable
            onPress={() => handlePickAvatar("library")}
            disabled={uploadingAvatar}
            style={[
              styles.outlineBtn,
              { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
            ]}
          >
            <Camera size={15} color={colors.tealDark} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12.5,
                color: colors.tealDark,
              }}
            >
              Upload from Gallery
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={() => handlePickAvatar("camera")}
            disabled={uploadingAvatar}
            style={[
              styles.outlineBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Camera size={15} color={colors.text} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12.5,
                color: colors.text,
              }}
            >
              Take Photo
            </Text>
          </SoundPressable>
        </View>
      </View>

      {/* Academic & Personal Details */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text
          style={{
            fontFamily: fonts.displayBold,
            fontSize: 16,
            color: colors.text,
          }}
        >
          Student Details
        </Text>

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
            <User size={16} color={colors.textMuted} />
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Your full name"
              placeholderTextColor={colors.placeholder}
              style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
            Student Phone (Optional)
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

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
            Class Level
          </Text>
          <View style={styles.chipRow}>
            {CLASS_OPTIONS.map((cl) => {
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
            {EXAM_OPTIONS.map((exam) => {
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

        <View
          style={[
            styles.toggleRow,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
          ]}
        >
          <View style={styles.flexOne}>
            <Text style={{ fontFamily: fonts.displayBold, fontSize: 13.5, color: colors.text }}>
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
              Eligible for special mentorship scholarship discounts (VILLAGE50).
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
      </View>

      {/* Parent Contact Info (Consumed by Screen 8 Parent Weekly Report) */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View>
          <Text
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 16,
              color: colors.text,
            }}
          >
            Parent Contact for Weekly Reports
          </Text>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 12,
              color: colors.textMuted,
              marginTop: 2,
              lineHeight: 17,
            }}
          >
            Saved directly to your student profile and used by Screen 8 (Parent Weekly Progress Report) for WhatsApp & Email sharing.
          </Text>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { color: colors.textSecondary, fontFamily: fonts.bodySemiBold }]}>
            Parent WhatsApp Number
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
            Parent Email Address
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
              autoCorrect={false}
              style={[styles.input, { color: colors.text, fontFamily: fonts.bodyRegular }]}
            />
          </View>
        </View>

        <SoundPressable
          onPress={handleSaveProfile}
          disabled={savingProfile}
          style={[
            styles.primaryBtn,
            { backgroundColor: colors.teal, opacity: savingProfile ? 0.72 : 1 },
          ]}
        >
          {savingProfile ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <>
              <Check size={17} color={colors.white} strokeWidth={2.5} />
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 14.5,
                  color: colors.white,
                }}
              >
                Save Profile & Parent Details
              </Text>
            </>
          )}
        </SoundPressable>
      </View>

      {/* Notifications & Activity Sounds */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text
          style={{
            fontFamily: fonts.displayBold,
            fontSize: 16,
            color: colors.text,
          }}
        >
          Alerts & Audio Preferences
        </Text>

        <View
          style={[
            styles.toggleRow,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
          ]}
        >
          <View style={styles.toggleLeft}>
            <Bell size={18} color={colors.tealDark} />
            <View style={styles.flexOne}>
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 13.5, color: colors.text }}>
                Device Notifications
              </Text>
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 11.5,
                  color: colors.textMuted,
                  marginTop: 1,
                }}
              >
                Sunday 12 PM All-India test reminders & mentorship alerts
              </Text>
            </View>
          </View>
          <Switch
            value={notifEnabled}
            onValueChange={handleToggleNotifications}
            trackColor={{ false: colors.borderStrong, true: colors.teal }}
            thumbColor={colors.white}
          />
        </View>

        <View
          style={[
            styles.toggleRow,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
          ]}
        >
          <View style={styles.toggleLeft}>
            <Volume2 size={18} color={colors.subjectPhysics} />
            <View style={styles.flexOne}>
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 13.5, color: colors.text }}>
                Activity Sound Effects
              </Text>
              <Text
                style={{
                  fontFamily: fonts.bodyRegular,
                  fontSize: 11.5,
                  color: colors.textMuted,
                  marginTop: 1,
                }}
              >
                Audio feedback on taps, quizzes, downloads & alerts
              </Text>
            </View>
          </View>
          <Switch
            value={soundEnabled}
            onValueChange={handleToggleSound}
            trackColor={{ false: colors.borderStrong, true: colors.teal }}
            thumbColor={colors.white}
          />
        </View>
      </View>

      {/* Official GYAVU App Link (Live Admin-Managed) */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.configHeader}>
          <View style={styles.flexOne}>
            <View style={styles.toggleLeft}>
              <Link2 size={17} color={colors.tealDark} />
              <Text
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 16,
                  color: colors.text,
                }}
              >
                Official GYAVU App Link
              </Text>
            </View>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12,
                color: colors.textMuted,
                marginTop: 3,
              }}
            >
              Synced live from GYAVU Admin · v{appConfig.version} ({appConfig.examCycle})
            </Text>
          </View>
          <SoundPressable
            onPress={loadConfig}
            accessibilityLabel="Refresh live app link"
            style={[
              styles.iconPill,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            {loadingConfig ? (
              <ActivityIndicator size="small" color={colors.teal} />
            ) : (
              <RefreshCw size={15} color={colors.text} />
            )}
          </SoundPressable>
        </View>

        <View
          style={[
            styles.linkBox,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
          ]}
        >
          <Text
            selectable
            numberOfLines={2}
            style={{
              fontFamily: fonts.bodyMedium,
              fontSize: 12.5,
              color: colors.text,
              lineHeight: 18,
            }}
          >
            {appConfig.appDownloadLink}
          </Text>
        </View>

        <View style={styles.linkBtnRow}>
          <SoundPressable
            onPress={handleCopyAppLink}
            style={[
              styles.outlineBtn,
              { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
            ]}
          >
            {copiedLink ? (
              <Check size={14} color={colors.tealDark} />
            ) : (
              <Copy size={14} color={colors.tealDark} />
            )}
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12.5,
                color: colors.tealDark,
              }}
            >
              {copiedLink ? "Link Ready" : "Copy Link"}
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={handleShareAppLink}
            style={[
              styles.outlineBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Share2 size={14} color={colors.text} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12.5,
                color: colors.text,
              }}
            >
              Share
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={() => Linking.openURL(appConfig.appDownloadLink).catch(() => {})}
            style={[
              styles.iconPill,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
            accessibilityLabel="Open official GYAVU link"
          >
            <ExternalLink size={15} color={colors.text} />
          </SoundPressable>
        </View>
      </View>

      {/* Offline Storage Management */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.configHeader}>
          <View style={styles.toggleLeft}>
            <HardDrive size={18} color={colors.textSecondary} />
            <View>
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 15, color: colors.text }}>
                Offline Study Storage
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textMuted }}>
                {offlineItems.length} downloaded files · {formatBytes(totalBytes)}
              </Text>
            </View>
          </View>
          {offlineItems.length > 0 ? (
            <SoundPressable
              onPress={handleClearOffline}
              style={[
                styles.smallDangerBtn,
                { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
              ]}
            >
              <Trash2 size={13} color={colors.danger} />
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.danger }}>
                Clear
              </Text>
            </SoundPressable>
          ) : null}
        </View>
      </View>

      {/* Sign Out Button */}
      <SoundPressable
        onPress={handleSignOut}
        sound="alert"
        style={[
          styles.signOutBtn,
          { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
        ]}
      >
        <LogOut size={17} color={colors.danger} />
        <Text
          style={{
            fontFamily: fonts.displayBold,
            fontSize: 14.5,
            color: colors.danger,
          }}
        >
          Sign Out
        </Text>
      </SoundPressable>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  flexOne: {
    flex: 1,
  },
  feedbackBanner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    marginBottom: 14,
    gap: 13,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarOuter: {
    width: 68,
    height: 68,
    borderRadius: 34,
    overflow: "hidden",
    position: "relative",
  },
  avatarImg: {
    width: 68,
    height: 68,
    borderRadius: 34,
  },
  avatarPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 34,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarSpinner: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 7,
  },
  smallBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  avatarActionRow: {
    flexDirection: "row",
    gap: 10,
  },
  outlineBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 11,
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
    height: 46,
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 0,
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
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
  },
  toggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  primaryBtn: {
    height: 48,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 2,
  },
  configHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  iconPill: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  linkBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 12,
  },
  linkBtnRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  smallDangerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
  signOutBtn: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
});
