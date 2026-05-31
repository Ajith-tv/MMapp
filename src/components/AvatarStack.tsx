import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Avatar } from './Avatar';
import { colors, radius } from '../theme';

type Person = { name?: string; avatarUrl?: string | null };

export function AvatarStack({ people, max = 4, size = 32 }: { people: Person[]; max?: number; size?: number }) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <View style={styles.row}>
      {shown.map((p, i) => (
        <View key={i} style={{ marginLeft: i === 0 ? 0 : -10 }}>
          <Avatar name={p.name} uri={p.avatarUrl} size={size} />
        </View>
      ))}
      {extra > 0 && (
        <View
          style={[
            styles.more,
            { width: size, height: size, borderRadius: radius.pill, marginLeft: -10 },
          ]}
        >
          <Text style={{ color: colors.white, fontFamily: 'Oswald_600SemiBold', fontSize: size * 0.34 }}>
            +{extra}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  more: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.red,
    borderWidth: 2,
    borderColor: colors.bg,
  },
});
