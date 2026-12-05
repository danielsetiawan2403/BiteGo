import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Plus, Search, Trash2, X } from 'lucide-react-native';
import { CATEGORIES, Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import {
  deleteFoodAdmin,
  deleteRestaurantAdmin,
  fetchAllRestaurants,
  fetchRestaurantDetail,
  toggleRestaurantOpenAdmin,
  upsertFoodAdmin,
} from '../../src/services/dataService';
import { formatRupiah } from '../../src/lib/gis';
import type { FoodItem, Restaurant } from '../../src/types/database';

export default function AdminRestaurantsScreen() {
  const router = useRouter();

  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('Semua');

  // Modal Kelola Menu per Restoran
  const [menuResto, setMenuResto] = useState<Restaurant | null>(null);
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [loadingFoods, setLoadingFoods] = useState(false);

  // Form Tambah Menu
  const [newFoodName, setNewFoodName] = useState('');
  const [newFoodPrice, setNewFoodPrice] = useState('');
  const [newFoodDesc, setNewFoodDesc] = useState('');
  const [savingFood, setSavingFood] = useState(false);

  const loadRestaurants = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const list = await fetchAllRestaurants();
      setRestaurants(list);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRestaurants();
    }, [loadRestaurants])
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return restaurants.filter((r) => {
      const matchCat = category === 'Semua' || r.kategori === category;
      const matchQ =
        !q || r.nama.toLowerCase().includes(q) || r.alamat.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [restaurants, search, category]);

  const handleToggleOpen = async (resto: Restaurant, val: boolean) => {
    setRestaurants((prev) =>
      prev.map((r) => (r.restaurant_id === resto.restaurant_id ? { ...r, is_open: val } : r))
    );
    try {
      await toggleRestaurantOpenAdmin(resto.restaurant_id, val);
    } catch (err: any) {
      Alert.alert('Gagal Update Status', err?.message || 'Coba lagi.');
      loadRestaurants();
    }
  };

  const handleDeleteRestaurant = (resto: Restaurant) => {
    Alert.alert(
      'Hapus Restoran?',
      `Hapus "${resto.nama}" dari database spasial? (Restoran yang sudah punya riwayat transaksi mungkin ditolak oleh foreign key)`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteRestaurantAdmin(resto.restaurant_id);
              setRestaurants((prev) =>
                prev.filter((r) => r.restaurant_id !== resto.restaurant_id)
              );
            } catch (err: any) {
              Alert.alert('Tidak Dapat Menghapus', err?.message || 'Restoran masih terhubung ke riwayat pesanan.');
            }
          },
        },
      ]
    );
  };

  const openMenuManager = async (resto: Restaurant) => {
    setMenuResto(resto);
    setLoadingFoods(true);
    try {
      const res = await fetchRestaurantDetail(resto.restaurant_id);
      setFoods(res.foods);
    } finally {
      setLoadingFoods(false);
    }
  };

  const handleAddFood = async () => {
    if (!menuResto || !newFoodName.trim() || !newFoodPrice.trim()) {
      Alert.alert('Lengkapi Data Menu', 'Masukkan nama makanan dan harga.');
      return;
    }
    setSavingFood(true);
    try {
      const created = await upsertFoodAdmin({
        restaurant_id: menuResto.restaurant_id,
        nama_makanan: newFoodName.trim(),
        deskripsi: newFoodDesc.trim() || 'Menu spesial mitra BiteGo',
        harga: Number(newFoodPrice.replace(/[^0-9]/g, '')) || 20000,
        kategori_menu: 'Menu Utama',
        is_available: true,
      });
      setFoods((prev) => [...prev, created]);
      setNewFoodName('');
      setNewFoodPrice('');
      setNewFoodDesc('');
    } catch (err: any) {
      Alert.alert('Gagal Menambah Menu', err?.message || 'Terjadi kesalahan.');
    } finally {
      setSavingFood(false);
    }
  };

  const handleToggleFoodAvailable = async (food: FoodItem, val: boolean) => {
    setFoods((prev) =>
      prev.map((f) => (f.food_id === food.food_id ? { ...f, is_available: val } : f))
    );
    await upsertFoodAdmin({
      food_id: food.food_id,
      restaurant_id: food.restaurant_id,
      nama_makanan: food.nama_makanan,
      deskripsi: food.deskripsi || '',
      harga: food.harga,
      kategori_menu: food.kategori_menu,
      foto: food.foto || undefined,
      is_available: val,
    }).catch(() => {});
  };

  const handleDeleteFood = async (food: FoodItem) => {
    try {
      await deleteFoodAdmin(food.food_id);
      setFoods((prev) => prev.filter((f) => f.food_id !== food.food_id));
    } catch (err: any) {
      Alert.alert('Tidak Dapat Dihapus', err?.message || 'Menu sudah pernah dipesan.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Top Bar */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Kelola Restoran</Text>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => router.push('/(admin)/restaurant-form')}
          style={styles.addBtn}
        >
          <Plus size={15} color={Colors.pureWhite} />
          <Text style={styles.addBtnText}>Tambah</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadRestaurants(true)}
            tintColor={Colors.burntTangerine}
            colors={[Colors.burntTangerine]}
          />
        }
      >
        {/* Search */}
        <View style={[styles.searchBox, Shadows.card]}>
          <Search size={18} color={Colors.warmCocoa} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Cari nama restoran atau alamat..."
            placeholderTextColor={Colors.warmTaupe}
          />
        </View>

        {/* Category Filter */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                onPress={() => setCategory(cat)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && { color: Colors.pureWhite }]}>
                  {cat === 'Semua' ? `Semua (${restaurants.length})` : cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* List */}
        {loading ? (
          <ActivityIndicator size="large" color={Colors.burntTangerine} style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.listCol}>
            {filtered.map((resto) => (
              <View key={resto.restaurant_id} style={[styles.card, Shadows.card]}>
                <View style={styles.cardTop}>
                  <Image
                    source={{
                      uri:
                        resto.foto_url ||
                        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=300&q=80',
                    }}
                    style={styles.thumb}
                  />
                  <View style={styles.cardMeta}>
                    <View style={styles.nameToggleRow}>
                      <Text style={styles.restoName} numberOfLines={1}>
                        {resto.nama}
                      </Text>
                      <Switch
                        value={resto.is_open}
                        onValueChange={(v) => handleToggleOpen(resto, v)}
                        trackColor={{ false: Colors.warmSand, true: Colors.mutedSage }}
                        thumbColor={Colors.pureWhite}
                      />
                    </View>
                    <Text style={styles.coordSub} numberOfLines={1}>
                      {resto.kategori} · {resto.latitude.toFixed(5)}, {resto.longitude.toFixed(5)}
                    </Text>
                  </View>
                </View>

                <View style={styles.actionsRow}>
                  <View style={styles.leftActions}>
                    <TouchableOpacity
                      onPress={() => openMenuManager(resto)}
                      style={styles.menuBtn}
                    >
                      <Text style={styles.menuBtnText}>Kelola Menu</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() =>
                        router.push({
                          pathname: '/(admin)/restaurant-form',
                          params: { id: resto.restaurant_id },
                        })
                      }
                      style={styles.editBtn}
                    >
                      <Text style={styles.editBtnText}>Edit & Peta</Text>
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteRestaurant(resto)}
                    style={styles.delBtn}
                  >
                    <Trash2 size={17} color={Colors.brickRed} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Modal Kelola Menu per Restoran */}
      <Modal visible={Boolean(menuResto)} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  Menu · {menuResto?.nama}
                </Text>
                <Text style={styles.modalSub}>Tambah, ubah stok, atau hapus menu makanan</Text>
              </View>
              <TouchableOpacity onPress={() => setMenuResto(null)}>
                <X size={22} color={Colors.espressoBrown} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 280 }} showsVerticalScrollIndicator={false}>
              {loadingFoods ? (
                <ActivityIndicator color={Colors.burntTangerine} style={{ marginVertical: 20 }} />
              ) : foods.length === 0 ? (
                <Text style={styles.emptyMenuText}>Belum ada menu terdaftar.</Text>
              ) : (
                foods.map((f) => (
                  <View key={f.food_id} style={styles.foodRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.foodName}>{f.nama_makanan}</Text>
                      <Text style={styles.foodPrice}>{formatRupiah(f.harga)}</Text>
                    </View>
                    <Switch
                      value={f.is_available}
                      onValueChange={(v) => handleToggleFoodAvailable(f, v)}
                      trackColor={{ false: Colors.warmSand, true: Colors.mutedSage }}
                      thumbColor={Colors.pureWhite}
                    />
                    <TouchableOpacity
                      onPress={() => handleDeleteFood(f)}
                      style={styles.delBtn}
                    >
                      <Trash2 size={16} color={Colors.brickRed} />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>

            {/* Quick Add Menu Form */}
            <View style={styles.addMenuForm}>
              <Text style={styles.addMenuTitle}>+ Tambah Menu Baru</Text>
              <View style={styles.addMenuRow}>
                <TextInput
                  style={[styles.miniInput, { flex: 1.5 }]}
                  value={newFoodName}
                  onChangeText={setNewFoodName}
                  placeholder="Nama menu"
                  placeholderTextColor={Colors.warmTaupe}
                />
                <TextInput
                  style={[styles.miniInput, { flex: 1 }]}
                  value={newFoodPrice}
                  onChangeText={setNewFoodPrice}
                  placeholder="Harga (Rp)"
                  placeholderTextColor={Colors.warmTaupe}
                  keyboardType="numeric"
                />
              </View>
              <TextInput
                style={styles.miniInput}
                value={newFoodDesc}
                onChangeText={setNewFoodDesc}
                placeholder="Deskripsi singkat menu"
                placeholderTextColor={Colors.warmTaupe}
              />
              <TouchableOpacity
                disabled={savingFood}
                onPress={handleAddFood}
                style={styles.saveFoodBtn}
              >
                {savingFood ? (
                  <ActivityIndicator color={Colors.pureWhite} />
                ) : (
                  <Text style={styles.saveFoodBtnText}>Simpan Menu</Text>
                )}
              </TouchableOpacity>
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
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.burntTangerine,
    borderRadius: Radius.full,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  addBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.pureWhite,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: 32,
    gap: 14,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    paddingHorizontal: 14,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  chipsRow: {
    gap: 8,
  },
  chip: {
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: Colors.burntTangerine,
    borderColor: Colors.burntTangerine,
  },
  chipText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  listCol: {
    gap: 12,
  },
  card: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: 14,
    gap: 12,
  },
  cardTop: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: {
    width: 58,
    height: 58,
    borderRadius: Radius.md,
    backgroundColor: Colors.softApricot,
  },
  cardMeta: {
    flex: 1,
    gap: 2,
  },
  nameToggleRow: {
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
  coordSub: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.warmSand,
  },
  leftActions: {
    flexDirection: 'row',
    gap: 8,
  },
  menuBtn: {
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  menuBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
  },
  editBtn: {
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmCocoa,
    borderRadius: Radius.full,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  editBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  delBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.brickRedTint,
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
  emptyMenuText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    color: Colors.warmTaupe,
    textAlign: 'center',
    paddingVertical: 16,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.warmSand,
  },
  foodName: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  foodPrice: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
    fontVariant: ['tabular-nums'],
  },
  addMenuForm: {
    backgroundColor: Colors.warmAlabaster,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: 12,
    gap: 8,
  },
  addMenuTitle: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  addMenuRow: {
    flexDirection: 'row',
    gap: 8,
  },
  miniInput: {
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    height: 40,
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  saveFoodBtn: {
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveFoodBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.pureWhite,
  },
});
