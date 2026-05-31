import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { colors, radius, type, space } from '../theme';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const pad = (n: number) => String(n).padStart(2, '0');

type Props = {
  month: string; // 'YYYY-MM'
  /** dateKey -> number of plans on that day */
  counts: Record<string, number>;
  /** dateKey -> true if a birthday is on that day */
  birthdays?: Record<string, boolean>;
  selectedKey: string;
  onSelect: (key: string) => void;
};

export function MonthCalendar({ month, counts, birthdays = {}, selectedKey, onSelect }: Props) {
  const [y, m] = month.split('-').map(Number);
  const startDow = new Date(y, m - 1, 1).getDay();
  const daysInMonth = new Date(y, m, 0).getDate();

  const now = new Date();
  const todayKey = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  const cells: (number | null)[] = [];
  for (let i = 0; i < startDow; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View>
      <View style={styles.weekRow}>
        {WEEKDAYS.map((w, i) => (
          <Text key={i} style={[type.caption, styles.weekday]}>{w}</Text>
        ))}
      </View>
      <View style={styles.grid}>
        {cells.map((d, i) => {
          if (d === null) return <View key={i} style={styles.cell} />;
          const key = `${month}-${pad(d)}`;
          const isToday = key === todayKey;
          const isSelected = key === selectedKey;
          const count = counts[key] || 0;
          const bday = birthdays[key];
          return (
            <Pressable key={i} style={styles.cell} onPress={() => onSelect(key)}>
              <View style={[styles.dayWrap, isSelected && styles.daySelected, isToday && !isSelected && styles.dayToday]}>
                <Text style={[type.body, { color: isSelected ? colors.white : colors.ink }]}>{d}</Text>
              </View>
              <View style={styles.dots}>
                {count > 0 && <View style={[styles.dot, { backgroundColor: colors.redBright }]} />}
                {bday && <View style={[styles.dot, { backgroundColor: colors.silver }]} />}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  weekRow: { flexDirection: 'row', marginBottom: space.xs },
  weekday: { flex: 1, textAlign: 'center', textTransform: 'uppercase' },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
  dayWrap: { width: 38, height: 38, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  daySelected: { backgroundColor: colors.red },
  dayToday: { borderWidth: 1, borderColor: colors.red },
  dots: { flexDirection: 'row', gap: 3, height: 8, marginTop: 2, alignItems: 'center' },
  dot: { width: 5, height: 5, borderRadius: 999 },
});
