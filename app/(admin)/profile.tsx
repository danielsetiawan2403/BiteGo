import React from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Database, LogOut, MapPin, ShieldCheck } from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store/useAuthStore';

export default function AdminProfileScreen() {
  const router = useRouter();
  const { profile, signOut } = useAuthStore();

  const handleLogout = () => {
    Alert.alert('Keluar dari Panel Admin', 'Anda yakin ingin keluar?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topGroup}>
          <View style={[styles.heroCard, Shadows.floating]}>
            <View style={styles.avatar}>
              <ShieldCheck size={26} color={Colors.espressoBrown} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <View style={styles.nameRow}>
                <Text style={styles.name}>{profile?.nama || 'Admin BiteGo'}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Admin</Text>
                </View>
              </View>
              <Text style={styles.email}>{profile?.email || 'admin@bitego.id'}</Text>
            </View>
          </View>

          <View style={[styles.infoCard, Shadows.card]}>
            <View style={styles.infoRow}>
              <Database size={18} color={Colors.burntTangerine} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>Backend Spatial Database</Text>
                <Text style={styles.infoSub}>
                  Supabase PostgreSQL 17 + PostGIS (GEOGRAPHY POINT 4326) · RBAC RLS Aktif
                </Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.infoRow}>
              <MapPin size={18} color={Colors.mutedSage} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoTitle}>Wilayah Studi Kasus</Text>
                <Text style={styles.infoSub}>
                  Universitas Langlangbuana (Jl. Karapitan No. 116, Bandung) · Radius 1–5 km
                </Text>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity activeOpacity={0.85} onPress={handleLogout} style={styles.logoutBtn}>
          <LogOut size={18} color={Colors.brickRed} />
          <Text style={styles.logoutText}>Keluar Akun Admin</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: Spacing.lg,
    gap: 24,
  },
  topGroup: {
    gap: 16,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.espressoBrown,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Colors.softApricot,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.pureWhite,
  },
  badge: {
    backgroundColor: Colors.burntTangerine,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  badgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.pureWhite,
  },
  email: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.warmSand,
  },
  infoCard: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: Spacing.lg,
    gap: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  infoSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.warmTaupe,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.warmSand,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.brickRed,
  },
  logoutText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.brickRed,
  },
});
