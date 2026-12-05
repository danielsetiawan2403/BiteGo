import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from 'expo-router';
import {
  Banknote,
  Route,
  Star,
  Store,
  UtensilsCrossed,
} from 'lucide-react-native';
import { CategoryColors, Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { fetchAdminStats } from '../../src/services/dataService';
import { formatDistanceKm, formatRupiah } from '../../src/lib/gis';
import type { AdminDashboardStats } from '../../src/types/database';

export default function AdminStatsScreen() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const data = await fetchAdminStats();
      setStats(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  const maxCatTotal = Math.max(1, ...(stats?.by_category.map((c) => c.total) || [1]));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.adminBadge}>
            <Text style={styles.adminBadgeText}>Admin Panel</Text>
          </View>
          <Text style={styles.headerTitle}>Dashboard Statistik</Text>
        </View>
        <View style={styles.areaBadge}>
          <Text style={styles.areaBadgeText}>UNLA · 5 km</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadStats(true)}
            tintColor={Colors.burntTangerine}
            colors={[Colors.burntTangerine]}
          />
        }
      >
        {loading || !stats ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={Colors.burntTangerine} />
            <Text style={styles.loadingText}>Menghitung agregasi spasial PostGIS...</Text>
          </View>
        ) : (
          <>
            {/* 2x2 KPI Summary Grid */}
            <View style={styles.kpiGrid}>
              <View style={[styles.kpiCard, Shadows.card]}>
                <View style={styles.kpiTop}>
                  <Text style={styles.kpiLabel}>Total Restoran</Text>
                  <View style={[styles.kpiIcon, { backgroundColor: Colors.softApricot }]}>
                    <Store size={17} color={Colors.burntTangerine} />
                  </View>
                </View>
                <Text style={styles.kpiValue}>{stats.total_restaurants}</Text>
                <Text style={styles.kpiSub}>
                  {stats.open_restaurants} buka · Terverifikasi GIS
                </Text>
              </View>

              <View style={[styles.kpiCard, Shadows.card]}>
                <View style={styles.kpiTop}>
                  <Text style={styles.kpiLabel}>Total Menu</Text>
                  <View style={[styles.kpiIcon, { backgroundColor: Colors.warmAlabaster }]}>
                    <UtensilsCrossed size={17} color={Colors.warmCocoa} />
                  </View>
                </View>
                <Text style={styles.kpiValue}>{stats.total_foods}</Text>
                <Text style={styles.kpiSub}>{stats.by_category.length} Kategori Kuliner</Text>
              </View>

              <View style={[styles.kpiCard, Shadows.card]}>
                <View style={styles.kpiTop}>
                  <Text style={styles.kpiLabel}>Total Transaksi</Text>
                  <View style={[styles.kpiIcon, { backgroundColor: Colors.mutedSageTint }]}>
                    <Banknote size={17} color={Colors.mutedSage} />
                  </View>
                </View>
                <Text style={styles.kpiValue}>{stats.total_orders}</Text>
                <Text style={[styles.kpiSub, { color: Colors.mutedSage }]}>
                  Omzet {formatRupiah(stats.total_revenue)}
                </Text>
              </View>

              <View style={[styles.kpiCard, Shadows.card]}>
                <View style={styles.kpiTop}>
                  <Text style={styles.kpiLabel}>Rata-rata Jarak</Text>
                  <View style={[styles.kpiIcon, { backgroundColor: Colors.warmAlabaster }]}>
                    <Route size={17} color={Colors.espressoBrown} />
                  </View>
                </View>
                <Text style={styles.kpiValue}>{formatDistanceKm(stats.avg_distance_km)}</Text>
                <Text style={styles.kpiSub}>Rute OSRM ({stats.active_orders} aktif)</Text>
              </View>
            </View>

            {/* Card: Persebaran Restoran per Kategori */}
            <View style={[styles.card, Shadows.card]}>
              <Text style={styles.cardTitle}>Persebaran Restoran per Kategori</Text>
              <View style={styles.barList}>
                {stats.by_category.map((cat) => {
                  const pct = Math.round((cat.total / maxCatTotal) * 100);
                  const barColor = CategoryColors[cat.kategori] || Colors.burntTangerine;
                  return (
                    <View key={cat.kategori} style={styles.barItem}>
                      <View style={styles.barHeader}>
                        <Text style={styles.barLabel}>{cat.kategori}</Text>
                        <Text style={styles.barCount}>{cat.total}</Text>
                      </View>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            { width: `${pct}%`, backgroundColor: barColor },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Card: Sebaran Zona Radius dari UNLA */}
            <View style={[styles.card, Shadows.card]}>
              <Text style={styles.cardTitle}>Sebaran Zona Radius dari Kampus UNLA</Text>
              <View style={styles.zoneGrid}>
                {stats.by_radius_zone.map((z) => (
                  <View key={z.zone} style={styles.zonePill}>
                    <Text style={styles.zoneCount}>{z.total}</Text>
                    <Text style={styles.zoneLabel}>{z.zone}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Card: Restoran Terpopuler */}
            <View style={[styles.card, Shadows.card]}>
              <Text style={styles.cardTitle}>Restoran Terpopuler</Text>
              <View style={styles.topList}>
                {stats.top_restaurants.map((r, idx) => (
                  <View
                    key={r.restaurant_id}
                    style={[styles.topRow, idx > 0 && styles.topRowBorder]}
                  >
                    <View style={styles.rankBadge}>
                      <Text style={styles.rankText}>#{idx + 1}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.topName} numberOfLines={1}>
                        {r.nama}
                      </Text>
                      <Text style={styles.topMeta}>
                        {r.kategori} · {r.total_orders} pesanan · {formatRupiah(r.total_revenue)}
                      </Text>
                    </View>
                    <View style={styles.topRating}>
                      <Star size={12} color={Colors.warmAmber} fill={Colors.warmAmber} />
                      <Text style={styles.topRatingText}>{Number(r.rating).toFixed(1)}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.warmSand,
  },
  headerLeft: {
    gap: 4,
  },
  adminBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.espressoBrown,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  adminBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 10,
    color: Colors.pureWhite,
  },
  headerTitle: {
    fontFamily: Fonts.bold,
    fontSize: 19,
    color: Colors.espressoBrown,
  },
  areaBadge: {
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  areaBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: 32,
    gap: 14,
  },
  loadingBox: {
    paddingVertical: 60,
    alignItems: 'center',
    gap: 10,
  },
  loadingText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.warmTaupe,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  kpiCard: {
    width: '48%',
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: 14,
    gap: 6,
  },
  kpiTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kpiLabel: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  kpiIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  kpiSub: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  card: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: Spacing.lg,
    gap: 14,
  },
  cardTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
  },
  barList: {
    gap: 10,
  },
  barItem: {
    gap: 4,
  },
  barHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  barLabel: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  barCount: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  barTrack: {
    height: 10,
    borderRadius: Radius.full,
    backgroundColor: Colors.warmAlabaster,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: Radius.full,
  },
  zoneGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  zonePill: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 2,
  },
  zoneCount: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.burntTangerineDeep,
    fontVariant: ['tabular-nums'],
  },
  zoneLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.espressoBrown,
  },
  topList: {
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topRowBorder: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.warmSand,
  },
  rankBadge: {
    width: 30,
    height: 30,
    borderRadius: Radius.full,
    backgroundColor: Colors.softApricot,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
  },
  topName: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  topMeta: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  topRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  topRatingText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
});
