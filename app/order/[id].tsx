import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Check,
  ChefHat,
  Clock,
  MessageSquare,
  Pause,
  Phone,
  Play,
  RotateCcw,
  Star,
} from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { LeafletMapView } from '../../src/components/LeafletMapView';
import { supabase } from '../../src/lib/supabase';
import {
  fetchLatestDeliveryLocation,
  fetchOrderById,
  recordDeliveryLocation,
  updateOrderStatus,
} from '../../src/services/dataService';
import {
  calculateHaversineKm,
  fetchOsrmRoute,
  formatDistanceKm,
  formatRupiah,
  getOrderStatusLabel,
  type GeoPoint,
} from '../../src/lib/gis';
import type { Order } from '../../src/types/database';

const STEPS = [
  { key: 'confirmed', label: 'Dikonfirmasi' },
  { key: 'cooking', label: 'Dimasak' },
  { key: 'delivering', label: 'Diantar' },
  { key: 'completed', label: 'Selesai' },
];

function getStepIndex(status: string): number {
  switch (status) {
    case 'confirmed':
      return 0;
    case 'cooking':
      return 1;
    case 'picked_up':
    case 'delivering':
      return 2;
    case 'completed':
      return 3;
    default:
      return 0;
  }
}

export default function LiveOrderTrackingScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([]);
  const [courierPoint, setCourierPoint] = useState<GeoPoint | null>(null);

  const [simRunning, setSimRunning] = useState(false);
  const simIndexRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loadOrder = useCallback(async () => {
    if (!id) return;
    const data = await fetchOrderById(id);
    if (!data) {
      setLoading(false);
      return;
    }
    setOrder(data);

    if (data.restaurants) {
      const from: GeoPoint = {
        latitude: data.restaurants.latitude,
        longitude: data.restaurants.longitude,
      };
      const to: GeoPoint = {
        latitude: data.dest_latitude,
        longitude: data.dest_longitude,
      };
      const route = await fetchOsrmRoute(from, to);
      setRouteCoords(route.coordinates);

      // Hanya tampilkan titik kurir jika kurir sudah ditugaskan oleh Admin
      const hasCourier = Boolean(data.courier_id);
      if (hasCourier) {
        const latestLoc = await fetchLatestDeliveryLocation(data.order_id);
        if (latestLoc) {
          setCourierPoint({ latitude: latestLoc.latitude, longitude: latestLoc.longitude });
        } else {
          const startIdx = data.status === 'completed' ? route.coordinates.length - 1 : 0;
          const pt = route.coordinates[startIdx];
          if (pt) setCourierPoint({ latitude: pt[0], longitude: pt[1] });
        }
      } else {
        setCourierPoint(null);
      }
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  // Supabase Realtime: saat Admin ubah status atau tugaskan kurir, layar langsung refresh penuh!
  useEffect(() => {
    if (!id) return;
    const channel = supabase
      .channel(`order-track-${id}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: `order_id=eq.${id}` },
        () => {
          loadOrder();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'delivery_locations',
          filter: `order_id=eq.${id}`,
        },
        (payload) => {
          const loc = payload.new as { latitude: number; longitude: number };
          setCourierPoint({ latitude: loc.latitude, longitude: loc.longitude });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id, loadOrder]);

  const stopSimulation = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setSimRunning(false);
  }, []);

  useEffect(() => {
    return () => stopSimulation();
  }, [stopSimulation]);

  const toggleSimulation = async () => {
    if (!order || routeCoords.length < 2) return;

    if (!order.courier_id) {
      Alert.alert(
        'Belum Ada Kurir',
        'Kurir akan ditugaskan oleh Admin setelah pesanan selesai dimasak.'
      );
      return;
    }

    if (simRunning) {
      stopSimulation();
      return;
    }

    if (simIndexRef.current >= routeCoords.length - 1 || order.status === 'completed') {
      simIndexRef.current = 0;
      await updateOrderStatus(order.order_id, 'delivering', order.courier_id).catch(() => {});
      setOrder((prev) => (prev ? { ...prev, status: 'delivering' } : prev));
    }

    setSimRunning(true);
    const stepStride = Math.max(1, Math.floor(routeCoords.length / 12));

    timerRef.current = setInterval(async () => {
      const nextIdx = Math.min(routeCoords.length - 1, simIndexRef.current + stepStride);
      simIndexRef.current = nextIdx;
      const [lat, lng] = routeCoords[nextIdx];
      const pt: GeoPoint = { latitude: lat, longitude: lng };

      setCourierPoint(pt);
      recordDeliveryLocation(order.order_id, pt).catch(() => {});

      if (nextIdx >= routeCoords.length - 1) {
        stopSimulation();
        await updateOrderStatus(order.order_id, 'completed').catch(() => {});
        setOrder((prev) => (prev ? { ...prev, status: 'completed' } : prev));
      }
    }, 1500);
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loaderWrap}>
        <ActivityIndicator size="large" color={Colors.burntTangerine} />
      </SafeAreaView>
    );
  }

  if (!order || !order.restaurants) {
    return (
      <SafeAreaView style={styles.loaderWrap}>
        <Text style={styles.notFoundText}>Data pesanan tidak ditemukan.</Text>
        <TouchableOpacity onPress={() => router.back()} style={styles.backFallbackBtn}>
          <Text style={{ color: Colors.pureWhite, fontFamily: Fonts.semiBold }}>Kembali</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const hasCourier = Boolean(order.courier_id && order.couriers);
  const destPt: GeoPoint = { latitude: order.dest_latitude, longitude: order.dest_longitude };
  const remainingKm = courierPoint
    ? calculateHaversineKm(courierPoint, destPt)
    : Number(order.jarak_km);
  const remainingMin =
    order.status === 'completed'
      ? 0
      : Math.max(1, Math.ceil((remainingKm / 18) * 60) + 1);
  const currentStep = getStepIndex(order.status);
  const itemCount = order.order_details?.reduce((sum, d) => sum + d.jumlah, 0) || 1;

  const topBannerText =
    order.status === 'completed'
      ? 'Pesanan Telah Tiba di Tujuan!'
      : order.status === 'confirmed'
      ? `Menunggu Restoran · Rute ${formatDistanceKm(order.jarak_km)}`
      : order.status === 'cooking'
      ? `Sedang Dimasak · Jarak ${formatDistanceKm(order.jarak_km)}`
      : `Estimasi Tiba: ${remainingMin} menit · Sisa ${formatDistanceKm(remainingKm)}`;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      {/* Top 56% Live Street Map */}
      <View style={styles.mapWrap}>
        <LeafletMapView
          center={
            courierPoint || {
              latitude: order.restaurants.latitude,
              longitude: order.restaurants.longitude,
            }
          }
          zoom={15}
          routeCoordinates={routeCoords}
          courierLocation={hasCourier ? courierPoint : null}
          trackingRestaurant={{
            name: order.restaurants.nama,
            latitude: order.restaurants.latitude,
            longitude: order.restaurants.longitude,
          }}
          trackingDestination={{
            label: 'Tujuan',
            latitude: order.dest_latitude,
            longitude: order.dest_longitude,
          }}
        />

        {/* Floating Top Pill */}
        <View style={styles.topPillWrap}>
          <View style={[styles.topPill, Shadows.floating]}>
            <TouchableOpacity onPress={() => router.back()} style={styles.topBackBtn}>
              <ArrowLeft size={18} color={Colors.espressoBrown} />
            </TouchableOpacity>
            <Text style={styles.topPillText} numberOfLines={1}>
              {topBannerText}
            </Text>
          </View>
        </View>

        {/* Simulasi Kurir hanya aktif setelah Admin menugaskan kurir */}
        {hasCourier ? (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={toggleSimulation}
            style={[styles.simBtn, Shadows.floating]}
          >
            {simRunning ? (
              <>
                <Pause size={14} color={Colors.pureWhite} />
                <Text style={styles.simBtnText}>Jeda Simulasi</Text>
              </>
            ) : order.status === 'completed' ? (
              <>
                <RotateCcw size={14} color={Colors.pureWhite} />
                <Text style={styles.simBtnText}>Ulangi Simulasi</Text>
              </>
            ) : (
              <>
                <Play size={14} color={Colors.pureWhite} fill={Colors.pureWhite} />
                <Text style={styles.simBtnText}>Simulasi Kurir</Text>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <View style={[styles.waitingMapPill, Shadows.floating]}>
            <Clock size={13} color={Colors.espressoBrown} />
            <Text style={styles.waitingMapPillText}>Menunggu penugasan kurir</Text>
          </View>
        )}
      </View>

      {/* Bottom 44% White Tracking Sheet */}
      <View style={[styles.sheet, Shadows.floating]}>
        <View style={styles.handle} />

        {/* Status Pill + Order Code */}
        <View style={styles.statusHeader}>
          <View
            style={[
              styles.statusPill,
              order.status === 'completed' && { backgroundColor: Colors.mutedSageTint },
            ]}
          >
            <View
              style={[
                styles.statusDot,
                order.status === 'completed' && { backgroundColor: Colors.mutedSage },
              ]}
            />
            <Text
              style={[
                styles.statusPillText,
                order.status === 'completed' && { color: Colors.mutedSage },
              ]}
            >
              {getOrderStatusLabel(order.status)}
            </Text>
          </View>
          <Text style={styles.orderCode}>{order.order_code}</Text>
        </View>

        {/* 4-Step Progress Stepper */}
        <View style={styles.stepperRow}>
          {STEPS.map((step, idx) => {
            const done = idx < currentStep || order.status === 'completed';
            const active = idx === currentStep && order.status !== 'completed';
            return (
              <View key={step.key} style={styles.stepItem}>
                <View style={styles.stepLineRow}>
                  <View
                    style={[
                      styles.stepLine,
                      idx === 0 && { opacity: 0 },
                      (done || active) && { backgroundColor: Colors.mutedSage },
                    ]}
                  />
                  <View
                    style={[
                      styles.stepCircle,
                      done && { backgroundColor: Colors.mutedSage, borderColor: Colors.mutedSage },
                      active && {
                        backgroundColor: Colors.burntTangerine,
                        borderColor: Colors.burntTangerine,
                      },
                    ]}
                  >
                    {done ? (
                      <Check size={12} color={Colors.pureWhite} />
                    ) : (
                      <View
                        style={[
                          styles.stepInnerDot,
                          active && { backgroundColor: Colors.pureWhite },
                        ]}
                      />
                    )}
                  </View>
                  <View
                    style={[
                      styles.stepLine,
                      idx === STEPS.length - 1 && { opacity: 0 },
                      done && { backgroundColor: Colors.mutedSage },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    active && { color: Colors.burntTangerineDeep, fontFamily: Fonts.bold },
                    done && { color: Colors.mutedSage },
                  ]}
                  numberOfLines={1}
                >
                  {step.label}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Courier Card (Hanya tampil jika kurir sudah ditugaskan Admin; jika belum tampil status menunggu!) */}
        {hasCourier && order.couriers ? (
          <View style={styles.courierCard}>
            <View style={styles.courierAvatar}>
              <Text style={styles.courierInitial}>
                {order.couriers.nama.slice(0, 2).toUpperCase()}
              </Text>
            </View>
            <View style={styles.courierMeta}>
              <View style={styles.courierNameRow}>
                <Text style={styles.courierName}>{order.couriers.nama}</Text>
                <Star size={12} color={Colors.warmAmber} fill={Colors.warmAmber} />
                <Text style={styles.courierRating}>
                  {Number(order.couriers.rating ?? 4.9).toFixed(1)}
                </Text>
              </View>
              <Text style={styles.courierBike}>
                {order.couriers.kendaraan} · {order.couriers.plat_kendaraan}
              </Text>
            </View>
            <View style={styles.courierBtns}>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert(
                    'Chat Kurir (Simulasi)',
                    `Pesan simulasi dikirim ke ${order.couriers?.nama}: "Halo, saya sudah menunggu di titik pengantaran."`
                  )
                }
                style={styles.courierIconBtn}
              >
                <MessageSquare size={16} color={Colors.warmCocoa} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  Alert.alert(
                    'Hubungi Kurir (Simulasi)',
                    `Nomor kurir: ${order.couriers?.nomor_telepon}`
                  )
                }
                style={styles.courierIconBtn}
              >
                <Phone size={16} color={Colors.warmCocoa} />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.waitingCard}>
            <View style={styles.waitingIconCircle}>
              {order.status === 'cooking' ? (
                <ChefHat size={20} color={Colors.burntTangerine} />
              ) : (
                <Clock size={20} color={Colors.warmCocoa} />
              )}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.waitingTitle}>
                {order.status === 'cooking'
                  ? 'Pesanan Sedang Dimasak'
                  : 'Menunggu Konfirmasi & Verifikasi'}
              </Text>
              <Text style={styles.waitingSub}>
                {order.status === 'cooking'
                  ? 'Dapur sedang menyiapkan makanan Anda. Admin akan segera menugaskan kurir.'
                  : 'Admin sedang memverifikasi pembayaran & pesanan Anda sebelum mulai dimasak.'}
              </Text>
            </View>
          </View>
        )}

        {/* Compact Order Footer */}
        <View style={styles.footerRow}>
          <Text style={styles.footerLeft} numberOfLines={1}>
            {order.restaurants.nama} · {itemCount} item
          </Text>
          <Text style={styles.footerRight}>
            {formatRupiah(order.total)} ({order.metode_pembayaran.split(' ')[0]})
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.pureWhite,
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
  mapWrap: {
    flex: 1.25,
    position: 'relative',
  },
  topPillWrap: {
    position: 'absolute',
    top: 46,
    left: 16,
    right: 16,
    zIndex: 20,
  },
  topPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingVertical: 7,
    paddingLeft: 8,
    paddingRight: 16,
  },
  topBackBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.warmAlabaster,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topPillText: {
    flex: 1,
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  simBtn: {
    position: 'absolute',
    right: 16,
    bottom: 22,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.espressoBrown,
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  simBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.pureWhite,
  },
  waitingMapPill: {
    position: 'absolute',
    right: 16,
    bottom: 22,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  waitingMapPillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.espressoBrown,
  },
  sheet: {
    marginTop: -16,
    backgroundColor: Colors.pureWhite,
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    borderTopWidth: 1,
    borderColor: Colors.warmSand,
    paddingHorizontal: Spacing.lg,
    paddingTop: 10,
    paddingBottom: 18,
    gap: 14,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.warmSand,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.burntTangerine,
  },
  statusPillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
  },
  orderCode: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  stepLineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: Colors.warmSand,
  },
  stepCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.warmSand,
    backgroundColor: Colors.pureWhite,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepInnerDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.warmSand,
  },
  stepLabel: {
    fontFamily: Fonts.medium,
    fontSize: 10,
    color: Colors.warmTaupe,
  },
  courierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.warmAlabaster,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.lg,
    padding: 12,
  },
  waitingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.warmAlabaster,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.lg,
    padding: 12,
  },
  waitingIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.softApricot,
    alignItems: 'center',
    justifyContent: 'center',
  },
  waitingTitle: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  waitingSub: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: Colors.warmTaupe,
  },
  courierAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.espressoBrown,
    alignItems: 'center',
    justifyContent: 'center',
  },
  courierInitial: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.pureWhite,
  },
  courierMeta: {
    flex: 1,
    gap: 2,
  },
  courierNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  courierName: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  courierRating: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  courierBike: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  courierBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  courierIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.warmSand,
    gap: 8,
  },
  footerLeft: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  footerRight: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
});
