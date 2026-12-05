# BiteGo — Aplikasi Pemesanan Makanan Berbasis GIS (Mobile)

**BiteGo** adalah aplikasi pemesanan makanan mobile berbasis **Geographic Information System (GIS)** yang dirancang untuk membantu pengguna—khususnya mahasiswa dan warga di sekitar **Universitas Langlangbuana (UNLA), Jl. Karapitan No. 116, Bandung**—menemukan restoran populer terdekat, menganalisis jarak geografis secara akurat, memesan makanan, hingga melacak pergerakan kurir secara langsung di atas peta digital.

Proyek ini memuat **20 restoran populer nyata di Kota Bandung** (tersebar di ring radius ≤ 1 km hingga 5 km dari Kampus UNLA) beserta **40 menu makanan**, **5 kurir simulasi**, serta **Panel Admin** lengkap dengan *Role-Based Access Control (RBAC)*.

---

## Fitur Utama & Implementasi GIS

### 1. 8 Fitur GIS Inti
| Fitur GIS | Implementasi Teknis di BiteGo |
| :--- | :--- |
| **GPS** | Pengambilan koordinat perangkat (`latitude`, `longitude`, akurasi) melalui `expo-location` dengan mode fallback Kampus UNLA (`-6.931222, 107.615306`). |
| **Geolocation** | Penandaan titik posisi pelanggan + *Reverse Geocoding* otomatis menjadi alamat jalan melalui OpenStreetMap Nominatim. |
| **Digital Mapping** | Peta interaktif berbasis **OpenStreetMap (OSM) + Leaflet** lengkap dengan zoom, pan, custom marker kategori, dan bottom sheet. |
| **Spatial Database** | Penyimpanan koordinat menggunakan tipe spasial **PostGIS `GEOGRAPHY(POINT, 4326)`** dan indeks spasial **`GiST`** di Supabase PostgreSQL. |
| **Nearest Restaurant** | Kueri spasial RPC `get_nearby_restaurants` menggunakan **`ST_DWithin`** dan **`ST_Distance`** untuk menyaring & mengurutkan restoran terdekat. |
| **Distance Calculation** | Perbandingan langsung dua metode: **Jarak Garis Lurus (Rumus Haversine)** vs **Jarak Jaringan Jalan (OSRM Routing API)**. |
| **Route Mapping** | Penggambaran garis *Polyline* rute jalan nyata (OSRM) dari posisi pengguna ke restoran maupun dari restoran ke titik pengantaran. |
| **Spatial Visualization** | Visualisasi persebaran 20 restoran dengan warna marker per kategori, lingkaran batas radius `1–5 km`, serta toggle **Cluster Mode**. |

### 2. Fitur Aplikasi (Pelanggan & Panel Admin)
- **Autentikasi & RBAC:** Registrasi khusus Pelanggan (`customer`) dan Login multi-role (`customer` / `admin`) dengan *Row Level Security (RLS)* Supabase.
- **Beranda & Eksplorasi Kuliner:** Pencarian makanan/restoran, filter kategori, filter radius GIS `1–5 km` (*select/unselect*), serta carousel rekomendasi cerdas (60% jarak + 40% rating).
- **Keranjang & Invoice Pembayaran:** Kalkulasi ongkos kirim berbasis jarak rute OSRM, pemilih titik pengantaran di peta, pilihan metode **QRIS (Simulasi)**, **Transfer Bank (BCA/Mandiri/BNI)**, atau **Tunai (COD)** lengkap dengan **Invoice & Upload Bukti Pembayaran** ke Supabase Storage.
- **Live Order Tracking & Simulasi Kurir:** Pemantauan status pesanan real-time (`Supabase Realtime`), timeline 4 tahap, dan tombol **Simulasi Kurir** yang menggerakkan marker kurir mengikuti titik rute jalan OSRM.
- **Mode Offline Cerdas:** Deteksi jaringan (`NetInfo`), banner status offline, penyimpanan keranjang persisten, dan cache lokal katalog restoran/menu (`AsyncStorage`).
- **Panel Admin Lengkap:** Dashboard Statistik GIS & Transaksi (KPI, grafik kategori, zona radius UNLA, top restoran), CRUD Restoran & Menu dengan **Map Coordinate Picker (SRID 4326)**, verifikasi bukti bayar, serta modal penugasan kurir.

