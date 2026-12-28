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
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  GraduationCap,
  LogOut,
  RefreshCw,
  Share2,
  Volume2,
  X,
} from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import {
  DEFAULT_APP_CONFIG,
  fetchAppConfig,
  uploadToCloudinary,
  type AppConfigResponse,
} from "@/lib/api";
import { dispatchUserNotification, useNotifications } from "@/lib/notifications";
import {
  getSoundEffectsEnabled,
  playSound,
  setSoundEffectsEnabled,
} from "@/lib/sound";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { SunMoonThemeToggle } from "@/components/ui/SunMoonThemeToggle";
import { TEACHER_NAV_ITEMS, copyOrShareText } from "./_layout";

function getInitials(name?: string | null): string {
  if (!name) return "MT";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "MT";
}

export default function TeacherSettingsScreen() {
  const { user, updateProfile, signOut } = useAuth();
  const { colors, fonts, mode } = useTheme();
  const router = useRouter();
  const { isEnabled: notifEnabled, toggleEnabled: toggleNotifs } = useNotifications(user?.id);

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingName, setSavingName] = useState(false);

  const [appConfig, setAppConfig] = useState<AppConfigResponse>(DEFAULT_APP_CONFIG);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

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
    if (user) {
      setFullName(user.full_name ?? "");
      setPhone(user.phone ?? "");
    }
  }, [user]);

  useEffect(() => {
    getSoundEffectsEnabled().then(setSoundEnabled).catch(() => {});
    loadConfig();
  }, [loadConfig]);

  const handleUploadAvatar = async () => {
    if (!user) return;
    playSound("tap");
    setBanner(null);

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      playSound("alert");
      setBanner({
        type: "error",
        text: "Photo library permission is needed to update your mentor profile photo.",
      });
      return;
    }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.78,
    });

    if (picked.canceled || !picked.assets?.[0]?.uri) return;
    const asset = picked.assets[0];

    setUploadingAvatar(true);
    try {
      const uploaded = await uploadToCloudinary({
        fileUri: asset.uri,
        mimeType: asset.mimeType ?? "image/jpeg",
        fileName: asset.fileName ?? `teacher_avatar_${user.id.slice(0, 6)}.jpg`,
        folder: "gyavu/avatars",
        uploaderId: user.id,
        uploaderRole: "teacher",
        uploaderEmail: user.email,
        contextTag: "teacher_avatar",
      });

      await updateProfile({ avatar_url: uploaded.secureUrl });
      await dispatchUserNotification({
        userId: user.id,
        title: "Profile Photo Updated",
        body: "Your new avatar was uploaded to Cloudinary and synced across GYAVU.",
        category: "profile",
        soundKey: "success",
      });
      setBanner({
        type: "success",
        text: "Avatar uploaded to Cloudinary & synced to your profile!",
      });
    } catch {
      // Graceful local URI fallback when web signing API isn't reachable on local network
      await updateProfile({ avatar_url: asset.uri });
      playSound("notify");
      setBanner({
        type: "success",
        text: "Photo updated on this device (connect GYAVU API server for Cloudinary cloud sync).",
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveDetails = async () => {
    if (!user) return;
    const trimmed = fullName.trim();
    if (!trimmed) {
      playSound("alert");
      setBanner({ type: "error", text: "Display name cannot be empty." });
      return;
    }
    setSavingName(true);
    setBanner(null);
    try {
      const res = await updateProfile({
        full_name: trimmed,
        phone: phone.trim() || null,
      });
      await dispatchUserNotification({
        userId: user.id,
        title: "Account Settings Saved",
        body: `Your teacher display name (${trimmed}) has been updated.`,
        category: "profile",
        soundKey: "success",
      });
      setBanner({
        type: "success",
        text: res.message || "Teacher account details saved & synced.",
      });
    } finally {
      setSavingName(false);
    }
  };

  const handleToggleNotifications = async (next: boolean) => {
    playSound("tap");
    const effective = await toggleNotifs(next);
    await updateProfile({ notifications_enabled: effective });
    if (effective) {
      playSound("success");
    }
  };

  const handleToggleSound = async (next: boolean) => {
    setSoundEnabled(next);
    await setSoundEffectsEnabled(next);
    if (next) {
      playSound("success");
    }
  };

  const handleCopyAppLink = async () => {
    playSound("success");
    const modeResult = await copyOrShareText(appConfig.appDownloadLink, "Official GYAVU App Link");
    setBanner({
      type: "success",
      text:
        modeResult === "copied"
          ? "Official GYAVU App Link copied to clipboard."
          : "Official GYAVU App Link ready to copy or share.",
    });
  };

  const handleShareAppLink = async () => {
    playSound("tap");
    await Share.share({
      title: "Download GYAVU Official App",
      message: [
        `Join GYAVU (${appConfig.examCycle} Academic Cycle) for Class 11–12 PCMB, JEE, NEET, IISER & NEST prep + 1:1 Mentorship!`,
        `Official App Link: ${appConfig.appDownloadLink}`,
        appConfig.apkUrl ? `Direct Android APK: ${appConfig.apkUrl}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
    });
  };

  const handleSignOut = () => {
    playSound("alert");
    Alert.alert("Sign Out of GYAVU?", "You will return to the role login screen.", [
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
      title="Teacher Settings"
      subtitle="Avatar upload, account preferences & dynamic Admin app link"
      navItems={TEACHER_NAV_ITEMS}
      showBackButton
    >
      {banner ? (
        <View
          style={[
            styles.banner,
            {
              backgroundColor: banner.type === "success" ? colors.successSoft : colors.dangerSoft,
              borderColor: banner.type === "success" ? colors.success : colors.danger,
            },
          ]}
        >
          <CheckCircle2
            size={16}
            color={banner.type === "success" ? colors.success : colors.danger}
          />
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.text, flex: 1 }}>
            {banner.text}
          </Text>
          <SoundPressable onPress={() => setBanner(null)}>
            <X size={15} color={colors.textMuted} />
          </SoundPressable>
        </View>
      ) : null}

      {/* Avatar + Profile Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.avatarRow}>
          {user?.avatar_url ? (
            <Image source={{ uri: user.avatar_url }} style={styles.avatarImg} />
          ) : (
            <View
              style={[
                styles.avatarPlaceholder,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 22, color: colors.tealDark }}>
                {getInitials(user?.full_name)}
              </Text>
            </View>
          )}

          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.displayBold, fontSize: 16, color: colors.text }}>
              {user?.full_name || "GYAVU Mentor"}
            </Text>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12.5, color: colors.textMuted }}>
              {user?.email}
            </Text>
            <SoundPressable
              onPress={handleUploadAvatar}
              disabled={uploadingAvatar}
              style={[
                styles.uploadBtn,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              {uploadingAvatar ? (
                <ActivityIndicator size="small" color={colors.tealDark} />
              ) : (
                <Camera size={14} color={colors.tealDark} />
              )}
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.tealDark }}>
                {uploadingAvatar ? "Uploading to Cloudinary…" : "Upload Photo (Cloudinary)"}
              </Text>
            </SoundPressable>
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Full Name
          </Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Your full mentor name"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
            ]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Phone Number
          </Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="+91 98XXXXXXXX"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
            ]}
          />
        </View>

        <View style={styles.btnPair}>
          <SoundPressable
            onPress={handleSaveDetails}
            disabled={savingName}
            style={[styles.primaryBtn, { flex: 1, backgroundColor: colors.teal }]}
          >
            {savingName ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <CheckCircle2 size={16} color={colors.white} />
            )}
            <Text style={{ fontFamily: fonts.displayBold, fontSize: 13.5, color: colors.white }}>
              {savingName ? "Saving…" : "Save Name"}
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={() => router.push("/(teacher)/profile" as Href)}
            style={[
              styles.secondaryBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <GraduationCap size={15} color={colors.tealDark} />
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.text }}>
              Edit Subjects & Rate
            </Text>
          </SoundPressable>
        </View>
      </View>

      {/* Alerts, Sound & Theme Preferences */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
          Notifications, Audio & Display
        </Text>

        <View style={[styles.toggleRow, { borderBottomColor: colors.border }]}>
          <View style={styles.toggleLeft}>
            <View style={[styles.toggleIcon, { backgroundColor: colors.tealSoft }]}>
              <Bell size={16} color={colors.tealDark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 13.5, color: colors.text }}>
                Booking & Class Notifications
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted }}>
                Instant alerts for new paid students & 1:1 sessions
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

        <View style={[styles.toggleRow, { borderBottomColor: colors.border }]}>
          <View style={styles.toggleLeft}>
            <View style={[styles.toggleIcon, { backgroundColor: colors.infoSoft }]}>
              <Volume2 size={16} color={colors.info} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 13.5, color: colors.text }}>
                Activity Sound Effects
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted }}>
                Tactile audio on taps, saves, and alerts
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

        <View style={styles.themeRow}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 13.5, color: colors.text }}>
              Theme Mode
            </Text>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted }}>
              {mode === "dark" ? "Night Study Mode active" : "Daylight Editorial Mode active"}
            </Text>
          </View>
          <SunMoonThemeToggle size={38} duration={780} />
        </View>
      </View>

      {/* Official GYAVU App Link (Dynamic Admin-Managed) */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.appLinkTop}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
              Official GYAVU App Link
            </Text>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textMuted, marginTop: 2 }}>
              Managed live by Admin (/admin/settings) · v{appConfig.version} · {appConfig.examCycle}
            </Text>
          </View>
          <SoundPressable
            onPress={loadConfig}
            style={[
              styles.refreshCircle,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            {loadingConfig ? (
              <ActivityIndicator size="small" color={colors.tealDark} />
            ) : (
              <RefreshCw size={15} color={colors.tealDark} />
            )}
          </SoundPressable>
        </View>

        <View
          style={[
            styles.urlBox,
            { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
          ]}
        >
          <Globe size={15} color={colors.tealDark} />
          <Text
            selectable
            numberOfLines={2}
            style={{
              fontFamily: fonts.bodyMedium,
              fontSize: 12.5,
              color: colors.text,
              flex: 1,
            }}
          >
            {appConfig.appDownloadLink}
          </Text>
        </View>

        <View style={styles.linkActionRow}>
          <SoundPressable
            onPress={handleCopyAppLink}
            style={[
              styles.linkActionBtn,
              { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
            ]}
          >
            <Copy size={14} color={colors.tealDark} />
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.tealDark }}>
              Copy Link
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={handleShareAppLink}
            style={[styles.linkActionBtn, { backgroundColor: colors.teal, borderColor: colors.teal }]}
          >
            <Share2 size={14} color={colors.white} />
            <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.white }}>
              Share App
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={() => Linking.openURL(appConfig.appDownloadLink).catch(() => {})}
            style={[
              styles.openIconBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
            accessibilityLabel="Open official app link"
          >
            <ExternalLink size={15} color={colors.textSecondary} />
          </SoundPressable>
        </View>
      </View>

      {/* Sign Out */}
      <SoundPressable
        sound="alert"
        onPress={handleSignOut}
        style={[
          styles.signOutBtn,
          { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
        ]}
      >
        <LogOut size={17} color={colors.danger} />
        <Text style={{ fontFamily: fonts.displayBold, fontSize: 14, color: colors.danger }}>
          Sign Out of Teacher Dashboard
        </Text>
      </SoundPressable>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 12,
  },
  cardTitle: {
    fontSize: 15.5,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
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
  uploadBtn: {
    marginTop: 8,
    alignSelf: "flex-start",
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  fieldGroup: {
    gap: 5,
  },
  label: {
    fontSize: 12,
  },
  input: {
    height: 44,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 13.5,
  },
  btnPair: {
    flexDirection: "row",
    gap: 9,
    marginTop: 2,
  },
  primaryBtn: {
    borderRadius: 11,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  secondaryBtn: {
    borderRadius: 11,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: 10,
  },
  toggleLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  toggleIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  themeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  appLinkTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  refreshCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  urlBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  linkActionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  linkActionBtn: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  openIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  signOutBtn: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
});
