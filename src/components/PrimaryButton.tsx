import React from 'react';
import { Pressable, Text, ActivityIndicator, StyleSheet, ViewStyle, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radius, type, shadow, space } from '../theme';

type Variant = 'primary' | 'secondary' | 'destructive';

type Props = {
  title: string;
  onPress?: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: Variant;
  style?: ViewStyle;
};

export function PrimaryButton({ title, onPress, loading, disabled, variant = 'primary', style }: Props) {
  const isPrimary = variant === 'primary';
  const off = disabled || loading;

  const content = (
    <View style={styles.inner}>
      {loading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <Text style={[type.title, styles.label, variant === 'secondary' && { color: colors.ink }]}>
          {title}
        </Text>
      )}
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        styles.base,
        isPrimary && shadow.glow,
        { opacity: off ? 0.5 : pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        style,
      ]}
    >
      {isPrimary ? (
        <LinearGradient colors={gradients.blood as any} style={styles.fill}>
          {content}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.fill,
            {
              backgroundColor: variant === 'destructive' ? colors.redDeep : colors.surfaceAlt,
              borderWidth: variant === 'secondary' ? 1 : 0,
              borderColor: colors.hairline,
            },
          ]}
        >
          {content}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.pill, overflow: 'hidden' },
  fill: { height: 54, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  inner: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  label: { color: colors.white },
});
