import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { BottomNav } from '../components/BottomNav';
import { HomeScreen } from '../screens/HomeScreen';
import { CalendarScreen } from '../screens/CalendarScreen';
import { RollCallScreen } from '../screens/RollCallScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useAuth } from '../store/auth';

const Tab = createBottomTabNavigator();

export function MainTabs() {
  const isAdmin = useAuth((s) => s.isAdmin);
  const group = useAuth((s) => s.user?.group);
  const isBoysSide = isAdmin || group === 'boys';

  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <BottomNav {...props} />}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      {/* Roll-call history is a daily-spot (boys) thing */}
      {isBoysSide && <Tab.Screen name="RollCall" component={RollCallScreen} />}
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
