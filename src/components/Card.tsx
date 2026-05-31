import React from 'react';
import { View, Pressable, StyleSheet, ViewStyle } from 'react-native';
import { colors, radius, shadow, space } from '../theme';

type Props = {
  children: React.ReactNode;
  fill?: string;
  onPress?: () => void;
  style?: ViewStyle;
  tile?: boolean;
};

export function Card({ children, fill = colors.surface, onPress, style, tile }: Props) {
  const base: ViewStyle = {
    backgroundColor: fill,
    borderRadius: tile ? radius.tile : radius.card,
    borderWidth: 1,
    borderColor: colors.hairline,
    padding: space.xl,
    ...shadow.card,
  };
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [base, { opacity: pressed ? 0.92 : 1 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[base, style]}>{children}</View>;
}