---

## Tampilan UI & Design System

BiteGo mengusung gaya visual **Warm Culinary Modern** dengan aturan proporsi **60–30–10** agar tetap bersih, hangat, menggugah selera, dan profesional:

### Palet Warna & Tipografi
| Peran | Nama Token | Kode Hex | Penggunaan |
| :--- | :--- | :---: | :--- |
| **60% Kanvas** | Warm Alabaster | `#FAF7F2` | Latar belakang utama layar |
| **Surface** | Pure White & Warm Sand | `#FFFFFF` / `#EAE0D5` | Card, bottom sheet, input, border halus |
| **30% Struktur** | Espresso Brown & Warm Cocoa | `#3D251E` / `#7A543E` | Tipografi judul, hero card, ikon sekunder |
| **10% Aksen Utama** | Burnt Tangerine | `#E86A24` | Tombol CTA utama, tab aktif, rute OSRM |
| **Aksen GIS & Status** | Muted Sage Green | `#2E7D5B` | Pin GPS pengguna, status *Buka*, pesanan *Selesai* |
| **Rating** | Warm Amber Gold | `#D99B26` | Bintang rating restoran & kurir |

- **Tipografi:** `Plus Jakarta Sans` (Regular, Medium, SemiBold, Bold) dengan *tabular numbers* untuk format Rupiah (`Rp24.000`) dan jarak (`0,65 km`).

### Pratinjau Tampilan Aplikasi (Android)
| Keranjang & Lokasi Pengantaran | Pelacakan Kurir Live (Peta OSRM) | Panel Admin: Pesanan Masuk |
| :---: | :---: | :---: |
| ![Keranjang & Pemesanan](./docs/screenshots/checkout-cart.jpg) | ![Pelacakan Pesanan Live](./docs/screenshots/live-tracking-gis.jpg) | ![Panel Admin Pesanan Masuk](./docs/screenshots/admin-orders.jpg) |

### Daftar Layar (14 Layar)
- **Auth (`app/(auth)/`):** `login.tsx` (Masuk + Demo Quick-Fill), `register.tsx` (Daftar Pelanggan)
- **Pelanggan (`app/(tabs)/` & root):** `index.tsx` (Beranda), `map.tsx` (Peta GIS Interaktif), `restaurant/[id].tsx` (Detail Restoran & Menu), `cart.tsx` (Keranjang, Invoice & Upload Bukti), `order/[id].tsx` (Pelacakan Kurir Live), `orders.tsx` (Pesanan & Riwayat), `profile.tsx` (Profil & Mode GPS Kampus)
- **Panel Admin (`app/(admin)/`):** `stats.tsx` (Dashboard Statistik GIS), `restaurants.tsx` (Kelola Restoran & Menu), `restaurant-form.tsx` (Form Restoran + Map Picker SRID 4326), `orders.tsx` (Pesanan Masuk, Cek Bukti Bayar & Pilih Kurir), `profile.tsx` (Profil Admin)

---

## Tech Stack

- **Mobile Framework:** Expo SDK 58 (React Native `0.88`, TypeScript, Expo Router)
- **Backend & Spatial Database:** Supabase (PostgreSQL 17 + Ekstensi **PostGIS**, Supabase Auth, Realtime, Storage)
- **Peta & Routing GIS:** OpenStreetMap (OSM), Leaflet (via `react-native-webview`), OSRM Public Routing API, Rumus Haversine
- **GPS, Media, & State:** `expo-location`, `expo-image-picker`, `expo-clipboard`, `Zustand`, `AsyncStorage`, `@react-native-community/netinfo`
- **Ikon & Font:** `lucide-react-native`, `react-native-svg`, `@expo-google-fonts/plus-jakarta-sans`
- **Build & Distribusi:** EAS Build (`preview` & `production` Android APK)

---

## Struktur Folder Proyek

