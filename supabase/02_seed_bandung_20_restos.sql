-- ============================================================================
-- BITEGO — SEEDING DATA STUDI KASUS (KAWASAN UNLA, KARAPITAN — BANDUNG)
-- Berisi: 20 Restoran Populer Nyata (Maps/OSM) + 40 Menu Makanan + 5 Kurir
-- Aman dijalankan ulang (Idempotent menggunakan ON CONFLICT DO UPDATE)
-- ============================================================================

-- 1. SEED 20 RESTORAN POPULER NYATA BANDUNG (RADIUS 0,05 KM – 4,5 KM DARI UNLA)
INSERT INTO public.restaurants (
  restaurant_id, nama, kategori, alamat, latitude, longitude, rating, jam_buka, foto_url, is_open
) VALUES
  -- RING 1: ≤ 1 km dari Kampus UNLA (Jl. Karapitan, Burangrang, Lengkong Kecil)
  (
    '11111111-1111-4111-8111-000000000001',
    'Liwet Ma Uho',
    'Nasi & Sunda',
    'Jl. Karapitan No. 139 (Seberang UNLA), Cikawao, Kec. Lengkong, Bandung',
    -6.93105, 107.61565, 4.8, '09.00 - 21.00',
    'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000002',
    'Teras Japan Karapitan',
    'Jepang & Western',
    'Jl. Karapitan No. 125, Cikawao, Kec. Lengkong, Bandung',
    -6.93080, 107.61590, 4.7, '11.00 - 22.00',
    'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000003',
    'Suki n Friends',
    'Jepang & Western',
    'Jl. Karapitan No. 60, Cikawao, Kec. Lengkong, Bandung',
    -6.92930, 107.61740, 4.6, '11.00 - 22.00',
    'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000004',
    'Kandang Ayam Karapitan',
    'Nasi & Sunda',
    'Jl. Karapitan No. 48, Cikawao, Kec. Lengkong, Bandung',
    -6.92865, 107.61815, 4.6, '10.00 - 21.30',
    'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000005',
    'Rumah Lezat Simplisio',
    'Jepang & Western',
    'Jl. Karapitan No. 45A, Burangrang, Kec. Lengkong, Bandung',
    -6.92840, 107.61845, 4.7, '10.00 - 22.00',
    'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000006',
    'Martabak San Francisco',
    'Jajanan & Minuman',
    'Jl. Burangrang No. 42, Malabar, Kec. Lengkong, Bandung',
    -6.92710, 107.61950, 4.8, '14.00 - 23.00',
    'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000007',
    'Batagor Riri',
    'Jajanan & Minuman',
    'Jl. Burangrang No. 41, Malabar, Kec. Lengkong, Bandung',
    -6.92690, 107.61940, 4.9, '09.00 - 20.00',
    'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000008',
    'Bakso Malang Enggal',
    'Mi & Bakso',
    'Jl. Burangrang No. 12, Malabar, Kec. Lengkong, Bandung',
    -6.92510, 107.61850, 4.8, '09.00 - 21.00',
    'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000009',
    'Warung Steak Simantan',
    'Sate & Bakaran',
    'Jl. Lengkong Kecil No. 42, Paledang, Kec. Lengkong, Bandung',
    -6.92340, 107.61360, 4.7, '16.00 - 23.00',
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),

  -- RING 2: 1–2 km dari Kampus UNLA (Balonggede, Asia Afrika, Ahmad Dahlan, Veteran, Naripan, Braga)
  (
    '11111111-1111-4111-8111-000000000010',
    'Warung Nasi Ibu Imas',
    'Nasi & Sunda',
    'Jl. Balonggede No. 69, Balonggede, Kec. Regol, Bandung',
    -6.92586, 107.60728, 4.9, '07.00 - 22.00',
    'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000011',
    'Sate & Gule Kambing H.M. Harris',
    'Sate & Bakaran',
    'Jl. Asia Afrika No. 155, Kebon Pisang, Kec. Sumur Bandung',
    -6.92180, 107.61730, 4.7, '10.00 - 23.00',
    'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000012',
    'Mie Kocok Mang Dadeng',
    'Mi & Bakso',
    'Jl. K.H. Ahmad Dahlan No. 67, Turangga, Kec. Lengkong, Bandung',
    -6.93240, 107.62580, 4.8, '09.00 - 21.00',
    'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000013',
    'Batagor Kingsley',
    'Jajanan & Minuman',
    'Jl. Veteran No. 25, Kebon Pisang, Kec. Sumur Bandung',
    -6.92050, 107.61830, 4.8, '08.30 - 20.30',
    'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000014',
    'Mie Naripan',
    'Mi & Bakso',
    'Jl. Naripan No. 108, Kebon Pisang, Kec. Sumur Bandung',
    -6.91780, 107.61580, 4.7, '08.00 - 21.00',
    'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000015',
    'Braga Permai',
    'Jepang & Western',
    'Jl. Braga No. 58, Braga, Kec. Sumur Bandung, Bandung',
    -6.91750, 107.60940, 4.6, '08.00 - 22.00',
    'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),

  -- RING 3: 2–3 km dari Kampus UNLA (Braga Utara, Riau/Cihapit)
  (
    '11111111-1111-4111-8111-000000000016',
    'Sumber Hidangan',
    'Jajanan & Minuman',
    'Jl. Braga No. 20-22, Braga, Kec. Sumur Bandung, Bandung',
    -6.91420, 107.60830, 4.7, '09.30 - 15.30',
    'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000017',
    'Nasi Kalong',
    'Nasi & Sunda',
    'Jl. L.L.R.E. Martadinata No. 199, Cihapit, Kec. Bandung Wetan',
    -6.91150, 107.62790, 4.8, '18.00 - 23.00',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000018',
    'Cuanki Serayu',
    'Mi & Bakso',
    'Jl. Serayu No. 2, Cihapit, Kec. Bandung Wetan, Bandung',
    -6.90820, 107.62310, 4.8, '11.00 - 19.00',
    'https://images.unsplash.com/photo-1591814468924-caf88d1232e1?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),

  -- RING 4: 3–5 km dari Kampus UNLA (Cihampelas, Cipaganti)
  (
    '11111111-1111-4111-8111-000000000019',
    'Bakso Semar Cihampelas',
    'Mi & Bakso',
    'Jl. Cihampelas No. 68, Tamansari, Kec. Bandung Wetan, Bandung',
    -6.90380, 107.60460, 4.7, '10.00 - 22.00',
    'https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=800&q=80',
    TRUE
  ),
  (
    '11111111-1111-4111-8111-000000000020',
    'Iga Bakar Si Jangkung',
    'Sate & Bakaran',
    'Jl. Cipaganti No. 75G, Pasteur, Kec. Sukajadi, Bandung',
    -6.89250, 107.60580, 4.9, '11.00 - 22.00',
    'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=800&q=80',
    TRUE
  )
ON CONFLICT (restaurant_id) DO UPDATE SET
  nama = EXCLUDED.nama,
  kategori = EXCLUDED.kategori,
  alamat = EXCLUDED.alamat,
  latitude = EXCLUDED.latitude,
  longitude = EXCLUDED.longitude,
  rating = EXCLUDED.rating,
  jam_buka = EXCLUDED.jam_buka,
  foto_url = EXCLUDED.foto_url,
  is_open = EXCLUDED.is_open;

-- ============================================================================
-- 2. SEED 40 MENU MAKANAN (2 MENU ANDALAN PER RESTORAN)
-- ============================================================================
INSERT INTO public.foods (
  food_id, restaurant_id, nama_makanan, deskripsi, harga, kategori_menu, foto, is_available
) VALUES
  -- 1. Liwet Ma Uho
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000001', 'Paket Nasi Liwet Ayam Goreng', 'Nasi liwet gurih berempah, ayam goreng kampung, tahu, tempe, lalapan segar, dan sambal dadak khas Sunda.', 24000, 'Menu Utama', 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000002', '11111111-1111-4111-8111-000000000001', 'Sayur Asem + Tahu Tempe', 'Kuah sayur asem segar manis-pedas dengan jagung manis, labu siam, dan tahu tempe goreng hangat.', 12000, 'Pelengkap', 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 2. Teras Japan Karapitan
  ('22222222-2222-4222-8222-000000000003', '11111111-1111-4111-8111-000000000002', 'Beef Yakiniku Bento', 'Irisan daging sapi panggang saus yakiniku manis gurih dengan nasi hangat, salad kol, dan sup miso.', 34000, 'Bento', 'https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000004', '11111111-1111-4111-8111-000000000002', 'Chicken Teriyaki Don', 'Rice bowl ayam panggang saus teriyaki karamel dengan taburan wijen sangrai dan telur setengah matang.', 28000, 'Donburi', 'https://images.unsplash.com/photo-1546069901-d5bfd2cbfb1f?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 3. Suki n Friends
  ('22222222-2222-4222-8222-000000000005', '11111111-1111-4111-8111-000000000003', 'Paket Suki Tomyum Personal', 'Aneka bakso ikan, chikuwa, sayuran segar, dan mie dalam kuah tomyum asam pedas hangat.', 38000, 'Suki', 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000006', '11111111-1111-4111-8111-000000000003', 'Steamboat Kaldu Ayam', 'Kuah kaldu ayam gurih bening dengan tofu, jamur enoki, pokcoy, dan irisan daging ayam.', 35000, 'Suki', 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 4. Kandang Ayam Karapitan
  ('22222222-2222-4222-8222-000000000007', '11111111-1111-4111-8111-000000000004', 'Ayam Geprek Saus Keju', 'Ayam crispy digeprek sambal bawang pedas dengan lelehan saus keju creamy dan nasi putih.', 23000, 'Ayam', 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000008', '11111111-1111-4111-8111-000000000004', 'Rice Bowl Ayam Lada Hitam', 'Potongan fillet ayam goreng tepung dibalut saus lada hitam hangat dan telur mata sapi.', 25000, 'Rice Bowl', 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 5. Rumah Lezat Simplisio
  ('22222222-2222-4222-8222-000000000009', '11111111-1111-4111-8111-000000000005', 'Chizu Sio Ramen', 'Ramen kuah kaldu gurih creamy dengan topping keju meleleh, irisan ayam chashu, dan nori.', 32000, 'Ramen', 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000010', '11111111-1111-4111-8111-000000000005', 'Cheesy Baked Pasta', 'Pasta panggang saus bolognese daging sapi cincang dengan lapisan keju mozzarella panggang.', 30000, 'Western', 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 6. Martabak San Francisco
  ('22222222-2222-4222-8222-000000000011', '11111111-1111-4111-8111-000000000006', 'Martabak Manis Coklat Keju', 'Adonan lembut harum mentega dengan taburan meses coklat melimpah dan keju cheddar parut.', 45000, 'Martabak Manis', 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000012', '11111111-1111-4111-8111-000000000006', 'Martabak Telor Daging Sapi', 'Martabak telor renyah isi daging sapi cincang bumbu kari dan daun bawang lengkap dengan acar.', 48000, 'Martabak Asin', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 7. Batagor Riri
  ('22222222-2222-4222-8222-000000000013', '11111111-1111-4111-8111-000000000007', 'Batagor Goreng Bumbu Kacang', 'Bakso tahu goreng ikan tenggiri renyah legendaris disiram bumbu kacang kental, kecap, dan jeruk limau.', 25000, 'Batagor', 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000014', '11111111-1111-4111-8111-000000000007', 'Batagor Kuah Spesial', 'Batagor lembut dalam kuah kaldu gurih hangat bertabur seledri dan bawang goreng.', 26000, 'Batagor', 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 8. Bakso Malang Enggal
  ('22222222-2222-4222-8222-000000000015', '11111111-1111-4111-8111-000000000008', 'Bakso Malang Komplit Parasmanan', 'Bakso urat, bakso halus, siomay kukus, bakso goreng mekar, dan tahu putih dalam kaldu sapi gurih.', 26000, 'Bakso', 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000016', '11111111-1111-4111-8111-000000000008', 'Mie Bakso Urat + Siomay', 'Mie kuning kenyal dengan bakso urat daging sapi asli, siomay goreng renyah, dan sambal rawit.', 24000, 'Bakso', 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 9. Warung Steak Simantan
  ('22222222-2222-4222-8222-000000000017', '11111111-1111-4111-8111-000000000009', 'Sirloin Meltique Steak BBQ', 'Steak daging sapi empuk dipanggang medium well dengan saus BBQ smoky, kentang goreng, dan buncis.', 39000, 'Steak', 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000018', '11111111-1111-4111-8111-000000000009', 'Chicken Crispy Steak Mushroom', 'Dada ayam crispy gurih disiram saus jamur creamy hangat lengkap dengan mix vegetables.', 29000, 'Steak', 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 10. Warung Nasi Ibu Imas
  ('22222222-2222-4222-8222-000000000019', '11111111-1111-4111-8111-000000000010', 'Paket Nasi Ayam Bakar + Karedok Leunca', 'Ayam bakar manis gurih, karedok leunca ikonik Ibu Imas, sambal dadak pedas, dan lalapan.', 29000, 'Paket Sunda', 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000020', '11111111-1111-4111-8111-000000000010', 'Paket Gepuk Empal + Sambal Dadak', 'Gepuk daging sapi empuk manis berempah dengan nasi pulen, tahu goreng, dan sambal terasi.', 32000, 'Paket Sunda', 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 11. Sate & Gule Kambing H.M. Harris
  ('22222222-2222-4222-8222-000000000021', '11111111-1111-4111-8111-000000000011', 'Sate Kambing Muda 10 Tusuk', 'Potongan daging kambing muda empuk tanpa bau prengus disajikan di hotplate dengan bumbu kecap bawang.', 48000, 'Sate', 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000022', '11111111-1111-4111-8111-000000000011', 'Gule Kambing Hangat + Nasi', 'Kuah gule santan kaya rempah dengan potongan daging dan iga kambing lembut.', 38000, 'Gule', 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 12. Mie Kocok Mang Dadeng
  ('22222222-2222-4222-8222-000000000023', '11111111-1111-4111-8111-000000000012', 'Mie Kocok Spesial Kikil + Sumsum', 'Mie pipih dengan kikil sapi lembut, sumsum tulang gurih, tauge segar, dan kaldu 27 rempah.', 36000, 'Mie Kocok', 'https://images.unsplash.com/photo-1555126634-323283e090fa?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000024', '11111111-1111-4111-8111-000000000012', 'Mie Kocok Biasa Bakso', 'Mie kocok autentik Bandung dengan potongan kikil, bakso sapi, perasan jeruk nipis, dan kerupuk.', 28000, 'Mie Kocok', 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 13. Batagor Kingsley
  ('22222222-2222-4222-8222-000000000025', '11111111-1111-4111-8111-000000000013', 'Batagor Kering Porsi Reguler', 'Batagor ikan tenggiri premium bertekstur padat renyah dengan saus kacang halus khas Kingsley.', 28000, 'Batagor', 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000026', '11111111-1111-4111-8111-000000000013', 'Siomay Ikan Tenggiri Komplit', 'Siomay kukus lembut, kentang, tahu, kol, dan telur rebus disiram bumbu kacang gurih.', 28000, 'Siomay', 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 14. Mie Naripan
  ('22222222-2222-4222-8222-000000000027', '11111111-1111-4111-8111-000000000014', 'Mie Yamin Manis Babat Pangsit', 'Mie homemade legendaris sejak 1965 dengan topping ayam cincang, babat empuk, dan kuah pangsit.', 34000, 'Mie Yamin', 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000028', '11111111-1111-4111-8111-000000000014', 'Mie Kuah Bakso Komplit', 'Mie kuah kaldu hangat gurih dengan bakso sapi kenyal, pangsit rebus, dan sawi hijau.', 32000, 'Mie Kuah', 'https://images.unsplash.com/photo-1591814468924-caf88d1232e1?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 15. Braga Permai
  ('22222222-2222-4222-8222-000000000029', '11111111-1111-4111-8111-000000000015', 'Classic Tenderloin Steak', 'Tenderloin steak bergaya kolonial klasik dengan brown sauce hangat, kentang tumbuk, dan sayuran.', 68000, 'Western', 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000030', '11111111-1111-4111-8111-000000000015', 'Macedonia Heritage Ice Cream', 'Es krim homemade resep klasik sejak 1923 dengan potongan buah segar dan sirup harum.', 35000, 'Dessert', 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 16. Sumber Hidangan
  ('22222222-2222-4222-8222-000000000031', '11111111-1111-4111-8111-000000000016', 'Roti Krenten Klasik + Butter', 'Roti kismis panggang resep tempo dulu 1929 tanpa pengawet, lembut dan wangi mentega.', 18000, 'Bakery', 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000032', '11111111-1111-4111-8111-000000000016', 'Es Krim Mocca Heritage', 'Es krim mocca lembut dengan aroma kopi klasik khas Sumber Hidangan Braga.', 22000, 'Dessert', 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 17. Nasi Kalong
  ('22222222-2222-4222-8222-000000000033', '11111111-1111-4111-8111-000000000017', 'Nasi Merah + Ayam Goreng Madu', 'Nasi merah dimasak dengan kluwek dan bumbu gurih, ditemani ayam goreng madu renyah manis.', 33000, 'Menu Utama', 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000034', '11111111-1111-4111-8111-000000000017', 'Nasi Merah + Buncis Bakar & Tahu', 'Menu favorit buncis bakar bumbu gurih khas Nasi Kalong, tahu goreng, dan sambal bajak.', 26000, 'Menu Utama', 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 18. Cuanki Serayu
  ('22222222-2222-4222-8222-000000000035', '11111111-1111-4111-8111-000000000018', 'Cuanki Kuah Komplit', 'Bakso, siomay, tahu putih, tahu goreng, dan cuanki lidah dalam kuah kaldu ikan gurih legendaris.', 22000, 'Cuanki', 'https://images.unsplash.com/photo-1591814468924-caf88d1232e1?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000036', '11111111-1111-4111-8111-000000000018', 'Batagor Kuah Serayu', 'Batagor renyah berpadu kuah hangat gurih Serayu lengkap dengan bawang goreng dan sambal.', 22000, 'Batagor', 'https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 19. Bakso Semar Cihampelas
  ('22222222-2222-4222-8222-000000000037', '11111111-1111-4111-8111-000000000019', 'Bakso Rusuk Tetelan Komplit', 'Bakso urat jumbo dengan limpahan rusuk dan tetelan sapi empuk dalam kuah kaldu kaya rasa.', 32000, 'Bakso', 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000038', '11111111-1111-4111-8111-000000000019', 'Mie Yamin Bakso Urat', 'Mie yamin manis/asin gurih disajikan bersama bakso urat besar dan kuah tetelan terpisah.', 27000, 'Mie Yamin', 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=600&q=80', TRUE),

  -- 20. Iga Bakar Si Jangkung
  ('22222222-2222-4222-8222-000000000039', '11111111-1111-4111-8111-000000000020', 'Iga Bakar Sapi Hotplate Cobek', 'Daging iga sapi empuk tanpa tulang dibakar bumbu kecap rempah disajikan panas di atas cobek tanah liat.', 48000, 'Iga Bakar', 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=600&q=80', TRUE),
  ('22222222-2222-4222-8222-000000000040', '11111111-1111-4111-8111-000000000020', 'Nasi Goreng Kambing Si Jangkung', 'Nasi goreng rempah gurih dengan potongan daging kambing empuk, acar segar, dan emping.', 38000, 'Nasi Goreng', 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&q=80', TRUE)
ON CONFLICT (food_id) DO UPDATE SET
  nama_makanan = EXCLUDED.nama_makanan,
  deskripsi = EXCLUDED.deskripsi,
  harga = EXCLUDED.harga,
  kategori_menu = EXCLUDED.kategori_menu,
  foto = EXCLUDED.foto,
  is_available = EXCLUDED.is_available;

-- ============================================================================
-- 3. SEED 5 KURIR SIMULASI KAWASAN UNLA – BANDUNG
-- ============================================================================
INSERT INTO public.couriers (
  courier_id, nama, nomor_telepon, plat_kendaraan, kendaraan, rating, is_active
) VALUES
  ('33333333-3333-4333-8333-000000000001', 'Rizky Pratama', '0812-2104-8821', 'D 4821 AAB', 'Honda Beat', 4.9, TRUE),
  ('33333333-3333-4333-8333-000000000002', 'Asep Kurniawan', '0813-9421-3310', 'D 6102 ZCD', 'Yamaha Mio M3', 4.8, TRUE),
  ('33333333-3333-4333-8333-000000000003', 'Fajar Nugraha', '0857-2201-7745', 'D 3914 VBK', 'Honda Vario 125', 4.9, TRUE),
  ('33333333-3333-4333-8333-000000000004', 'Deni Saputra', '0821-1890-5523', 'D 5529 UEF', 'Honda Scoopy', 4.7, TRUE),
  ('33333333-3333-4333-8333-000000000005', 'Ilham Ramadhan', '0878-3345-1908', 'D 2740 TGH', 'Yamaha NMAX', 4.9, TRUE)
ON CONFLICT (courier_id) DO UPDATE SET
  nama = EXCLUDED.nama,
  nomor_telepon = EXCLUDED.nomor_telepon,
  plat_kendaraan = EXCLUDED.plat_kendaraan,
  kendaraan = EXCLUDED.kendaraan,
  rating = EXCLUDED.rating,
  is_active = EXCLUDED.is_active;

-- ============================================================================
-- 4. VERIFIKASI CEPAT HASIL SEEDING & KUERI SPASIAL POSTGIS
-- ============================================================================
SELECT
  (SELECT COUNT(*) FROM public.restaurants) AS total_restoran,
  (SELECT COUNT(*) FROM public.foods) AS total_menu,
  (SELECT COUNT(*) FROM public.couriers) AS total_kurir;

-- Tes fungsi PostGIS: cari restoran dalam radius 1 km dari Kampus UNLA (-6.931222, 107.615306)
SELECT nama, kategori, distance_km, recommendation_score
FROM public.get_nearby_restaurants(-6.931222, 107.615306, 1.0, NULL);
