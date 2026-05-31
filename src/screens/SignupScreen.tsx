import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Screen, BrandLogo, TextField, PrimaryButton } from '../components';
import { useAuth } from '../store/auth';
import { WaitingScreen } from './WaitingScreen';
import { colors, type, space } from '../theme';

export function SignupScreen({ navigation }: any) {
  const signup = useAuth((s) => s.signup);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);

  const set = (k: string) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const onSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await signup({ ...form, email: form.email.trim() });
      // pending=true means either: just submitted, or email already registered+pending
      setWaiting(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (waiting) {
    return <WaitingScreen onBack={() => navigation.goBack()} />;
  }

  return (
    <Screen scroll>
      <View style={styles.logo}>
        <BrandLogo size="md" />
      </View>
      <Text style={[type.h1, { marginBottom: space.lg }]}>Request to join</Text>

      <TextField label="Name" value={form.name} onChangeText={set('name')} placeholder="Your name" />
      <TextField label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" placeholder="you@email.com" />
      <TextField label="Phone (optional)" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" placeholder="" />
      <TextField label="Password" value={form.password} onChangeText={set('password')} secureTextEntry placeholder="••••••••" />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <PrimaryButton title="Send request" onPress={onSubmit} loading={loading} style={{ marginTop: space.sm }} />
      <Pressable onPress={() => navigation.goBack()} style={styles.linkWrap}>
        <Text style={type.caption}>Already approved? <Text style={{ color: colors.redBright }}>Log in</Text></Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { alignItems: 'center', marginVertical: space.lg },
  error: { color: colors.redBright, fontFamily: 'Inter_500Medium', marginBottom: space.sm, textAlign: 'center' },
  linkWrap: { marginTop: space.xl, alignItems: 'center' },
});
