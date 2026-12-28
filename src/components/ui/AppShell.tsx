import React, { useMemo, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewProps,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePathname, useRouter, type Href } from "expo-router";
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Camera,
  CheckCheck,
  ChevronLeft,
  FileText,
  Home,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  Upload,
  Users,
  Video,
  X,
} from "lucide-react-native";
import { useAuth, type UserRole } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useNotifications } from "@/lib/notifications";
import { playSound } from "@/lib/sound";
import { SunMoonThemeToggle } from "./SunMoonThemeToggle";
import { GyavuLogo } from "./GyavuLogo";
import { SoundPressable } from "./SoundPressable";

export interface DrawerNavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  badge?: string;
}

export function getDefaultNavItems(role: UserRole): DrawerNavItem[] {
  if (role === "teacher") {
    return [
      { label: "Teacher Overview", href: "/(teacher)", icon: Home },
      { label: "Paid Students", href: "/(teacher)/students", icon: Users },
      { label: "Schedule & Google Meet", href: "/(teacher)/schedule", icon: Video },
      { label: "Teacher Profile", href: "/(teacher)/profile", icon: Upload },
      { label: "Notifications", href: "/(teacher)/notifications", icon: Bell },
      { label: "Settings", href: "/(teacher)/settings", icon: Settings },
    ];
  }
  if (role === "parent") {
    return [
      { label: "Parent Overview", href: "/(parent)", icon: Home },
      { label: "Weekly Progress Reports", href: "/(parent)/reports", icon: BarChart3 },
      { label: "Sunday Test Ranks", href: "/(parent)/tests", icon: Award },
      { label: "Settings & Profile", href: "/(parent)/settings", icon: Settings },
    ];
  }
  return [
    { label: "Student Home", href: "/(student)", icon: Home },
    { label: "NCERT & Study Hub", href: "/(student)/ncert", icon: BookOpen },
    { label: "PYQ Vault (2015–2026)", href: "/(student)/pyq", icon: FileText },
    { label: "Flashcards & Cheat Sheets", href: "/(student)/flashcards", icon: Layers },
    { label: "AI Teacher & Doubts", href: "/(student)/ai-teacher", icon: Camera },
    { label: "Sunday All-India Test", href: "/(student)/live-test", icon: Award, badge: "12 PM" },
    { label: "1:1 Mentorship (₹700/hr)", href: "/(student)/mentorship", icon: Users },
    { label: "My Courses", href: "/(student)/courses", icon: Video },
    { label: "Parent Weekly Report", href: "/(student)/parent-report", icon: MessageSquare },
    { label: "Notifications", href: "/(student)/notifications", icon: Bell },
    { label: "Settings & Profile", href: "/(student)/settings", icon: Settings },
  ];
}

export function getSettingsRoute(role: UserRole): string {
  if (role === "teacher") return "/(teacher)/settings";
  if (role === "parent") return "/(parent)/settings";
  return "/(student)/settings";
}

export interface AppShellProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  scrollable?: boolean;
  padded?: boolean;
  showBackButton?: boolean;
  navItems?: DrawerNavItem[];
  settingsHref?: string;
  rightAccessory?: React.ReactNode;
  footer?: React.ReactNode;
  scrollViewProps?: Omit<ScrollViewProps, "children">;
}

const SCREEN_WIDTH = Dimensions.get("window").width;
const DRAWER_WIDTH = Math.min(312, Math.round(SCREEN_WIDTH * 0.82));

function getInitials(name?: string | null): string {
  if (!name) return "GY";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "GY";
}

