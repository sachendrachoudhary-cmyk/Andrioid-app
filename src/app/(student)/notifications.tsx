import React, { useMemo, useState } from "react";
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter, type Href } from "expo-router";
import {
  Award,
  Bell,
  BookOpen,
  CalendarClock,
  CheckCheck,
  Download,
  Users,
  Volume2,
} from "lucide-react-native";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import {
  dispatchUserNotification,
  scheduleSundayTestReminder,
  useNotifications,
  type NotificationItem,
} from "@/lib/notifications";
import { playSound } from "@/lib/sound";

type FilterCategory = "all" | "unread" | "sunday_test" | "study" | "mentorship" | "account";

const CATEGORY_TABS: Array<{ key: FilterCategory; label: string }> = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "sunday_test", label: "Sunday 12 PM" },
  { key: "study", label: "Study & Offline" },
  { key: "mentorship", label: "Mentorship" },
  { key: "account", label: "Account" },
];

function matchCategory(item: NotificationItem, filter: FilterCategory): boolean {
  if (filter === "all") return true;
  if (filter === "unread") return !item.read;
  const cat = (item.category || "general").toLowerCase();
  if (filter === "sunday_test") return cat.includes("sunday") || cat.includes("test");
  if (filter === "study") {
    return (
      cat.includes("study") ||
      cat.includes("practice") ||
      cat.includes("offline") ||
      cat.includes("ncert") ||
      cat.includes("pyq")
    );
  }
  if (filter === "mentorship") return cat.includes("mentor") || cat.includes("course");
  return (
    cat.includes("welcome") ||
    cat.includes("account") ||
    cat.includes("profile") ||
    cat.includes("general") ||
    cat.includes("activity")
  );
}

