import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';

function initials(name = '?') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
}

export function Avatar({ name, uri, size = 44 }: { name?: string; uri?: string | null; size?: number }) {
  const dim = { width: size, height: size, borderRadius: radius.pill };
  if (uri) {
    return <Image source={{ uri }} style={[dim, styles.ring]} />;
  }
  return (
    <View style={[dim, styles.fallback, styles.ring]}>
      <Text style={{ color: colors.silver, fontFamily: 'Oswald_700Bold', fontSize: size * 0.38 }}>
        {initials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { borderWidth: 2, borderColor: colors.bg },
  fallback: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceAlt },
});
