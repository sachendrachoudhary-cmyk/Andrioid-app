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
import { useFocusEffect, useRouter, type Href } from "expo-router";
import {
  Bell,
  Camera,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Link2,
  LogOut,
  RefreshCw,
  Share2,
  ShieldCheck,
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
import {
  PARENT_NAV_ITEMS,
  copyOrShareParentText,
  fetchLinkedChildData,
  linkStudentByEmail,
  loadStoredLinkedEmail,
  type LinkedChildProfile,
} from "./_layout";

function initials(name?: string | null): string {
  if (!name) return "PR";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "PR";
}

export default function ParentSettingsScreen() {
  const { user, updateProfile, refreshProfile, signOut } = useAuth();
  const { colors, fonts, mode } = useTheme();
  const router = useRouter();
  const { isEnabled: notifEnabled, toggleEnabled: toggleNotifs } = useNotifications(user?.id);

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [linkedEmail, setLinkedEmail] = useState("");
  const [linkedChild, setLinkedChild] = useState<LinkedChildProfile | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [linkingStudent, setLinkingStudent] = useState(false);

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

  const hydrateChild = useCallback(async () => {
    if (!user) return;
    const [stored, snap] = await Promise.all([
      loadStoredLinkedEmail(user.id),
      fetchLinkedChildData(user),
    ]);
    setLinkedChild(snap.child);
    setLinkedEmail(snap.child?.email || stored);
  }, [user]);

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

  useFocusEffect(
    useCallback(() => {
      hydrateChild();
    }, [hydrateChild])
  );

  const handleUploadAvatar = async () => {
    if (!user) return;
    playSound("tap");
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      playSound("alert");
      setBanner({ type: "error", text: "Photo library permission is required to upload an avatar." });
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
    setBanner(null);
    try {
      const uploaded = await uploadToCloudinary({
        fileUri: asset.uri,
        mimeType: asset.mimeType ?? "image/jpeg",
        fileName: asset.fileName ?? `parent_avatar_${user.id.slice(0, 6)}.jpg`,
        folder: "gyavu/avatars",
        uploaderId: user.id,
        uploaderRole: "parent",
        uploaderEmail: user.email,
        contextTag: "parent_avatar",
      });
      await updateProfile({ avatar_url: uploaded.secureUrl });
      playSound("success");
      setBanner({ type: "success", text: "Profile photo uploaded to Cloudinary and saved." });
    } catch {
      await updateProfile({ avatar_url: asset.uri });
      playSound("notify");
      setBanner({ type: "success", text: "Photo updated on this device." });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    const cleanName = fullName.trim();
    if (!cleanName) {
      playSound("alert");
      setBanner({ type: "error", text: "Please enter your name." });
      return;
    }
    setSavingProfile(true);
    setBanner(null);
    try {
      await updateProfile({
        full_name: cleanName,
        phone: phone.trim() || null,
      });
      await dispatchUserNotification({
        userId: user.id,
        title: "Parent Profile Updated",
        body: `Your name (${cleanName}) and contact details have been saved.`,
        category: "profile",
        soundKey: "success",
      });
      setBanner({ type: "success", text: "Parent profile updated successfully." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdateLinkedStudent = async () => {
    if (!user) return;
    setLinkingStudent(true);
    setBanner(null);
    try {
      const res = await linkStudentByEmail(user, linkedEmail);
      if (res.ok && res.childId) {
        await updateProfile({ linked_student_id: res.childId });
        await refreshProfile();
        await hydrateChild();
        await dispatchUserNotification({
          userId: user.id,
          title: "Child Account Linked",
          body: res.message,
          category: "profile",
          soundKey: "success",
        });
        setBanner({ type: "success", text: res.message });
      } else {
        playSound("alert");
        setBanner({ type: "error", text: res.message });
      }
    } finally {
      setLinkingStudent(false);
    }
  };

  const handleToggleNotifications = async (next: boolean) => {
    playSound("tap");
    const effective = await toggleNotifs(next);
    await updateProfile({ notifications_enabled: effective });
    if (effective) playSound("success");
  };

  const handleToggleSound = async (next: boolean) => {
    setSoundEnabled(next);
    await setSoundEffectsEnabled(next);
    if (next) playSound("success");
  };

  const handleCopyLink = async () => {
    playSound("success");
    const res = await copyOrShareParentText(appConfig.appDownloadLink, "Official GYAVU App Link");
    setBanner({
      type: "success",
      text:
        res === "copied"
          ? "Official GYAVU App Link copied to clipboard."
          : "Official GYAVU App Link ready to copy or share.",
    });
  };

  const handleShareLink = async () => {
    playSound("tap");
    await Share.share({
      title: "Download GYAVU Official App",
      message: [
        `GYAVU (${appConfig.examCycle}) — NCERT PCMB, Sunday All-India Live Tests, Parent Reports & 1:1 Mentorship.`,
        `Official App Link: ${appConfig.appDownloadLink}`,
      ].join("\n"),
    });
  };

  const handleSignOut = () => {
    playSound("alert");
    Alert.alert("Sign Out of Parent Portal?", "You will return to the role login screen.", [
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
      title="Parent Settings"
      subtitle="Profile, linked student email, alerts & official GYAVU app link"
      navItems={PARENT_NAV_ITEMS}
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

      {/* Parent Profile Card */}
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
                styles.avatarFallback,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              <Text style={{ fontFamily: fonts.displayExtraBold, fontSize: 20, color: colors.tealDark }}>
                {initials(user?.full_name)}
              </Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: fonts.displayBold, fontSize: 16, color: colors.text }}>
              {user?.full_name || "Parent"}
            </Text>
            <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12.5, color: colors.textMuted }}>
              {user?.email}
            </Text>
            <SoundPressable
              onPress={handleUploadAvatar}
              disabled={uploadingAvatar}
              style={[
                styles.uploadPill,
                { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
              ]}
            >
              {uploadingAvatar ? (
                <ActivityIndicator size="small" color={colors.tealDark} />
              ) : (
                <Camera size={13} color={colors.tealDark} />
              )}
              <Text style={{ fontFamily: fonts.bodySemiBold, fontSize: 12, color: colors.tealDark }}>
                {uploadingAvatar ? "Uploading…" : "Change Photo"}
              </Text>
            </SoundPressable>
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Parent Full Name
          </Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Your full name"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
            ]}
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            WhatsApp / Phone Number (for Report Sharing)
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

        <SoundPressable
          onPress={handleSaveProfile}
          disabled={savingProfile}
          style={[styles.primaryBtn, { backgroundColor: colors.teal }]}
        >
          {savingProfile ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <CheckCircle2 size={16} color={colors.white} />
          )}
          <Text style={{ fontFamily: fonts.displayBold, fontSize: 14, color: colors.white }}>
            {savingProfile ? "Saving…" : "Save Parent Profile"}
          </Text>
        </SoundPressable>
      </View>

      {/* Linked Student Email Section */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.headerRow}>
          <Link2 size={17} color={colors.tealDark} />
          <Text style={[styles.cardTitle, { fontFamily: fonts.displayBold, color: colors.text }]}>
            Linked Student Account (Read-Only)
          </Text>
        </View>

        {linkedChild ? (
          <View
            style={[
              styles.linkedBox,
              { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
            ]}
          >
            <ShieldCheck size={18} color={colors.tealDark} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.displayBold, fontSize: 14, color: colors.text }}>
                {linkedChild.fullName}
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textSecondary }}>
                Class {linkedChild.classLevel} · {linkedChild.targetExam} · {linkedChild.email}
              </Text>
            </View>
          </View>
        ) : (
          <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 12.5, color: colors.textMuted }}>
            No student linked yet. Enter your child&apos;s GYAVU student email below to bind your read-only portal.
          </Text>
        )}

        <View style={styles.fieldGroup}>
          <Text style={[styles.label, { fontFamily: fonts.bodySemiBold, color: colors.textSecondary }]}>
            Linked Student Email
          </Text>
          <TextInput
            value={linkedEmail}
            onChangeText={setLinkedEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="child.student@example.com"
            placeholderTextColor={colors.placeholder}
            style={[
              styles.input,
              { backgroundColor: colors.inputBg, borderColor: colors.border, color: colors.text, fontFamily: fonts.bodyRegular },
            ]}
          />
        </View>

        <SoundPressable
          onPress={handleUpdateLinkedStudent}
          disabled={linkingStudent}
          style={[
            styles.outlineActionBtn,
            { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
          ]}
        >
          {linkingStudent ? (
            <ActivityIndicator size="small" color={colors.tealDark} />
          ) : (
            <Link2 size={16} color={colors.tealDark} />
          )}
          <Text style={{ fontFamily: fonts.displayBold, fontSize: 13.5, color: colors.tealDark }}>
            {linkingStudent ? "Verifying Student…" : "Update Linked Student"}
          </Text>
        </SoundPressable>
      </View>

      {/* Notifications, Sound & Appearance */}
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
                Weekly Digest & Test Alerts
              </Text>
              <Text style={{ fontFamily: fonts.bodyRegular, fontSize: 11.5, color: colors.textMuted }}>
                Sunday test results & report reminders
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
                Soft click & confirmation audio feedback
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
              Admin-managed live link · v{appConfig.version} · {appConfig.examCycle}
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
            style={{ fontFamily: fonts.bodyMedium, fontSize: 12.5, color: colors.text, flex: 1 }}
          >
            {appConfig.appDownloadLink}
          </Text>
        </View>

        <View style={styles.linkActionRow}>
          <SoundPressable
            onPress={handleCopyLink}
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
            onPress={handleShareLink}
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
            accessibilityLabel="Open official GYAVU link"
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
          Sign Out of Parent Portal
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
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  cardTitle: {
    fontSize: 15.5,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  avatarImg: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadPill: {
    marginTop: 7,
    alignSelf: "flex-start",
    borderRadius: 9,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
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
  primaryBtn: {
    borderRadius: 12,
    paddingVertical: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  linkedBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  outlineActionBtn: {
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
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