export default function StudentNotificationsScreen() {
  const { colors, fonts } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const {
    items,
    unreadCount,
    isEnabled,
    loading,
    refresh,
    markRead,
    markAllRead,
  } = useNotifications(user?.id);

  const [category, setCategory] = useState<FilterCategory>("all");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  const filteredItems = useMemo(
    () => items.filter((item) => matchCategory(item, category)),
    [items, category]
  );

  const handleVerifySundayReminder = async () => {
    playSound("notify");
    const scheduledId = await scheduleSundayTestReminder();
    if (user?.id) {
      await dispatchUserNotification({
        userId: user.id,
        title: "Sunday 12:00 PM Live Test Reminder Active",
        body: "You will be notified at 11:45 AM IST every Sunday before your personalized 100-mark All-India test.",
        category: "sunday_test",
        soundKey: "notify",
        metadata: { route: "/(student)/live-test" },
      });
      await refresh();
    }
    setStatusBanner(
      scheduledId
        ? "Sunday 12:00 PM IST reminder verified and scheduled."
        : "In-app Sunday 12:00 PM reminder logged (enable OS permissions on a physical device for lock-screen banners)."
    );
  };

  const handleTestSound = async () => {
    if (!user?.id) {
      playSound("notify");
      return;
    }
    await dispatchUserNotification({
      userId: user.id,
      title: "GYAVU Sound & Alert Verified",
      body: `Private notification channel is active for ${user.full_name || user.email}.`,
      category: "account",
      soundKey: "notify",
    });
    await refresh();
    setStatusBanner("Notification sound played & logged to your private feed.");
  };

  const handleOpenItem = async (item: NotificationItem) => {
    if (!item.read) {
      await markRead(item.id);
    }
    const route = item.metadata?.route;
    if (typeof route === "string" && route.startsWith("/")) {
      router.push(route as Href);
    }
  };

  const iconForCategory = (cat: string) => {
    const c = cat.toLowerCase();
    if (c.includes("sunday") || c.includes("test")) return Award;
    if (c.includes("offline")) return Download;
    if (c.includes("study") || c.includes("practice") || c.includes("ncert") || c.includes("pyq")) {
      return BookOpen;
    }
    if (c.includes("mentor")) return Users;
    return Bell;
  };

  const renderHeader = () => (
    <View style={styles.headerContent}>
      <View style={styles.titleRow}>
        <View style={styles.flexOne}>
          <Text
            style={{
              fontFamily: fonts.displayExtraBold,
              fontSize: 22,
              color: colors.text,
              letterSpacing: -0.4,
            }}
          >
            Notifications
          </Text>
          <Text
            style={{
              fontFamily: fonts.bodyRegular,
              fontSize: 13,
              color: colors.textMuted,
              marginTop: 2,
            }}
          >
            Strictly private to {user?.full_name || user?.email || "your account"}
          </Text>
        </View>
        {unreadCount > 0 ? (
          <SoundPressable
            onPress={() => markAllRead()}
            style={[
              styles.markAllBtn,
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
      </View>

      {/* Sunday 12 PM Reminder + Test Sound Strip */}
      <View
        style={[
          styles.sundayCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.sundayTop}>
          <View
            style={[
              styles.sundayIcon,
              { backgroundColor: colors.tealSoft, borderColor: colors.tealBorder },
            ]}
          >
            <CalendarClock size={18} color={colors.tealDark} />
          </View>
          <View style={styles.flexOne}>
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 14.5,
                color: colors.text,
              }}
            >
              Sunday 12:00 PM All-India Test Alert
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12,
                color: colors.textMuted,
                marginTop: 2,
              }}
            >
              Device notifications: {isEnabled ? "Enabled" : "Paused in Settings"}
            </Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <SoundPressable
            onPress={handleVerifySundayReminder}
            sound="notify"
            style={[styles.primaryChipBtn, { backgroundColor: colors.teal }]}
          >
            <Bell size={14} color={colors.white} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12,
                color: colors.white,
              }}
            >
              Schedule Sunday Alert
            </Text>
          </SoundPressable>

          <SoundPressable
            onPress={handleTestSound}
            sound="notify"
            style={[
              styles.secondaryChipBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Volume2 size={14} color={colors.text} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12,
                color: colors.text,
              }}
            >
              Test Sound
            </Text>
          </SoundPressable>
        </View>

        {statusBanner ? (
          <Text
            style={{
              fontFamily: fonts.bodyMedium,
              fontSize: 12,
              color: colors.tealDark,
              marginTop: 8,
            }}
          >
            {statusBanner}
          </Text>
        ) : null}
      </View>

      {/* Category Filter Strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterStrip}
      >
        {CATEGORY_TABS.map((tab) => {
          const active = category === tab.key;
          return (
            <SoundPressable
              key={tab.key}
              onPress={() => setCategory(tab.key)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active ? colors.tealSoft : colors.surface,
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
                {tab.label}
                {tab.key === "unread" && unreadCount > 0 ? ` (${unreadCount})` : ""}
              </Text>
            </SoundPressable>
          );
        })}
      </ScrollView>
    </View>
  );

  return (
    <AppShell scrollable={false} padded={false}>
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.teal} />
        }
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Bell size={24} color={colors.textMuted} />
            <Text
              style={{
                fontFamily: fonts.displayBold,
                fontSize: 15,
                color: colors.text,
                marginTop: 10,
              }}
            >
              No notifications in this view
            </Text>
            <Text
              style={{
                fontFamily: fonts.bodyRegular,
                fontSize: 12.5,
                color: colors.textMuted,
                textAlign: "center",
                marginTop: 4,
                lineHeight: 18,
              }}
            >
              Study logs, offline PDF downloads, chapter quiz scores, and Sunday 12 PM test alerts appear here.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const IconComp = iconForCategory(item.category);
          return (
            <SoundPressable
              onPress={() => handleOpenItem(item)}
              style={[
                styles.notifCard,
                {
                  backgroundColor: item.read ? colors.surface : colors.tealSoft,
                  borderColor: item.read ? colors.border : colors.tealBorder,
                },
              ]}
            >
              <View
                style={[
                  styles.notifIconBox,
                  {
                    backgroundColor: item.read ? colors.surfaceAlt : colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <IconComp
                  size={17}
                  color={item.read ? colors.textSecondary : colors.tealDark}
                />
              </View>
              <View style={styles.flexOne}>
                <View style={styles.notifTopLine}>
                  <Text
                    style={{
                      fontFamily: fonts.displayBold,
                      fontSize: 14,
                      color: colors.text,
                      flex: 1,
                    }}
                  >
                    {item.title}
                  </Text>
                  {!item.read ? (
                    <View style={[styles.unreadDot, { backgroundColor: colors.teal }]} />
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
                  {item.body}
                </Text>
                <View style={styles.notifMetaRow}>
                  <Text
                    style={{
                      fontFamily: fonts.bodyMedium,
                      fontSize: 11,
                      color: colors.tealDark,
                      textTransform: "capitalize",
                    }}
                  >
                    {(item.category || "general").replace(/_/g, " ")}
                  </Text>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 11,
                      color: colors.textMuted,
                    }}
                  >
                    {new Date(item.created_at).toLocaleString("en-IN", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
              </View>
            </SoundPressable>
          );
        }}
      />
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
    paddingBottom: 36,
    gap: 10,
  },
  headerContent: {
    gap: 12,
    marginBottom: 4,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  markAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  sundayCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  sundayTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  sundayIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  primaryChipBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
  },
  secondaryChipBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterStrip: {
    gap: 8,
    paddingVertical: 2,
  },
  filterPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  notifCard: {
    borderRadius: 15,
    borderWidth: 1,
    padding: 13,
    flexDirection: "row",
    gap: 11,
    alignItems: "flex-start",
  },
  notifIconBox: {
    width: 36,
    height: 36,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  notifTopLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  notifMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 26,
    alignItems: "center",
    marginTop: 6,
  },
});
