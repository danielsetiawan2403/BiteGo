import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../src/constants/theme';
import { useAuthStore } from '../src/store/useAuthStore';
import { useLocationStore } from '../src/store/useLocationStore';
import { useNetworkStore } from '../src/store/useNetworkStore';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  const initializeAuth = useAuthStore((s) => s.initialize);
  const authInitialized = useAuthStore((s) => s.initialized);
  const fetchCurrentGps = useLocationStore((s) => s.fetchCurrentGps);
  const initNetworkListener = useNetworkStore((s) => s.initNetworkListener);

  useEffect(() => {
    initializeAuth();
    fetchCurrentGps();
    const unsub = initNetworkListener();
    return unsub;
  }, [initializeAuth, fetchCurrentGps, initNetworkListener]);

  useEffect(() => {
    if (fontsLoaded && authInitialized) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, authInitialized]);

  if (!fontsLoaded || !authInitialized) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={Colors.burntTangerine} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.warmAlabaster },
          animation: 'slide_from_right',
        }}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
