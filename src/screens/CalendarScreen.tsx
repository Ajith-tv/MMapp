import React, { useCallback, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator, RefreshControl, Modal, Pressable, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Screen, SectionTitle, Card, Tag, TextField, PrimaryButton, MonthCalendar } from '../components';
import { PlansAPI, SpotsAPI, MembersAPI, Plan, Spot, Member, Visibility } from '../api/endpoints';
import { useAuth } from '../store/auth';
import { todayKey } from '../utils/days';
import { colors, type, space, radius, cardRotation } from '../theme';

const TYPES = [
  { key: 'meet', label: 'Meet' },
  { key: 'drinks', label: 'Drinks' },
  { key: 'party', label: 'Party' },
  { key: 'dayout', label: 'Day out' },
  { key: 'other', label: 'Other' },
];
const visLabel: Record<string, string> = { boys: 'Boys', girls: 'Girls', all: 'Everyone', birthday: 'Birthday' };
const monthName = (m: string) => new Date(`${m}-01T00:00:00`).toLocaleString('en-US', { month: 'long', year: 'numeric' });

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipTxt, active && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function CalendarScreen({ navigation }: any) {
  const user = useAuth((s) => s.user);
  const isAdmin = useAuth((s) => s.isAdmin);
  const month = useMemo(() => new Date().toISOString().slice(0, 7), []);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(todayKey());
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try { setPlans(await PlansAPI.month(month)); } catch { /* keep */ } finally { setLoading(false); }
  }, [month]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const counts: Record<string, number> = {};
  const birthdays: Record<string, boolean> = {};
  for (const p of plans) {
    if (p.type === 'birthday') birthdays[p.date] = true;
    else counts[p.date] = (counts[p.date] || 0) + 1;
  }
  const dayPlans = plans.filter((p) => p.date === selected);
  const allowedVis: Visibility[] = isAdmin ? ['boys', 'girls', 'all'] : user?.group ? [user.group, 'all'] : ['all'];

  return (
    <Screen padded={false}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={false} onRefresh={load} tintColor={colors.silver} />}
      >
        <View style={styles.headerRow}>
          <SectionTitle>{monthName(month)}</SectionTitle>
          <Pressable onPress={() => setOpen(true)} style={styles.addBtn}>
            <Ionicons name="add" size={22} color={colors.white} />
          </Pressable>
        </View>

        {loading ? (
          <ActivityIndicator color={colors.red} style={{ marginTop: space.xl }} />
        ) : (
          <>
            <Card tile style={{ marginBottom: space.lg }}>
              <MonthCalendar month={month} counts={counts} birthdays={birthdays} selectedKey={selected} onSelect={setSelected} />
            </Card>

            <Text style={[type.h2, { marginBottom: space.md }]}>{selected}</Text>
            {dayPlans.length === 0 ? (
              <Text style={type.caption}>Nothing planned. Tap + to add a plan.</Text>
            ) : (
              <View style={{ gap: space.md }}>
                {dayPlans.map((p, i) => (
                  <Card
                    key={p._id}
                    tile
                    fill={cardRotation[i % cardRotation.length]}
                    onPress={p.auto ? undefined : () => navigation.navigate('PlanDetail', { planId: p._id })}
                  >
                    <View style={styles.tagRow}>
                      <Tag label={p.type === 'birthday' ? '🎂 Birthday' : (TYPES.find((t) => t.key === p.type)?.label || 'Plan')} />
                      {!p.auto && <Tag label={visLabel[p.visibility] || p.visibility} />}
                    </View>
                    <Text style={[type.h2, { marginTop: space.sm }]}>{p.title}</Text>
                    {p.time ? <Text style={type.body}>{p.time}</Text> : null}
                    {p.location?.name ? <Text style={type.caption}>📍 {p.location.name}</Text> : null}
                    {!p.auto && <Text style={[type.caption, { marginTop: space.xs }]}>Tap for details →</Text>}
                  </Card>
                ))}
              </View>
            )}
          </>
        )}
      </ScrollView>

      <CreatePlanModal
        visible={open}
        date={selected}
        allowedVis={allowedVis}
        onClose={() => setOpen(false)}
        onCreated={() => { setOpen(false); load(); }}
      />
    </Screen>
  );
}

