import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, Card, PrimaryButton, SectionTitle, Avatar } from '../components';
import { SpotsManager } from './SpotsManager';
import { AdminAPI } from '../api/endpoints';
import { colors, type, space } from '../theme';

type Pending = { _id: string; name: string; email: string; phone?: string };

export function AdminScreen() {
  const [pending, setPending] = useState<Pending[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [pushing, setPushing] = useState(false);
  const [pushResult, setPushResult] = useState<string | null>(null);

  const load = useCallback(async () => {
    try { setPending(await AdminAPI.pending()); } catch { /* keep */ } finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const approve = async (id: string, group: 'boys' | 'girls') => {
    setBusy(id);
    try { await AdminAPI.approve(id, group); await load(); } finally { setBusy(null); }
  };
  const reject = async (id: string) => {
    setBusy(id);
    try { await AdminAPI.reject(id); await load(); } finally { setBusy(null); }
  };

  const sendTestPush = async () => {
    setPushing(true);
    setPushResult(null);
    try {
      const data = await AdminAPI.testPush();
      setPushResult(data.tokens === 0 ? 'No device token yet' : `Sent to ${data.sent} device(s) ✓`);
    } catch (e: any) { setPushResult(e.message); } finally { setPushing(false); }
  };

  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} tintColor={colors.silver} />}
      >
        <SectionTitle>Pending requests</SectionTitle>
        <Text style={[type.caption, { marginBottom: space.md }]}>Approve into a group — they only see what their group is allowed to.</Text>
        {loading ? (
          <ActivityIndicator color={colors.red} style={{ marginTop: space.lg }} />
        ) : pending.length === 0 ? (
          <Text style={type.caption}>No pending requests. 🤘</Text>
        ) : (
          <View style={{ gap: space.md }}>
            {pending.map((p) => (
              <Card key={p._id} tile>
                <View style={styles.row}>
                  <Avatar name={p.name} size={44} />
                  <View style={{ flex: 1, marginLeft: space.md }}>
                    <Text style={type.title}>{p.name}</Text>
                    <Text style={type.caption}>{p.email}{p.phone ? ` · ${p.phone}` : ''}</Text>
                  </View>
                </View>
                <View style={styles.actions}>
                  <PrimaryButton title="Approve · Boys" onPress={() => approve(p._id, 'boys')} loading={busy === p._id} style={{ flex: 1 }} />
                  <PrimaryButton title="Approve · Girls" variant="secondary" onPress={() => approve(p._id, 'girls')} loading={busy === p._id} style={{ flex: 1 }} />
                </View>
                <PrimaryButton title="Reject" variant="destructive" onPress={() => reject(p._id)} loading={busy === p._id} style={{ marginTop: space.sm }} />
              </Card>
            ))}
          </View>
        )}

        <SectionTitle>Spots</SectionTitle>
        <Text style={[type.caption, { marginBottom: space.md }]}>
          Name and pin meeting spots. The ⭐ default spot is the usual daily meet (used by GPS auto check-in).
        </Text>
        <SpotsManager />

        <SectionTitle>Push test</SectionTitle>
        <PrimaryButton
          title={pushResult ?? 'Send test push to my phone'}
          variant="secondary"
          loading={pushing}
          onPress={sendTestPush}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: 110 },
  row: { flexDirection: 'row', alignItems: 'center' },
  actions: { flexDirection: 'row', gap: space.md, marginTop: space.lg },
});
