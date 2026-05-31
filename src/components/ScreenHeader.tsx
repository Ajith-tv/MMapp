import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Avatar } from './Avatar';
import { IconButton } from './IconButton';
import { Ionicons } from '@expo/vector-icons';
import { colors, type, space } from '../theme';

type Props = {
  name?: string;
  avatarUrl?: string | null;
  subtitle?: string;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightPress?: () => void;
  onAvatarPress?: () => void;
};

export function ScreenHeader({ name, avatarUrl, subtitle, rightIcon = 'search', onRightPress, onAvatarPress }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>
        <Avatar name={name} uri={avatarUrl} size={44} />
        <View style={{ marginLeft: space.md }}>
          <Text style={type.h2}>{`Hello, ${name?.split(' ')[0] || 'Gang'}`}</Text>
          {subtitle ? <Text style={type.caption}>{subtitle}</Text> : null}
        </View>
      </View>
      <IconButton name={rightIcon} onPress={onRightPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.lg,
  },
  left: { flexDirection: 'row', alignItems: 'center', flex: 1 },
});
