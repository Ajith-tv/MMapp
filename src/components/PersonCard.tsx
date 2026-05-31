import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './Card';
import { Tag } from './Tag';
import { Avatar } from './Avatar';
import { colors, type, space } from '../theme';

type Status = 'arrived' | 'not_coming' | 'pending';

const labelFor: Record<Status, string> = {
  arrived: 'At the spot',
  not_coming: "Won't come",
  pending: 'No reply',
};

type Props = {
  name: string;
  status: Status;
  avatarUrl?: string | null;
  note?: string;
  fill?: string;
  onPress?: () => void;
};

export function PersonCard({ name, status, avatarUrl, note, fill, onPress }: Props) {
  return (
    <Card tile fill={fill} onPress={onPress} style={styles.card}>
      <Tag label={labelFor[status]} status={status} />
      <View style={styles.body}>
        <Avatar name={name} uri={avatarUrl} size={40} />
        <Text style={[type.title, { marginTop: space.sm }]} numberOfLines={1}>{name}</Text>
        {note ? <Text style={type.caption} numberOfLines={1}>{note}</Text> : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, minHeight: 130, justifyContent: 'space-between' },
  body: { marginTop: space.md },
});
