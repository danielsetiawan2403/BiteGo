import { supabase } from '../lib/supabase';
import { calculateHaversineKm, type GeoPoint } from '../lib/gis';
import { useNetworkStore } from '../store/useNetworkStore';
import type {
  AdminDashboardStats,
  Courier,
  DeliveryLocation,
  FoodItem,
  Order,
  OrderStatus,
  Restaurant,
} from '../types/database';

/**
 * Mencari restoran terdekat menggunakan PostGIS RPC (ST_DWithin & ST_Distance).
 * Jika sedang offline atau jaringan error, otomatis memuat dari cache lokal + Haversine.
 */
export async function fetchNearbyRestaurants(params: {
  coords: GeoPoint;
  radiusKm: number | null;
  kategori?: string;
}): Promise<Restaurant[]> {
  const { coords, radiusKm, kategori } = params;
  const network = useNetworkStore.getState();

  try {
    if (!network.isOnline) {
      throw new Error('offline');
    }

    const { data, error } = await supabase.rpc('get_nearby_restaurants', {
      p_lat: coords.latitude,
      p_lng: coords.longitude,
      p_radius_km: radiusKm,
      p_kategori: !kategori || kategori === 'Semua' ? null : kategori,
    });

    if (error) throw error;

    const list = (data || []).map((r: any) => ({
      ...r,
      rating: Number(r.rating),
      distance_km: Number(r.distance_km),
      recommendation_score: Number(r.recommendation_score),
    })) as Restaurant[];

    // Simpan seluruh katalog ke cache offline bila tanpa batas radius atau >= 5 km
    if ((radiusKm === null || radiusKm >= 5) && (!kategori || kategori === 'Semua')) {
      network.saveRestaurantsCache(list).catch(() => {});
    }

    return list;
  } catch {
    // Fallback offline cache dengan Haversine client-side
    const cached = await network.loadRestaurantsCache();
    const normRadius = radiusKm ?? 5;
    return cached
      .map((r) => {
        const dist = calculateHaversineKm(coords, {
          latitude: r.latitude,
          longitude: r.longitude,
        });
        const score =
          Math.max(0, 1 - dist / Math.max(normRadius, 0.1)) * 60 +
          (Number(r.rating) / 5) * 40;
        return {
          ...r,
          distance_km: dist,
          recommendation_score: Number(score.toFixed(2)),
        };
      })
      .filter((r) => {
        const inRadius = radiusKm === null || (r.distance_km ?? 99) <= radiusKm;
        const matchCat = !kategori || kategori === 'Semua' || r.kategori === kategori;
        return inRadius && matchCat;
      })
      .sort((a, b) => (a.distance_km ?? 0) - (b.distance_km ?? 0));
  }
}

export async function fetchAllRestaurants(): Promise<Restaurant[]> {
  const network = useNetworkStore.getState();
  try {
    const { data, error } = await supabase
      .from('restaurants')
      .select('restaurant_id, nama, kategori, alamat, latitude, longitude, rating, jam_buka, foto_url, is_open, created_at')
      .order('nama', { ascending: true });
    if (error) throw error;
    const list = (data || []).map((r: any) => ({ ...r, rating: Number(r.rating) })) as Restaurant[];
    network.saveRestaurantsCache(list).catch(() => {});
    return list;
  } catch {
    return network.loadRestaurantsCache();
  }
}

export async function fetchRestaurantDetail(
  restaurantId: string
): Promise<{ restaurant: Restaurant | null; foods: FoodItem[] }> {
  const network = useNetworkStore.getState();
  try {
    const [resResto, resFoods] = await Promise.all([
      supabase
        .from('restaurants')
        .select('restaurant_id, nama, kategori, alamat, latitude, longitude, rating, jam_buka, foto_url, is_open')
        .eq('restaurant_id', restaurantId)
        .single(),
      supabase
        .from('foods')
        .select('food_id, restaurant_id, nama_makanan, deskripsi, harga, kategori_menu, foto, is_available')
        .eq('restaurant_id', restaurantId)
        .order('nama_makanan', { ascending: true }),
    ]);

    if (resResto.error) throw resResto.error;
    const restaurant = { ...resResto.data, rating: Number(resResto.data.rating) } as Restaurant;
    const foods = (resFoods.data || []) as FoodItem[];

    network.saveFoodsCache(restaurantId, foods).catch(() => {});
    return { restaurant, foods };
  } catch {
    const cachedRestos = await network.loadRestaurantsCache();
    const restaurant = cachedRestos.find((r) => r.restaurant_id === restaurantId) || null;
    const foods = await network.loadFoodsCache(restaurantId);
    return { restaurant, foods };
  }
}

