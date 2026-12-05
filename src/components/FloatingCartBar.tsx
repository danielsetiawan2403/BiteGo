import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ShoppingBag, ArrowRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../constants/theme';
import { useCartStore } from '../store/useCartStore';
import { formatRupiah } from '../lib/gis';

interface FloatingCartBarProps {
  bottomOffset?: number;
}

export function FloatingCartBar({ bottomOffset = 14 }: FloatingCartBarProps) {
  const router = useRouter();
  const restaurant = useCartStore((s) => s.restaurant);
  const items = useCartStore((s) => s.items);

  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.food.harga * i.quantity, 0);

  if (count === 0 || !restaurant) return null;

  return (
    <View style={[styles.wrapper, { bottom: bottomOffset }]}>
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => router.push('/cart')}
        style={[styles.bar, Shadows.floating]}
      >
        <View style={styles.left}>
          <View style={styles.iconCircle}>
            <ShoppingBag size={18} color={Colors.pureWhite} />
          </View>
          <View style={styles.meta}>
            <Text style={styles.countText} numberOfLines={1}>
              {count} item · {restaurant.nama}
            </Text>
            <Text style={styles.priceText}>{formatRupiah(subtotal)}</Text>
          </View>
        </View>
        <View style={styles.cta}>
          <Text style={styles.ctaText}>Keranjang</Text>
          <ArrowRight size={15} color={Colors.pureWhite} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 40,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.espressoBrown,
    borderRadius: Radius.lg,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
    paddingRight: 10,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  meta: {
    flex: 1,
  },
  countText: {
    color: 'rgba(255,255,255,0.82)',
    fontFamily: Fonts.medium,
    fontSize: 12,
  },
  priceText: {
    color: Colors.pureWhite,
    fontFamily: Fonts.bold,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.burntTangerine,
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  ctaText: {
    color: Colors.pureWhite,
    fontFamily: Fonts.semiBold,
    fontSize: 13,
  },
});
