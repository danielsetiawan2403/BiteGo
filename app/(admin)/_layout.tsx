import React from 'react';
import { Tabs, Redirect } from 'expo-router';
import { BarChart3, Store, ClipboardList, UserCheck } from 'lucide-react-native';
import { Colors, Fonts } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store/useAuthStore';

export default function AdminTabsLayout() {
  const session = useAuthStore((s) => s.session);
  const profile = useAuthStore((s) => s.profile);

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  if (profile && profile.role !== 'admin') {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.burntTangerine,
        tabBarInactiveTintColor: Colors.warmTaupe,
        tabBarStyle: {
          backgroundColor: Colors.pureWhite,
          borderTopWidth: 1,
          borderTopColor: Colors.warmSand,
          height: 66,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontFamily: Fonts.semiBold,
          fontSize: 11,
        },
      }}
    >
      <Tabs.Screen
        name="stats"
        options={{
          title: 'Statistik',
          tabBarIcon: ({ color, size }) => (
            <BarChart3 size={size - 2} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="restaurants"
        options={{
          title: 'Restoran',
          tabBarIcon: ({ color, size }) => <Store size={size - 2} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Pesanan',
          tabBarIcon: ({ color, size }) => (
            <ClipboardList size={size - 2} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => (
            <UserCheck size={size - 2} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="restaurant-form"
        options={{
          href: null,
          tabBarStyle: { display: 'none' },
        }}
      />
    </Tabs>
  );
}
