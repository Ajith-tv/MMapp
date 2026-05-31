import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Card } from './Card';
import { Tag } from './Tag';
import { colors, type, space } from '../theme';

type Props = {
  title: string;
  typeLabel: string; // 'Party', 'Birthday', 'Meetup'
  date: string;
  time?: string;
  location?: string;
  hostName?: string;
  fill?: string;
  onPress?: () => void;
};

export function EventCard({ title, typeLabel, date, time, location, hostName, fill, onPress }: Props) {
  return (
    <Card tile fill={fill} onPress={onPress}>
      <Tag label={typeLabel} />
      <Text style={[type.h2, { marginTop: space.md }]}>{title}</Text>
      <View style={{ marginTop: space.sm, gap: 2 }}>
        <Text style={type.body}>{date}{time ? `  ·  ${time}` : ''}</Text>
        {location ? <Text style={type.caption}>{location}</Text> : null}
      </View>
      {hostName ? (
        <Text style={[type.caption, { marginTop: space.md }]}>Host: {hostName}</Text>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({});
