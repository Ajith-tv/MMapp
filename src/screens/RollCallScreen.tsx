import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, SectionTitle, StatTile, Tag } from '../components';
import { api } from '../api/client';
import { colors, type, space } from '../theme';

type Rec = { _id: string; date: string; status: 'arrived' | 'not_coming' | 'pending'; method?: string };

export function RollCallScreen() {
  const [history, setHistory] = useState<Rec[]>([]);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/attendance/history');
      setHistory(data.records);
    } catch { /* keep */ }
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const arrivedCount = history.filter((h) => h.status === 'arrived').length;
  const streak = (() => {
    let s = 0;
    for (const h of history) { if (h.status === 'arrived') s++; else break; }
    return s;
  })();

  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} tintColor={colors.silver} />}
      >
        <SectionTitle>Your roll call</SectionTitle>
        <View style={styles.stats}>
          <StatTile label="Days shown up" value={String(arrivedCount)} fill={colors.cardSteel} />
          <StatTile label="Current streak" value={String(streak)} fill={colors.cardRed} />
        </View>

        <SectionTitle>History</SectionTitle>
        {history.length === 0 ? (
          <Text style={type.caption}>No history yet — mark your first roll call on Home.</Text>
        ) : (
          history.map((h) => (
            <View key={h._id} style={styles.row}>
              <Text style={type.body}>{h.date}</Text>
              <Tag
                label={h.status === 'arrived' ? 'At the spot' : h.status === 'not_coming' ? "Won't come" : 'No reply'}
                status={h.status}
              />
            </View>
          ))
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: 110 },
  stats: { flexDirection: 'row', gap: space.md },
  row: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: colors.hairline,
  },
});
