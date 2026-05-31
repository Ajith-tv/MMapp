import React from 'react';
import { View, Image, StyleSheet, ViewStyle } from 'react-native';
import { MetalText } from './MetalText';
import { type } from '../theme';

/**
 * The MM logo. Renders app/assets/logo.png (a placeholder until you drop the real
 * "Gangs of MM" logo in — just overwrite app/assets/logo.png).
 */
export function BrandLogo({ size = 'md', style, showWordmark = false }: { size?: 'sm' | 'md' | 'lg'; style?: ViewStyle; showWordmark?: boolean }) {
  const dim = { sm: 80, md: 140, lg: 200 }[size];
  return (
    <View style={[styles.wrap, style]}>
      <Image source={require('../../assets/MMlogo.jpeg')} style={{ width: dim, height: dim, borderRadius: 24 }} resizeMode="contain" />
      {showWordmark && (
        <MetalText style={[type.h2, { marginTop: 8, letterSpacing: 2 }]}>GANGS OF MM</MetalText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
});
