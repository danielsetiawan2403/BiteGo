import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FoodItem, Restaurant } from '../types/database';

export interface CartLine {
  food: FoodItem;
  quantity: number;
  note?: string;
}

interface CartState {
  restaurant: Pick<
    Restaurant,
    'restaurant_id' | 'nama' | 'alamat' | 'latitude' | 'longitude' | 'foto_url' | 'kategori'
  > | null;
  items: CartLine[];
  addItem: (
    restaurant: Pick<
      Restaurant,
      'restaurant_id' | 'nama' | 'alamat' | 'latitude' | 'longitude' | 'foto_url' | 'kategori'
    >,
    food: FoodItem,
    note?: string
  ) => void;
  decrementItem: (foodId: string) => void;
  removeItem: (foodId: string) => void;
  clearCart: () => void;
  getItemQuantity: (foodId: string) => number;
  getTotalCount: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      restaurant: null,
      items: [],

      addItem: (restaurant, food, note) => {
        const current = get();
        // Jika pindah restoran, ganti keranjang dengan restoran baru
        if (current.restaurant && current.restaurant.restaurant_id !== restaurant.restaurant_id) {
          set({
            restaurant,
            items: [{ food, quantity: 1, note }],
          });
          return;
        }

        const idx = current.items.findIndex((i) => i.food.food_id === food.food_id);
        if (idx >= 0) {
          const next = [...current.items];
          next[idx] = {
            ...next[idx],
            quantity: next[idx].quantity + 1,
            note: note ?? next[idx].note,
          };
          set({ restaurant, items: next });
        } else {
          set({
            restaurant,
            items: [...current.items, { food, quantity: 1, note }],
          });
        }
      },

      decrementItem: (foodId) => {
        const current = get();
        const next = current.items
          .map((i) => (i.food.food_id === foodId ? { ...i, quantity: i.quantity - 1 } : i))
          .filter((i) => i.quantity > 0);
        set({
          items: next,
          restaurant: next.length > 0 ? current.restaurant : null,
        });
      },

      removeItem: (foodId) => {
        const current = get();
        const next = current.items.filter((i) => i.food.food_id !== foodId);
        set({
          items: next,
          restaurant: next.length > 0 ? current.restaurant : null,
        });
      },

      clearCart: () => set({ restaurant: null, items: [] }),

      getItemQuantity: (foodId) =>
        get().items.find((i) => i.food.food_id === foodId)?.quantity ?? 0,

      getTotalCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      getSubtotal: () =>
        get().items.reduce((sum, i) => sum + i.food.harga * i.quantity, 0),
    }),
    {
      name: 'bitego-cart-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
