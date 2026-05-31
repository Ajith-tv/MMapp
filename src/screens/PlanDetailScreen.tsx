import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, Card, Tag, PrimaryButton, Avatar, SectionTitle } from '../components';
import { PlansAPI } from '../api/endpoints';
import { useAuth } from '../store/auth';
import { colors, type, space } from '../theme';

const visLabel: Record<string, string> = { boys: 'Boys', girls: 'Girls', all: 'Everyone' };
const typeLabel: Record<string, string> = { drinks: 'Drinks', party: 'Party', dayout: 'Day out', meet: 'Meet', other: 'Plan' };

export function PlanDetailScreen({ route }: any) {
  const planId = route.params?.planId;
  const user = useAuth((s) => s.user);
  const [plan, setPlan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { setPlan(await PlansAPI.detail(planId)); } catch { /* keep */ } finally { setLoading(false); }
  }, [planId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const going = !!plan && (plan.attendees || []).some((a: any) => a._id === user?._id);

  const rsvp = async () => {
    setBusy(true);
    try { await PlansAPI.rsvp(planId); await load(); } finally { setBusy(false); }
  };

  if (loading) {
    return <Screen><View style={styles.center}><ActivityIndicator color={colors.red} size="large" /></View></Screen>;
  }
  if (!plan) {
    return <Screen><Text style={[type.body, { marginTop: space.xl }]}>Plan not found.</Text></Screen>;
  }

  return (
    <Screen scroll>
      <View style={styles.tagRow}>
        <Tag label={typeLabel[plan.type] || 'Plan'} />
        <Tag label={visLabel[plan.visibility] || plan.visibility} />
      </View>
      <Text style={[type.display, { fontSize: 30, marginTop: space.md }]}>{plan.title}</Text>

      <Card tile style={{ marginTop: space.lg, gap: 6 }}>
        <Text style={type.body}>📅 {plan.date}{plan.time ? `  ·  ${plan.time}` : ''}</Text>
        {plan.location?.name ? <Text style={type.body}>📍 {plan.location.name}</Text> : null}
        {plan.createdBy ? <Text style={type.caption}>Created by {plan.createdBy.name}</Text> : null}
        {plan.note ? <Text style={[type.body, { marginTop: space.sm }]}>{plan.note}</Text> : null}
      </Card>

      <PrimaryButton
        title={going ? "You're in ✓ (tap to drop out)" : "I'm in"}
        variant={going ? 'secondary' : 'primary'}
        loading={busy}
        onPress={rsvp}
        style={{ marginTop: space.lg }}
      />

      <SectionTitle>Who's in ({plan.attendees?.length || 0})</SectionTitle>
      {(plan.attendees || []).length === 0 ? (
        <Text style={type.caption}>Nobody yet — be the first 🤘</Text>
      ) : (
        <Card tile style={{ paddingVertical: space.xs }}>
          {plan.attendees.map((a: any, i: number) => (
            <View key={a._id} style={[styles.row, i < plan.attendees.length - 1 && styles.divider]}>
              <Avatar name={a.name} uri={a.avatarUrl} size={36} />
              <Text style={[type.title, { marginLeft: space.md }]}>{a.name}{a._id === user?._id ? ' (you)' : ''}</Text>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tagRow: { flexDirection: 'row', gap: space.sm, marginTop: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.md, paddingHorizontal: space.sm },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.hairline },
});
