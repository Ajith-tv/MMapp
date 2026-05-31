import React from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { colors, radius, space, shadow } from '../theme';

// Maps route name -> icon. Tabs: Home, Calendar, RollCall, Profile (+ Admin).
const icons: Record<string, keyof typeof Ionicons.glyphMap> = {
  Home: 'home',
  Calendar: 'calendar',
  RollCall: 'people',
  Chat: 'chatbubble',
  Profile: 'person',
  Admin: 'shield',
};

/** Floating dark nav; active item sits in a glowing red circle (SKILL.md §5.8). */
export function BottomNav({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { marginBottom: Math.max(insets.bottom, space.md) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const icon = icons[route.name] || 'ellipse';
        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <Pressable key={route.key} onPress={onPress} style={styles.item}>
            <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
              <Ionicons name={icon} size={22} color={focused ? colors.white : colors.inkMuted} />
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    marginHorizontal: space.xl,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.hairline,
    paddingVertical: space.sm,
    paddingHorizontal: space.sm,
    justifyContent: 'space-around',
    alignItems: 'center',
    ...shadow.card,
  },
  item: { flex: 1, alignItems: 'center' },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: { backgroundColor: colors.red, ...shadow.glow },
});
