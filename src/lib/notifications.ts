import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { isSupabaseConfigured, supabase } from "./supabase";
import { playSound, type SoundKey } from "./sound";

export interface NotificationItem {
  id: string;
  user_id: string;
  title: string;
  body: string;
  category: string;
  read: boolean;
  sound_key: SoundKey;
  metadata?: Record<string, unknown>;
  created_at: string;
}

const PREF_KEY = "gyavu_notifications_enabled_v1";
const SUNDAY_REMINDER_ID_KEY = "gyavu_sunday_reminder_id_v1";
const CHANNEL_ID = "gyavu-alerts";

function userCacheKey(userId: string): string {
  return `gyavu_notifications_user_${userId}`;
}

let handlerInitialized = false;

export function initNotificationHandler(): void {
  if (handlerInitialized) return;
  handlerInitialized = true;

  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      }),
    });

    if (Platform.OS === "android") {
      Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: "GYAVU Alerts & Study Reminders",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 180, 120, 180],
        lightColor: "#00B79E",
        sound: "default",
      }).catch(() => {});
    }
  } catch {
    // Never crash startup if notification handler cannot initialize
  }
}

export async function requestNotificationPermission(): Promise<boolean> {
  initNotificationHandler();
  if (Platform.OS === "web") return false;
  try {
    const existing = await Notifications.getPermissionsAsync();
    let finalStatus = existing.status;
    if (finalStatus !== "granted") {
      const requested = await Notifications.requestPermissionsAsync();
      finalStatus = requested.status;
    }
    return finalStatus === "granted";
  } catch {
    return false;
  }
}

export async function getNotificationsEnabledPref(): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(PREF_KEY);
    if (raw === null) return true;
    return raw === "true";
  } catch {
    return true;
  }
}

export async function scheduleSundayTestReminder(): Promise<string | null> {
  initNotificationHandler();
  if (Platform.OS === "web") return null;
  try {
    const existingId = await AsyncStorage.getItem(SUNDAY_REMINDER_ID_KEY);
    if (existingId) {
      await Notifications.cancelScheduledNotificationAsync(existingId).catch(() => {});
    }

    const trigger: Notifications.NotificationTriggerInput =
      Platform.OS === "android"
        ? {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: 1,
            hour: 11,
            minute: 45,
            channelId: CHANNEL_ID,
          }
        : {
            type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
            weekday: 1,
            hour: 11,
            minute: 45,
          };

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "Sunday All-India Live Test Starts Soon",
        body: "Your personalized 100-mark GYAVU All-India Test goes live at 12:00 PM IST. Ready to compete?",
        sound: "default",
        data: { category: "sunday_test", route: "/(student)/live-test" },
      },
      trigger,
    });

    await AsyncStorage.setItem(SUNDAY_REMINDER_ID_KEY, id).catch(() => {});
    return id;
  } catch {
    return null;
  }
}

export async function setNotificationsEnabledPref(
  enabled: boolean,
  userId?: string | null
): Promise<boolean> {
  let effective = enabled;
  if (enabled) {
    const granted = await requestNotificationPermission();
    effective = granted || !Device.isDevice;
    if (effective) {
      await scheduleSundayTestReminder();
    }
  } else {
    const existingId = await AsyncStorage.getItem(SUNDAY_REMINDER_ID_KEY).catch(() => null);
    if (existingId) {
      await Notifications.cancelScheduledNotificationAsync(existingId).catch(() => {});
    }
  }

  await AsyncStorage.setItem(PREF_KEY, String(effective)).catch(() => {});

  if (isSupabaseConfigured && userId) {
    await supabase
      .from("profiles")
      .update({ notifications_enabled: effective })
      .eq("id", userId)
      .then(() => {}, () => {});
  }

  return effective;
}

