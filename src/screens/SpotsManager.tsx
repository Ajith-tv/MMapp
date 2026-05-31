import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, TextField, PrimaryButton } from '../components';
import { SpotsAPI, Spot } from '../api/endpoints';
import { getCurrentCoords } from '../tasks/geofence';
import { colors, type, space, radius } from '../theme';

export function SpotsManager() {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [name, setName] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [radiusM, setRadiusM] = useState('80');
  const [isDefault, setIsDefault] = useState(false);
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = () => SpotsAPI.list().then(setSpots).catch(() => {});
  useEffect(() => { load(); }, []);

  const useMyLocation = async () => {
    setLoadingLoc(true);
    setMsg(null);
    try {
      const c = await getCurrentCoords();
      if (!c) { setMsg('Location permission needed'); return; }
      setLat(c.latitude.toFixed(6));
      setLng(c.longitude.toFixed(6));
    } finally {
      setLoadingLoc(false);
    }
  };

  const add = async () => {
    setMsg(null);
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    if (!name.trim()) { setMsg('Give the spot a name'); return; }
    if (Number.isNaN(latitude) || Number.isNaN(longitude)) { setMsg('Enter valid coordinates or use my location'); return; }
    setSaving(true);
    try {
      await SpotsAPI.create({ name: name.trim(), latitude, longitude, radiusMeters: parseInt(radiusM, 10) || 80, isDefault });
      setName(''); setLat(''); setLng(''); setRadiusM('80'); setIsDefault(false);
      setMsg('Spot added ✓');
      await load();
    } catch (e: any) { setMsg(e.message); } finally { setSaving(false); }
  };

  const makeDefault = async (id: string) => { await SpotsAPI.setDefault(id); await load(); };
  const remove = async (id: string) => { await SpotsAPI.remove(id); await load(); };

  return (
    <View>
      {spots.map((s) => (
        <Card key={s._id} tile style={{ marginBottom: space.sm }}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={type.title}>{s.name} {s.isDefault ? '⭐' : ''}</Text>
              <Text style={type.caption}>{s.latitude.toFixed(4)}, {s.longitude.toFixed(4)} · {s.radiusMeters}m</Text>
            </View>
            {!s.isDefault && (
              <Pressable onPress={() => makeDefault(s._id)} style={styles.chip}>
                <Text style={styles.chipTxt}>Set default</Text>
              </Pressable>
            )}
            <Pressable onPress={() => remove(s._id)} style={{ padding: space.sm }}>
              <Ionicons name="trash-outline" size={20} color={colors.notComing} />
            </Pressable>
          </View>
        </Card>
      ))}

      <Card tile>
        <Text style={[type.h2, { marginBottom: space.md }]}>Add a spot</Text>
        <TextField label="Name" value={name} onChangeText={setName} placeholder="e.g. The Junction, Beach, X's home" />
        <View style={styles.row2}>
          <View style={{ flex: 1 }}><TextField label="Latitude" value={lat} onChangeText={setLat} keyboardType="numbers-and-punctuation" /></View>
          <View style={{ flex: 1 }}><TextField label="Longitude" value={lng} onChangeText={setLng} keyboardType="numbers-and-punctuation" /></View>
        </View>
        <TextField label="Radius (m)" value={radiusM} onChangeText={setRadiusM} keyboardType="number-pad" />
        <Pressable onPress={() => setIsDefault((v) => !v)} style={styles.checkRow}>
          <Ionicons name={isDefault ? 'checkbox' : 'square-outline'} size={22} color={isDefault ? colors.red : colors.inkMuted} />
          <Text style={[type.body, { marginLeft: space.sm }]}>Make this the default (daily) spot</Text>
        </Pressable>
        <PrimaryButton title="📍 Use my current location" variant="secondary" loading={loadingLoc} onPress={useMyLocation} />
        <PrimaryButton title="Add spot" onPress={add} loading={saving} style={{ marginTop: space.md }} />
        {msg ? <Text style={[type.caption, { marginTop: space.sm, color: colors.silver }]}>{msg}</Text> : null}
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  row2: { flexDirection: 'row', gap: space.md },
  chip: { backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: 6, borderWidth: 1, borderColor: colors.hairline },
  chipTxt: { color: colors.silver, fontFamily: 'Inter_500Medium', fontSize: 12 },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: space.md },
});
