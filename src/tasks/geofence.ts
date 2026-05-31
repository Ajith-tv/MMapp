import * as TaskManager from 'expo-task-manager';
import * as Location from 'expo-location';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { API_URL } from '../config';
import { api } from '../api/client';

export const GEOFENCE_TASK = 'gomm-geofence';
const TOKEN_KEY = 'gomm.token';
const PREF_KEY = 'gomm.autocheckin';
const REGION_ID = 'the-spot';

export const isExpoGo = Constants.appOwnership === 'expo';

// ── Background task (must be defined at module scope so the OS can invoke it) ──
TaskManager.defineTask(GEOFENCE_TASK, async ({ data, error }: any) => {
  if (error) return;
  if (data?.eventType === Location.GeofencingEventType.Enter) {
    try {
      // Background context: read the saved token and call the API directly.
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (!token) return;
      await axios.post(
        `${API_URL}/attendance/arrive`,
        { method: 'geofence' },
        { headers: { Authorization: `Bearer ${token}` }, timeout: 15000 }
      );
    } catch {
      // best-effort; the manual "I'm here" button is always available
    }
  }
});

// ── Permissions ───────────────────────────────────────────────────────────
export async function ensureLocationPermissions(): Promise<boolean> {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') return false;
  const bg = await Location.requestBackgroundPermissionsAsync();
  return bg.status === 'granted';
}

/** For the admin "use my current location" button. */
export async function getCurrentCoords(): Promise<{ latitude: number; longitude: number } | null> {
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') return null;
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
  return { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
}

// ── Geofence start/stop ─────────────────────────────────────────────────────
type Spot = { latitude: number; longitude: number; radiusMeters?: number };

export async function startSpotGeofencing(spot: Spot): Promise<boolean> {
  if (isExpoGo) return false;
  try {
    if (await Location.hasStartedGeofencingAsync(GEOFENCE_TASK)) {
      await Location.stopGeofencingAsync(GEOFENCE_TASK);
    }
  } catch {
    /* not started yet */
  }
  await Location.startGeofencingAsync(GEOFENCE_TASK, [
    {
      identifier: REGION_ID,
      latitude: spot.latitude,
      longitude: spot.longitude,
      radius: spot.radiusMeters || 80,
      notifyOnEnter: true,
      notifyOnExit: false,
    },
  ]);
  return true;
}

export async function stopSpotGeofencing(): Promise<void> {
  try {
    if (await Location.hasStartedGeofencingAsync(GEOFENCE_TASK)) {
      await Location.stopGeofencingAsync(GEOFENCE_TASK);
    }
  } catch {
    /* ignore */
  }
}

// ── Auto check-in preference ────────────────────────────────────────────────
export async function isAutoCheckinEnabled(): Promise<boolean> {
  return (await AsyncStorage.getItem(PREF_KEY)) === '1';
}

export async function enableAutoCheckin(): Promise<{ ok: boolean; reason?: string }> {
  if (isExpoGo) return { ok: false, reason: 'Needs a dev build (GPS auto check-in is off in Expo Go)' };
  const granted = await ensureLocationPermissions();
  if (!granted) return { ok: false, reason: 'Location permission denied — set it to "Allow all the time"' };
  const { data } = await api.get('/members/meetspot');
  if (!data.spot) return { ok: false, reason: 'Admin has not set the meet-spot yet' };
  await startSpotGeofencing(data.spot);
  await AsyncStorage.setItem(PREF_KEY, '1');
  return { ok: true };
}

export async function disableAutoCheckin(): Promise<void> {
  await AsyncStorage.setItem(PREF_KEY, '0');
  await stopSpotGeofencing();
}

/** Re-arm the geofence on app boot if the user previously enabled it. */
export async function resumeGeofencingIfEnabled(): Promise<void> {
  try {
    if (isExpoGo || !(await isAutoCheckinEnabled())) return;
    const { data } = await api.get('/members/meetspot');
    if (data.spot) await startSpotGeofencing(data.spot);
  } catch {
    /* ignore */
  }
}
