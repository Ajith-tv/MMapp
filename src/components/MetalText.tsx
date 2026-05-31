import React from 'react';
import { Text, TextProps, TextStyle, StyleProp } from 'react-native';
import MaskedView from '@react-native-masked-view/masked-view';
import { LinearGradient } from 'expo-linear-gradient';
import { gradients, colors } from '../theme';

type Props = TextProps & {
  style?: StyleProp<TextStyle>;
  children: React.ReactNode;
  /** gradient colors top→bottom; defaults to silver chrome */
  colorsList?: readonly string[];
};

/**
 * Renders text with a metallic silver gradient (the "chrome" look from the logo).
 * Use for display / h1 headings and big stat values. See SKILL.md §5.11.
 */
export function MetalText({ style, children, colorsList = gradients.silver, ...rest }: Props) {
  return (
    <MaskedView
      maskElement={
        <Text {...rest} style={[style, { backgroundColor: 'transparent' }]}>
          {children}
        </Text>
      }
    >
      <LinearGradient colors={colorsList as any} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}>
        {/* Invisible copy sizes the gradient to the text */}
        <Text {...rest} style={[style, { opacity: 0, color: colors.ink }]}>
          {children}
        </Text>
      </LinearGradient>
    </MaskedView>
  );
}
