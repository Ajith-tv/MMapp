import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Alert } from 'react-native';
import { Screen, Avatar, ListRow, PrimaryButton, SectionTitle } from '../components';
import { useAuth } from '../store/auth';
import { sendLocalTest, registerPushDetailed } from '../notifications/push';
import { isAutoCheckinEnabled, enableAutoCheckin, disableAutoCheckin, getCurrentCoords } from '../tasks/geofence';
import { MembersAPI } from '../api/endpoints';
import { colors, type, space } from '../theme';

export function ProfileScreen({ navigation }: any) {
  const user = useAuth((s) => s.user);
  const isAdmin = useAuth((s) => s.isAdmin);
  const logout = useAuth((s) => s.logout);
  const refreshMe = useAuth((s) => s.refreshMe);

  const isBoysSide = isAdmin || user?.group === 'boys';
  const [autoCheckin, setAutoCheckin] = useState(false);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    isAutoCheckinEnabled().then(setAutoCheckin);
  }, []);

  const setHome = async () => {
    const c = await getCurrentCoords();
    if (!c) { Alert.alert('Home location', 'Location permission needed.'); return; }
    try {
      await MembersAPI.updateMe({ homeLocation: { name: 'Home', latitude: c.latitude, longitude: c.longitude } });
      await refreshMe();
      Alert.alert('Home set ✓', 'Your home can now be picked as a plan location.');
    } catch (e: any) {
      Alert.alert('Home location', e.message);
    }
  };

  const enablePush = async () => {
    const res = await registerPushDetailed();
    if (res.ok) {
      Alert.alert('Notifications enabled ✓', `This device is registered.\n\nToken:\n${res.token}`);
    } else {
      Alert.alert('Push not enabled', res.reason || 'Unknown error');
    }
  };

  const toggleAutoCheckin = async (value: boolean) => {
    setToggling(true);
    try {
      if (value) {
        const res = await enableAutoCheckin();
        if (res.ok) setAutoCheckin(true);
        else Alert.alert('Auto check-in', res.reason || 'Could not enable');
      } else {
        await disableAutoCheckin();
        setAutoCheckin(false);
      }
    } finally {
      setToggling(false);
    }
  };

  return (
    <Screen padded={false}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.head}>
          <Avatar name={user?.name} uri={user?.avatarUrl} size={84} />
          <Text style={[type.h1, { marginTop: space.md }]}>{user?.name}</Text>
          <Text style={type.caption}>{user?.email}</Text>
          <View style={styles.roleChip}>
            <Text style={[type.caption, { color: colors.silver, textTransform: 'uppercase', letterSpacing: 1 }]}>
              {user?.group ? user.group : user?.role}{isAdmin ? ' · admin' : ''}
            </Text>
          </View>
        </View>

        <SectionTitle>Account</SectionTitle>
        {isBoysSide && (
          <ListRow
            icon="location-outline"
            title="Auto check-in (GPS)"
            subtitle="Mark me 'at the spot' automatically"
            right={
              <Switch
                value={autoCheckin}
                onValueChange={toggleAutoCheckin}
                disabled={toggling}
                trackColor={{ true: colors.red, false: colors.surfaceAlt }}
                thumbColor={colors.white}
              />
            }
          />
        )}
        <ListRow icon="home-outline" title="Set my home location" subtitle={user?.homeLocation?.latitude != null ? 'Home is set · tap to update' : 'Use as a plan location'} onPress={setHome} />
        <ListRow icon="notifications" title="Enable notifications" subtitle="Register this device for push" onPress={enablePush} />
        <ListRow icon="notifications-outline" title="Test notification" subtitle="Fire a local test alert" onPress={() => sendLocalTest()} />

        {isAdmin && (
          <>
            <SectionTitle>Admin</SectionTitle>
            <ListRow icon="shield-outline" title="Admin panel" subtitle="Approvals, groups, spots" onPress={() => navigation.navigate('Admin')} />
          </>
        )}

        <PrimaryButton title="Log out" variant="secondary" onPress={logout} style={{ marginTop: space.xxl }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: space.xl, paddingTop: space.lg, paddingBottom: 110 },
  head: { alignItems: 'center', marginBottom: space.lg },
  roleChip: {
    marginTop: space.sm, paddingHorizontal: space.md, paddingVertical: 4,
    borderRadius: 999, borderWidth: 1, borderColor: colors.hairline, backgroundColor: colors.surfaceAlt,
  },
});
