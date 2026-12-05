import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
  ArrowLeft,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Ruler,
  Star,
  X,
} from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { FloatingCartBar } from '../../src/components/FloatingCartBar';
import { fetchRestaurantDetail } from '../../src/services/dataService';
import { useLocationStore } from '../../src/store/useLocationStore';
import { useCartStore } from '../../src/store/useCartStore';
import {
  calculateHaversineKm,
  estimateTotalEtaMinutes,
  fetchOsrmRoute,
  formatDistanceKm,
  formatRupiah,
} from '../../src/lib/gis';
import type { FoodItem, Restaurant } from '../../src/types/database';

export default function RestaurantDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { coords } = useLocationStore();

  const { restaurant: cartResto, addItem, decrementItem, getItemQuantity } = useCartStore();

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [haversineKm, setHaversineKm] = useState<number>(0);
  const [roadEtaMin, setRoadEtaMin] = useState<number>(6);

  // Modal Detail Menu
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [foodNote, setFoodNote] = useState('');

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const res = await fetchRestaurantDetail(id);
        if (!active) return;
        setRestaurant(res.restaurant);
        setFoods(res.foods);
        if (res.restaurant) {
          const dist = calculateHaversineKm(coords, {
            latitude: res.restaurant.latitude,
            longitude: res.restaurant.longitude,
          });
          setHaversineKm(dist);
          setRoadEtaMin(estimateTotalEtaMinutes(dist));
          fetchOsrmRoute(coords, {
            latitude: res.restaurant.latitude,
            longitude: res.restaurant.longitude,
          }).then((route) => {
            if (active) {
              setRoadEtaMin(estimateTotalEtaMinutes(route.distanceKm, route.durationMin));
            }
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, coords]);

  const handleAddToCart = (food: FoodItem, note?: string) => {
    if (!restaurant) return;
    if (cartResto && cartResto.restaurant_id !== restaurant.restaurant_id) {
      Alert.alert(
        'Ganti Restoran di Keranjang?',
        `Keranjang Anda saat ini berisi menu dari ${cartResto.nama}. Ganti dengan menu dari ${restaurant.nama}?`,
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Ya, Ganti',
            onPress: () => addItem(restaurant, food, note),
          },
        ]
      );
      return;
    }
    addItem(restaurant, food, note);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={Colors.burntTangerine} />
      </SafeAreaView>
    );
  }

  if (!restaurant) {
    return (
      <SafeAreaView style={styles.loaderWrap}>
        <Text style={styles.notFoundText}>Restoran tidak ditemukan.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backFallbackBtn}>
          <Text style={{ color: Colors.pureWhite, fontFamily: Fonts.semiBold }}>Kembali</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Top Hero Food Banner */}
        <View style={styles.bannerWrap}>
          <Image
            source={{
              uri:
                restaurant.foto_url ||
                'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
            }}
            style={styles.bannerImg}
          />
          <View style={styles.bannerOverlayBtns}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={[styles.roundBtn, Shadows.floating]}
            >
              <ArrowLeft size={20} color={Colors.espressoBrown} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/map',
                  params: { focusId: restaurant.restaurant_id },
                })
              }
              style={[styles.roundBtn, Shadows.floating]}
            >
              <MapPin size={20} color={Colors.burntTangerine} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Overlapping Restaurant Info Card */}
        <View style={[styles.infoCard, Shadows.card]}>
          <View style={styles.infoTopRow}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.restoName}>{restaurant.nama}</Text>
              <Text style={styles.restoCat}>{restaurant.kategori}</Text>
            </View>
            <View style={styles.openBadge}>
              <View
                style={[
                  styles.openDot,
                  !restaurant.is_open && { backgroundColor: Colors.brickRed },
                ]}
              />
              <Text
                style={[
                  styles.openBadgeText,
                  !restaurant.is_open && { color: Colors.brickRed },
                ]}
              >
                {restaurant.is_open ? `Buka · ${restaurant.jam_buka}` : 'Tutup'}
              </Text>
            </View>
          </View>

          <View style={styles.addrRow}>
            <MapPin size={15} color={Colors.warmCocoa} />
            <Text style={styles.addrText}>{restaurant.alamat}</Text>
          </View>
        </View>

        {/* Three Compact Metric Pills */}
        <View style={styles.metricsRow}>
          <View style={styles.metricPill}>
            <Star size={13} color={Colors.warmAmber} fill={Colors.warmAmber} />
            <Text style={styles.metricPillText}>{Number(restaurant.rating).toFixed(1)}</Text>
          </View>
          <View style={styles.metricPill}>
            <Ruler size={13} color={Colors.warmCocoa} />
            <Text style={styles.metricPillText}>
              {formatDistanceKm(haversineKm)} (Haversine)
            </Text>
          </View>
          <View style={styles.metricPill}>
            <Navigation size={13} color={Colors.burntTangerine} />
            <Text style={styles.metricPillText}>~{roadEtaMin} mnt (Rute)</Text>
          </View>
        </View>

        {/* Menu List */}
        <View style={styles.menuSection}>
          <Text style={styles.menuHeading}>Daftar Menu ({foods.length})</Text>

          {foods.map((food) => {
            const qty = getItemQuantity(food.food_id);
            return (
              <TouchableOpacity
                key={food.food_id}
                activeOpacity={0.92}
                onPress={() => {
                  setSelectedFood(food);
                  setFoodNote('');
                }}
                style={[styles.menuCard, Shadows.card]}
              >
                <Image
                  source={{
                    uri:
                      food.foto ||
                      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80',
                  }}
                  style={styles.menuImg}
                />
                <View style={styles.menuBody}>
                  <Text style={styles.menuName} numberOfLines={2}>
                    {food.nama_makanan}
                  </Text>
                  <Text style={styles.menuDesc} numberOfLines={2}>
                    {food.deskripsi || 'Hidangan spesial siap saji'}
                  </Text>
                  <View style={styles.menuBottom}>
                    <Text style={styles.menuPrice}>{formatRupiah(food.harga)}</Text>

                    {!food.is_available ? (
                      <View style={styles.soldOutBadge}>
                        <Text style={styles.soldOutText}>Habis</Text>
                      </View>
                    ) : qty > 0 ? (
                      <View style={styles.stepper}>
                        <TouchableOpacity
                          onPress={() => decrementItem(food.food_id)}
                          style={styles.stepBtn}
                        >
                          <Minus size={14} color={Colors.pureWhite} />
                        </TouchableOpacity>
                        <Text style={styles.stepVal}>{qty}</Text>
                        <TouchableOpacity
                          onPress={() => handleAddToCart(food)}
                          style={styles.stepBtn}
                        >
                          <Plus size={14} color={Colors.pureWhite} />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity
                        activeOpacity={0.88}
                        onPress={() => handleAddToCart(food)}
                        style={styles.addBtn}
                      >
                        <Text style={styles.addBtnText}>+ Tambah</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <FloatingCartBar bottomOffset={18} />

      {/* Bottom Sheet Modal Detail Menu */}
      <Modal visible={Boolean(selectedFood)} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            {selectedFood && (
              <>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle} numberOfLines={1}>
                    Detail Menu
                  </Text>
                  <TouchableOpacity onPress={() => setSelectedFood(null)}>
                    <X size={22} color={Colors.espressoBrown} />
                  </TouchableOpacity>
                </View>

                <Image
                  source={{
                    uri:
                      selectedFood.foto ||
                      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
                  }}
                  style={styles.modalImg}
                />

                <Text style={styles.modalFoodName}>{selectedFood.nama_makanan}</Text>
                <Text style={styles.modalFoodDesc}>
                  {selectedFood.deskripsi || 'Disajikan hangat dari dapur mitra BiteGo.'}
                </Text>
                <Text style={styles.modalFoodPrice}>{formatRupiah(selectedFood.harga)}</Text>

                <View style={styles.noteWrap}>
                  <Text style={styles.noteLabel}>Catatan Opsional</Text>
                  <TextInput
                    style={styles.noteInput}
                    value={foodNote}
                    onChangeText={setFoodNote}
                    placeholder="Misal: sambal dipisah, tidak pakai daun bawang"
                    placeholderTextColor={Colors.warmTaupe}
                  />
                </View>

                <TouchableOpacity
                  activeOpacity={0.9}
                  disabled={!selectedFood.is_available}
                  onPress={() => {
                    handleAddToCart(selectedFood, foodNote.trim() || undefined);
                    setSelectedFood(null);
                  }}
                  style={[
                    styles.modalCta,
                    !selectedFood.is_available && { opacity: 0.5 },
                  ]}
                >
                  <Text style={styles.modalCtaText}>
                    Tambah ke Keranjang · {formatRupiah(selectedFood.harga)}
                  </Text>
                </TouchableOpacity>
              </>
            )}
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
  loaderWrap: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  notFoundText: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.espressoBrown,
  },
  backFallbackBtn: {
    backgroundColor: Colors.burntTangerine,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: Radius.md,
  },
  scroll: {
    paddingBottom: 100,
  },
  bannerWrap: {
    height: 230,
    backgroundColor: Colors.softApricot,
    position: 'relative',
  },
  bannerImg: {
    width: '100%',
    height: '100%',
  },
  bannerOverlayBtns: {
    position: 'absolute',
    top: 46,
    left: 16,
    right: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoCard: {
    marginHorizontal: Spacing.lg,
    marginTop: -28,
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: Spacing.lg,
    gap: 10,
  },
  infoTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  restoName: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.espressoBrown,
  },
  restoCat: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  openBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  openDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.mutedSage,
  },
  openBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.mutedSage,
  },
  addrRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  addrText: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: Spacing.lg,
    marginTop: 14,
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  metricPillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  menuSection: {
    paddingHorizontal: Spacing.lg,
    marginTop: 20,
    gap: 12,
  },
  menuHeading: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.espressoBrown,
  },
  menuCard: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: 12,
  },
  menuImg: {
    width: 84,
    height: 84,
    borderRadius: Radius.md,
    backgroundColor: Colors.softApricot,
  },
  menuBody: {
    flex: 1,
    justifyContent: 'space-between',
    gap: 4,
  },
  menuName: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  menuDesc: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  menuBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  menuPrice: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  addBtn: {
    backgroundColor: Colors.burntTangerine,
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  addBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.pureWhite,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.burntTangerine,
    borderRadius: Radius.full,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  stepBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  stepVal: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.pureWhite,
    minWidth: 14,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  soldOutBadge: {
    backgroundColor: Colors.brickRedTint,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  soldOutText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.brickRed,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(61,37,30,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.pureWhite,
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    padding: Spacing.xl,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.espressoBrown,
  },
  modalImg: {
    width: '100%',
    height: 170,
    borderRadius: Radius.lg,
    backgroundColor: Colors.softApricot,
  },
  modalFoodName: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.espressoBrown,
  },
  modalFoodDesc: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.warmTaupe,
  },
  modalFoodPrice: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.burntTangerineDeep,
    fontVariant: ['tabular-nums'],
  },
  noteWrap: {
    gap: 6,
  },
  noteLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: Colors.warmSand,
    backgroundColor: Colors.warmAlabaster,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 44,
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  modalCta: {
    marginTop: 4,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCtaText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.pureWhite,
  },
});
