import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, RefreshControl, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  ScreenHeader, HeroCard, DayStrip, PrimaryButton, SectionTitle, Card, Tag, Avatar,
} from '../components';
import { Screen } from '../components/Screen';
import { useAuth } from '../store/auth';
import { AttendanceAPI, MembersAPI, PlansAPI, TodayRecord, Member, Plan } from '../api/endpoints';
import { weekStrip, todayKey, prettyToday } from '../utils/days';
import { colors, type, space, cardRotation } from '../theme';

export function HomeScreen({ navigation }: any) {
  const user = useAuth((s) => s.user);
  const isAdmin = useAuth((s) => s.isAdmin);
  const isBoysSide = isAdmin || user?.group === 'boys';
  return isBoysSide ? <BoysHome user={user} /> : <GirlsHome user={user} navigation={navigation} />;
}

// ── Boys / admin: the daily roll call ───────────────────────────────────────
function BoysHome({ user }: any) {
  const [records, setRecords] = useState<TodayRecord[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [selectedDay, setSelectedDay] = useState(todayKey());

  const load = useCallback(async () => {
    try {
      const [today, mem] = await Promise.all([AttendanceAPI.today(), MembersAPI.list()]);
      setRecords(today.records);
      setMembers(mem.filter((m) => m.role === 'admin' || m.group === 'boys'));
    } catch { /* keep */ } finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const statusFor = (id: string): TodayRecord['status'] => records.find((r) => r.userId?._id === id)?.status || 'pending';
  const noteFor = (id: string) => records.find((r) => r.userId?._id === id)?.note;
  const arrived = members.filter((m) => statusFor(m._id) === 'arrived');
  const myStatus = user ? statusFor(user._id) : 'pending';

  const act = async (fn: () => Promise<any>) => {
    setActing(true);
    try { await fn(); await load(); } finally { setActing(false); }
  };

  if (loading) {
    return <Screen><View style={styles.center}><ActivityIndicator color={colors.red} size="large" /></View></Screen>;
  }

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} tintColor={colors.silver} />}>
        <ScreenHeader name={user?.name} avatarUrl={user?.avatarUrl} subtitle={prettyToday()} rightIcon="search" />
        <HeroCard
          title="Today at the spot"
          subtitle={arrived.length ? `${arrived.length} of the gang here` : 'Nobody here yet — be the first'}
          people={arrived}
        />
        <View style={{ marginTop: space.lg }}>
          <DayStrip days={weekStrip(2, 7)} selectedKey={selectedDay} onSelect={setSelectedDay} />
        </View>
        <View style={styles.actions}>
          <PrimaryButton
            title={myStatus === 'arrived' ? "You're at the spot ✓" : "I'm here"}
            onPress={() => act(() => AttendanceAPI.arrive('manual'))}
            loading={acting} disabled={myStatus === 'arrived'} style={{ flex: 1 }}
          />
          <PrimaryButton
            title="Won't come"
            variant={myStatus === 'not_coming' ? 'destructive' : 'secondary'}
            onPress={() => act(() => AttendanceAPI.notComing())}
            loading={acting} style={{ flex: 1 }}
          />
        </View>
        <View style={styles.rollHeader}>
          <SectionTitle>Roll call</SectionTitle>
          <Text style={[type.caption, { marginTop: space.lg }]}>
            {arrived.length} here · {members.filter((m) => statusFor(m._id) === 'not_coming').length} out
          </Text>
        </View>
        <Card tile style={{ paddingVertical: space.xs }}>
          {members.map((m, i) => {
            const st = statusFor(m._id);
            const note = noteFor(m._id);
            return (
              <View key={m._id} style={[styles.rollRow, i < members.length - 1 && styles.rollDivider]}>
                <Avatar name={m.name} uri={m.avatarUrl} size={36} />
                <View style={{ flex: 1, marginLeft: space.md }}>
                  <Text style={type.title} numberOfLines={1}>
                    {m._id === user?._id ? `${m.name} (you)` : m.name}
                  </Text>
                  {note ? <Text style={type.caption} numberOfLines={1}>{note}</Text> : null}
                </View>
                <Tag
                  label={st === 'arrived' ? 'Here' : st === 'not_coming' ? 'Out' : '—'}
                  status={st}
                />
              </View>
            );
          })}
          {members.length === 0 && <Text style={[type.caption, { padding: space.lg }]}>No boys added yet.</Text>}
        </Card>
      </ScrollView>
    </Screen>
  );
}

// ── Girls: plans-focused home (no daily-spot pings) ─────────────────────────
function GirlsHome({ user, navigation }: any) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const month = new Date().toISOString().slice(0, 7);

  const load = useCallback(async () => {
    try { setPlans(await PlansAPI.month(month)); } catch { /* keep */ } finally { setLoading(false); }
  }, [month]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const today = todayKey();
  const upcoming = plans.filter((p) => p.date >= today).slice(0, 6);

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} tintColor={colors.silver} />}>
        <ScreenHeader name={user?.name} avatarUrl={user?.avatarUrl} subtitle={prettyToday()} rightIcon="search" />
        <HeroCard title="What's the plan?" subtitle="Your upcoming plans & get-togethers" />
        <PrimaryButton title="+ Plan something" onPress={() => navigation.navigate('Calendar')} style={{ marginTop: space.lg }} />

        <SectionTitle>Upcoming</SectionTitle>
        {loading ? (
          <ActivityIndicator color={colors.red} style={{ marginTop: space.lg }} />
        ) : upcoming.length === 0 ? (
          <Text style={type.caption}>No upcoming plans. Tap "Plan something" to create one.</Text>
        ) : (
          <View style={{ gap: space.md }}>
            {upcoming.map((p, i) => (
              <Card key={p._id} tile fill={cardRotation[i % cardRotation.length]} onPress={() => navigation.navigate('Calendar')}>
                <Tag label={p.type === 'birthday' ? '🎂 Birthday' : 'Plan'} />
                <Text style={[type.h2, { marginTop: space.sm }]}>{p.title}</Text>
                <Text style={type.body}>{p.date}{p.time ? `  ·  ${p.time}` : ''}</Text>
                {p.location?.name ? <Text style={type.caption}>📍 {p.location.name}</Text> : null}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: 110 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  actions: { flexDirection: 'row', gap: space.md, marginTop: space.lg },
  rollHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rollRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.md, paddingHorizontal: space.sm },
  rollDivider: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
});
