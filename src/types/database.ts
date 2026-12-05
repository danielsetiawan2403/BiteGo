export type UserRole = 'customer' | 'admin' | 'courier';

export type OrderStatus =
  | 'confirmed'
  | 'cooking'
  | 'picked_up'
  | 'delivering'
  | 'completed'
  | 'cancelled';

export interface UserProfile {
  user_id: string;
  nama: string;
  email: string;
  role: UserRole;
  no_hp: string | null;
  created_at: string;
}

export interface Restaurant {
  restaurant_id: string;
  nama: string;
  kategori: string;
  alamat: string;
  latitude: number;
  longitude: number;
  rating: number;
  jam_buka: string;
  foto_url: string | null;
  is_open: boolean;
  created_at?: string;
  // Computed GIS fields (from PostGIS RPC or Haversine)
  distance_km?: number;
  recommendation_score?: number;
  road_distance_km?: number;
  road_eta_min?: number;
}

export interface FoodItem {
  food_id: string;
  restaurant_id: string;
  nama_makanan: string;
  deskripsi: string | null;
  harga: number;
  kategori_menu: string;
  foto: string | null;
  is_available: boolean;
  created_at?: string;
}

export interface Courier {
  courier_id: string;
  nama: string;
  nomor_telepon: string;
  plat_kendaraan: string;
  kendaraan: string;
  rating: number;
  is_active: boolean;
}

export interface OrderDetail {
  detail_id: string;
  order_id: string;
  food_id: string;
  nama_makanan_snapshot: string;
  jumlah: number;
  harga: number;
  catatan?: string | null;
}

export interface Order {
  order_id: string;
  order_code: string;
  user_id: string;
  restaurant_id: string;
  courier_id: string | null;
  tanggal: string;
  subtotal: number;
  ongkir: number;
  biaya_layanan: number;
  total: number;
  status: OrderStatus;
  alamat_pengiriman: string;
  catatan_alamat: string | null;
  dest_latitude: number;
  dest_longitude: number;
  jarak_km: number;
  estimasi_menit: number;
  metode_pembayaran: string;
  bukti_pembayaran_url?: string | null;
  // Joined relations
  restaurants?: Pick<Restaurant, 'restaurant_id' | 'nama' | 'alamat' | 'latitude' | 'longitude' | 'foto_url' | 'kategori'>;
  couriers?: Courier | null;
  users?: Pick<UserProfile, 'user_id' | 'nama' | 'email' | 'no_hp'>;
  order_details?: OrderDetail[];
}

export interface DeliveryLocation {
  delivery_id: string;
  order_id: string;
  latitude: number;
  longitude: number;
  timestamp: string;
}

export interface AdminDashboardStats {
  total_restaurants: number;
  open_restaurants: number;
  total_foods: number;
  total_orders: number;
  active_orders: number;
  total_revenue: number;
  avg_distance_km: number;
  by_category: { kategori: string; total: number }[];
  by_radius_zone: { zone: string; total: number }[];
  top_restaurants: {
    restaurant_id: string;
    nama: string;
    kategori: string;
    rating: number;
    total_orders: number;
    total_revenue: number;
  }[];
}
