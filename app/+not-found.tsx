import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors, Fonts, Radius, Spacing } from '../src/constants/theme';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Halaman Tidak Ditemukan</Text>
      <Text style={styles.sub}>Rute yang dituju tidak tersedia di aplikasi BiteGo.</Text>
      <TouchableOpacity onPress={() => router.replace('/')} style={styles.btn}>
        <Text style={styles.btnText}>Kembali ke Beranda</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
    gap: Spacing.md,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.espressoBrown,
  },
  sub: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.warmTaupe,
    textAlign: 'center',
  },
  btn: {
    marginTop: Spacing.sm,
    backgroundColor: Colors.burntTangerine,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
  },
  btnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.pureWhite,
  },
});
