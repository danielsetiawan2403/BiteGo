/**
 * BiteGo — Warm Culinary Modern Design System
 * Sumber kanonik: desain/stitch_bitego_gis_food_delivery_app/bitego_design_system.md
 */

export const Colors = {
  // 60% Netral Hangat
  warmAlabaster: '#FAF7F2',
  pureWhite: '#FFFFFF',
  warmSand: '#EAE0D5',

  // 30% Struktur Coklat
  espressoBrown: '#3D251E',
  warmCocoa: '#7A543E',
  warmTaupe: '#786960',

  // 10% Aksen Utama (Oren Matang)
  burntTangerine: '#E86A24',
  burntTangerineDeep: '#B94D06',
  softApricot: '#FDF0E7',

  // Aksen Semantik & GIS
  mutedSage: '#2E7D5B',
  mutedSageTint: '#EAF5F0',
  warmAmber: '#D99B26',
  warmAmberTint: '#FDF6E4',
  brickRed: '#C93B2B',
  brickRedTint: '#FCECEB',

  // Alias Semantik
  background: '#FAF7F2',
  surface: '#FFFFFF',
  onBackground: '#3D251E',
  onSurface: '#3D251E',
  outline: '#EAE0D5',
  outlineMuted: '#786960',
} as const;

export const CategoryColors: Record<string, string> = {
  'Nasi & Sunda': '#E86A24',
  'Mi & Bakso': '#7A543E',
  'Jepang & Western': '#3D251E',
  'Sate & Bakaran': '#B94D06',
  'Jajanan & Minuman': '#D99B26',
};

export const CATEGORIES = [
  'Semua',
  'Nasi & Sunda',
  'Mi & Bakso',
  'Jepang & Western',
  'Sate & Bakaran',
  'Jajanan & Minuman',
] as const;

export type FoodCategory = (typeof CATEGORIES)[number];

export const RADIUS_OPTIONS = [1, 2, 3, 5] as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  sheet: 24,
  full: 9999,
} as const;

export const Fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
} as const;

export const Shadows = {
  card: {
    shadowColor: '#3D251E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  floating: {
    shadowColor: '#3D251E',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;
