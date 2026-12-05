-- ============================================================================
-- BITEGO — TAHAP 4: SKEMA DATABASE & SPATIAL POSTGIS (SUPABASE)
-- Project: Aplikasi Pemesanan Makanan Berbasis GIS (Kawasan UNLA, Bandung)
-- Memenuhi 7 Tabel Wajib + Tipe Spasial GEOGRAPHY(POINT, 4326) + RBAC + RLS
-- ============================================================================

-- 1. AKTIFKAN EKSTENSI WAJIB
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS postgis;

-- ============================================================================
-- 2. DEFINISI 7 TABEL WAJIB
-- ============================================================================

-- Tabel 1: Users (Terhubung dengan Supabase Auth + Role-Based Access Control)
CREATE TABLE IF NOT EXISTS public.users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nama TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL DEFAULT 'managed_by_supabase_auth',
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'courier')),
  no_hp TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 2: Restaurants (Dengan Kolom Spasial PostGIS GEOGRAPHY(POINT, 4326))
CREATE TABLE IF NOT EXISTS public.restaurants (
  restaurant_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama TEXT NOT NULL,
  kategori TEXT NOT NULL CHECK (
    kategori IN (
      'Nasi & Sunda',
      'Mi & Bakso',
      'Jepang & Western',
      'Sate & Bakaran',
      'Jajanan & Minuman'
    )
  ),
  alamat TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  location GEOGRAPHY(POINT, 4326),
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.5 CHECK (rating >= 0 AND rating <= 5),
  jam_buka TEXT NOT NULL DEFAULT '09.00 - 21.00',
  foto_url TEXT,
  is_open BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 3: Foods (Menu Makanan per Restoran)
CREATE TABLE IF NOT EXISTS public.foods (
  food_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(restaurant_id) ON DELETE CASCADE,
  nama_makanan TEXT NOT NULL,
  deskripsi TEXT,
  harga INTEGER NOT NULL CHECK (harga >= 0),
  kategori_menu TEXT NOT NULL DEFAULT 'Menu Utama',
  foto TEXT,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 4: Couriers (Data Kurir Pengantar)
CREATE TABLE IF NOT EXISTS public.couriers (
  courier_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama TEXT NOT NULL,
  nomor_telepon TEXT NOT NULL,
  plat_kendaraan TEXT NOT NULL,
  kendaraan TEXT NOT NULL DEFAULT 'Honda Beat',
  rating NUMERIC(2,1) NOT NULL DEFAULT 4.9,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabel 5: Orders (Transaksi Pemesanan + Koordinat Tujuan + Jarak OSRM)
CREATE TABLE IF NOT EXISTS public.orders (
  order_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT UNIQUE NOT NULL,
  user_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(restaurant_id) ON DELETE RESTRICT,
  courier_id UUID REFERENCES public.couriers(courier_id) ON DELETE SET NULL,
  tanggal TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  subtotal INTEGER NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  ongkir INTEGER NOT NULL DEFAULT 5000 CHECK (ongkir >= 0),
  biaya_layanan INTEGER NOT NULL DEFAULT 1000 CHECK (biaya_layanan >= 0),
  total INTEGER NOT NULL DEFAULT 0 CHECK (total >= 0),
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (
    status IN ('confirmed', 'cooking', 'picked_up', 'delivering', 'completed', 'cancelled')
  ),
  alamat_pengiriman TEXT NOT NULL,
  catatan_alamat TEXT,
  dest_latitude DOUBLE PRECISION NOT NULL,
  dest_longitude DOUBLE PRECISION NOT NULL,
  dest_location GEOGRAPHY(POINT, 4326),
  jarak_km NUMERIC(6,2) NOT NULL DEFAULT 0,
  estimasi_menit INTEGER NOT NULL DEFAULT 15,
  metode_pembayaran TEXT NOT NULL DEFAULT 'QRIS (Simulasi)'
);

-- Tabel 6: Order_Details (Rincian Item per Pesanan)
CREATE TABLE IF NOT EXISTS public.order_details (
  detail_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(order_id) ON DELETE CASCADE,
  food_id UUID NOT NULL REFERENCES public.foods(food_id) ON DELETE RESTRICT,
  nama_makanan_snapshot TEXT NOT NULL,
  jumlah INTEGER NOT NULL CHECK (jumlah > 0),
  harga INTEGER NOT NULL CHECK (harga >= 0),
  catatan TEXT
);

-- Tabel 7: Delivery_Locations (Jejak Koordinat Pergerakan Kurir Real-Time)
CREATE TABLE IF NOT EXISTS public.delivery_locations (
  delivery_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(order_id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  location GEOGRAPHY(POINT, 4326),
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. INDEKS SPASIAL (GiST) & INDEKS PERFORMA
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_restaurants_location
  ON public.restaurants USING GIST (location);

CREATE INDEX IF NOT EXISTS idx_restaurants_kategori
  ON public.restaurants (kategori);

CREATE INDEX IF NOT EXISTS idx_foods_restaurant_id
  ON public.foods (restaurant_id);

CREATE INDEX IF NOT EXISTS idx_orders_user_id
  ON public.orders (user_id, tanggal DESC);

CREATE INDEX IF NOT EXISTS idx_orders_status
  ON public.orders (status, tanggal DESC);

CREATE INDEX IF NOT EXISTS idx_delivery_locations_order_time
  ON public.delivery_locations (order_id, timestamp DESC);

-- ============================================================================
-- 4. TRIGGER OTOMATIS SINKRONISASI KOORDINAT -> POSTGIS GEOGRAPHY
-- ============================================================================

-- Sync restaurants.location
CREATE OR REPLACE FUNCTION public.sync_restaurant_location()
RETURNS TRIGGER AS $$
BEGIN
  NEW.location := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_restaurant_location ON public.restaurants;
CREATE TRIGGER trg_sync_restaurant_location
BEFORE INSERT OR UPDATE OF latitude, longitude ON public.restaurants
FOR EACH ROW EXECUTE FUNCTION public.sync_restaurant_location();

-- Sync orders.dest_location
CREATE OR REPLACE FUNCTION public.sync_order_dest_location()
RETURNS TRIGGER AS $$
BEGIN
  NEW.dest_location := ST_SetSRID(ST_MakePoint(NEW.dest_longitude, NEW.dest_latitude), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_order_dest_location ON public.orders;
CREATE TRIGGER trg_sync_order_dest_location
BEFORE INSERT OR UPDATE OF dest_latitude, dest_longitude ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.sync_order_dest_location();

-- Sync delivery_locations.location
CREATE OR REPLACE FUNCTION public.sync_delivery_location()
RETURNS TRIGGER AS $$
BEGIN
  NEW.location := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_delivery_location ON public.delivery_locations;
CREATE TRIGGER trg_sync_delivery_location
BEFORE INSERT OR UPDATE OF latitude, longitude ON public.delivery_locations
FOR EACH ROW EXECUTE FUNCTION public.sync_delivery_location();

-- ============================================================================
-- 5. TRIGGER REGISTRASI PUBLIK -> OTOMATIS ROLE 'customer' (KEAMANAN RBAC)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (user_id, nama, email, no_hp, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'nama', split_part(NEW.email, '@', 1)),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'no_hp', ''),
    'customer' -- Selalu customer saat daftar publik; admin hanya via seeding/promosi DB
  )
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Helper function cek admin tanpa infinite recursion di RLS
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================================
-- 6. FUNGSI RPC SPASIAL POSTGIS (NEAREST RESTAURANT & DASHBOARD STATISTIK)
-- ============================================================================

-- RPC 1: Cari Restoran Terdekat dalam Radius (1–5 km) + Skor Rekomendasi (Jarak + Rating)
CREATE OR REPLACE FUNCTION public.get_nearby_restaurants(
  p_lat DOUBLE PRECISION,
  p_lng DOUBLE PRECISION,
  p_radius_km DOUBLE PRECISION DEFAULT 5.0,
  p_kategori TEXT DEFAULT NULL
)
RETURNS TABLE (
  restaurant_id UUID,
  nama TEXT,
  kategori TEXT,
  alamat TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  rating NUMERIC,
  jam_buka TEXT,
  foto_url TEXT,
  is_open BOOLEAN,
  distance_km NUMERIC,
  recommendation_score NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.restaurant_id,
    r.nama,
    r.kategori,
    r.alamat,
    r.latitude,
    r.longitude,
    r.rating,
    r.jam_buka,
    r.foto_url,
    r.is_open,
    ROUND((
      ST_Distance(
        r.location,
        ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography
      ) / 1000.0
    )::numeric, 2) AS distance_km,
    -- Skor rekomendasi: 60% kedekatan jarak (dalam radius) + 40% rating (skala 0-100)
    ROUND((
      (GREATEST(0, 1 - (
        ST_Distance(
          r.location,
          ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography
        ) / (GREATEST(p_radius_km, 0.1) * 1000.0)
      )) * 60.0)
      + ((r.rating::double precision / 5.0) * 40.0)
    )::numeric, 2) AS recommendation_score
  FROM public.restaurants r
  WHERE ST_DWithin(
      r.location,
      ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography,
      p_radius_km * 1000.0
    )
    AND (p_kategori IS NULL OR p_kategori = 'Semua' OR r.kategori = p_kategori)
  ORDER BY distance_km ASC, r.rating DESC;
END;
$$ LANGUAGE plpgsql STABLE;

-- RPC 2: Dashboard Statistik Admin (Jumlah Restoran, Menu, Transaksi, Kategori, Zona Radius)
CREATE OR REPLACE FUNCTION public.get_admin_dashboard_stats(
  p_center_lat DOUBLE PRECISION DEFAULT -6.931222,
  p_center_lng DOUBLE PRECISION DEFAULT 107.615306
)
RETURNS JSONB AS $$
DECLARE
  v_result JSONB;
BEGIN
  WITH resto_dist AS (
    SELECT
      r.restaurant_id,
      r.nama,
      r.kategori,
      r.rating,
      ROUND((
        ST_Distance(
          r.location,
          ST_SetSRID(ST_MakePoint(p_center_lng, p_center_lat), 4326)::geography
        ) / 1000.0
      )::numeric, 2) AS dist_km
    FROM public.restaurants r
  ),
  cat_stats AS (
    SELECT kategori, COUNT(*)::int AS total
    FROM public.restaurants
    GROUP BY kategori
    ORDER BY total DESC, kategori ASC
  ),
  zone_stats AS (
    SELECT
      CASE
        WHEN dist_km <= 1.0 THEN '≤ 1 km'
        WHEN dist_km <= 2.0 THEN '1–2 km'
        WHEN dist_km <= 3.0 THEN '2–3 km'
        ELSE '3–5 km'
      END AS zone_label,
      CASE
        WHEN dist_km <= 1.0 THEN 1
        WHEN dist_km <= 2.0 THEN 2
        WHEN dist_km <= 3.0 THEN 3
        ELSE 4
      END AS sort_order,
      COUNT(*)::int AS total
    FROM resto_dist
    GROUP BY 1, 2
    ORDER BY sort_order ASC
  ),
  top_restos AS (
    SELECT
      r.restaurant_id,
      r.nama,
      r.kategori,
      r.rating,
      COALESCE(COUNT(o.order_id), 0)::int AS total_orders,
      COALESCE(SUM(o.total), 0)::bigint AS total_revenue
    FROM public.restaurants r
    LEFT JOIN public.orders o ON o.restaurant_id = r.restaurant_id AND o.status <> 'cancelled'
    GROUP BY r.restaurant_id, r.nama, r.kategori, r.rating
    ORDER BY total_orders DESC, r.rating DESC
    LIMIT 5
  )
  SELECT jsonb_build_object(
    'total_restaurants', (SELECT COUNT(*)::int FROM public.restaurants),
    'open_restaurants', (SELECT COUNT(*)::int FROM public.restaurants WHERE is_open = TRUE),
    'total_foods', (SELECT COUNT(*)::int FROM public.foods),
    'total_orders', (SELECT COUNT(*)::int FROM public.orders WHERE status <> 'cancelled'),
    'active_orders', (SELECT COUNT(*)::int FROM public.orders WHERE status IN ('confirmed', 'cooking', 'picked_up', 'delivering')),
    'total_revenue', COALESCE((SELECT SUM(total)::bigint FROM public.orders WHERE status <> 'cancelled'), 0),
    'avg_distance_km', COALESCE((SELECT ROUND(AVG(jarak_km)::numeric, 2) FROM public.orders WHERE status <> 'cancelled'), 0),
    'by_category', COALESCE((SELECT jsonb_agg(jsonb_build_object('kategori', kategori, 'total', total)) FROM cat_stats), '[]'::jsonb),
    'by_radius_zone', COALESCE((SELECT jsonb_agg(jsonb_build_object('zone', zone_label, 'total', total)) FROM zone_stats), '[]'::jsonb),
    'top_restaurants', COALESCE((SELECT jsonb_agg(jsonb_build_object(
      'restaurant_id', restaurant_id,
      'nama', nama,
      'kategori', kategori,
      'rating', rating,
      'total_orders', total_orders,
      'total_revenue', total_revenue
    )) FROM top_restos), '[]'::jsonb)
  ) INTO v_result;

  RETURN v_result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ============================================================================
-- 7. ROW LEVEL SECURITY (RLS) — KEAMANAN ROLE PELANGGAN VS ADMIN
-- ============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.foods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.couriers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_locations ENABLE ROW LEVEL SECURITY;

-- Policies: users
DROP POLICY IF EXISTS "users_select_own_or_admin" ON public.users;
CREATE POLICY "users_select_own_or_admin" ON public.users
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "users_update_own_profile" ON public.users;
CREATE POLICY "users_update_own_profile" ON public.users
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id AND role = (SELECT role FROM public.users WHERE user_id = auth.uid()));

-- Policies: restaurants (publik bisa lihat, hanya admin yang bisa CRUD)
DROP POLICY IF EXISTS "restaurants_select_all" ON public.restaurants;
CREATE POLICY "restaurants_select_all" ON public.restaurants
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "restaurants_admin_all" ON public.restaurants;
CREATE POLICY "restaurants_admin_all" ON public.restaurants
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Policies: foods (publik bisa lihat, hanya admin yang bisa CRUD)
DROP POLICY IF EXISTS "foods_select_all" ON public.foods;
CREATE POLICY "foods_select_all" ON public.foods
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "foods_admin_all" ON public.foods;
CREATE POLICY "foods_admin_all" ON public.foods
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Policies: couriers (authenticated bisa lihat, admin bisa CRUD)
DROP POLICY IF EXISTS "couriers_select_all" ON public.couriers;
CREATE POLICY "couriers_select_all" ON public.couriers
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "couriers_admin_all" ON public.couriers;
CREATE POLICY "couriers_admin_all" ON public.couriers
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Policies: orders (pelanggan baca/buat miliknya, admin baca/update semua)
DROP POLICY IF EXISTS "orders_select_own_or_admin" ON public.orders;
CREATE POLICY "orders_select_own_or_admin" ON public.orders
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "orders_insert_own" ON public.orders;
CREATE POLICY "orders_insert_own" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "orders_update_own_or_admin" ON public.orders;
CREATE POLICY "orders_update_own_or_admin" ON public.orders
  FOR UPDATE USING (auth.uid() = user_id OR public.is_admin());

-- Policies: order_details
DROP POLICY IF EXISTS "order_details_select_own_or_admin" ON public.order_details;
CREATE POLICY "order_details_select_own_or_admin" ON public.order_details
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o WHERE o.order_id = order_details.order_id AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "order_details_insert_own" ON public.order_details;
CREATE POLICY "order_details_insert_own" ON public.order_details
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o WHERE o.order_id = order_details.order_id AND o.user_id = auth.uid()
    )
  );

-- Policies: delivery_locations (pelanggan pemilik order & admin dapat baca & jalankan simulasi kurir)
DROP POLICY IF EXISTS "delivery_locations_select_own_or_admin" ON public.delivery_locations;
CREATE POLICY "delivery_locations_select_own_or_admin" ON public.delivery_locations
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o WHERE o.order_id = delivery_locations.order_id AND o.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "delivery_locations_insert_own_or_admin" ON public.delivery_locations;
CREATE POLICY "delivery_locations_insert_own_or_admin" ON public.delivery_locations
  FOR INSERT WITH CHECK (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o WHERE o.order_id = delivery_locations.order_id AND o.user_id = auth.uid()
    )
  );

-- ============================================================================
-- 8. AKTIFKAN SUPABASE REALTIME UNTUK LIVE TRACKING & STATUS PESANAN
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'orders'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.orders;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime' AND tablename = 'delivery_locations'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.delivery_locations;
  END IF;
END $$;
