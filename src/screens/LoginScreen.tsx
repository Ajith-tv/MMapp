import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Pressable } from 'react-native';
import { Screen, BrandLogo, TextField, PrimaryButton } from '../components';
import { useAuth } from '../store/auth';
import { WaitingScreen } from './WaitingScreen';
import { colors, type, space } from '../theme';

// Server sends this exact message for pending accounts.
const PENDING_MSG = 'Your account is waiting for admin approval.';

export function LoginScreen({ navigation }: any) {
  const login = useAuth((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);

  const onLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (e: any) {
      if (e.message === PENDING_MSG) {
        setWaiting(true);
      } else {
        setError(e.message);
      }
    } finally {
      setLoading(false);
    }
  };

  if (waiting) {
    return <WaitingScreen onBack={() => setWaiting(false)} variant="login" />;
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <View style={styles.logo}>
          <BrandLogo size="lg" />
        </View>
        <Text style={[type.caption, styles.tag]}>Roll call for the gang</Text>

        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="you@email.com"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="••••••••"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <PrimaryButton title="Enter" onPress={onLogin} loading={loading} style={{ marginTop: space.sm }} />

        <Pressable onPress={() => navigation.navigate('Signup')} style={styles.linkWrap}>
          <Text style={type.caption}>
            New here? <Text style={{ color: colors.redBright }}>Request to join</Text>
          </Text>
        </Pressable>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: 'center' },
  logo: { alignItems: 'center', marginBottom: space.sm },
  tag: { textAlign: 'center', marginBottom: space.xxl, letterSpacing: 1, textTransform: 'uppercase' },
  error: { color: colors.redBright, fontFamily: 'Inter_500Medium', marginBottom: space.sm, textAlign: 'center' },
  linkWrap: { marginTop: space.xl, alignItems: 'center' },
});
