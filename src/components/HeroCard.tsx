import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MetalText } from './MetalText';
import { AvatarStack } from './AvatarStack';
import { colors, gradients, radius, type, space, shadow } from '../theme';

type Person = { name?: string; avatarUrl?: string | null };

type Props = {
  title: string;
  subtitle?: string;
  people?: Person[];
};

/** Dark hero block (the "Today at the spot" card). */
export function HeroCard({ title, subtitle, people = [] }: Props) {
  return (
    <View style={[styles.wrap, shadow.card]}>
      <LinearGradient colors={gradients.steel as any} style={styles.fill}>
        <View style={styles.redEdge} />
        <MetalText style={[type.display, { fontSize: 30 }]}>{title}</MetalText>
        {subtitle ? <MetalText style={[type.caption, styles.sub]} colorsList={gradients.silver}>{subtitle}</MetalText> : null}
        <View style={{ marginTop: space.lg }}>
          {people.length > 0 ? (
            <AvatarStack people={people} />
          ) : null}
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radius.card, overflow: 'hidden', borderWidth: 1, borderColor: colors.hairline },
  fill: { padding: space.xl, minHeight: 150, justifyContent: 'center' },
  redEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: colors.red,
  },
  sub: { marginTop: space.xs, fontSize: 14 },
});