function CreatePlanModal({
  visible, date, onClose, allowedVis, onCreated,
}: { visible: boolean; date: string; onClose: () => void; allowedVis: Visibility[]; onCreated: () => void }) {
  const [title, setTitle] = useState('');
  const [planType, setPlanType] = useState('meet');
  const [planDate, setPlanDate] = useState(date);
  const [time, setTime] = useState('');
  const [vis, setVis] = useState<Visibility>(allowedVis[0]);
  const [spots, setSpots] = useState<Spot[]>([]);
  const [homes, setHomes] = useState<Member[]>([]);
  const [loc, setLoc] = useState<{ kind: 'spot' | 'home' | 'text'; id?: string; text?: string }>({ kind: 'text', text: '' });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // keep date in sync with the selected calendar day when reopened
  React.useEffect(() => { if (visible) setPlanDate(date); }, [visible, date]);

  useFocusEffect(useCallback(() => {
    SpotsAPI.list().then(setSpots).catch(() => {});
    MembersAPI.list().then((m) => setHomes(m.filter((x) => x.homeLocation?.latitude != null))).catch(() => {});
  }, []));

  const submit = async () => {
    setErr(null);
    if (!title.trim()) { setErr('Give it a title'); return; }
    setSaving(true);
    try {
      await PlansAPI.create({
        title: title.trim(), type: planType, date: planDate, time, visibility: vis,
        spotId: loc.kind === 'spot' ? loc.id : null,
        homeOwnerId: loc.kind === 'home' ? loc.id : null,
        locationText: loc.kind === 'text' ? loc.text : undefined,
      });
      setTitle(''); setTime(''); setLoc({ kind: 'text', text: '' });
      onCreated();
    } catch (e: any) { setErr(e.message); } finally { setSaving(false); }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.modalWrap}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.sheet}>
          <View style={styles.sheetHandleRow}>
            <Text style={type.h1}>New plan</Text>
            <Pressable onPress={onClose}><Ionicons name="close" size={26} color={colors.inkMuted} /></Pressable>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <TextField label="Title" value={title} onChangeText={setTitle} placeholder="Drinks at the junction" />
            <Text style={styles.fieldLabel}>Type</Text>
            <View style={styles.chipRow}>
              {TYPES.map((t) => <Chip key={t.key} label={t.label} active={planType === t.key} onPress={() => setPlanType(t.key)} />)}
            </View>
            <View style={styles.row2}>
              <View style={{ flex: 1 }}><TextField label="Date" value={planDate} onChangeText={setPlanDate} placeholder="YYYY-MM-DD" /></View>
              <View style={{ flex: 1 }}><TextField label="Time" value={time} onChangeText={setTime} placeholder="20:00" /></View>
            </View>
            <Text style={styles.fieldLabel}>Who can see it</Text>
            <View style={styles.chipRow}>
              {allowedVis.map((v) => <Chip key={v} label={visLabel[v]} active={vis === v} onPress={() => setVis(v)} />)}
            </View>
            <Text style={styles.fieldLabel}>Location</Text>
            <View style={styles.chipRow}>
              {spots.map((s) => (
                <Chip key={s._id} label={`📍 ${s.name}`} active={loc.kind === 'spot' && loc.id === s._id} onPress={() => setLoc({ kind: 'spot', id: s._id })} />
              ))}
              {homes.map((h) => (
                <Chip key={h._id} label={`🏠 ${h.name}'s home`} active={loc.kind === 'home' && loc.id === h._id} onPress={() => setLoc({ kind: 'home', id: h._id })} />
              ))}
              <Chip label="✏️ Custom" active={loc.kind === 'text'} onPress={() => setLoc({ kind: 'text', text: loc.text || '' })} />
            </View>
            {loc.kind === 'text' && (
              <TextField value={loc.text} onChangeText={(t) => setLoc({ kind: 'text', text: t })} placeholder="Type a place" />
            )}
            {err ? <Text style={{ color: colors.redBright, fontFamily: 'Inter_500Medium', marginVertical: space.sm }}>{err}</Text> : null}
            <PrimaryButton title="Create plan" onPress={submit} loading={saving} style={{ marginTop: space.md, marginBottom: space.xl }} />
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: 110 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addBtn: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' },
  tagRow: { flexDirection: 'row', gap: space.sm },
  chip: { backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 8, borderWidth: 1, borderColor: colors.hairline },
  chipActive: { backgroundColor: colors.red, borderColor: colors.red },
  chipTxt: { color: colors.silver, fontFamily: 'Inter_500Medium', fontSize: 13 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md },
  fieldLabel: { ...type.caption, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: space.sm, marginLeft: space.xs },
  row2: { flexDirection: 'row', gap: space.md },
  modalWrap: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card, padding: space.xl, maxHeight: '90%', borderWidth: 1, borderColor: colors.hairline },
  sheetHandleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.lg },
});
