import React from 'react';
import { View, ScrollView, ViewStyle, StatusBar, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from '../theme';

type Props = {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
};

/** Dark, keyboard-safe safe-area screen wrapper. Use for every screen. */
export function Screen({ children, scroll = false, padded = true, style, contentStyle }: Props) {
  const insets = useSafeAreaInsets();
  const base: ViewStyle = { flex: 1, backgroundColor: colors.bg, paddingTop: insets.top };
  const inner: ViewStyle = {
    paddingHorizontal: padded ? space.xl : 0,
    paddingBottom: space.xxl,
  };

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={[inner, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="interactive"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, inner, contentStyle]}>{children}</View>
  );

  return (
    <KeyboardAvoidingView
      style={[base, style]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      {body}
    </KeyboardAvoidingView>
  );
}