export function AppShell({
  children,
  title,
  subtitle,
  scrollable = true,
  padded = true,
  showBackButton = false,
  navItems,
  settingsHref,
  rightAccessory,
  footer,
  scrollViewProps,
}: AppShellProps) {
  const { colors, fonts, mode } = useTheme();
  const { user, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { items: notifications, unreadCount, markRead, markAllRead, refresh } = useNotifications(
    user?.id
  );

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const drawerSlide = useRef(new Animated.Value(DRAWER_WIDTH)).current;

  const role: UserRole = user?.role ?? "student";
  const resolvedNavItems = useMemo(
    () => navItems ?? getDefaultNavItems(role),
    [navItems, role]
  );
  const resolvedSettingsHref = settingsHref ?? getSettingsRoute(role);

  const openDrawer = () => {
    playSound("tap");
    setDrawerOpen(true);
    drawerSlide.setValue(DRAWER_WIDTH);
    Animated.spring(drawerSlide, {
      toValue: 0,
      useNativeDriver: true,
      damping: 22,
      stiffness: 220,
    }).start();
  };

  const closeDrawer = (cb?: () => void) => {
    Animated.timing(drawerSlide, {
      toValue: DRAWER_WIDTH,
      duration: 210,
      useNativeDriver: true,
    }).start(() => {
      setDrawerOpen(false);
      cb?.();
    });
  };

  const openNotifications = () => {
    playSound("tap");
    refresh();
    setNotifOpen(true);
  };

  const handleNavigate = (href: string) => {
    playSound("tap");
    closeDrawer(() => {
      router.push(href as Href);
    });
  };

  const handleSignOut = async () => {
    playSound("alert");
    closeDrawer(async () => {
      await signOut();
      router.replace("/(auth)" as Href);
    });
  };

  const displayName = user?.full_name?.trim() || "GYAVU Learner";
  const roleLabel =
    role === "teacher" ? "Mentor" : role === "parent" ? "Parent" : user?.target_exam || "Student";

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={[styles.safeRoot, { backgroundColor: colors.background }]}
    >
      {/* Persistent Brand Header */}
      <View
        style={[
          styles.topBar,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          },
        ]}
      >
        {/* Top-left: Back or User Profile Avatar + Name tapping straight to Settings */}
        <View style={styles.leftCluster}>
          {showBackButton ? (
            <SoundPressable
              onPress={() => router.back()}
              accessibilityLabel="Go back"
              style={[
                styles.iconCircle,
                { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
              ]}
            >
              <ChevronLeft size={20} color={colors.text} />
            </SoundPressable>
          ) : null}

          <SoundPressable
            onPress={() => router.push(resolvedSettingsHref as Href)}
            accessibilityLabel="Open profile and settings"
            style={styles.profilePill}
          >
            {user?.avatar_url ? (
              <Image source={{ uri: user.avatar_url }} style={styles.avatarImage} />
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
                    fontSize: 13,
                    color: colors.tealDark,
                  }}
                >
                  {getInitials(displayName)}
                </Text>
              </View>
            )}
            <View style={styles.profileTextCol}>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: fonts.displayBold,
                  fontSize: 13.5,
                  color: colors.text,
                  maxWidth: 132,
                }}
              >
                {displayName}
              </Text>
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: fonts.bodyMedium,
                  fontSize: 11,
                  color: colors.textMuted,
                  maxWidth: 132,
                }}
              >
                {roleLabel} · Settings
              </Text>
            </View>
          </SoundPressable>
        </View>

        {/* Top-right: Custom Accessory + SunMoonThemeToggle + Notification Bell + Hamburger */}
        <View style={styles.rightCluster}>
          {rightAccessory}

          <SunMoonThemeToggle size={36} duration={780} />

          <SoundPressable
            onPress={openNotifications}
            accessibilityLabel="Open notifications"
            style={[
              styles.iconCircle,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Bell size={18} color={colors.text} strokeWidth={2} />
            {unreadCount > 0 ? (
              <View style={[styles.unreadDot, { backgroundColor: colors.teal }]}>
                <Text style={styles.unreadDotText}>
                  {unreadCount > 9 ? "9+" : unreadCount}
                </Text>
              </View>
            ) : null}
          </SoundPressable>

          <SoundPressable
            onPress={openDrawer}
            accessibilityLabel="Open navigation menu"
            style={[
              styles.iconCircle,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Menu size={19} color={colors.text} strokeWidth={2.2} />
          </SoundPressable>
        </View>
      </View>

      {/* Keyboard-Safe Main Body */}
      <KeyboardAvoidingView
        style={styles.flexOne}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        {scrollable ? (
          <ScrollView
            style={styles.flexOne}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            showsVerticalScrollIndicator={false}
            {...scrollViewProps}
            contentContainerStyle={[
              padded ? styles.scrollPadded : styles.scrollRaw,
              scrollViewProps?.contentContainerStyle,
            ]}
          >
            {title ? (
              <View style={styles.pageHeading}>
                <Text
                  style={{
                    fontFamily: fonts.displayExtraBold,
                    fontSize: 22,
                    color: colors.text,
                    letterSpacing: -0.4,
                  }}
                >
                  {title}
                </Text>
                {subtitle ? (
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 13.5,
                      color: colors.textMuted,
                      marginTop: 3,
                      lineHeight: 19,
                    }}
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </View>
            ) : null}
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flexOne, padded ? styles.nonScrollPadded : null]}>
            {title ? (
              <View style={styles.pageHeading}>
                <Text
                  style={{
                    fontFamily: fonts.displayExtraBold,
                    fontSize: 22,
                    color: colors.text,
                    letterSpacing: -0.4,
                  }}
                >
                  {title}
                </Text>
                {subtitle ? (
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 13.5,
                      color: colors.textMuted,
                      marginTop: 3,
                    }}
                  >
                    {subtitle}
                  </Text>
                ) : null}
              </View>
            ) : null}
            {children}
          </View>
        )}

        {footer}
      </KeyboardAvoidingView>

      {/* Animated Hamburger Navigation Drawer */}
      <Modal
        visible={drawerOpen}
        transparent
        animationType="none"
        onRequestClose={() => closeDrawer()}
      >
        <View style={styles.drawerBackdropWrap}>
          <Pressable
            style={[styles.backdrop, { backgroundColor: colors.overlay }]}
            onPress={() => closeDrawer()}
          />
          <Animated.View
            style={[
              styles.drawerPanel,
              {
                width: DRAWER_WIDTH,
                backgroundColor: colors.surface,
                borderLeftColor: colors.border,
                transform: [{ translateX: drawerSlide }],
              },
            ]}
          >
            <SafeAreaView style={styles.flexOne} edges={["top", "bottom"]}>
              <View style={[styles.drawerHeader, { borderBottomColor: colors.border }]}>
                <GyavuLogo height={26} />
                <SoundPressable
                  onPress={() => closeDrawer()}
                  style={[
                    styles.iconCircle,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <X size={18} color={colors.text} />
                </SoundPressable>
              </View>

              {/* Drawer Theme Switcher Row with SunMoonThemeToggle */}
              <View
                style={[
                  styles.drawerThemeRow,
                  { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                ]}
              >
                <View>
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 13,
                      color: colors.text,
                    }}
                  >
                    Appearance
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 11.5,
                      color: colors.textMuted,
                    }}
                  >
                    {mode === "dark" ? "Night Study Mode" : "Daylight Editorial Mode"}
                  </Text>
                </View>
                <SunMoonThemeToggle size={38} duration={780} />
              </View>

              <ScrollView
                style={styles.flexOne}
                contentContainerStyle={styles.drawerNavList}
                showsVerticalScrollIndicator={false}
              >
                {resolvedNavItems.map((item) => {
                  const IconComp = item.icon;
                  const normalizedTarget = item.href.replace(/\/\([^)]+\)/g, "") || "/";
                  const active =
                    pathname === item.href ||
                    pathname === normalizedTarget ||
                    (normalizedTarget !== "/" && pathname.endsWith(normalizedTarget));

                  return (
                    <SoundPressable
                      key={item.href}
                      onPress={() => handleNavigate(item.href)}
                      style={[
                        styles.drawerItem,
                        {
                          backgroundColor: active ? colors.tealSoft : "transparent",
                          borderColor: active ? colors.tealBorder : "transparent",
                        },
                      ]}
                    >
                      <IconComp
                        size={19}
                        color={active ? colors.tealDark : colors.textSecondary}
                        strokeWidth={2}
                      />
                      <Text
                        style={{
                          flex: 1,
                          fontFamily: active ? fonts.bodySemiBold : fonts.bodyMedium,
                          fontSize: 14,
                          color: active ? colors.tealDark : colors.text,
                        }}
                      >
                        {item.label}
                      </Text>
                      {item.badge ? (
                        <View
                          style={[
                            styles.badgePill,
                            { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                          ]}
                        >
                          <Text
                            style={{
                              fontFamily: fonts.bodySemiBold,
                              fontSize: 10.5,
                              color: colors.tealDark,
                            }}
                          >
                            {item.badge}
                          </Text>
                        </View>
                      ) : null}
                    </SoundPressable>
                  );
                })}
              </ScrollView>

              <View style={[styles.drawerFooter, { borderTopColor: colors.border }]}>
                <SoundPressable
                  onPress={handleSignOut}
                  style={[
                    styles.signOutBtn,
                    { backgroundColor: colors.dangerSoft, borderColor: colors.danger },
                  ]}
                >
                  <LogOut size={17} color={colors.danger} />
                  <Text
                    style={{
                      fontFamily: fonts.bodySemiBold,
                      fontSize: 13.5,
                      color: colors.danger,
                    }}
                  >
                    Sign Out
                  </Text>
                </SoundPressable>
              </View>
            </SafeAreaView>
          </Animated.View>
        </View>
      </Modal>

      {/* Per-User Notifications Sheet */}
      <Modal
        visible={notifOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setNotifOpen(false)}
      >
        <View style={styles.sheetWrap}>
          <Pressable
            style={[styles.backdrop, { backgroundColor: colors.overlay }]}
            onPress={() => setNotifOpen(false)}
          />
          <View
            style={[
              styles.notifSheet,
              { backgroundColor: colors.surface, borderTopColor: colors.border },
            ]}
          >
            <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
              <View>
                <Text
                  style={{
                    fontFamily: fonts.displayBold,
                    fontSize: 17,
                    color: colors.text,
                  }}
                >
                  Notifications
                </Text>
                <Text
                  style={{
                    fontFamily: fonts.bodyRegular,
                    fontSize: 12,
                    color: colors.textMuted,
                  }}
                >
                  Private to {displayName}
                </Text>
              </View>
              <View style={styles.rightCluster}>
                {unreadCount > 0 ? (
                  <SoundPressable
                    onPress={() => markAllRead()}
                    style={[
                      styles.markReadBtn,
                      { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
                    ]}
                  >
                    <CheckCheck size={14} color={colors.tealDark} />
                    <Text
                      style={{
                        fontFamily: fonts.bodySemiBold,
                        fontSize: 12,
                        color: colors.tealDark,
                      }}
                    >
                      Mark all read
                    </Text>
                  </SoundPressable>
                ) : null}
                <SoundPressable
                  onPress={() => setNotifOpen(false)}
                  style={[
                    styles.iconCircle,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <X size={18} color={colors.text} />
                </SoundPressable>
              </View>
            </View>

            <ScrollView
              style={{ maxHeight: 420 }}
              contentContainerStyle={{ padding: 16, gap: 10 }}
              showsVerticalScrollIndicator={false}
            >
              {notifications.length === 0 ? (
                <View
                  style={[
                    styles.emptyNotifBox,
                    { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                  ]}
                >
                  <Bell size={22} color={colors.textMuted} />
                  <Text
                    style={{
                      fontFamily: fonts.displaySemiBold,
                      fontSize: 14,
                      color: colors.text,
                      marginTop: 8,
                    }}
                  >
                    You are all caught up
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 12.5,
                      color: colors.textMuted,
                      textAlign: "center",
                      marginTop: 3,
                    }}
                  >
                    Sunday All-India test alerts, mentorship bookings, and study updates appear here.
                  </Text>
                </View>
              ) : (
                notifications.map((n) => (
                  <SoundPressable
                    key={n.id}
                    onPress={() => markRead(n.id)}
                    style={[
                      styles.notifCard,
                      {
                        backgroundColor: n.read ? colors.surfaceAlt : colors.tealSoft,
                        borderColor: n.read ? colors.border : colors.tealBorder,
                      },
                    ]}
                  >
                    <View style={styles.notifTopRow}>
                      <Text
                        style={{
                          fontFamily: fonts.displayBold,
                          fontSize: 13.5,
                          color: colors.text,
                          flex: 1,
                        }}
                      >
                        {n.title}
                      </Text>
                      {!n.read ? (
                        <View
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: 4,
                            backgroundColor: colors.teal,
                          }}
                        />
                      ) : null}
                    </View>
                    <Text
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 12.5,
                        color: colors.textSecondary,
                        marginTop: 4,
                        lineHeight: 18,
                      }}
                    >
                      {n.body}
                    </Text>
                    <Text
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 11,
                        color: colors.textMuted,
                        marginTop: 6,
                      }}
                    >
                      {new Date(n.created_at).toLocaleString()}
                    </Text>
                  </SoundPressable>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
  topBar: {
    height: 60,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  leftCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  rightCluster: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  profilePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    paddingVertical: 4,
    paddingRight: 6,
  },
  avatarImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  avatarFallback: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  profileTextCol: {
    justifyContent: "center",
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadDot: {
    position: "absolute",
    top: -3,
    right: -3,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  unreadDotText: {
    color: "#FFFFFF",
    fontSize: 9.5,
    fontWeight: "700",
  },
  scrollPadded: {
    padding: 16,
    paddingBottom: 42,
    gap: 14,
  },
  scrollRaw: {
    flexGrow: 1,
  },
  nonScrollPadded: {
    padding: 16,
  },
  pageHeading: {
    marginBottom: 4,
  },
  drawerBackdropWrap: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  drawerPanel: {
    height: "100%",
    borderLeftWidth: 1,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 16,
  },
  drawerHeader: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  drawerThemeRow: {
    marginHorizontal: 16,
    marginTop: 14,
    marginBottom: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  drawerNavList: {
    padding: 12,
    gap: 5,
  },
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  drawerFooter: {
    padding: 16,
    borderTopWidth: 1,
  },
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  sheetWrap: {
    flex: 1,
    justifyContent: "flex-end",
  },
  notifSheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    paddingBottom: 20,
  },
  sheetHeader: {
    paddingHorizontal: 18,
    paddingVertical: 15,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  markReadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  emptyNotifBox: {
    padding: 24,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
  },
  notifCard: {
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  notifTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
});

export default AppShell;
