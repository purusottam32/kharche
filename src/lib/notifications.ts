import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

import { STRINGS } from '@/constants/strings';
import { distinctPeople, sumAmounts, unsettledOfType } from '@/features/lending/store';
import { track } from '@/lib/analytics';
import { parseTimeString } from '@/lib/dates';
import { formatINR } from '@/lib/format';
import { colors } from '@/theme/colors';
import type { LendingEntry } from '@/types/models';

/**
 * Local daily reminder (PRD §6.4, US-07). No server involved:
 * - one repeating notification at the configured time (default 20:00)
 * - scheduled only while unsettled 'taken' entries exist, cancelled otherwise
 * - body text recomputed on every sync so amount/count stay current
 *
 * IMPORTANT: expo-notifications is loaded lazily via getNotifications().
 * In Expo Go on Android (SDK 53+) even importing the module throws, and a
 * static import anywhere in the route graph takes the whole app down. Through
 * this guard the app runs everywhere and reminders simply no-op where the
 * module is unavailable (PRD §8.2 graceful degradation).
 */

type NotificationsApi = typeof import('expo-notifications');

const REMINDER_ID = 'kharche-daily-owe-reminder';
const ANDROID_CHANNEL_ID = 'owe-reminders';
const REMINDER_URL = '/lending';

let notificationsModule: NotificationsApi | null | undefined;
let handlerConfigured = false;

/**
 * expo-notifications was removed from Expo Go on Android (SDK 53+): the module
 * throws both synchronously and asynchronously on load, so it must not even be
 * required there. Reminders work in dev-client and production builds.
 */
const isExpoGoAndroid =
  Platform.OS === 'android' &&
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

function getNotifications(): NotificationsApi | null {
  if (notificationsModule === undefined) {
    if (isExpoGoAndroid) {
      notificationsModule = null;
    } else {
      try {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        notificationsModule = require('expo-notifications') as NotificationsApi;
      } catch {
        notificationsModule = null;
      }
    }
  }
  return notificationsModule;
}

function ensureHandler(api: NotificationsApi): void {
  if (handlerConfigured) return;
  handlerConfigured = true;
  api.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function ensureAndroidChannel(api: NotificationsApi): Promise<void> {
  if (Platform.OS !== 'android') return;
  await api.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: 'Owe reminders',
    importance: api.AndroidImportance.DEFAULT,
    lightColor: colors.accent,
  });
}

async function isPermissionGranted(): Promise<boolean> {
  const api = getNotifications();
  if (!api) return false;
  try {
    const settings = await api.getPermissionsAsync();
    return settings.granted;
  } catch {
    return false;
  }
}

/** Ask for permission. The rationale UI must be shown by the caller first (PRD §8.1). */
export async function requestNotificationPermission(): Promise<boolean> {
  const api = getNotifications();
  if (!api) return false;
  try {
    ensureHandler(api);
    await ensureAndroidChannel(api);
    const current = await api.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    const requested = await api.requestPermissionsAsync();
    return requested.granted;
  } catch {
    return false;
  }
}

/**
 * Reconcile the scheduled reminder with current lending data. Called on
 * launch, on every foreground, and whenever lending entries change.
 */
export async function syncDailyReminder(
  lendings: LendingEntry[],
  notificationTime: string,
): Promise<void> {
  const api = getNotifications();
  if (!api) return;
  try {
    ensureHandler(api);
    await api.cancelScheduledNotificationAsync(REMINDER_ID);

    const owed = unsettledOfType(lendings, 'taken');
    if (owed.length === 0) return;
    if (!(await isPermissionGranted())) return;

    await ensureAndroidChannel(api);
    const { hour, minute } = parseTimeString(notificationTime);
    await api.scheduleNotificationAsync({
      identifier: REMINDER_ID,
      content: {
        title: STRINGS.notifications.reminderTitle,
        body: STRINGS.notifications.reminderBody(
          formatINR(sumAmounts(owed)),
          distinctPeople(owed),
        ),
        data: { url: REMINDER_URL },
      },
      trigger: {
        type: api.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: ANDROID_CHANNEL_ID,
      },
    });
  } catch {
    // Notifications must never take the app down; next sync retries.
  }
}

/**
 * Invoke `onReminderTap` whenever the user opens the app from the owe
 * reminder (US-07), including from cold start. Returns an unsubscribe fn.
 */
export function observeReminderTaps(onReminderTap: () => void): () => void {
  const api = getNotifications();
  if (!api) return () => undefined;

  const handleResponse = (response: import('expo-notifications').NotificationResponse) => {
    if (response.notification.request.content.data?.url === REMINDER_URL) {
      track({ name: 'notification_open' });
      onReminderTap();
    }
  };

  try {
    void api
      .getLastNotificationResponseAsync()
      .then((response) => {
        if (response) handleResponse(response);
      })
      .catch(() => undefined);
    const subscription = api.addNotificationResponseReceivedListener(handleResponse);
    return () => subscription.remove();
  } catch {
    return () => undefined;
  }
}
