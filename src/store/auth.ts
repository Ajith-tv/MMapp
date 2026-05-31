import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, setAuthToken } from '../api/client';
import { syncPushToken } from '../notifications/push';
import { resumeGeofencingIfEnabled } from '../tasks/geofence';

export type HomeLocation = { name?: string; latitude?: number | null; longitude?: number | null };

export type User = {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'member';
  status: 'pending' | 'approved' | 'rejected';
  group?: 'boys' | 'girls' | null;
  homeLocation?: HomeLocation | null;
  birthday?: string | null;
  avatarUrl?: string | null;
};

type AuthState = {
  token: string | null;
  user: User | null;
  booting: boolean;
  isAdmin: boolean;
  bootstrap: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: { name: string; email: string; password: string; phone?: string }) => Promise<{ pending: boolean; message: string }>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<void>;
};

const TOKEN_KEY = 'gomm.token';

export const useAuth = create<AuthState>((set, get) => ({
  token: null,
  user: null,
  booting: true,
  isAdmin: false,

  // On app start: restore a saved token and fetch the current user.
  bootstrap: async () => {
    try {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (token) {
        setAuthToken(token);
        const { data } = await api.get('/auth/me');
        set({ token, user: data.user, isAdmin: data.user.role === 'admin' });
        syncPushToken(); // best-effort, don't await
        resumeGeofencingIfEnabled(); // re-arm GPS auto check-in if previously on
      }
    } catch {
      await AsyncStorage.removeItem(TOKEN_KEY);
      setAuthToken(null);
      set({ token: null, user: null, isAdmin: false });
    } finally {
      set({ booting: false });
    }
  },

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAuthToken(data.token);
    await AsyncStorage.setItem(TOKEN_KEY, data.token);
    set({ token: data.token, user: data.user, isAdmin: data.user.role === 'admin' });
    syncPushToken(); // register this device for push (best-effort)
  },

  signup: async (payload) => {
    const { data } = await api.post('/auth/signup', payload);
    // { pending: true } means the email already exists and is waiting for approval.
    return { pending: !!data.pending, message: data.message as string };
  },

  logout: async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setAuthToken(null);
    set({ token: null, user: null, isAdmin: false });
  },

  refreshMe: async () => {
    const { data } = await api.get('/auth/me');
    set({ user: data.user, isAdmin: data.user.role === 'admin' });
  },
}));
