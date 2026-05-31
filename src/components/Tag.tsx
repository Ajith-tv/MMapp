import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, type, space } from '../theme';

type Status = 'arrived' | 'not_coming' | 'pending' | 'neutral';

const statusColor: Record<Status, string> = {
  arrived: colors.arrived,
  not_coming: colors.notComing,
  pending: colors.pending,
  neutral: colors.surfaceAlt,
};

export function Tag({ label, status = 'neutral' }: { label: string; status?: Status }) {
  const solid = status !== 'neutral';
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: solid ? statusColor[status] : colors.surfaceAlt, borderColor: colors.hairline },
      ]}
    >
      <Text style={[type.caption, { color: solid ? colors.black : colors.silver, fontFamily: 'Inter_500Medium' }]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: space.md,
    paddingVertical: 5,
  },
});
