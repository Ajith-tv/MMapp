import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MetalText } from './MetalText';
import { colors, radius, type, space, shadow } from '../theme';

export function StatTile({ label, value, fill = colors.cardSteel }: { label: string; value: string; fill?: string }) {
  return (
    <View style={[styles.tile, { backgroundColor: fill }]}>
      <Text style={[type.caption, styles.label]}>{label}</Text>
      <MetalText style={[type.display, { fontSize: 26 }]}>{value}</MetalText>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    borderRadius: radius.tile,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: space.lg,
    ...shadow.card,
  },
  label: { textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: space.xs },
});
