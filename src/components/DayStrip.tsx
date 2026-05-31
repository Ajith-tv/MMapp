import React from 'react';
import { ScrollView, Pressable, View, Text, StyleSheet } from 'react-native';
import { colors, radius, type, space } from '../theme';

export type Day = {
  key: string; // 'YYYY-MM-DD'
  label: string; // 'Mon'
  num: string; // '23'
  event?: boolean;
  birthday?: boolean;
};

type Props = {
  days: Day[];
  selectedKey: string;
  onSelect: (key: string) => void;
};

export function DayStrip({ days, selectedKey, onSelect }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
    >
      {days.map((d) => {
        const active = d.key === selectedKey;
        return (
          <Pressable
            key={d.key}
            onPress={() => onSelect(d.key)}
            style={[styles.cell, active ? styles.cellActive : styles.cellIdle]}
          >
            <View style={styles.dotRow}>
              {d.birthday ? <View style={[styles.dot, { backgroundColor: colors.silver }]} /> : null}
              {d.event ? <View style={[styles.dot, { backgroundColor: colors.redBright }]} /> : null}
            </View>
            <Text style={[type.caption, active && { color: colors.white }]}>{d.label}</Text>
            <Text style={[type.title, active ? { color: colors.white } : { color: colors.silver }]}>{d.num}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: space.sm, paddingVertical: space.xs },
  cell: {
    width: 52,
    height: 70,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cellIdle: { backgroundColor: colors.surface, borderColor: colors.hairline },
  cellActive: { backgroundColor: colors.red, borderColor: colors.red },
  dotRow: { flexDirection: 'row', gap: 3, height: 8, alignItems: 'center' },
  dot: { width: 5, height: 5, borderRadius: 999 },
});
