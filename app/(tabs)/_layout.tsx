import React from 'react';
import { Tabs, Redirect } from 'expo-router';
import { Home, MapPin, ReceiptText, User } from 'lucide-react-native';
import { Colors, Fonts } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store/useAuthStore';

export default function CustomerTabsLayout() {
  const session = useAuthStore((s) => s.session);
  const profile = useAuthStore((s) => s.profile);

  if (!session) {
    return <Redirect href="/(auth)/login" />;
  }

  if (profile?.role === 'admin') {
    return <Redirect href="/(admin)/stats" />;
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
        name="index"
        options={{
          title: 'Beranda',
          tabBarIcon: ({ color, size }) => <Home size={size - 2} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          title: 'Peta GIS',
          tabBarIcon: ({ color, size }) => <MapPin size={size - 2} color={color} strokeWidth={2} />,
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Pesanan',
          tabBarIcon: ({ color, size }) => (
            <ReceiptText size={size - 2} color={color} strokeWidth={2} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profil',
          tabBarIcon: ({ color, size }) => <User size={size - 2} color={color} strokeWidth={2} />,
        }}
      />
    </Tabs>
  );
}
