import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { ArrowRight } from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store/useAuthStore';
import { fetchUserOrders } from '../../src/services/dataService';
import { formatDistanceKm, formatRupiah, getOrderStatusLabel } from '../../src/lib/gis';
import type { Order } from '../../src/types/database';

export default function OrdersScreen() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const session = useAuthStore((s) => s.session);

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tab, setTab] = useState<'active' | 'history'>('active');

  const loadOrders = useCallback(
    async (isRefresh = false) => {
      const uid = profile?.user_id || session?.user?.id;
      if (!uid) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const list = await fetchUserOrders(uid);
        setOrders(list);
      } catch {
        // silent offline
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [profile?.user_id, session?.user?.id]
  );

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  const activeOrders = orders.filter((o) =>
    ['confirmed', 'cooking', 'picked_up', 'delivering'].includes(o.status)
  );
  const historyOrders = orders.filter((o) => ['completed', 'cancelled'].includes(o.status));
  const shown = tab === 'active' ? activeOrders : historyOrders;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Sticky Header + Segmented Tabs */}
      <View style={styles.header}>
        <Text style={styles.title}>Pesanan Saya</Text>
        <View style={styles.segmented}>
          <TouchableOpacity
            onPress={() => setTab('active')}
            style={[styles.segBtn, tab === 'active' && styles.segBtnActive]}
          >
            <Text style={[styles.segText, tab === 'active' && styles.segTextActive]}>
              Sedang Berjalan ({activeOrders.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setTab('history')}
            style={[styles.segBtn, tab === 'history' && styles.segBtnActive]}
          >
            <Text style={[styles.segText, tab === 'history' && styles.segTextActive]}>
              Riwayat ({historyOrders.length})
            </Text>
          </TouchableOpacity>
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
        {loading ? (
          <View style={styles.emptyBox}>
            <ActivityIndicator size="large" color={Colors.burntTangerine} />
          </View>
        ) : shown.length === 0 ? (
          <View style={[styles.emptyBox, Shadows.card]}>
            <Text style={styles.emptyTitle}>
              {tab === 'active' ? 'Tidak ada pesanan berjalan' : 'Belum ada riwayat pesanan'}
            </Text>
            <Text style={styles.emptySub}>
              Pesan makanan dari 20 restoran populer sekitar UNLA sekarang!
            </Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)')} style={styles.emptyBtn}>
              <Text style={styles.emptyBtnText}>Cari Makanan</Text>
            </TouchableOpacity>
          </View>
        ) : (
          shown.map((order) => {
            const count = order.order_details?.reduce((s, i) => s + i.jumlah, 0) || 1;
            const isCompleted = order.status === 'completed';
            return (
              <View key={order.order_id} style={[styles.card, Shadows.card]}>
                <View style={styles.cardRow}>
                  <Image
                    source={{
                      uri:
                        order.restaurants?.foto_url ||
                        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=300&q=80',
                    }}
                    style={styles.thumb}
                  />
                  <View style={styles.info}>
                    <View style={styles.topRow}>
                      <Text style={styles.restoName} numberOfLines={1}>
                        {order.restaurants?.nama || 'Restoran Mitra'}
                      </Text>
                      <View
                        style={[
                          styles.statusPill,
                          isCompleted && {
                            backgroundColor: Colors.pureWhite,
                            borderWidth: 1,
                            borderColor: Colors.warmSand,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.statusDot,
                            isCompleted && { backgroundColor: Colors.mutedSage },
                          ]}
                        />
                        <Text
                          style={[
                            styles.statusText,
                            isCompleted && { color: Colors.mutedSage },
                          ]}
                        >
                          {getOrderStatusLabel(order.status)}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.metaText}>
                      {order.order_code} · {count} item · {formatRupiah(order.total)} ·{' '}
                      {formatDistanceKm(order.jarak_km)}
                    </Text>
                  </View>
                </View>

                {!isCompleted ? (
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => router.push(`/order/${order.order_id}`)}
                    style={styles.trackBtn}
                  >
                    <Text style={styles.trackBtnText}>Lacak Kurir di Peta</Text>
                    <ArrowRight size={15} color={Colors.pureWhite} />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.historyActions}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => router.push(`/restaurant/${order.restaurant_id}`)}
                      style={styles.reorderBtn}
                    >
                      <Text style={styles.reorderBtnText}>Pesan Lagi</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })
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
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.warmSand,
    gap: 12,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 22,
    color: Colors.espressoBrown,
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: 4,
    gap: 6,
  },
  segBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  segBtnActive: {
    backgroundColor: Colors.burntTangerine,
  },
  segText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  segTextActive: {
    color: Colors.pureWhite,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: 40,
    gap: 14,
  },
  card: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: Spacing.lg,
    gap: 12,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: {
    width: 62,
    height: 62,
    borderRadius: Radius.md,
    backgroundColor: Colors.softApricot,
  },
  info: {
    flex: 1,
    gap: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  restoName: {
    flex: 1,
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.burntTangerine,
  },
  statusText: {
    fontFamily: Fonts.semiBold,
    fontSize: 10,
    color: Colors.burntTangerineDeep,
  },
  metaText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  trackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
  },
  trackBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.pureWhite,
  },
  historyActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  reorderBtn: {
    borderWidth: 1,
    borderColor: Colors.warmCocoa,
    borderRadius: Radius.md,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  reorderBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  emptyBox: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontFamily: Fonts.bold,
    fontSize: 16,
    color: Colors.espressoBrown,
  },
  emptySub: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.warmTaupe,
    textAlign: 'center',
  },
  emptyBtn: {
    marginTop: 6,
    backgroundColor: Colors.burntTangerine,
    borderRadius: Radius.md,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  emptyBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.pureWhite,
  },
});