```text
bitego-app/
├── app/                     # Layar aplikasi (Expo Router)
│   ├── (auth)/              # Login & Registrasi Pelanggan
│   ├── (tabs)/              # Navigasi Pelanggan (Beranda, Peta GIS, Pesanan, Profil)
│   ├── (admin)/             # Navigasi Panel Admin (Statistik, Restoran, Pesanan, Profil)
│   ├── restaurant/[id].tsx  # Detail Restoran & Menu
│   ├── cart.tsx             # Keranjang, Checkout, Invoice & Upload Bukti Bayar
│   └── order/[id].tsx       # Pelacakan Pesanan Live & Simulasi Kurir
├── src/
│   ├── components/          # LeafletMapView, BiteGoLogo, FloatingCartBar, QrisCardSvg, OfflineBanner
│   ├── constants/theme.ts   # Token desain Warm Culinary Modern
│   ├── lib/                 # gis.ts (Haversine, OSRM, Nominatim) & supabase.ts
│   ├── services/            # dataService.ts (RPC PostGIS, Order, Storage, Admin CRUD)
│   ├── store/               # Zustand stores (Auth, Location, Cart, Network)
│   └── types/database.ts    # Definisi tipe TypeScript
├── supabase/                # Skema SQL PostGIS, Seed 20 Restoran & 40 Menu, Panduan Setup
├── docs/                    # Dokumen Analisis Pengembangan, PRD, dan Screenshot UI
├── app.json                 # Konfigurasi Expo & izin Android (GPS, Kamera, Galeri)
├── eas.json                 # Konfigurasi EAS Build Android APK
└── .env.example             # Contoh environment variables Supabase
```

---

## Cara Menjalankan Repository Ini

### Prasyarat
- **Node.js** v20+ dan **npm**
- Aplikasi **Expo Go** di smartphone Android (atau Android Studio Emulator)

### 1. Clone & Install Dependensi
```bash
git clone https://github.com/danielsetiawan2403/BiteGo.git
cd BiteGo
npm install
```

> *Catatan:* `package.json` sudah menyertakan `overrides` untuk `react-dom` agar instalasi berjalan bersih tanpa flag tambahan.

### 2. Konfigurasi Environment (`.env`)
Salin `.env.example` menjadi `.env`:
```bash
cp .env.example .env
```
*(Untuk Windows PowerShell: `Copy-Item .env.example .env`)*

Jika ingin menghubungkan ke **project Supabase milik Anda sendiri**:
1. Buat project baru di [Supabase](https://supabase.com) dan buka **SQL Editor**.
2. Jalankan script SQL secara berurutan dari folder `supabase/`:
   - `supabase/01_schema_postgis.sql` (mengaktifkan PostGIS, 7 tabel wajib, indeks `GiST`, RPC spasial, RLS, dan Realtime)
   - `supabase/02_seed_bandung_20_restos.sql` (mengisi 20 restoran populer Bandung, 40 menu, dan 5 kurir)
   - Buat bucket Storage publik bernama `payment-proofs` untuk bukti pembayaran.
3. Buat user demo di **Authentication → Users**, lalu jalankan `supabase/03_promote_admin_and_demo_orders.sql`.
4. Isi `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_ANON_KEY` pada file `.env` sesuai **Project Settings → API** Supabase Anda.

### 3. Jalankan Aplikasi
```bash
npx expo start
```
- Scan QR Code yang muncul menggunakan **Expo Go** di HP Android (gunakan `npx expo start --tunnel` jika HP dan laptop berbeda jaringan Wi-Fi).
- Tekan `a` di terminal jika menjalankan di Android Emulator.

### 4. Akun Demo Siap Pakai
Pada halaman **Masuk**, tersedia tombol cepat **Pelanggan** dan **Admin** untuk mencoba langsung kedua hak akses:
- **Pelanggan:** `daniel@unla.ac.id` / `BiteGoUser123!`
- **Admin Panel:** `admin@bitego.id` / `BiteGoAdmin123!`

### 5. Build File APK Android (Opsional via EAS)
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

---

## Dokumentasi Tambahan
- [Dokumen Analisis Pengembangan Perangkat Lunak](./docs/01_Dokumen_Analisis_Pengembangan_Perangkat_Lunak.md)
- [Product Requirements Document (PRD)](./docs/02_PRD_BiteGo.md)
- [Panduan Setup Supabase PostGIS](./supabase/README_SETUP_SUPABASE.md)
