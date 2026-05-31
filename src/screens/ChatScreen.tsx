import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, Pressable,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../components/Screen';
import { ChatAPI, ChatMessage, Visibility } from '../api/endpoints';
import { useAuth } from '../store/auth';
import { colors, radius, type, space } from '../theme';

const roomLabel: Record<Visibility, string> = { boys: 'Boys', girls: 'Girls', all: 'Everyone' };

export function ChatScreen() {
  const user = useAuth((s) => s.user);
  const [rooms, setRooms] = useState<Visibility[]>(['all']);
  const [room, setRoom] = useState<Visibility>('all');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    ChatAPI.rooms().then((r) => {
      setRooms(r);
      setRoom((cur) => (r.includes(cur) ? cur : r[0]));
    }).catch(() => {});
  }, []);

  const load = useCallback(async (r: Visibility) => {
    setLoading(true);
    try { setMessages(await ChatAPI.list(r)); } catch { setMessages([]); } finally { setLoading(false); }
  }, []);

  useFocusEffect(useCallback(() => { load(room); }, [load, room]));

  const send = async () => {
    const t = text.trim();
    if (!t) return;
    setText('');
    try {
      const { message } = await ChatAPI.send(room, t);
      setMessages((m) => [...m, message]);
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    } catch { /* ignore */ }
  };

  const renderItem = ({ item }: { item: ChatMessage }) => {
    const mine = item.senderId?._id === user?._id;
    return (
      <View style={[styles.bubbleRow, mine ? styles.rowMine : styles.rowOther]}>
        <View style={[styles.bubble, mine ? styles.mine : styles.other]}>
          {!mine && <Text style={styles.sender}>{item.senderId?.name}</Text>}
          <Text style={[type.body, { color: mine ? colors.white : colors.ink }]}>{item.text}</Text>
        </View>
      </View>
    );
  };

  return (
    <Screen padded={false}>
      <Text style={[type.h1, styles.header]}>Chat</Text>

      {rooms.length > 1 && (
        <View style={styles.roomRow}>
          {rooms.map((r) => (
            <Pressable key={r} onPress={() => setRoom(r)} style={[styles.roomChip, room === r && styles.roomChipActive]}>
              <Text style={[styles.roomTxt, room === r && { color: colors.white }]}>{roomLabel[r]}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {loading ? (
        <ActivityIndicator color={colors.red} style={{ marginTop: space.xl }} />
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={90}
        >
          <FlatList
            ref={listRef}
            data={messages}
            keyExtractor={(m) => m._id}
            renderItem={renderItem}
            contentContainerStyle={styles.list}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
            ListEmptyComponent={<Text style={[type.caption, { textAlign: 'center', marginTop: space.xxl }]}>No messages in {roomLabel[room]} yet 🤘</Text>}
          />
          <View style={styles.inputBar}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={`Message ${roomLabel[room]}…`}
              placeholderTextColor={colors.inkFaint}
              style={[type.body, styles.input]}
              multiline
            />
            <Pressable onPress={send} style={styles.sendBtn}>
              <Ionicons name="send" size={20} color={colors.white} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: { paddingHorizontal: space.xl, marginBottom: space.sm },
  roomRow: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.xl, marginBottom: space.sm },
  roomChip: { paddingHorizontal: space.lg, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.hairline },
  roomChipActive: { backgroundColor: colors.red, borderColor: colors.red },
  roomTxt: { color: colors.silver, fontFamily: 'Oswald_600SemiBold', fontSize: 13, textTransform: 'uppercase', letterSpacing: 0.5 },
  list: { paddingHorizontal: space.xl, paddingBottom: space.md, gap: space.sm },
  bubbleRow: { flexDirection: 'row' },
  rowMine: { justifyContent: 'flex-end' },
  rowOther: { justifyContent: 'flex-start' },
  bubble: { maxWidth: '78%', borderRadius: 20, paddingHorizontal: space.lg, paddingVertical: space.md },
  mine: { backgroundColor: colors.red, borderBottomRightRadius: 6 },
  other: { backgroundColor: colors.surfaceAlt, borderBottomLeftRadius: 6, borderWidth: 1, borderColor: colors.hairline },
  sender: { fontFamily: 'Oswald_600SemiBold', fontSize: 12, color: colors.silver, marginBottom: 2 },
  inputBar: {
    flexDirection: 'row', alignItems: 'flex-end', gap: space.sm,
    paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: space.lg,
    borderTopWidth: 1, borderTopColor: colors.hairline, backgroundColor: colors.bg,
  },
  input: {
    flex: 1, maxHeight: 120, backgroundColor: colors.surfaceAlt, borderRadius: radius.input,
    borderWidth: 1, borderColor: colors.hairline, paddingHorizontal: space.lg, paddingVertical: 12, color: colors.ink,
  },
  sendBtn: { width: 46, height: 46, borderRadius: radius.pill, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' },
});
