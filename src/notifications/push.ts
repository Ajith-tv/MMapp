import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { api } from '../api/client';
import { colors } from '../theme';

// How notifications behave while the app is in the FOREGROUND.
// (SDK 53+ uses shouldShowBanner / shouldShowList, not the old shouldShowAlert.)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// True when running inside the Expo Go sandbox (remote push is unavailable there).
export const isExpoGo = Constants.appOwnership === 'expo';

function getProjectId(): string | undefined {
  return (
    Constants.expoConfig?.extra?.eas?.projectId ||
    // @ts-ignore older runtime field
    Constants.easConfig?.projectId
  );
}

/**
 * Requests permission and returns this device's Expo push token, or null if
 * unavailable (simulator, denied, Expo Go, or no EAS projectId yet).
 * Never throws — callers can ignore a null result.
 */
export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Device.isDevice) return null; // tokens only work on physical devices

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Gang alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: colors.red,
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== 'granted') {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== 'granted') return null;

  const projectId = getProjectId();
  if (!projectId) {
    console.warn('[push] No EAS projectId — run `eas init`. Skipping token registration.');
    return null;
  }

  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
  } catch (err) {
    // Expected in Expo Go (remote push unavailable since SDK 53).
    console.warn('[push] Could not get Expo push token (use a dev build):', String(err));
    return null;
  }
}

/** Register + send this device's token to the backend. Safe to call repeatedly. */
export async function syncPushToken(): Promise<void> {
  try {
    const token = await registerForPushNotificationsAsync();
    if (token) await api.post('/auth/push-token', { token });
  } catch {
    // ignore — push is best-effort
  }
}

/**
 * Same as registration but returns a detailed, user-visible result instead of
 * swallowing failures. Used by the "Enable notifications" button so we can SEE why.
 */
export async function registerPushDetailed(): Promise<{ ok: boolean; token?: string; reason?: string }> {
  if (!Device.isDevice) return { ok: false, reason: 'Not a physical device (simulators can’t get push tokens)' };

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Gang alerts',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: colors.red,
    });
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  let status = existing;
  if (existing !== 'granted') {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== 'granted') {
    return { ok: false, reason: `Notification permission "${status}". Enable it in Android Settings → Apps → Gangs of MM → Notifications.` };
  }

  if (isExpoGo) return { ok: false, reason: 'Running in Expo Go — open the DEV BUILD app instead.' };

  const projectId = getProjectId();
  if (!projectId) return { ok: false, reason: 'No EAS projectId in app config.' };

  let token: string;
  try {
    token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  } catch (err) {
    return { ok: false, reason: `Token fetch failed: ${String(err)}` };
  }

  try {
    await api.post('/auth/push-token', { token });
  } catch (err: any) {
    return { ok: false, reason: `Saved token locally but couldn't reach server: ${err?.message || err}` };
  }
  return { ok: true, token };
}

/** Fire a LOCAL notification (works in Expo Go) — handy for testing the UI. */
export async function sendLocalTest(): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '📍 At the spot',
      body: 'This is a local test notification 🤘',
      data: { type: 'arrived' },
    },
    trigger: null, // immediately
  });
}
