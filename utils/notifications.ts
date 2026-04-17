/**
 * notifications.ts
 * Local push notification scheduling for reminder alerts.
 * Stores reminderId → notificationId mapping in AsyncStorage.
 */

import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { parseISO, setHours, setMinutes, setSeconds, isBefore } from 'date-fns';

const STORAGE_KEY = 'perksvault_notif_ids';

async function getMap(): Promise<Record<string, string>> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function saveMap(map: Record<string, string>): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(map));
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

export async function getNotificationPermissionStatus(): Promise<string> {
  if (Platform.OS === 'web') return 'unavailable';
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

/**
 * Schedule a local notification for a reminder.
 * Fires at 9am on the remind_at date.
 */
export async function scheduleReminderNotification(
  reminderId: string,
  benefitTitle: string,
  cardName: string,
  value: number | null,
  remindAt: string // 'yyyy-MM-dd'
): Promise<void> {
  if (Platform.OS === 'web') return;

  const granted = await requestNotificationPermission();
  if (!granted) return;

  // Schedule at 9:00am on the remind_at date
  const base = parseISO(remindAt);
  const triggerDate = setSeconds(setMinutes(setHours(base, 9), 0), 0);

  // Don't schedule if the trigger is in the past
  if (isBefore(triggerDate, new Date())) return;

  const valueText = value != null ? ` ($${value} value)` : '';
  const notifId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `${benefitTitle} expires soon`,
      body: `Your ${cardName}${valueText} benefit is expiring — use it before it resets.`,
      sound: true,
      data: { reminderId },
    },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerDate },
  });

  const map = await getMap();
  map[reminderId] = notifId;
  await saveMap(map);
}

/**
 * Cancel the scheduled notification for a reminder.
 */
export async function cancelReminderNotification(reminderId: string): Promise<void> {
  if (Platform.OS === 'web') return;
  const map = await getMap();
  const notifId = map[reminderId];
  if (notifId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notifId);
    } catch {
      // already fired or cancelled
    }
    delete map[reminderId];
    await saveMap(map);
  }
}

/**
 * Cancel all scheduled notifications (e.g. when user turns off notifications).
 */
export async function cancelAllReminderNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  await AsyncStorage.removeItem(STORAGE_KEY);
}

/**
 * Schedule notifications for a batch of reminders (called after generateInstances).
 */
export async function scheduleNotificationsForReminders(
  reminders: Array<{
    id: string;
    remind_at: string;
    benefit_title: string;
    card_name: string;
    value: number | null;
  }>
): Promise<void> {
  for (const r of reminders) {
    await scheduleReminderNotification(
      r.id,
      r.benefit_title,
      r.card_name,
      r.value,
      r.remind_at
    );
  }
}