export async function uploadPaymentProof(
  localUri: string,
  userId: string
): Promise<string> {
  // Jika pengguna memakai contoh struk simulasi URL https, langsung gunakan
  if (localUri.startsWith('http://') || localUri.startsWith('https://')) {
    return localUri;
  }

  const ext = localUri.split('.').pop()?.toLowerCase() || 'jpg';
  const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
  const contentType =
    safeExt === 'png' ? 'image/png' : safeExt === 'webp' ? 'image/webp' : 'image/jpeg';
  const filePath = `${userId}/${Date.now()}.${safeExt}`;

  const response = await fetch(localUri);
  const arrayBuffer = await response.arrayBuffer();

  const { error } = await supabase.storage
    .from('payment-proofs')
    .upload(filePath, arrayBuffer, {
      contentType,
      upsert: true,
    });

  if (error) throw error;

  const { data: pub } = supabase.storage.from('payment-proofs').getPublicUrl(filePath);
  return pub.publicUrl;
}

export async function createOrder(payload: {
  userId: string;
  restaurantId: string;
  subtotal: number;
  ongkir: number;
  biayaLayanan: number;
  total: number;
  alamatPengiriman: string;
  catatanAlamat: string;
  destLatitude: number;
  destLongitude: number;
  jarakKm: number;
  estimasiMenit: number;
  metodePembayaran: string;
  buktiPembayaranUrl?: string | null;
  items: { foodId: string; namaMakanan: string; jumlah: number; harga: number; catatan?: string }[];
}): Promise<Order> {
  const orderCode = `#BG-${new Date().getFullYear()}-${String(
    Math.floor(100 + Math.random() * 900)
  )}`;

  // Sesuai probis: pesanan baru masuk (confirmed) BELUM mendapat kurir (courier_id = null).
  // Kurir baru ditugaskan oleh Admin saat pesanan selesai dimasak -> status 'delivering'.
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      order_code: orderCode,
      user_id: payload.userId,
      restaurant_id: payload.restaurantId,
      courier_id: null,
      subtotal: payload.subtotal,
      ongkir: payload.ongkir,
      biaya_layanan: payload.biayaLayanan,
      total: payload.total,
      status: 'confirmed',
      alamat_pengiriman: payload.alamatPengiriman,
      catatan_alamat: payload.catatanAlamat || null,
      dest_latitude: payload.destLatitude,
      dest_longitude: payload.destLongitude,
      jarak_km: payload.jarakKm,
      estimasi_menit: payload.estimasiMenit,
      metode_pembayaran: payload.metodePembayaran,
      bukti_pembayaran_url: payload.buktiPembayaranUrl || null,
    })
    .select('*')
    .single();

  if (orderErr || !order) throw orderErr || new Error('Gagal membuat pesanan');

  const detailsPayload = payload.items.map((item) => ({
    order_id: order.order_id,
    food_id: item.foodId,
    nama_makanan_snapshot: item.namaMakanan,
    jumlah: item.jumlah,
    harga: item.harga,
    catatan: item.catatan || null,
  }));

  const { error: detailsErr } = await supabase.from('order_details').insert(detailsPayload);
  if (detailsErr) throw detailsErr;

  return order as Order;
}

export async function fetchUserOrders(userId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `*,
      restaurants (restaurant_id, nama, alamat, latitude, longitude, foto_url, kategori),
      couriers (*),
      order_details (*)`
    )
    .eq('user_id', userId)
    .order('tanggal', { ascending: false });

  if (error) throw error;
  return (data || []) as Order[];
}

export async function fetchOrderById(orderId: string): Promise<Order | null> {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `*,
      restaurants (restaurant_id, nama, alamat, latitude, longitude, foto_url, kategori),
      couriers (*),
      users (user_id, nama, email, no_hp),
      order_details (*)`
    )
    .eq('order_id', orderId)
    .single();

  if (error) return null;
  return data as Order;
}

