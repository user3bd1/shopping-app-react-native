import { AppNotification } from "@/types/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";

const STORAGE_PREFIX = "@app_notifications";
const UNREAD_PREFIX = "@app_notifications_unread";

function getStorageKeys(userId: number) {
  const safeId = encodeURIComponent(userId);
  return {
    storageKey: `${STORAGE_PREFIX}:${safeId}`,
    unreadKey: `${UNREAD_PREFIX}:${safeId}`,
  };
}

export async function saveNotificationToHistory(
  userId: number,
  notif: AppNotification,
): Promise<AppNotification[]> {
  const { storageKey, unreadKey } = getStorageKeys(userId);
  const existingRaw = await AsyncStorage.getItem(storageKey);
  const existing: AppNotification[] = existingRaw
    ? JSON.parse(existingRaw)
    : [];

  if (existing.some((item) => item.id === notif.id)) {
    return existing;
  }

  const updated = [notif, ...existing];
  await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
  await AsyncStorage.setItem(unreadKey, "true");
  return updated;
}

export async function getStoredNotifications(userId: number): Promise<{
  notifications: AppNotification[];
  hasUnread: boolean;
}> {
  const { storageKey, unreadKey } = getStorageKeys(userId);
  const [raw, unreadRaw] = await Promise.all([
    AsyncStorage.getItem(storageKey),
    AsyncStorage.getItem(unreadKey),
  ]);
  return {
    notifications: raw ? JSON.parse(raw) : [],
    hasUnread: unreadRaw === "true",
  };
}

export async function markNotificationsAsRead(userId: number): Promise<void> {
  const { unreadKey } = getStorageKeys(userId);
  await AsyncStorage.setItem(unreadKey, "false");
}

export async function clearUserNotifications(userId: number): Promise<void> {
  const { storageKey, unreadKey } = getStorageKeys(userId);
  await AsyncStorage.multiRemove([storageKey, unreadKey]);
}

export async function triggerLocalNotification(
  userId: number,
  title: string,
  body: string,
): Promise<void> {
  const identifier = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
    },
    trigger: null,
  });

  await saveNotificationToHistory(userId, {
    id: identifier,
    title,
    body,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
  });
}