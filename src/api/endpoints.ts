import { api } from './client';

export type TodayRecord = {
  _id: string;
  status: 'arrived' | 'not_coming' | 'pending';
  note?: string;
  userId: { _id: string; name: string; avatarUrl?: string | null; role: string };
};

export type Member = {
  _id: string;
  name: string;
  role: string;
  group?: 'boys' | 'girls' | null;
  avatarUrl?: string | null;
  birthday?: string | null;
  homeLocation?: { name?: string; latitude?: number | null; longitude?: number | null } | null;
};

export const AttendanceAPI = {
  today: () => api.get<{ date: string; records: TodayRecord[] }>('/attendance/today').then((r) => r.data),
  arrive: (method: 'manual' | 'geofence' = 'manual') =>
    api.post('/attendance/arrive', { method }).then((r) => r.data),
  notComing: (note?: string) => api.post('/attendance/not-coming', { note }).then((r) => r.data),
};

export const MembersAPI = {
  list: () => api.get<{ members: Member[] }>('/members').then((r) => r.data.members),
  updateMe: (patch: Partial<Member> & { homeLocation?: any }) =>
    api.put('/members/me', patch).then((r) => r.data.user),
};

export type Spot = {
  _id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  isDefault?: boolean;
};

export const SpotsAPI = {
  list: () => api.get<{ spots: Spot[] }>('/members/spots').then((r) => r.data.spots),
  create: (s: { name: string; latitude: number; longitude: number; radiusMeters: number; isDefault?: boolean }) =>
    api.post('/admin/spots', s).then((r) => r.data.spot),
  setDefault: (id: string) => api.put(`/admin/spots/${id}/default`).then((r) => r.data.spot),
  remove: (id: string) => api.delete(`/admin/spots/${id}`).then((r) => r.data),
};

export type Visibility = 'boys' | 'girls' | 'all';

export type Plan = {
  _id: string;
  title: string;
  type: 'drinks' | 'party' | 'dayout' | 'meet' | 'other' | 'birthday';
  date: string;
  time?: string;
  visibility: Visibility;
  note?: string;
  createdBy?: { _id: string; name: string; avatarUrl?: string | null };
  attendees?: string[];
  location?: { name: string; kind?: string; latitude?: number; longitude?: number };
  auto?: boolean;
};

export const PlansAPI = {
  month: (month: string) => api.get<{ plans: Plan[] }>(`/plans?month=${month}`).then((r) => r.data.plans),
  create: (p: {
    title: string; type: string; date: string; time?: string; visibility: Visibility;
    spotId?: string | null; homeOwnerId?: string | null; locationText?: string; note?: string;
  }) => api.post('/plans', p).then((r) => r.data.plan),
  rsvp: (id: string) => api.post(`/plans/${id}/rsvp`).then((r) => r.data.plan),
  detail: (id: string) => api.get(`/plans/${id}`).then((r) => r.data.plan),
};

export const AdminAPI = {
  pending: () => api.get('/admin/pending').then((r) => r.data.pending),
  approve: (id: string, group: 'boys' | 'girls') => api.post(`/admin/approve/${id}`, { group }).then((r) => r.data),
  reject: (id: string) => api.post(`/admin/reject/${id}`).then((r) => r.data),
  testPush: () => api.post('/admin/test-push').then((r) => r.data),
};

export type ChatMessage = {
  _id: string;
  text: string;
  room: Visibility;
  createdAt: string;
  senderId: { _id: string; name: string; avatarUrl?: string | null };
};

export const ChatAPI = {
  rooms: () => api.get<{ rooms: Visibility[] }>('/chat/rooms').then((r) => r.data.rooms),
  list: (room: Visibility = 'all') =>
    api.get<{ messages: ChatMessage[] }>(`/chat?room=${room}`).then((r) => r.data.messages),
  send: (room: Visibility, text: string) => api.post('/chat', { room, text }).then((r) => r.data),
};