export async function fetchLatestDeliveryLocation(
  orderId: string
): Promise<DeliveryLocation | null> {
  const { data } = await supabase
    .from('delivery_locations')
    .select('delivery_id, order_id, latitude, longitude, timestamp')
    .eq('order_id', orderId)
    .order('timestamp', { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data as DeliveryLocation) || null;
}

export async function recordDeliveryLocation(
  orderId: string,
  point: GeoPoint
): Promise<void> {
  await supabase.from('delivery_locations').insert({
    order_id: orderId,
    latitude: point.latitude,
    longitude: point.longitude,
  });
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  courierId?: string | null
): Promise<void> {
  const patch: Record<string, any> = { status };

  if (courierId) {
    patch.courier_id = courierId;
  }

  const { error } = await supabase.from('orders').update(patch).eq('order_id', orderId);
  if (error) throw error;
}

// ========================== ADMIN API SERVICES ==========================

export async function fetchAdminStats(): Promise<AdminDashboardStats> {
  const { data, error } = await supabase.rpc('get_admin_dashboard_stats', {
    p_center_lat: -6.931222,
    p_center_lng: 107.615306,
  });
  if (error) throw error;
  return data as AdminDashboardStats;
}

export async function fetchAllOrdersAdmin(): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(
      `*,
      restaurants (restaurant_id, nama, alamat, latitude, longitude, foto_url, kategori),
      couriers (*),
      users (user_id, nama, email, no_hp),
      order_details (*)`
    )
    .order('tanggal', { ascending: false });

  if (error) throw error;
  return (data || []) as Order[];
}

export async function upsertRestaurantAdmin(payload: {
  restaurant_id?: string;
  nama: string;
  kategori: string;
  alamat: string;
  latitude: number;
  longitude: number;
  jam_buka: string;
  foto_url?: string;
  is_open: boolean;
  rating?: number;
}): Promise<Restaurant> {
  if (payload.restaurant_id) {
    const { data, error } = await supabase
      .from('restaurants')
      .update({
        nama: payload.nama,
        kategori: payload.kategori,
        alamat: payload.alamat,
        latitude: payload.latitude,
        longitude: payload.longitude,
        jam_buka: payload.jam_buka,
        foto_url: payload.foto_url || null,
        is_open: payload.is_open,
      })
      .eq('restaurant_id', payload.restaurant_id)
      .select('*')
      .single();
    if (error) throw error;
    return data as Restaurant;
  }

  const { data, error } = await supabase
    .from('restaurants')
    .insert({
      nama: payload.nama,
      kategori: payload.kategori,
      alamat: payload.alamat,
      latitude: payload.latitude,
      longitude: payload.longitude,
      jam_buka: payload.jam_buka,
      foto_url:
        payload.foto_url ||
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80',
      is_open: payload.is_open,
      rating: payload.rating ?? 4.6,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data as Restaurant;
}

export async function deleteRestaurantAdmin(restaurantId: string): Promise<void> {
  const { error } = await supabase
    .from('restaurants')
    .delete()
    .eq('restaurant_id', restaurantId);
  if (error) throw error;
}

export async function toggleRestaurantOpenAdmin(
  restaurantId: string,
  isOpen: boolean
): Promise<void> {
  const { error } = await supabase
    .from('restaurants')
    .update({ is_open: isOpen })
    .eq('restaurant_id', restaurantId);
  if (error) throw error;
}

export async function upsertFoodAdmin(payload: {
  food_id?: string;
  restaurant_id: string;
  nama_makanan: string;
  deskripsi: string;
  harga: number;
  kategori_menu: string;
  foto?: string;
  is_available: boolean;
}): Promise<FoodItem> {
  if (payload.food_id) {
    const { data, error } = await supabase
      .from('foods')
      .update({
        nama_makanan: payload.nama_makanan,
        deskripsi: payload.deskripsi,
        harga: payload.harga,
        kategori_menu: payload.kategori_menu,
        foto: payload.foto || null,
        is_available: payload.is_available,
      })
      .eq('food_id', payload.food_id)
      .select('*')
      .single();
    if (error) throw error;
    return data as FoodItem;
  }

  const { data, error } = await supabase
    .from('foods')
    .insert({
      restaurant_id: payload.restaurant_id,
      nama_makanan: payload.nama_makanan,
      deskripsi: payload.deskripsi,
      harga: payload.harga,
      kategori_menu: payload.kategori_menu || 'Menu Utama',
      foto:
        payload.foto ||
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
      is_available: payload.is_available,
    })
    .select('*')
    .single();
  if (error) throw error;
  return data as FoodItem;
}

export async function deleteFoodAdmin(foodId: string): Promise<void> {
  const { error } = await supabase.from('foods').delete().eq('food_id', foodId);
  if (error) throw error;
}

export async function fetchCouriers(): Promise<Courier[]> {
  const { data } = await supabase.from('couriers').select('*').eq('is_active', true);
  return (data || []) as Courier[];
}
