import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Compass,
  MapPin,
  RefreshCw,
  Search,
  Star,
} from 'lucide-react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import {
  CATEGORIES,
  Colors,
  Fonts,
  RADIUS_OPTIONS,
  Radius,
  Shadows,
  Spacing,
} from '../../src/constants/theme';
import { OfflineBanner } from '../../src/components/OfflineBanner';
import { FloatingCartBar } from '../../src/components/FloatingCartBar';
import { useLocationStore } from '../../src/store/useLocationStore';
import { fetchNearbyRestaurants } from '../../src/services/dataService';
import { estimateTotalEtaMinutes, formatDistanceKm } from '../../src/lib/gis';
import type { Restaurant } from '../../src/types/database';

export default function HomeScreen() {
  const router = useRouter();
  const { coords, address, loadingGps, fetchCurrentGps } = useLocationStore();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [radiusKm, setRadiusKm] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<'distance' | 'rating'>('distance');

  const toggleRadius = (r: number) => {
    setRadiusKm((prev) => (prev === r ? null : r));
  };

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const list = await fetchNearbyRestaurants({
          coords,
          radiusKm,
          kategori: selectedCategory,
        });
        setRestaurants(list);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [coords, radiusKm, selectedCategory]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = q
      ? restaurants.filter(
          (r) =>
            r.nama.toLowerCase().includes(q) ||
            r.kategori.toLowerCase().includes(q) ||
            r.alamat.toLowerCase().includes(q)
        )
      : restaurants;

    return [...base].sort((a, b) => {
      if (sortBy === 'rating') {
        return Number(b.rating) - Number(a.rating);
      }
      return (a.distance_km ?? 99) - (b.distance_km ?? 99);
    });
  }, [restaurants, searchQuery, sortBy]);

  const recommended = useMemo(() => {
    return [...restaurants]
      .sort((a, b) => (b.recommendation_score ?? 0) - (a.recommendation_score ?? 0))
      .slice(0, 6);
  }, [restaurants]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Sticky Header Lokasi GPS */}
      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => fetchCurrentGps()}
          style={styles.locBtn}
        >
          <View style={styles.locIconCircle}>
            {loadingGps ? (
              <ActivityIndicator size="small" color={Colors.burntTangerine} />
            ) : (
              <MapPin size={18} color={Colors.burntTangerine} />
            )}
          </View>
          <View style={styles.locTextWrap}>
            <Text style={styles.locLabel}>Lokasi Anda (GPS)</Text>
            <Text style={styles.locAddress} numberOfLines={1}>
              {address} ▾
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => router.push('/(tabs)/map')}
          style={styles.radiusBadge}
        >
          <Text style={styles.radiusBadgeText}>
            {radiusKm ? `Radius ${radiusKm} km` : 'Semua Resto'}
          </Text>
        </TouchableOpacity>
      </View>

      <OfflineBanner />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor={Colors.burntTangerine}
            colors={[Colors.burntTangerine]}
          />
        }
      >
        {/* Search Bar */}
        <View style={[styles.searchBox, Shadows.card]}>
          <Search size={19} color={Colors.warmCocoa} />
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Cari makanan atau restoran sekitar UNLA..."
            placeholderTextColor={Colors.warmTaupe}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearText}>Hapus</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Hero GIS Card (Espresso Brown with Topographic Lines) */}
        <TouchableOpacity
          activeOpacity={0.93}
          onPress={() => router.push('/(tabs)/map')}
          style={[styles.heroCard, Shadows.floating]}
        >
          <Svg
            viewBox="0 0 360 140"
            style={StyleSheet.absoluteFill}
            preserveAspectRatio="xMidYMid slice"
          >
            <Path
              d="M-20 110 C45 80, 105 120, 170 88 C235 56, 290 98, 380 68"
              stroke="#EAE0D5"
              strokeWidth={1.2}
              strokeOpacity={0.14}
              fill="none"
            />
            <Path
              d="M-20 75 C60 50, 115 88, 185 56 C250 24, 300 64, 380 36"
              stroke="#EAE0D5"
              strokeWidth={1.2}
              strokeOpacity={0.14}
              fill="none"
            />
            <Circle
              cx={308}
              cy={42}
              r={26}
              stroke="#EAE0D5"
              strokeWidth={1}
              strokeOpacity={0.15}
              fill="none"
            />
            <Circle
              cx={308}
              cy={42}
              r={46}
              stroke="#EAE0D5"
              strokeWidth={0.9}
              strokeOpacity={0.12}
              fill="none"
            />
          </Svg>

          <View style={styles.heroContent}>
            <View style={styles.heroLeft}>
              <View style={styles.heroTag}>
                <Compass size={13} color={Colors.burntTangerine} />
                <Text style={styles.heroTagText}>Peta Spasial PostGIS</Text>
              </View>
              <Text style={styles.heroTitle}>20 Kuliner Populer di Sekitarmu</Text>
              <Text style={styles.heroSub}>
                Pantau sebaran & jarak rute jalan nyata pada Peta GIS
              </Text>
            </View>
            <View style={styles.heroCta}>
              <Text style={styles.heroCtaText}>Buka Peta</Text>
              <ArrowRight size={14} color={Colors.pureWhite} />
            </View>
          </View>
        </TouchableOpacity>

        {/* Category Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.85}
                onPress={() => setSelectedCategory(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Radius Selector Bar (1-5 km PostGIS ST_DWithin — tap lagi untuk unselect) */}
        <View style={styles.radiusBar}>
          <Text style={styles.radiusBarLabel}>Filter Radius GIS:</Text>
          <View style={styles.radiusPills}>
            {RADIUS_OPTIONS.map((r) => {
              const active = radiusKm === r;
              return (
                <TouchableOpacity
                  key={r}
                  activeOpacity={0.85}
                  onPress={() => toggleRadius(r)}
                  style={[styles.radiusPill, active && styles.radiusPillActive]}
                >
                  <Text style={[styles.radiusPillText, active && styles.radiusPillTextActive]}>
                    {r} km
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Section 1: Rekomendasi Terdekat & Rating Terbaik */}
        {recommended.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Rekomendasi Terdekat</Text>
              <Text style={styles.sectionMeta}>Jarak + Rating</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.carouselRow}
            >
              {recommended.map((item) => {
                const eta = estimateTotalEtaMinutes(item.distance_km ?? 0.5);
                return (
                  <TouchableOpacity
                    key={item.restaurant_id}
                    activeOpacity={0.9}
                    onPress={() => router.push(`/restaurant/${item.restaurant_id}`)}
                    style={[styles.recCard, Shadows.card]}
                  >
                    <View style={styles.recImgWrap}>
                      <Image
                        source={{
                          uri:
                            item.foto_url ||
                            'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80',
                        }}
                        style={styles.recImg}
                      />
                      <View style={styles.ratingOverlay}>
                        <Star size={12} color={Colors.warmAmber} fill={Colors.warmAmber} />
                        <Text style={styles.ratingOverlayText}>
                          {Number(item.rating).toFixed(1)}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusOverlay,
                          !item.is_open && { backgroundColor: Colors.brickRedTint },
                        ]}
                      >
                        <View
                          style={[
                            styles.statusDot,
                            !item.is_open && { backgroundColor: Colors.brickRed },
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusOverlayText,
                            !item.is_open && { color: Colors.brickRed },
                          ]}
                        >
                          {item.is_open ? 'Buka' : 'Tutup'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.recBody}>
                      <Text style={styles.recName} numberOfLines={1}>
                        {item.nama}
                      </Text>
                      <Text style={styles.recCat} numberOfLines={1}>
                        {item.kategori}
                      </Text>
                      <View style={styles.recGisRow}>
                        <MapPin size={13} color={Colors.burntTangerine} />
                        <Text style={styles.recGisText}>
                          {formatDistanceKm(item.distance_km)} · ~{eta} mnt
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Section 2: Daftar Restoran Sekitar Kampus */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Restoran Sekitar ({filteredRestaurants.length})
            </Text>
            <View style={styles.sortRow}>
              <TouchableOpacity
                onPress={() => setSortBy('distance')}
                style={[styles.sortChip, sortBy === 'distance' && styles.sortChipActive]}
              >
                <Text
                  style={[styles.sortChipText, sortBy === 'distance' && styles.sortChipTextActive]}
                >
                  Terdekat
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setSortBy('rating')}
                style={[styles.sortChip, sortBy === 'rating' && styles.sortChipActive]}
              >
                <Text
                  style={[styles.sortChipText, sortBy === 'rating' && styles.sortChipTextActive]}
                >
                  Rating
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {loading ? (
            <View style={styles.emptyBox}>
              <ActivityIndicator size="large" color={Colors.burntTangerine} />
              <Text style={styles.emptyText}>Memuat data spasial PostGIS...</Text>
            </View>
          ) : filteredRestaurants.length === 0 ? (
            <View style={[styles.emptyBox, Shadows.card]}>
              <Text style={styles.emptyTitle}>Belum ada restoran pada filter ini</Text>
              <Text style={styles.emptyText}>
                Coba hapus filter radius atau kategori untuk melihat seluruh 20 kuliner Bandung.
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setRadiusKm(null);
                  setSelectedCategory('Semua');
                  setSearchQuery('');
                }}
                style={styles.resetBtn}
              >
                <RefreshCw size={14} color={Colors.pureWhite} />
                <Text style={styles.resetBtnText}>Tampilkan Semua Resto</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.listCol}>
              {filteredRestaurants.map((item) => {
                const eta = estimateTotalEtaMinutes(item.distance_km ?? 0.5);
                return (
                  <TouchableOpacity
                    key={item.restaurant_id}
                    activeOpacity={0.9}
                    onPress={() => router.push(`/restaurant/${item.restaurant_id}`)}
                    style={[styles.listCard, Shadows.card]}
                  >
                    <Image
                      source={{
                        uri:
                          item.foto_url ||
                          'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
                      }}
                      style={styles.listThumb}
                    />
                    <View style={styles.listBody}>
                      <View style={styles.listTopRow}>
                        <Text style={styles.listName} numberOfLines={1}>
                          {item.nama}
                        </Text>
                        <View style={styles.listRatingPill}>
                          <Star size={11} color={Colors.warmAmber} fill={Colors.warmAmber} />
                          <Text style={styles.listRatingText}>
                            {Number(item.rating).toFixed(1)}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.listMeta} numberOfLines={1}>
                        {item.kategori} · {item.alamat}
                      </Text>
                      <View style={styles.listBottomRow}>
                        <Text style={styles.listDist}>
                          {formatDistanceKm(item.distance_km)} · ~{eta} mnt
                        </Text>
                        <Text
                          style={[
                            styles.listOpenText,
                            !item.is_open && { color: Colors.brickRed },
                          ]}
                        >
                          {item.is_open ? '● Buka' : '● Tutup'}
                        </Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      <FloatingCartBar bottomOffset={12} />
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
    gap: 10,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.warmSand,
    backgroundColor: Colors.warmAlabaster,
  },
  locBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  locIconCircle: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: Colors.softApricot,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locTextWrap: { flex: 1 },
  locLabel: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.warmTaupe,
  },
  locAddress: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  radiusBadge: {
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  radiusBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
    fontVariant: ['tabular-nums'],
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: 96,
    gap: 18,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.espressoBrown,
    paddingVertical: 0,
  },
  clearText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerine,
  },
  heroCard: {
    backgroundColor: Colors.espressoBrown,
    borderRadius: Radius.lg,
    padding: 16,
    overflow: 'hidden',
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroLeft: {
    flex: 1,
    gap: 5,
  },
  heroTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  heroTagText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.softApricot,
  },
  heroTitle: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.pureWhite,
  },
  heroSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    color: Colors.warmSand,
  },
  heroCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.burntTangerine,
    borderRadius: Radius.full,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  heroCtaText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.pureWhite,
  },
  chipsRow: {
    gap: 8,
    paddingRight: 8,
  },
  chip: {
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: {
    backgroundColor: Colors.burntTangerine,
    borderColor: Colors.burntTangerine,
  },
  chipText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  chipTextActive: {
    color: Colors.pureWhite,
  },
  radiusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  radiusBarLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.warmCocoa,
  },
  radiusPills: {
    flexDirection: 'row',
    gap: 6,
  },
  radiusPill: {
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: Colors.warmAlabaster,
  },
  radiusPillActive: {
    backgroundColor: Colors.burntTangerine,
  },
  radiusPillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  radiusPillTextActive: {
    color: Colors.pureWhite,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.espressoBrown,
  },
  sectionMeta: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  carouselRow: {
    gap: 12,
    paddingRight: 8,
  },
  recCard: {
    width: 215,
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    overflow: 'hidden',
  },
  recImgWrap: {
    height: 118,
    backgroundColor: Colors.softApricot,
    position: 'relative',
  },
  recImg: {
    width: '100%',
    height: '100%',
  },
  ratingOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ratingOverlayText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  statusOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.mutedSageTint,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.mutedSage,
  },
  statusOverlayText: {
    fontFamily: Fonts.semiBold,
    fontSize: 10,
    color: Colors.mutedSage,
  },
  recBody: {
    padding: 12,
    gap: 3,
  },
  recName: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  recCat: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  recGisRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  recGisText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
    fontVariant: ['tabular-nums'],
  },
  sortRow: {
    flexDirection: 'row',
    gap: 6,
  },
  sortChip: {
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    backgroundColor: Colors.pureWhite,
  },
  sortChipActive: {
    backgroundColor: Colors.softApricot,
    borderColor: Colors.burntTangerine,
  },
  sortChipText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.warmTaupe,
  },
  sortChipTextActive: {
    color: Colors.burntTangerineDeep,
  },
  listCol: {
    gap: 12,
  },
  listCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: 12,
  },
  listThumb: {
    width: 82,
    height: 82,
    borderRadius: Radius.md,
    backgroundColor: Colors.softApricot,
  },
  listBody: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 4,
  },
  listTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  listName: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
  },
  listRatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.warmAlabaster,
    borderRadius: Radius.full,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  listRatingText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  listMeta: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  listBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  listDist: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
    fontVariant: ['tabular-nums'],
  },
  listOpenText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.mutedSage,
  },
  emptyBox: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
  },
  emptyText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.warmTaupe,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.burntTangerine,
    borderRadius: Radius.full,
    paddingHorizontal: 16,
    paddingVertical: 9,
  },
  resetBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.pureWhite,
  },
});
