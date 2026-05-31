import { TextStyle } from 'react-native';
import { colors } from './colors';

// Font family keys must match the names loaded in App.tsx (useFonts).
export const font = {
  display: 'Oswald_700Bold',
  heading: 'Oswald_600SemiBold',
  body: 'Inter_500Medium',
  caption: 'Inter_400Regular',
};

export const type = {
  display: {
    fontFamily: font.display,
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.ink,
  } as TextStyle,
  h1: {
    fontFamily: font.display,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
    color: colors.ink,
  } as TextStyle,
  h2: {
    fontFamily: font.heading,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
    color: colors.ink,
  } as TextStyle,
  title: {
    fontFamily: font.heading,
    fontSize: 17,
    lineHeight: 22,
    color: colors.ink,
  } as TextStyle,
  body: {
    fontFamily: font.body,
    fontSize: 15,
    lineHeight: 22,
    color: colors.ink,
  } as TextStyle,
  caption: {
    fontFamily: font.caption,
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkMuted,
  } as TextStyle,
};
