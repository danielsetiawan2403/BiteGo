import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { Colors, Fonts, Spacing } from '../constants/theme';
import { useNetworkStore } from '../store/useNetworkStore';

export function OfflineBanner() {
  const isOnline = useNetworkStore((s) => s.isOnline);
  const cachedCount = useNetworkStore((s) => s.cachedRestaurantCount);

  if (isOnline) return null;

  return (
    <View style={styles.banner}>
      <WifiOff size={15} color={Colors.pureWhite} />
      <Text style={styles.text} numberOfLines={1}>
        Koneksi terputus · Menampilkan {cachedCount || 20} data tersimpan
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.brickRed,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 8,
  },
  text: {
    color: Colors.pureWhite,
    fontFamily: Fonts.semiBold,
    fontSize: 12,
  },
});
