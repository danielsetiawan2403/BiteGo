import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  Bike,
  CheckCircle2,
  FileImage,
  MapPin,
  Route,
  Star,
  X,
} from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import {
  fetchAllOrdersAdmin,
  fetchCouriers,
  updateOrderStatus,
} from '../../src/services/dataService';
import { formatDistanceKm, formatRupiah, getOrderStatusLabel } from '../../src/lib/gis';
import type { Courier, Order, OrderStatus } from '../../src/types/database';

const STATUS_FILTERS = [
  { key: 'all', label: 'Semua' },
  { key: 'confirmed', label: 'Baru' },
  { key: 'cooking', label: 'Dimasak' },
  { key: 'delivering', label: 'Diantar' },
  { key: 'completed', label: 'Selesai' },
] as const;

export default function AdminOrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<string>('all');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Modal Pilih Kurir saat Admin klik "Tugaskan Kurir & Mulai Antar"
  const [assigningOrder, setAssigningOrder] = useState<Order | null>(null);
  const [selectedCourierId, setSelectedCourierId] = useState<string | null>(null);

  // Modal Preview Bukti Pembayaran
  const [previewProofOrder, setPreviewProofOrder] = useState<Order | null>(null);

  const loadOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const [orderList, courierList] = await Promise.all([
        fetchAllOrdersAdmin(),
        fetchCouriers(),
      ]);
      setOrders(orderList);
      setCouriers(courierList);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const activeCount = useMemo(
    () =>
      orders.filter((o) => ['confirmed', 'cooking', 'picked_up', 'delivering'].includes(o.status))
        .length,
    [orders]
  );

  const filtered = useMemo(() => {
    if (filter === 'all') return orders;
    if (filter === 'delivering') {
      return orders.filter((o) => o.status === 'delivering' || o.status === 'picked_up');
    }
    return orders.filter((o) => o.status === filter);
  }, [orders, filter]);

  const handleAdvanceStatus = async (
    order: Order,
    nextStatus: OrderStatus,
    courierId?: string
  ) => {
    setUpdatingId(order.order_id);
    try {
      await updateOrderStatus(order.order_id, nextStatus, courierId);
      await loadOrders(true);
    } catch (err: any) {
      Alert.alert('Gagal Update Status', err?.message || 'Coba lagi.');
    } finally {
      setUpdatingId(null);
    }
  };

  const openCourierModal = (order: Order) => {
    setAssigningOrder(order);
    setSelectedCourierId(couriers[0]?.courier_id ?? null);
  };

  const confirmAssignCourier = async () => {
    if (!assigningOrder || !selectedCourierId) {
      Alert.alert('Pilih Kurir', 'Silakan pilih salah satu kurir terlebih dahulu.');
      return;
    }
    const targetOrder = assigningOrder;
    const chosenId = selectedCourierId;
    setAssigningOrder(null);
    await handleAdvanceStatus(targetOrder, 'delivering', chosenId);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Pesanan Masuk</Text>
        <View style={styles.activeBadge}>
          <Text style={styles.activeBadgeText}>{activeCount} Aktif</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadOrders(true)}
            tintColor={Colors.burntTangerine}
            colors={[Colors.burntTangerine]}
          />
        }
      >
        {/* Status Filter Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillsRow}
        >
          {STATUS_FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <TouchableOpacity
                key={f.key}
                onPress={() => setFilter(f.key)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Text style={[styles.pillText, active && { color: Colors.pureWhite }]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {loading ? (
          <ActivityIndicator size="large" color={Colors.burntTangerine} style={{ marginTop: 40 }} />
        ) : filtered.length === 0 ? (
          <View style={[styles.emptyBox, Shadows.card]}>
            <Text style={styles.emptyText}>Belum ada pesanan untuk filter status ini.</Text>
          </View>
        ) : (
          filtered.map((order) => {
            const isBusy = updatingId === order.order_id;
            const itemsSummary =
              order.order_details
                ?.map((d) => `${d.jumlah}x ${d.nama_makanan_snapshot}`)
                .join(', ') || 'Pesanan makanan';

            return (
              <View key={order.order_id} style={[styles.card, Shadows.card]}>
                {/* Header */}
                <View style={styles.cardHeader}>
                  <Text style={styles.orderCode}>{order.order_code}</Text>
                  <View
                    style={[
                      styles.statusBadge,
                      order.status === 'completed' && {
                        backgroundColor: Colors.mutedSageTint,
                        borderColor: Colors.mutedSage,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        order.status === 'completed' && { color: Colors.mutedSage },
                      ]}
                    >
                      {getOrderStatusLabel(order.status)}
                    </Text>
                  </View>
                </View>

                {/* Customer -> Restaurant */}
                <Text style={styles.routeTitle}>
                  {order.users?.nama || 'Pelanggan'} → {order.restaurants?.nama || 'Restoran'}
                </Text>

                {/* GIS Distance Pill */}
                <View style={styles.gisTag}>
                  <Route size={14} color={Colors.burntTangerine} />
                  <Text style={styles.gisTagText} numberOfLines={1}>
                    {formatDistanceKm(order.jarak_km)} (OSRM) · {order.alamat_pengiriman}
                  </Text>
                </View>

                <Text style={styles.itemsText} numberOfLines={2}>
                  {itemsSummary}
                </Text>

                {/* Kurir hanya muncul jika memang sudah ditugaskan (status delivering/completed) */}
                {order.couriers && (
                  <View style={styles.courierRow}>
                    <Bike size={15} color={Colors.mutedSage} />
                    <Text style={styles.courierText}>
                      Kurir: {order.couriers.nama} ({order.couriers.plat_kendaraan})
                    </Text>
                  </View>
                )}

                {/* Total + Tombol Lihat Bukti Bayar */}
                <View style={styles.totalRow}>
                  <View style={{ gap: 2 }}>
                    <Text style={styles.totalLabel}>Total Pembayaran</Text>
                    <Text style={styles.totalVal}>
                      {formatRupiah(order.total)} · {order.metode_pembayaran.split(' (')[0]}
                    </Text>
                  </View>

                  {order.bukti_pembayaran_url ? (
                    <TouchableOpacity
                      onPress={() => setPreviewProofOrder(order)}
                      style={styles.proofBtn}
                    >
                      <FileImage size={14} color={Colors.burntTangerineDeep} />
                      <Text style={styles.proofBtnText}>Bukti Bayar</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                {/* Action Buttons */}
                {order.status === 'confirmed' && (
                  <TouchableOpacity
                    disabled={isBusy}
                    onPress={() => handleAdvanceStatus(order, 'cooking')}
                    style={styles.primaryBtn}
                  >
                    <Text style={styles.primaryBtnText}>
                      {isBusy ? 'Memproses...' : 'Terima & Mulai Masak'}
                    </Text>
                  </TouchableOpacity>
                )}

                {order.status === 'cooking' && (
                  <TouchableOpacity
                    disabled={isBusy}
                    onPress={() => openCourierModal(order)}
                    style={styles.primaryBtn}
                  >
                    <Text style={styles.primaryBtnText}>
                      {isBusy ? 'Memproses...' : 'Tugaskan Kurir & Mulai Antar'}
                    </Text>
                  </TouchableOpacity>
                )}

                {(order.status === 'delivering' || order.status === 'picked_up') && (
                  <View style={styles.dualActionRow}>
                    <TouchableOpacity
                      onPress={() => router.push(`/order/${order.order_id}`)}
                      style={styles.outlineBtn}
                    >
                      <MapPin size={15} color={Colors.espressoBrown} />
                      <Text style={styles.outlineBtnText}>Pantau Peta</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={isBusy}
                      onPress={() => handleAdvanceStatus(order, 'completed')}
                      style={styles.completeBtn}
                    >
                      <Text style={styles.primaryBtnText}>
                        {isBusy ? '...' : 'Tandai Selesai'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      {/* ==================== MODAL PILIH KURIR ==================== */}
      <Modal visible={Boolean(assigningOrder)} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Pilih Kurir Pengantar</Text>
                <Text style={styles.modalSub}>
                  {assigningOrder?.order_code} · {assigningOrder?.restaurants?.nama}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setAssigningOrder(null)}>
                <X size={22} color={Colors.espressoBrown} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator={false}>
              <View style={{ gap: 8 }}>
                {couriers.map((c) => {
                  const selected = selectedCourierId === c.courier_id;
                  return (
                    <TouchableOpacity
                      key={c.courier_id}
                      activeOpacity={0.85}
                      onPress={() => setSelectedCourierId(c.courier_id)}
                      style={[styles.courierOption, selected && styles.courierOptionActive]}
                    >
                      <View style={styles.courierOptAvatar}>
                        <Text style={styles.courierOptInitial}>
                          {c.nama.slice(0, 2).toUpperCase()}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                          <Text style={styles.courierOptName}>{c.nama}</Text>
                          <Star size={12} color={Colors.warmAmber} fill={Colors.warmAmber} />
                          <Text style={styles.courierOptRating}>
                            {Number(c.rating).toFixed(1)}
                          </Text>
                        </View>
                        <Text style={styles.courierOptBike}>
                          {c.kendaraan} · {c.plat_kendaraan}
                        </Text>
                      </View>
                      <View style={[styles.radioOuter, selected && styles.radioOuterActive]}>
                        {selected && <View style={styles.radioInner} />}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={confirmAssignCourier}
              style={styles.confirmCourierBtn}
            >
              <CheckCircle2 size={17} color={Colors.pureWhite} />
              <Text style={styles.primaryBtnText}>Tugaskan & Mulai Pengantaran</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ==================== MODAL PREVIEW BUKTI PEMBAYARAN ==================== */}
      <Modal visible={Boolean(previewProofOrder)} transparent animationType="fade">
        <View style={styles.proofModalBackdrop}>
          <View style={styles.proofModalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Bukti Pembayaran</Text>
                <Text style={styles.modalSub}>
                  {previewProofOrder?.order_code} ·{' '}
                  {previewProofOrder ? formatRupiah(previewProofOrder.total) : ''}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setPreviewProofOrder(null)}>
                <X size={22} color={Colors.espressoBrown} />
              </TouchableOpacity>
            </View>

            {previewProofOrder?.bukti_pembayaran_url && (
              <Image
                source={{ uri: previewProofOrder.bukti_pembayaran_url }}
                style={styles.proofFullImg}
                resizeMode="contain"
              />
            )}

            <Text style={styles.proofMethodCaption}>
              Metode: {previewProofOrder?.metode_pembayaran}
            </Text>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.warmSand,
  },
  headerTitle: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.espressoBrown,
  },
  activeBadge: {
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  activeBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: 32,
    gap: 14,
  },
  pillsRow: {
    gap: 8,
  },
  pill: {
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pillActive: {
    backgroundColor: Colors.burntTangerine,
    borderColor: Colors.burntTangerine,
  },
  pillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  card: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: Spacing.lg,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.warmSand,
  },
  orderCode: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  statusBadge: {
    backgroundColor: Colors.softApricot,
    borderWidth: 1,
    borderColor: Colors.burntTangerine,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  statusBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.burntTangerineDeep,
  },
  routeTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
  },
  gisTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.warmAlabaster,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  gisTagText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  itemsText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  courierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  courierText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.mutedSage,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  totalLabel: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.warmTaupe,
  },
  totalVal: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  proofBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.softApricot,
    borderWidth: 1,
    borderColor: 'rgba(232,106,36,0.35)',
    borderRadius: Radius.full,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  proofBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.burntTangerineDeep,
  },
  primaryBtn: {
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCourierBtn: {
    flexDirection: 'row',
    gap: 8,
    height: 46,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.pureWhite,
  },
  dualActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    height: 42,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.warmCocoa,
    backgroundColor: Colors.pureWhite,
  },
  outlineBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  completeBtn: {
    flex: 1,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.mutedSage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.warmTaupe,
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
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalTitle: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.espressoBrown,
  },
  modalSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  courierOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    padding: 12,
    backgroundColor: Colors.pureWhite,
  },
  courierOptionActive: {
    borderColor: Colors.burntTangerine,
    backgroundColor: Colors.softApricot,
  },
  courierOptAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.espressoBrown,
    alignItems: 'center',
    justifyContent: 'center',
  },
  courierOptInitial: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.pureWhite,
  },
  courierOptName: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  courierOptRating: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  courierOptBike: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.warmSand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: Colors.burntTangerine,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.burntTangerine,
  },
  proofModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(61,37,30,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  proofModalCard: {
    width: '100%',
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    gap: 12,
  },
  proofFullImg: {
    width: '100%',
    height: 300,
    borderRadius: Radius.md,
    backgroundColor: Colors.warmAlabaster,
  },
  proofMethodCaption: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.warmTaupe,
    textAlign: 'center',
  },
});
