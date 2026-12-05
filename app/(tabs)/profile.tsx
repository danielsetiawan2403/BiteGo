import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Crosshair,
  LogOut,
  MapPin,
  Wifi,
  WifiOff,
} from 'lucide-react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store/useAuthStore';
import { useLocationStore } from '../../src/store/useLocationStore';
import { useNetworkStore } from '../../src/store/useNetworkStore';

export default function CustomerProfileScreen() {
  const router = useRouter();
  const { profile, signOut } = useAuthStore();
  const { coords, address, useCampusDemoMode, toggleCampusDemoMode } = useLocationStore();
  const { isOnline, cachedRestaurantCount } = useNetworkStore();

  const initials = (profile?.nama || 'DS')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = () => {
    Alert.alert('Keluar Akun', 'Anda yakin ingin keluar dari BiteGo?', [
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
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topGroup}>
          {/* Espresso Brown Topographic Profile Header Card */}
          <View style={[styles.heroCard, Shadows.floating]}>
            <Svg
              viewBox="0 0 360 150"
              style={StyleSheet.absoluteFill}
              preserveAspectRatio="xMidYMid slice"
            >
              <Path
                d="M-20 120 C45 90, 105 130, 170 98 C235 66, 290 108, 380 78"
                stroke="#EAE0D5"
                strokeWidth={1.2}
                strokeOpacity={0.15}
                fill="none"
              />
              <Path
                d="M-20 88 C60 62, 115 100, 185 68 C250 36, 300 76, 380 48"
                stroke="#EAE0D5"
                strokeWidth={1.2}
                strokeOpacity={0.15}
                fill="none"
              />
              <Circle
                cx={305}
                cy={44}
                r={22}
                stroke="#EAE0D5"
                strokeWidth={1}
                strokeOpacity={0.15}
                fill="none"
              />
              <Circle
                cx={305}
                cy={44}
                r={38}
                stroke="#EAE0D5"
                strokeWidth={0.9}
                strokeOpacity={0.12}
                fill="none"
              />
            </Svg>

            <View style={styles.heroRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </View>
              <View style={styles.heroMeta}>
                <View style={styles.nameRow}>
                  <Text style={styles.nameText} numberOfLines={1}>
                    {profile?.nama || 'Pelanggan BiteGo'}
                  </Text>
                  <View style={styles.rolePill}>
                    <Text style={styles.roleText}>Pelanggan</Text>
                  </View>
                </View>
                <Text style={styles.emailText} numberOfLines={1}>
                  {profile?.email || '-'} {profile?.no_hp ? `· ${profile.no_hp}` : ''}
                </Text>
              </View>
            </View>
          </View>

          {/* Settings Group */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Lokasi GIS & Aplikasi</Text>

            <View style={[styles.settingsCard, Shadows.card]}>
              {/* Row 1: Mode GPS Kampus UNLA */}
              <View style={styles.settingRow}>
                <View style={styles.rowLeft}>
                  <View style={[styles.iconCircle, { backgroundColor: Colors.mutedSageTint }]}>
                    <Crosshair size={18} color={Colors.mutedSage} />
                  </View>
                  <View style={styles.rowTextWrap}>
                    <Text style={styles.rowTitle}>Mode GPS Kampus UNLA</Text>
                    <Text style={styles.rowSub}>
                      {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
                    </Text>
                  </View>
                </View>
                <Switch
                  value={useCampusDemoMode}
                  onValueChange={(val) => toggleCampusDemoMode(val)}
                  trackColor={{ false: Colors.warmSand, true: Colors.mutedSage }}
                  thumbColor={Colors.pureWhite}
                />
              </View>

              <View style={styles.rowDivider} />

              {/* Row 2: Alamat Tersimpan */}
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/(tabs)/map')}
                style={styles.settingRow}
              >
                <View style={styles.rowLeft}>
                  <View style={styles.iconCircle}>
                    <MapPin size={18} color={Colors.warmCocoa} />
                  </View>
                  <View style={styles.rowTextWrap}>
                    <Text style={styles.rowTitle}>Alamat Pengantaran Tersimpan</Text>
                    <Text style={styles.rowSub} numberOfLines={1}>
                      {address}
                    </Text>
                  </View>
                </View>
                <ArrowRight size={18} color={Colors.warmCocoa} />
              </TouchableOpacity>

              <View style={styles.rowDivider} />

              {/* Row 3: Status Koneksi & Cache Offline */}
              <View style={styles.settingRow}>
                <View style={styles.rowLeft}>
                  <View style={styles.iconCircle}>
                    {isOnline ? (
                      <Wifi size={18} color={Colors.warmCocoa} />
                    ) : (
                      <WifiOff size={18} color={Colors.brickRed} />
                    )}
                  </View>
                  <View style={styles.rowTextWrap}>
                    <Text style={styles.rowTitle}>Status Koneksi & Cache Offline</Text>
                    <View style={styles.statusPill}>
                      <View
                        style={[
                          styles.statusDot,
                          !isOnline && { backgroundColor: Colors.brickRed },
                        ]}
                      />
                      <Text
                        style={[
                          styles.statusPillText,
                          !isOnline && { color: Colors.brickRed },
                        ]}
                      >
                        {isOnline ? 'Online' : 'Offline'} · {cachedRestaurantCount || 20} resto
                        tersimpan
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Logout CTA */}
        <TouchableOpacity activeOpacity={0.85} onPress={handleLogout} style={styles.logoutBtn}>
          <LogOut size={18} color={Colors.brickRed} />
          <Text style={styles.logoutText}>Keluar Akun</Text>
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
    gap: 22,
  },
  heroCard: {
    backgroundColor: Colors.espressoBrown,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    overflow: 'hidden',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.softApricot,
    borderWidth: 2,
    borderColor: Colors.warmSand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.espressoBrown,
  },
  heroMeta: {
    flex: 1,
    gap: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  nameText: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.pureWhite,
  },
  rolePill: {
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  roleText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.burntTangerineDeep,
  },
  emailText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmSand,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
    paddingHorizontal: 4,
  },
  settingsCard: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    gap: 12,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.warmAlabaster,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTextWrap: {
    flex: 1,
    gap: 3,
  },
  rowTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  rowSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  rowDivider: {
    height: 1,
    backgroundColor: Colors.warmSand,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
    marginTop: 2,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.mutedSage,
  },
  statusPillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.mutedSage,
    fontVariant: ['tabular-nums'],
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
