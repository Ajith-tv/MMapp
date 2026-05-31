import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer, DarkTheme, createNavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../store/auth';
import { LoginScreen } from '../screens/LoginScreen';
import { SignupScreen } from '../screens/SignupScreen';
import { MainTabs } from './MainTabs';
import { AdminScreen } from '../screens/AdminScreen';
import { PlanDetailScreen } from '../screens/PlanDetailScreen';
import { colors } from '../theme';

const Stack = createNativeStackNavigator();

// Lets non-component code (notification taps) navigate.
export const navigationRef = createNavigationContainerRef();

/** Route a tapped notification to the relevant screen based on its data.type. */
export function routeFromNotification(data: any) {
  if (!navigationRef.isReady() || !data?.type) return;
  const nav = navigationRef as any;
  switch (data.type) {
    case 'chat':
      nav.navigate('Tabs', { screen: 'Chat' });
      break;
    case 'plan':
      nav.navigate('Tabs', { screen: 'Calendar' });
      break;
    case 'signup':
      nav.navigate('Admin');
      break;
    case 'arrived':
    case 'not_coming':
    default:
      nav.navigate('Tabs', { screen: 'Home' });
  }
}

const navTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, primary: colors.red },
};

export function RootNavigator() {
  const token = useAuth((s) => s.token);
  const booting = useAuth((s) => s.booting);

  if (booting) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.red} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef} theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        {token ? (
          <>
            <Stack.Screen name="Tabs" component={MainTabs} />
            <Stack.Screen
              name="Admin"
              component={AdminScreen}
              options={{ headerShown: true, title: 'Admin', headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.ink }}
            />
            <Stack.Screen
              name="PlanDetail"
              component={PlanDetailScreen}
              options={{ headerShown: true, title: 'Plan', headerStyle: { backgroundColor: colors.bg }, headerTintColor: colors.ink }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
