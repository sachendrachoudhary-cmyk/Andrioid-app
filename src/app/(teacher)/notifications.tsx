import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useFocusEffect, useRouter, type Href } from "expo-router";
import {
  Bell,
  Calendar,
  CheckCheck,
  ShieldCheck,
  Users,
  Volume2,
} from "lucide-react-native";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useNotifications, type NotificationItem } from "@/lib/notifications";
import { playSound } from "@/lib/sound";
import { AppShell } from "@/components/ui/AppShell";
import { SoundPressable } from "@/components/ui/SoundPressable";
import { TEACHER_NAV_ITEMS, formatDateTimeShort } from "./_layout";

type NotifFilter = "all" | "unread" | "bookings" | "meetings" | "admin";

function matchesCategory(item: NotificationItem, filter: NotifFilter): boolean {
  if (filter === "all") return true;
  if (filter === "unread") return !item.read;
  const cat = item.category.toLowerCase();
  if (filter === "bookings") return cat.includes("book") || cat.includes("mentor") || cat.includes("pay");
  if (filter === "meetings") return cat.includes("meet") || cat.includes("class") || cat.includes("sched");
  return cat.includes("admin") || cat.includes("profile") || cat.includes("welcome") || cat.includes("general");
}

export default function TeacherNotificationsScreen() {
  const { user } = useAuth();
  const { colors, fonts } = useTheme();
  const router = useRouter();
  const { items, unreadCount, loading, refresh, markRead, markAllRead } = useNotifications(user?.id);

  const [filter, setFilter] = useState<NotifFilter>("all");
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const filtered = useMemo(
    () => items.filter((n) => matchesCategory(n, filter)),
    [filter, items]
  );

  const handleRefresh = async () => {
    playSound("tap");
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  };

  const handleTapNotification = async (item: NotificationItem) => {
    await markRead(item.id);
    const route = item.metadata?.route;
    if (typeof route === "string" && route.startsWith("/(teacher)")) {
      router.push(route as Href);
    }
  };

  return (
    <AppShell
      title="Teacher Notifications"
      subtitle={`Private feed strictly for ${user?.full_name || "your account"}`}
      navItems={TEACHER_NAV_ITEMS}
      scrollViewProps={{
        refreshControl: (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.teal}
          />
        ),
      }}
    >
      {/* Privacy & Quick Controls */}
      <View
        style={[
          styles.controlsCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <View style={styles.privacyRow}>
          <ShieldCheck size={16} color={colors.tealDark} />
          <Text style={{ fontFamily: fonts.bodyMedium, fontSize: 12, color: colors.textSecondary, flex: 1 }}>
            Scoped strictly to your Teacher ID · {unreadCount} unread
          </Text>
        </View>

        <View style={styles.actionRow}>
          <SoundPressable
            onPress={() => {
              playSound("success");
              markAllRead();
            }}
            disabled={unreadCount === 0}
            style={[
              styles.actionBtn,
              {
                backgroundColor: unreadCount > 0 ? colors.tealSoft : colors.surfaceAlt,
                borderColor: unreadCount > 0 ? colors.tealBorder : colors.border,
              },
            ]}
          >
            <CheckCheck size={15} color={unreadCount > 0 ? colors.tealDark : colors.textMuted} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12.5,
                color: unreadCount > 0 ? colors.tealDark : colors.textMuted,
              }}
            >
              Mark all read
            </Text>
          </SoundPressable>

          <SoundPressable
            sound="notify"
            onPress={() => {}}
            style={[
              styles.actionBtn,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <Volume2 size={15} color={colors.textSecondary} />
            <Text
              style={{
                fontFamily: fonts.bodySemiBold,
                fontSize: 12.5,
                color: colors.textSecondary,
              }}
            >
              Test Alert Sound
            </Text>
          </SoundPressable>
        </View>
      </View>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {(
          [
            { key: "all", label: `All (${items.length})` },
            { key: "unread", label: `Unread (${unreadCount})` },
            { key: "bookings", label: "Paid Bookings" },
            { key: "meetings", label: "1:1 Classes" },
            { key: "admin", label: "Admin & Profile" },
          ] as Array<{ key: NotifFilter; label: string }>
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <SoundPressable
              key={tab.key}
              onPress={() => setFilter(tab.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? colors.tealSoft : colors.surface,
                  borderColor: active ? colors.tealBorder : colors.border,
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
              </Text>
            </SoundPressable>
          );
        })}
      </ScrollView>

      {/* Feed */}
      {loading && items.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <ActivityIndicator size="small" color={colors.teal} />
        </View>
      ) : filtered.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={[styles.emptyIcon, { backgroundColor: colors.tealSoft }]}>
            <Bell size={22} color={colors.tealDark} />
          </View>
          <Text
            style={{
              fontFamily: fonts.displayBold,
              fontSize: 15,
              color: colors.text,
              marginTop: 10,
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
              marginTop: 4,
              lineHeight: 18,
            }}
          >
            New paid student mentorship bookings, scheduled Google Meet reminders, and Admin profile updates appear here privately.
          </Text>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {filtered.map((n) => {
            const catLower = n.category.toLowerCase();
            const IconComp = catLower.includes("meet")
              ? Calendar
              : catLower.includes("book") || catLower.includes("mentor")
                ? Users
                : Bell;
            return (
              <SoundPressable
                key={n.id}
                onPress={() => handleTapNotification(n)}
                style={[
                  styles.notifCard,
                  {
                    backgroundColor: n.read ? colors.surface : colors.tealSoft,
                    borderColor: n.read ? colors.border : colors.tealBorder,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBadge,
                    { backgroundColor: n.read ? colors.surfaceAlt : colors.surface },
                  ]}
                >
                  <IconComp size={17} color={colors.tealDark} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.notifTop}>
                    <Text
                      style={{
                        fontFamily: fonts.displayBold,
                        fontSize: 14,
                        color: colors.text,
                        flex: 1,
                      }}
                    >
                      {n.title}
                    </Text>
                    {!n.read ? (
                      <View style={[styles.dot, { backgroundColor: colors.teal }]} />
                    ) : null}
                  </View>
                  <Text
                    style={{
                      fontFamily: fonts.bodyRegular,
                      fontSize: 12.5,
                      color: colors.textSecondary,
                      marginTop: 3,
                      lineHeight: 18,
                    }}
                  >
                    {n.body}
                  </Text>
                  <View style={styles.notifMetaRow}>
                    <View
                      style={[
                        styles.catPill,
                        { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
                      ]}
                    >
                      <Text
                        style={{
                          fontFamily: fonts.bodySemiBold,
                          fontSize: 10.5,
                          color: colors.textMuted,
                        }}
                      >
                        {n.category.toUpperCase()}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: fonts.bodyRegular,
                        fontSize: 11,
                        color: colors.textMuted,
                      }}
                    >
                      {formatDateTimeShort(n.created_at)}
                    </Text>
                  </View>
                </View>
              </SoundPressable>
            );
          })}
        </View>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  controlsCard: {
    borderRadius: 15,
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  filterRow: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 26,
    alignItems: "center",
  },
  emptyIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  notifCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 11,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  notifTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dot: {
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
  catPill: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
});