async function readLocalNotifications(userId: string): Promise<NotificationItem[]> {
  try {
    const raw = await AsyncStorage.getItem(userCacheKey(userId));
    return raw ? (JSON.parse(raw) as NotificationItem[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalNotifications(userId: string, list: NotificationItem[]): Promise<void> {
  await AsyncStorage.setItem(userCacheKey(userId), JSON.stringify(list.slice(0, 60))).catch(
    () => {}
  );
}

export async function fetchUserNotifications(userId: string): Promise<NotificationItem[]> {
  if (!userId) return [];
  const local = await readLocalNotifications(userId);

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(40);

      if (!error && Array.isArray(data)) {
        const remote = data.map((row) => ({
          id: String(row.id),
          user_id: String(row.user_id),
          title: String(row.title),
          body: String(row.body),
          category: String(row.category ?? "general"),
          read: Boolean(row.read),
          sound_key: (row.sound_key as SoundKey) ?? "notify",
          metadata: (row.metadata ?? {}) as Record<string, unknown>,
          created_at: String(row.created_at),
        }));
        // Merge any local-only notifications that failed offline insert
        const remoteIds = new Set(remote.map((r) => r.id));
        const merged = [
          ...remote,
          ...local.filter((l) => l.id.startsWith("local_") && !remoteIds.has(l.id)),
        ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        await writeLocalNotifications(userId, merged);
        return merged;
      }
    } catch {
      // fall back to user-scoped local cache
    }
  }

  return local;
}

export async function dispatchUserNotification(params: {
  userId: string;
  title: string;
  body: string;
  category?: string;
  soundKey?: SoundKey;
  metadata?: Record<string, unknown>;
}): Promise<NotificationItem> {
  initNotificationHandler();
  const soundKey: SoundKey = params.soundKey ?? "notify";
  const enabled = await getNotificationsEnabledPref();

  // Play crisp in-app sound immediately
  playSound(soundKey);

  // Fire local OS notification banner if enabled
  if (enabled && Platform.OS !== "web") {
    Notifications.scheduleNotificationAsync({
      content: {
        title: params.title,
        body: params.body,
        sound: "default",
        data: { category: params.category ?? "general", ...(params.metadata ?? {}) },
      },
      trigger: null,
    }).catch(() => {});
  }

  const fallbackItem: NotificationItem = {
    id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    user_id: params.userId,
    title: params.title,
    body: params.body,
    category: params.category ?? "general",
    read: false,
    sound_key: soundKey,
    metadata: params.metadata ?? {},
    created_at: new Date().toISOString(),
  };

  let finalItem = fallbackItem;

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from("notifications")
        .insert({
          user_id: params.userId,
          title: params.title,
          body: params.body,
          category: params.category ?? "general",
          read: false,
          sound_key: soundKey,
          metadata: params.metadata ?? {},
        })
        .select("*")
        .single();

      if (!error && data) {
        finalItem = {
          id: String(data.id),
          user_id: String(data.user_id),
          title: String(data.title),
          body: String(data.body),
          category: String(data.category ?? "general"),
          read: Boolean(data.read),
          sound_key: (data.sound_key as SoundKey) ?? soundKey,
          metadata: (data.metadata ?? {}) as Record<string, unknown>,
          created_at: String(data.created_at),
        };
      }
    } catch {
      // Keep local notification item
    }
  }

  const existing = await readLocalNotifications(params.userId);
  await writeLocalNotifications(params.userId, [finalItem, ...existing]);
  return finalItem;
}

export async function markNotificationRead(
  userId: string,
  notificationId: string
): Promise<void> {
  const existing = await readLocalNotifications(userId);
  const updated = existing.map((n) => (n.id === notificationId ? { ...n, read: true } : n));
  await writeLocalNotifications(userId, updated);

  if (isSupabaseConfigured && !notificationId.startsWith("local_")) {
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", notificationId)
      .eq("user_id", userId)
      .then(() => {}, () => {});
  }
}

export async function markAllNotificationsRead(userId: string): Promise<void> {
  const existing = await readLocalNotifications(userId);
  const updated = existing.map((n) => ({ ...n, read: true }));
  await writeLocalNotifications(userId, updated);

  if (isSupabaseConfigured) {
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false)
      .then(() => {}, () => {});
  }
}

export function useNotifications(userId?: string | null) {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [isEnabled, setIsEnabled] = useState(true);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!userId) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const [pref, list] = await Promise.all([
        getNotificationsEnabledPref(),
        fetchUserNotifications(userId),
      ]);
      setIsEnabled(pref);
      setItems(list);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    initNotificationHandler();
    refresh();
  }, [refresh]);

  const toggleEnabled = useCallback(
    async (next: boolean) => {
      const effective = await setNotificationsEnabledPref(next, userId);
      setIsEnabled(effective);
      return effective;
    },
    [userId]
  );

  const markRead = useCallback(
    async (id: string) => {
      if (!userId) return;
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
      await markNotificationRead(userId, id);
    },
    [userId]
  );

  const markAllRead = useCallback(async () => {
    if (!userId) return;
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    await markAllNotificationsRead(userId);
  }, [userId]);

  const sendAlert = useCallback(
    async (title: string, body: string, category = "activity", soundKey: SoundKey = "notify") => {
      if (!userId) return null;
      const item = await dispatchUserNotification({ userId, title, body, category, soundKey });
      setItems((prev) => [item, ...prev]);
      return item;
    },
    [userId]
  );

  const unreadCount = items.filter((i) => !i.read).length;

  return {
    items,
    unreadCount,
    isEnabled,
    loading,
    refresh,
    toggleEnabled,
    markRead,
    markAllRead,
    sendAlert,
  };
}
