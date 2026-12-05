import { create } from 'zustand';
import NetInfo from '@react-native-community/netinfo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Restaurant, FoodItem } from '../types/database';

const CACHE_RESTAURANTS_KEY = 'bitego-cache-restaurants';
const CACHE_FOODS_PREFIX = 'bitego-cache-foods-';

interface NetworkState {
  isOnline: boolean;
  cachedRestaurantCount: number;
  lastSyncedAt: string | null;
  initNetworkListener: () => () => void;
  saveRestaurantsCache: (restaurants: Restaurant[]) => Promise<void>;
  loadRestaurantsCache: () => Promise<Restaurant[]>;
  saveFoodsCache: (restaurantId: string, foods: FoodItem[]) => Promise<void>;
  loadFoodsCache: (restaurantId: string) => Promise<FoodItem[]>;
}

export const useNetworkStore = create<NetworkState>((set) => ({
  isOnline: true,
  cachedRestaurantCount: 0,
  lastSyncedAt: null,

  initNetworkListener: () => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = Boolean(state.isConnected && state.isInternetReachable !== false);
      set({ isOnline: connected });
    });

    // Baca info cache awal
    AsyncStorage.getItem(CACHE_RESTAURANTS_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          set({
            cachedRestaurantCount: parsed?.items?.length || 0,
            lastSyncedAt: parsed?.syncedAt || null,
          });
        }
      })
      .catch(() => {});

    return unsubscribe;
  },

  saveRestaurantsCache: async (restaurants) => {
    const syncedAt = new Date().toISOString();
    await AsyncStorage.setItem(
      CACHE_RESTAURANTS_KEY,
      JSON.stringify({ items: restaurants, syncedAt })
    );
    set({ cachedRestaurantCount: restaurants.length, lastSyncedAt: syncedAt });
  },

  loadRestaurantsCache: async () => {
    try {
      const raw = await AsyncStorage.getItem(CACHE_RESTAURANTS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return (parsed?.items as Restaurant[]) || [];
    } catch {
      return [];
    }
  },

  saveFoodsCache: async (restaurantId, foods) => {
    await AsyncStorage.setItem(`${CACHE_FOODS_PREFIX}${restaurantId}`, JSON.stringify(foods));
  },

  loadFoodsCache: async (restaurantId) => {
    try {
      const raw = await AsyncStorage.getItem(`${CACHE_FOODS_PREFIX}${restaurantId}`);
      if (!raw) return [];
      return JSON.parse(raw) as FoodItem[];
    } catch {
      return [];
    }
  },
}));
