import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { type, space } from '../theme';

export function SectionTitle({ children, style }: { children: React.ReactNode; style?: any }) {
  return (
    <View style={[styles.wrap, style]}>
      <Text style={type.h1}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: space.lg, marginBottom: space.md },
});
