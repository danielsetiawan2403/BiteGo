import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowRight,
  Crosshair,
  Layers,
  Navigation,
  Search,
  Star,
  X,
} from 'lucide-react-native';
import {
  CATEGORIES,
  CategoryColors,
  Colors,
  Fonts,
  RADIUS_OPTIONS,
  Radius,
  Shadows,
  Spacing,
} from '../../src/constants/theme';
import { LeafletMapView } from '../../src/components/LeafletMapView';
import { useLocationStore } from '../../src/store/useLocationStore';
import { fetchNearbyRestaurants } from '../../src/services/dataService';
import {
  calculateHaversineKm,
  estimateTotalEtaMinutes,
  fetchOsrmRoute,
  formatDistanceKm,
  type RouteResult,
} from '../../src/lib/gis';
import type { Restaurant } from '../../src/types/database';

export default function GisMapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ focusId?: string }>();
  const { coords, fetchCurrentGps } = useLocationStore();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [radiusKm, setRadiusKm] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [clusterMode, setClusterMode] = useState(false);
  const [showLegend, setShowLegend] = useState(false);
  const [recenterTrigger, setRecenterTrigger] = useState(0);

  const toggleRadius = (r: number) => {
    setRadiusKm((prev) => (prev === r ? null : r));
    setRecenterTrigger((n) => n + 1);
  };

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [routeResult, setRouteResult] = useState<RouteResult | null>(null);
  const [loadingRoute, setLoadingRoute] = useState(false);

  const loadRestaurants = useCallback(async () => {
    const list = await fetchNearbyRestaurants({
      coords,
      radiusKm,
      kategori: selectedCategory,
    });
    setRestaurants(list);

    if (params.focusId) {
      const found = list.find((r) => r.restaurant_id === params.focusId);
      if (found) {
        setSelectedId(found.restaurant_id);
        return;
      }
    }
    if (!selectedId && list.length > 0) {
      setSelectedId(list[0].restaurant_id);
    }
  }, [coords, radiusKm, selectedCategory, params.focusId, selectedId]);

  useEffect(() => {
    loadRestaurants();
  }, [loadRestaurants]);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return restaurants;
    return restaurants.filter(
      (r) =>
        r.nama.toLowerCase().includes(q) ||
        r.alamat.toLowerCase().includes(q) ||
        r.kategori.toLowerCase().includes(q)
    );
  }, [restaurants, searchQuery]);

  const selectedRestaurant = useMemo(() => {
    return (
      filteredRestaurants.find((r) => r.restaurant_id === selectedId) ||
      filteredRestaurants[0] ||
      null
    );
  }, [filteredRestaurants, selectedId]);

  const loadRouteForRestaurant = useCallback(
    async (resto: Restaurant) => {
      setLoadingRoute(true);
      try {
        const res = await fetchOsrmRoute(coords, {
          latitude: resto.latitude,
          longitude: resto.longitude,
        });
        setRouteResult(res);
      } finally {
        setLoadingRoute(false);
      }
    },
    [coords]
  );

  useEffect(() => {
    if (selectedRestaurant) {
      loadRouteForRestaurant(selectedRestaurant);
    } else {
      setRouteResult(null);
    }
  }, [selectedRestaurant?.restaurant_id, loadRouteForRestaurant]);

  const straightKm = selectedRestaurant
    ? selectedRestaurant.distance_km ??
      calculateHaversineKm(coords, {
        latitude: selectedRestaurant.latitude,
        longitude: selectedRestaurant.longitude,
      })
    : 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.mapContainer}>
        <LeafletMapView
          center={coords}
          zoom={radiusKm === null ? 14 : radiusKm <= 1 ? 15 : radiusKm <= 2 ? 14 : 13}
          userLocation={coords}
          radiusKm={radiusKm}
          restaurants={filteredRestaurants}
          selectedRestaurantId={selectedRestaurant?.restaurant_id ?? null}
          clusterMode={clusterMode}
          routeCoordinates={routeResult?.coordinates ?? null}
          recenterTrigger={recenterTrigger}
          onSelectRestaurant={(id) => setSelectedId(id)}
        />

        {/* Top Floating Search + Cluster Toggle + Category Chips */}
        <View style={styles.topOverlay}>
          <View style={styles.searchRow}>
            <View style={[styles.searchBox, Shadows.floating]}>
              <Search size={17} color={Colors.warmCocoa} />
              <TextInput
                style={styles.searchInput}
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Cari kuliner di peta..."
                placeholderTextColor={Colors.warmTaupe}
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setClusterMode((prev) => !prev)}
              style={[
                styles.clusterBtn,
                Shadows.floating,
                clusterMode && styles.clusterBtnActive,
              ]}
            >
              <Layers
                size={16}
                color={clusterMode ? Colors.pureWhite : Colors.warmCocoa}
              />
              <Text
                style={[
                  styles.clusterBtnText,
                  clusterMode && { color: Colors.pureWhite },
                ]}
              >
                Cluster
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.catRow}
          >
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  activeOpacity={0.85}
                  onPress={() => setSelectedCategory(cat)}
                  style={[styles.catPill, Shadows.card, active && styles.catPillActive]}
                >
                  <Text style={[styles.catPillText, active && { color: Colors.pureWhite }]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Floating Right Controls (Recenter GPS & Legend) */}
        <View style={styles.rightControls}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={async () => {
              await fetchCurrentGps();
              setRecenterTrigger((n) => n + 1);
            }}
            style={[styles.circleBtn, Shadows.floating]}
          >
            <Crosshair size={20} color={Colors.mutedSage} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setShowLegend(true)}
            style={[styles.circleBtn, Shadows.floating]}
          >
            <Layers size={19} color={Colors.espressoBrown} />
          </TouchableOpacity>
        </View>

        {/* Floating Radius Selector Pill */}
        <View style={styles.radiusFloatWrap}>
          <View style={[styles.radiusFloatBar, Shadows.floating]}>
            <View style={styles.radiusBtnsRow}>
              {RADIUS_OPTIONS.map((r) => {
                const active = radiusKm === r;
                return (
                  <TouchableOpacity
                    key={r}
                    onPress={() => toggleRadius(r)}
                    style={[styles.radiusOpt, active && styles.radiusOptActive]}
                  >
                    <Text
                      style={[
                        styles.radiusOptText,
                        active && { color: Colors.pureWhite },
                      ]}
                    >
                      {r} km
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={styles.radiusDivider} />
            <Text style={styles.radiusCount}>{filteredRestaurants.length} resto</Text>
          </View>
        </View>
      </View>

      {/* Bottom Sheet Restoran Terpilih + Dual Distance GIS */}
      {selectedRestaurant ? (
        <View style={[styles.sheet, Shadows.floating]}>
          <View style={styles.sheetHandle} />

          <View style={styles.sheetHeader}>
            <Image
              source={{
                uri:
                  selectedRestaurant.foto_url ||
                  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=400&q=80',
              }}
              style={styles.sheetThumb}
            />
            <View style={styles.sheetInfo}>
              <View style={styles.sheetTitleRow}>
                <Text style={styles.sheetName} numberOfLines={1}>
                  {selectedRestaurant.nama}
                </Text>
                <View style={styles.openPill}>
                  <View style={styles.openDot} />
                  <Text style={styles.openText}>
                    {selectedRestaurant.is_open ? 'Buka' : 'Tutup'}
                  </Text>
                </View>
              </View>
              <View style={styles.sheetMetaRow}>
                <Text style={styles.sheetCat}>{selectedRestaurant.kategori}</Text>
                <Text style={styles.sheetDotSep}>·</Text>
                <Star size={12} color={Colors.warmAmber} fill={Colors.warmAmber} />
                <Text style={styles.sheetRating}>
                  {Number(selectedRestaurant.rating).toFixed(1)}
                </Text>
              </View>
              <Text style={styles.coordCaption} numberOfLines={1}>
                {selectedRestaurant.latitude.toFixed(5)}, {selectedRestaurant.longitude.toFixed(5)}{' '}
                · {selectedRestaurant.alamat}
              </Text>
            </View>
          </View>

          {/* Dual Distance Comparison Cards (Haversine vs OSRM Road Route) */}
          <View style={styles.dualGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricLabel}>Garis Lurus (Haversine)</Text>
              <Text style={styles.metricValue}>{formatDistanceKm(straightKm)}</Text>
            </View>

            <View style={[styles.metricCard, styles.metricCardHighlight]}>
              <Text style={styles.metricLabel}>Rute Jalan (OSRM)</Text>
              {loadingRoute ? (
                <ActivityIndicator size="small" color={Colors.burntTangerine} />
              ) : (
                <Text style={[styles.metricValue, { color: Colors.burntTangerineDeep }]}>
                  {formatDistanceKm(routeResult?.distanceKm ?? straightKm * 1.25)} · ~
                  {estimateTotalEtaMinutes(
                    routeResult?.distanceKm ?? straightKm,
                    routeResult?.durationMin
                  )}{' '}
                  mnt
                </Text>
              )}
            </View>
          </View>

          {/* Actions */}
          <View style={styles.sheetActions}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => loadRouteForRestaurant(selectedRestaurant)}
              style={styles.routeBtn}
            >
              <Navigation size={16} color={Colors.espressoBrown} />
              <Text style={styles.routeBtnText}>Rute OSRM</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => router.push(`/restaurant/${selectedRestaurant.restaurant_id}`)}
              style={styles.menuBtn}
            >
              <Text style={styles.menuBtnText}>Lihat Menu</Text>
              <ArrowRight size={16} color={Colors.pureWhite} />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.sheet}>
          <Text style={styles.emptySheetText}>
            {radiusKm
              ? `Tidak ada restoran dalam radius ${radiusKm} km. Ketuk lagi "${radiusKm} km" untuk menampilkan semua restoran.`
              : 'Tidak ada restoran yang cocok dengan pencarian Anda.'}
          </Text>
        </View>
      )}

      {/* Modal Legenda Kategori Peta GIS */}
      <Modal visible={showLegend} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.legendCard, Shadows.floating]}>
            <View style={styles.legendHeader}>
              <Text style={styles.legendTitle}>Legenda Peta GIS BiteGo</Text>
              <TouchableOpacity onPress={() => setShowLegend(false)}>
                <X size={20} color={Colors.espressoBrown} />
              </TouchableOpacity>
            </View>

            <View style={styles.legendRow}>
              <View style={[styles.legendDot, { backgroundColor: Colors.mutedSage }]} />
              <Text style={styles.legendText}>Lokasi GPS Pengguna (UNLA)</Text>
            </View>

            {Object.entries(CategoryColors).map(([cat, hex]) => (
              <View key={cat} style={styles.legendRow}>
                <View style={[styles.legendDot, { backgroundColor: hex }]} />
                <Text style={styles.legendText}>{cat}</Text>
              </View>
            ))}

            <View style={styles.legendRow}>
              <View style={styles.legendRouteLine} />
              <Text style={styles.legendText}>Garis Rute Jalan Nyata (OSRM)</Text>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  topOverlay: {
    position: 'absolute',
    top: 12,
    left: 14,
    right: 14,
    gap: 8,
    zIndex: 20,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.espressoBrown,
    paddingVertical: 0,
  },
  clusterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 13,
    height: 42,
  },
  clusterBtnActive: {
    backgroundColor: Colors.burntTangerine,
    borderColor: Colors.burntTangerine,
  },
  clusterBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  catRow: {
    gap: 6,
    paddingRight: 10,
  },
  catPill: {
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  catPillActive: {
    backgroundColor: Colors.burntTangerine,
    borderColor: Colors.burntTangerine,
  },
  catPillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.espressoBrown,
  },
  rightControls: {
    position: 'absolute',
    right: 14,
    top: 114,
    gap: 10,
    zIndex: 20,
  },
  circleBtn: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radiusFloatWrap: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    right: 14,
    alignItems: 'center',
    zIndex: 20,
  },
  radiusFloatBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  radiusBtnsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  radiusOpt: {
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  radiusOptActive: {
    backgroundColor: Colors.burntTangerine,
  },
  radiusOptText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  radiusDivider: {
    width: 1,
    height: 16,
    backgroundColor: Colors.warmSand,
  },
  radiusCount: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.warmCocoa,
    paddingRight: 6,
    fontVariant: ['tabular-nums'],
  },
  sheet: {
    backgroundColor: Colors.pureWhite,
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    borderTopWidth: 1,
    borderColor: Colors.warmSand,
    paddingHorizontal: Spacing.lg,
    paddingTop: 10,
    paddingBottom: 14,
    gap: 12,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.warmSand,
  },
  sheetHeader: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  sheetThumb: {
    width: 60,
    height: 60,
    borderRadius: Radius.md,
    backgroundColor: Colors.softApricot,
  },
  sheetInfo: {
    flex: 1,
    gap: 2,
  },
  sheetTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sheetName: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.espressoBrown,
  },
  openPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.mutedSageTint,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  openDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.mutedSage,
  },
  openText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.mutedSage,
  },
  sheetMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  sheetCat: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  sheetDotSep: {
    color: Colors.warmTaupe,
  },
  sheetRating: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  coordCaption: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  dualGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  metricCard: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  metricCardHighlight: {
    backgroundColor: Colors.softApricot,
    borderColor: 'rgba(232,106,36,0.35)',
  },
  metricLabel: {
    fontFamily: Fonts.medium,
    fontSize: 10,
    color: Colors.warmTaupe,
  },
  metricValue: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  sheetActions: {
    flexDirection: 'row',
    gap: 10,
  },
  routeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.warmCocoa,
    backgroundColor: Colors.pureWhite,
  },
  routeBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  menuBtn: {
    flex: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
  },
  menuBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.pureWhite,
  },
  emptySheetText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.warmTaupe,
    textAlign: 'center',
    paddingVertical: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(61, 37, 30, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  legendCard: {
    width: '100%',
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    gap: 12,
  },
  legendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  legendTitle: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.espressoBrown,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  legendRouteLine: {
    width: 18,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.burntTangerine,
  },
  legendText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
});
