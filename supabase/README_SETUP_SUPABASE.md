# Panduan Setup Supabase (PostGIS) — BiteGo

Project Supabase Anda: `https://qjsyitsigwetzebwqhgc.supabase.co`

Ikuti **4 langkah singkat** ini (~5 menit) untuk menyiapkan seluruh tabel spasial PostGIS, 20 restoran populer Bandung, 40 menu, dan akun Admin:

---

### Langkah 1 — Jalankan Skema Database & PostGIS
1. Buka dashboard Supabase project Anda → menu kiri **SQL Editor** → klik **New query**.
2. Copy seluruh isi file `supabase/01_schema_postgis.sql` → paste ke SQL Editor → klik **Run**.
3. Pastikan muncul status **Success**. Ini otomatis mengaktifkan **PostGIS**, membuat **7 tabel wajib**, indeks spasial **GiST**, fungsi RPC `get_nearby_restaurants` & `get_admin_dashboard_stats`, **RLS**, serta **Supabase Realtime**.

### Langkah 2 — Jalankan Seeding 20 Restoran Bandung & 40 Menu
1. Buka tab query baru di **SQL Editor**.
2. Copy seluruh isi file `supabase/02_seed_bandung_20_restos.sql` → paste → klik **Run**.
3. Di hasil output paling bawah, Anda akan melihat verifikasi:
   - `total_restoran = 20`, `total_menu = 40`, `total_kurir = 5`
   - Daftar restoran dalam radius 1 km dari Kampus UNLA yang dihitung langsung oleh **PostGIS**!

### Langkah 3 — Buat 2 Akun Demo & Matikan Confirm Email (Biar Enak Demo)
1. Masuk ke menu **Authentication → Sign In / Providers → Email**, lalu **matikan (OFF)** opsi **Confirm email** → klik **Save**. *(Agar saat presentasi, registrasi pelanggan baru bisa langsung login tanpa verifikasi email).*
2. Masuk ke **Authentication → Users** → klik **Add user → Create new user** (centang **Auto Confirm User**):
   - **Akun Admin:**
     - Email: `admin@bitego.id`
     - Password: `BiteGoAdmin123!`
   - **Akun Pelanggan Demo:**
     - Email: `daniel@unla.ac.id`
     - Password: `BiteGoUser123!`
3. Kembali ke **SQL Editor**, copy-paste & jalankan `supabase/03_promote_admin_and_demo_orders.sql`.
   - Ini mempromosikan `admin@bitego.id` menjadi `role = 'admin'` dan mengisi 4 pesanan contoh (1 sedang diantar, 1 baru masuk, 2 selesai) supaya **Live Tracking** dan **Dashboard Statistik** langsung aktif!

### Langkah 4 — Ambil API Key untuk Tahap 5 (Expo)
1. Masuk ke **Project Settings → API Keys** (atau **API**).
2. Salin **`anon` / `publishable` key** (bukan `service_role` secret key!).
3. Nanti di Tahap 5, key tersebut kita simpan di file `.env` project Expo (`EXPO_PUBLIC_SUPABASE_URL` & `EXPO_PUBLIC_SUPABASE_ANON_KEY`).
