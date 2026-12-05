-- ============================================================================
-- BITEGO — TAHAP 4B: PROMOSI AKUN ADMIN & SEED PESANAN CONTOH UNTUK DEMO
-- Jalankan script ini SETELAH Anda membuat 2 akun di Supabase Authentication:
--   1) admin@bitego.id  (Password bebas, misal: BiteGoAdmin123!)
--   2) daniel@unla.ac.id (Password bebas, misal: BiteGoUser123!)
-- ============================================================================

-- 1. Promosikan akun admin@bitego.id menjadi role 'admin'
UPDATE public.users
SET role = 'admin', nama = 'Admin BiteGo'
WHERE email = 'admin@bitego.id';

-- 2. Perbarui nama profil akun pelanggan demo (opsional)
UPDATE public.users
SET nama = 'Daniel Setiawan', no_hp = '0812-3456-7890'
WHERE email = 'daniel@unla.ac.id';

-- 3. Seed 4 pesanan contoh (1 sedang diantar, 1 dimasak, 2 selesai) agar Dashboard
--    Statistik, Riwayat Pesanan, dan Panel Admin Pesanan langsung hidup saat demo!
DO $$
DECLARE
  v_customer_id UUID;
BEGIN
  SELECT user_id INTO v_customer_id
  FROM public.users
  WHERE role = 'customer'
  ORDER BY created_at ASC
  LIMIT 1;

  IF v_customer_id IS NULL THEN
    RAISE NOTICE 'Belum ada akun pelanggan. Buat dulu user pelanggan di Authentication -> Users, lalu jalankan ulang script ini.';
    RETURN;
  END IF;

  -- Pesanan 1: Sedang Diantar (Live Tracking siap didemokan!)
  INSERT INTO public.orders (
    order_id, order_code, user_id, restaurant_id, courier_id,
    tanggal, subtotal, ongkir, biaya_layanan, total, status,
    alamat_pengiriman, catatan_alamat, dest_latitude, dest_longitude,
    jarak_km, estimasi_menit, metode_pembayaran
  ) VALUES (
    '44444444-4444-4444-8444-000000000001',
    '#BG-2026-001',
    v_customer_id,
    '11111111-1111-4111-8111-000000000005', -- Rumah Lezat Simplisio
    '33333333-3333-4333-8333-000000000001', -- Rizky Pratama
    NOW() - INTERVAL '12 minutes',
    62000, 5000, 1000, 68000, 'delivering',
    'Universitas Langlangbuana, Jl. Karapitan No. 116', 'Depan Gerbang Utama UNLA',
    -6.931222, 107.615306, 0.65, 6, 'QRIS (Simulasi)'
  ) ON CONFLICT (order_id) DO NOTHING;

  INSERT INTO public.order_details (detail_id, order_id, food_id, nama_makanan_snapshot, jumlah, harga) VALUES
    ('55555555-5555-4555-8555-000000000001', '44444444-4444-4444-8444-000000000001', '22222222-2222-4222-8222-000000000009', 'Chizu Sio Ramen', 1, 32000),
    ('55555555-5555-4555-8555-000000000002', '44444444-4444-4444-8444-000000000001', '22222222-2222-4222-8222-000000000010', 'Cheesy Baked Pasta', 1, 30000)
  ON CONFLICT (detail_id) DO NOTHING;

  -- Titik awal kurir untuk pesanan 1 (di tengah jalan Karapitan antara Simplisio & UNLA)
  INSERT INTO public.delivery_locations (delivery_id, order_id, latitude, longitude, timestamp) VALUES
    ('66666666-6666-4666-8666-000000000001', '44444444-4444-4444-8444-000000000001', -6.92960, 107.61710, NOW())
  ON CONFLICT (delivery_id) DO NOTHING;

  -- Pesanan 2: Menunggu Diproses (Untuk demo Panel Admin -> tombol "Terima & Mulai Masak")
  INSERT INTO public.orders (
    order_id, order_code, user_id, restaurant_id, courier_id,
    tanggal, subtotal, ongkir, biaya_layanan, total, status,
    alamat_pengiriman, catatan_alamat, dest_latitude, dest_longitude,
    jarak_km, estimasi_menit, metode_pembayaran
  ) VALUES (
    '44444444-4444-4444-8444-000000000002',
    '#BG-2026-002',
    v_customer_id,
    '11111111-1111-4111-8111-000000000001', -- Liwet Ma Uho
    NULL,
    NOW() - INTERVAL '4 minutes',
    36000, 5000, 1000, 42000, 'confirmed',
    'Universitas Langlangbuana, Jl. Karapitan No. 116', 'Gedung Fakultas Teknik Lt. 2',
    -6.931222, 107.615306, 0.12, 10, 'QRIS (Simulasi)'
  ) ON CONFLICT (order_id) DO NOTHING;

  INSERT INTO public.order_details (detail_id, order_id, food_id, nama_makanan_snapshot, jumlah, harga) VALUES
    ('55555555-5555-4555-8555-000000000003', '44444444-4444-4444-8444-000000000002', '22222222-2222-4222-8222-000000000001', 'Paket Nasi Liwet Ayam Goreng', 1, 24000),
    ('55555555-5555-4555-8555-000000000004', '44444444-4444-4444-8444-000000000002', '22222222-2222-4222-8222-000000000002', 'Sayur Asem + Tahu Tempe', 1, 12000)
  ON CONFLICT (detail_id) DO NOTHING;

  -- Pesanan 3: Selesai (Riwayat + Statistik)
  INSERT INTO public.orders (
    order_id, order_code, user_id, restaurant_id, courier_id,
    tanggal, subtotal, ongkir, biaya_layanan, total, status,
    alamat_pengiriman, catatan_alamat, dest_latitude, dest_longitude,
    jarak_km, estimasi_menit, metode_pembayaran
  ) VALUES (
    '44444444-4444-4444-8444-000000000003',
    '#BG-2026-003',
    v_customer_id,
    '11111111-1111-4111-8111-000000000007', -- Batagor Riri
    '33333333-3333-4333-8333-000000000002',
    NOW() - INTERVAL '1 day',
    51000, 5000, 1000, 57000, 'completed',
    'Universitas Langlangbuana, Jl. Karapitan No. 116', 'Lobby Utama',
    -6.931222, 107.615306, 0.82, 12, 'E-Wallet Demo'
  ) ON CONFLICT (order_id) DO NOTHING;

  INSERT INTO public.order_details (detail_id, order_id, food_id, nama_makanan_snapshot, jumlah, harga) VALUES
    ('55555555-5555-4555-8555-000000000005', '44444444-4444-4444-8444-000000000003', '22222222-2222-4222-8222-000000000013', 'Batagor Goreng Bumbu Kacang', 1, 25000),
    ('55555555-5555-4555-8555-000000000006', '44444444-4444-4444-8444-000000000003', '22222222-2222-4222-8222-000000000014', 'Batagor Kuah Spesial', 1, 26000)
  ON CONFLICT (detail_id) DO NOTHING;

  -- Pesanan 4: Selesai (Riwayat + Statistik)
  INSERT INTO public.orders (
    order_id, order_code, user_id, restaurant_id, courier_id,
    tanggal, subtotal, ongkir, biaya_layanan, total, status,
    alamat_pengiriman, catatan_alamat, dest_latitude, dest_longitude,
    jarak_km, estimasi_menit, metode_pembayaran
  ) VALUES (
    '44444444-4444-4444-8444-000000000004',
    '#BG-2026-004',
    v_customer_id,
    '11111111-1111-4111-8111-000000000010', -- Warung Nasi Ibu Imas
    '33333333-3333-4333-8333-000000000003',
    NOW() - INTERVAL '2 days',
    61000, 7500, 1000, 69500, 'completed',
    'Universitas Langlangbuana, Jl. Karapitan No. 116', 'Pos Satpam',
    -6.931222, 107.615306, 1.35, 16, 'Tunai (COD)'
  ) ON CONFLICT (order_id) DO NOTHING;

  INSERT INTO public.order_details (detail_id, order_id, food_id, nama_makanan_snapshot, jumlah, harga) VALUES
    ('55555555-5555-4555-8555-000000000007', '44444444-4444-4444-8444-000000000004', '22222222-2222-4222-8222-000000000019', 'Paket Nasi Ayam Bakar + Karedok Leunca', 1, 29000),
    ('55555555-5555-4555-8555-000000000008', '44444444-4444-4444-8444-000000000004', '22222222-2222-4222-8222-000000000020', 'Paket Gepuk Empal + Sambal Dadak', 1, 32000)
  ON CONFLICT (detail_id) DO NOTHING;
END $$;

-- Verifikasi akhir role user & dashboard stats
SELECT email, nama, role FROM public.users;
SELECT public.get_admin_dashboard_stats();
