import React from 'react';
import { Stack, Redirect } from 'expo-router';
import { Colors } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store/useAuthStore';

export default function AuthLayout() {
  const session = useAuthStore((s) => s.session);
  const profile = useAuthStore((s) => s.profile);

  if (session && profile) {
    return <Redirect href={profile.role === 'admin' ? '/(admin)/stats' : '/(tabs)'} />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: Colors.warmAlabaster },
      }}
    />
  );
}
