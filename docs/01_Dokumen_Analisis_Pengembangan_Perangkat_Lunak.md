# Dokumen Analisis Pengembangan Perangkat Lunak
## Aplikasi Pemesanan Makanan Berbasis Lokasi (GIS) — **BiteGo**

| Atribut | Keterangan |
| :--- | :--- |
| **Nama Aplikasi** | **BiteGo** |
| **Mata Kuliah** | Pemrograman GIS Berbasis Mobile |
| **Judul Proyek** | Pengembangan Aplikasi Pemesanan Makanan Berbasis GIS dan Mobile |
| **Wilayah Studi Kasus** | Kawasan Sekitar Universitas Langlangbuana (UNLA), Jl. Karapitan No. 116, Cikawao, Kec. Lengkong, Kota Bandung (Koordinat Pusat: `-6.931222, 107.615306`) |
| **Platform & Tech Stack** | Expo (React Native + TypeScript) · Supabase (PostgreSQL + PostGIS) · OpenStreetMap + OSRM |
| **Output Aplikasi** | Aplikasi Android (`.apk` via EAS Build / Expo Android Build) |
| **Status Dokumen** | Draft v1.0 — Menunggu Review & Persetujuan sebelum Penyusunan PRD & Desain Stitch |

---

## 1. Pendahuluan & Latar Belakang

### 1.1 Deskripsi Masalah
Kawasan Jalan Karapitan dan Lengkong di sekitar **Universitas Langlangbuana (UNLA), Bandung** memiliki kepadatan tinggi rumah makan, kedai, serta kuliner kaki lima yang menjadi rujukan utama mahasiswa dan warga sekitar. Namun, pencarian tempat makan terdekat secara manual sering menghadapi beberapa kendala:
1. Pengguna kesulitan mengetahui **posisi geografis dan jarak aktual** penjual makanan di sekitar titik lokasinya secara cepat.
2. Tidak adanya **visualisasi peta persebaran kuliner** berdasarkan kategori dan radius tertentu (1–5 km) yang terintegrasi langsung dengan katalog menu dan pemesanan.
3. Minimnya transparansi **rute pengantaran, estimasi waktu tempuh berdasarkan jaringan jalan**, serta **pelacakan posisi kurir** secara dinamis pada peta digital.

### 1.2 Tujuan Pengembangan
Merancang dan membangun aplikasi mobile pemesanan makanan berbasis **Geographic Information System (GIS)** yang tidak hanya melayani transaksi pesan-antar, tetapi secara nyata mengimplementasikan konsep komputasi spasial:
- Pengambilan koordinat GPS pengguna secara real-time.
- Penyimpanan dan kueri spasial berbasis **PostgreSQL + PostGIS** (`GEOGRAPHY(POINT, 4326)`).
- Pemetaan digital interaktif berbasis **OpenStreetMap (OSM)**.
- Analisis jarak garis lurus (**Haversine**) dan jarak jaringan jalan plus estimasi waktu tempuh (**OSRM Routing**).
- Pelacakan posisi kurir secara dinamis (simulasi bergerak mengikuti jalur rute nyata).
- Fitur lanjutan berupa pencarian radius 1–5 km, filter kategori, rekomendasi berbasis jarak & rating, visualisasi persebaran/clustering peta, serta dashboard statistik.

### 1.3 Ruang Lingkup Studi Kasus
- **Titik Pusat Studi Kasus:** Universitas Langlangbuana (UNLA), Jl. Karapitan No. 116, Bandung (`lat: -6.931222`, `lng: 107.615306`).
- **Cakupan Radius Layanan:** 1 km hingga 5 km dari posisi GPS pengguna (mencakup koridor Jl. Karapitan, Jl. Lengkong Kecil, Jl. Lengkong Besar, Cikawao, hingga Burangrang).
- **Kapasitas Data Minimum:** Minimal **10 restoran** (dirancang **20 restoran populer nyata** di Google Maps/OSM) lengkap dengan koordinat geografis valid, dan minimal **20 menu makanan** (dirancang **40 menu nyata**) lengkap dengan harga, deskripsi, kategori, dan foto.

---

## 2. Analisis Adaptasi Tech Stack (Android Studio → Expo)

Meskipun referensi awal tugas menyebutkan Android Studio (Kotlin/Java), proyek ini diadaptasi menggunakan **Expo (React Native + TypeScript)** dengan tetap memenuhi **100% kriteria teknis, arsitektur GIS, dan luaran APK Android**.

### 2.1 Tabel Pemetaan & Justifikasi Teknologi

| Komponen Sistem | Referensi Instruksi Tugas | Tech Stack Pilihan (Expo Ecosystem) | Justifikasi Teknis |
| :--- | :--- | :--- | :--- |
| **Framework Mobile** | Android Studio (Kotlin/Java) | **Expo SDK (React Native + TypeScript + Expo Router)** | Pengembangan UI lebih cepat & modular, akses penuh ke API native Android, tetap dapat di-build menjadi **APK Android** via EAS Build / local Android prebuild. |
| **GPS & Geolocation** | Android Location Services | **`expo-location`** | Membungkus Fused Location Provider Android untuk mengambil `latitude`, `longitude`, akurasi (meter), serta pemantauan lokasi real-time. |
| **Peta Digital** | Google Maps SDK / MapLibre (OSM) | **OpenStreetMap + MapLibre / WebView Leaflet atau `react-native-maps` (OSM Tile Layer)** | Gratis 100%, tidak membutuhkan billing/kartu kredit Google Cloud, mendukung custom marker, radius circle, polyline rute, dan clustering. |
| **Routing & ETA Jalan** | Google Directions API / Routing Engine | **OSRM (Open Source Routing Machine)** + **Haversine Formula** | Menghitung jarak tempuh & geometri rute berdasarkan jaringan jalan nyata secara gratis, sekaligus memungkinkan perbandingan langsung dengan jarak garis lurus (Haversine). |
| **Backend & Auth** | Firebase atau Backend + PostgreSQL | **Supabase (Auth + REST/RPC API + Storage + Realtime)** | Menyediakan autentikasi role-based, penyimpanan foto menu, serta kanal *Realtime* untuk update status pesanan dan pergerakan kurir. |
| **Spatial Database** | PostgreSQL + PostGIS | **Supabase PostgreSQL + Ekstensi PostGIS** | Mendukung penuh tipe data spasial `GEOGRAPHY(POINT, 4326)`, indeks spasial `GiST`, serta fungsi `ST_DWithin` dan `ST_Distance` secara native di level database. |
| **State & Offline Cache** | Lokal Android / Room | **Zustand + TanStack Query + AsyncStorage** | Mengelola keranjang belanja secara persisten serta menyimpan cache data restoran/menu dan antrean aksi saat koneksi internet terputus. |
| **Desain UI/UX** | Figma | **Google Stitch → Figma** | PRD disiapkan agar desain awal cepat dibuat di Stitch lalu disempurnakan/diekspor ke Figma sebagai luaran tugas Siakad. |

> **Catatan Strategis Peta di Expo:** Untuk menjaga kompatibilitas maksimal antara **Expo Go** (saat development cepat) dan **Development Build / Production APK**, komponen peta akan dirancang dengan abstraksi modul `MapEngine` yang mendukung **OpenStreetMap tile + Leaflet/MapLibre** (berjalan mulus tanpa API Key berbayar, mendukung polyline OSRM, circle radius 1–5 km, dan animasi marker kurir).

---

## 3. Analisis Aktor & Hak Akses

Aplikasi mendukung 3 peran pengguna (*role-based access control*) sesuai rancangan arsitektur sistem pada tugas:

| Role | Deskripsi | Hak Akses Utama |
| :--- | :--- | :--- |
| **Pelanggan (`customer`)** | Mahasiswa/pengguna umum di sekitar kampus UNLA *(mendaftar melalui halaman Registrasi publik)* | Registrasi akun pelanggan & Login, melihat beranda & rekomendasi, eksplorasi peta GIS & filter radius 1–5 km, melihat detail restoran & menu, mengelola keranjang, melakukan pemesanan (pembayaran simulasi), melacak kurir & status pesanan, melihat riwayat pesanan. |
| **Admin (`admin`)** | Pengelola sistem, data mitra kuliner, & operasional pesanan *(akun disiapkan via seeding database, tidak dapat dipilih bebas saat registrasi publik)* | Login ke **Panel Admin** terpisah (RBAC): mengakses **Dashboard Statistik GIS & Transaksi**, CRUD data **Restoran** beserta **Map Coordinate Picker** (`latitude`, `longitude`, PostGIS), CRUD **Menu Makanan** & ketersediaan, serta **Kelola Pesanan Masuk** (memperbarui status pesanan secara real-time). |
| **Kurir (`courier`)** | Pengantar pesanan *(disimulasikan terintegrasi melalui sistem tracking)* | Data kurir tersimpan di tabel `couriers`; pergerakan koordinat kurir disimulasikan sepanjang rute jalan OSRM dan dicatat pada `delivery_locations`. |

---

## 4. Analisis Kebutuhan Fungsional (Functional Requirements)

Kebutuhan fungsional mencakup **seluruh 6 halaman wajib** ditambah **fitur bonus nilai lanjutan**.

### 4.1 Modul Wajib (Core Requirements)

| Kode | Modul / Halaman | Deskripsi Kebutuhan Fungsional |
| :--- | :--- | :--- |
| **FR-01** | **Halaman 1: Login & Registrasi** | Halaman Registrasi khusus mendaftarkan akun **Pelanggan (`customer`)** secara aman (tanpa pemilihan role bebas). Halaman Login melayani autentikasi multi-role (`customer` dan akun seeded `admin`) dengan pengalihan otomatis sesuai hak akses (*Role-Based Access Control*). |
| **FR-02** | **Halaman 2: Beranda (Home)** | Menampilkan lokasi pengguna saat ini (alamat hasil reverse geocoding), kolom pencarian makanan/restoran, chip filter kategori makanan, bagian **Rekomendasi Restoran Terdekat** (diurutkan berdasarkan kombinasi jarak & rating), serta daftar restoran sekitar kampus. |
| **FR-03** | **Halaman 3: Peta GIS Interaktif** | Menampilkan peta digital berbasis OpenStreetMap, penanda (marker) posisi GPS pelanggan, penanda lokasi seluruh restoran sesuai kategori, *bottom sheet* pratinjau restoran saat marker diklik lengkap dengan jarak garis lurus (Haversine) dan jarak rute jalan (OSRM), serta tombol *Recenter GPS*. |
| **FR-04** | **Halaman 4: Detail Restoran & Menu Makanan** | Menampilkan profil restoran (nama, alamat, rating, jarak, estimasi waktu, status buka), daftar menu dengan foto makanan, nama, deskripsi singkat, harga, serta tombol **Tambah ke Keranjang** dengan pengatur kuantitas langsung. |
| **FR-05** | **Halaman 5: Keranjang & Pemesanan** | Menampilkan item pesanan dalam keranjang, pengaturan tambah/kurang/hapus jumlah makanan, rincian subtotal + ongkir berbasis jarak (Rp/km), total pembayaran, penentuan alamat pengiriman (otomatis dari GPS atau geser pin di peta), pilihan metode pembayaran simulasi (Tunai / QRIS Simulasi / E-Wallet Simulasi), dan konfirmasi pesanan. |
| **FR-06** | **Halaman 6: Pelacakan Pesanan (Live Tracking)** | Menampilkan peta pengantaran berisi 3 titik: lokasi restoran, lokasi pelanggan, dan **posisi kurir dinamis** yang bergerak mengikuti garis polyline rute jalan (OSRM). Menampilkan timeline status pesanan (*Dikonfirmasi → Dimasak → Diambil Kurir → Dalam Perjalanan → Selesai*), info kurir, dan sisa jarak/ETA. |

### 4.2 Modul Nilai Tambahan (Bonus Requirements)

| Kode | Modul Bonus | Deskripsi Kebutuhan Fungsional |
| :--- | :--- | :--- |
| **FR-07** | **Pencarian Radius 1–5 km** | Slider/chip pilihan radius (`1 km`, `2 km`, `3 km`, `5 km`) pada Peta GIS dan Beranda yang memicu kueri spasial PostGIS `ST_DWithin` dan menggambar lingkaran radius visual di atas peta. |
| **FR-08** | **Filter Kategori & Rekomendasi Cerdas** | Filter restoran berdasarkan kategori (Nasi & Sunda, Mi & Bakso, Jepang & Western, Sate & Bakaran, Jajanan & Minuman) serta skor rekomendasi gabungan berbasis **jarak terdekat + rating tertinggi**. |
| **FR-09** | **Estimasi Waktu Pengiriman Berbasis Rute Jalan** | Memanfaatkan response durasi & jarak dari **OSRM Routing API** (ditambah estimasi waktu persiapan dapur) untuk menampilkan ETA realistis dan perbandingan antara jarak garis lurus vs jarak jaringan jalan. |
| **FR-10** | **Visualisasi Persebaran Restoran pada Peta** | Mode visualisasi persebaran/kepadatan restoran (marker clustering / zona kepadatan kuliner sekitar Karapitan–Lengkong) dengan legenda warna kategori pada peta GIS. |
| **FR-11** | **Panel Admin Lengkap (Statistik, CRUD Restoran/Menu, Kelola Pesanan)** | Khusus untuk role `admin` (terproteksi RBAC & Supabase RLS): (a) **Dashboard Statistik** jumlah restoran, distribusi kategori, zona radius 1–5 km, total transaksi & omzet; (b) **Manajemen Restoran & Titik GIS** (tambah/edit/hapus restoran dengan pemilih koordinat peta interaktif); (c) **Manajemen Menu Makanan** (tambah/edit/hapus menu & status stok); (d) **Manajemen Pesanan Masuk** untuk mengubah status pesanan secara real-time (*Dikonfirmasi → Dimasak → Diantar Kurir → Selesai*). |
| **FR-12** | **Riwayat Pesanan & Penanganan Offline** | Pengguna dapat melihat riwayat pesanan terdahulu; saat koneksi internet terputus, aplikasi menampilkan banner status offline, tetap menampilkan katalog terakhir dari cache lokal, serta menyimpan draf keranjang dengan aman dan mencegah transaksi duplikat. |

---

## 5. Analisis Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kategori | Kode | Spesifikasi |
| :--- | :--- | :--- |
| **Performa Spasial** | **NFR-01** | Kueri pencarian restoran dalam radius menggunakan indeks spasial `GiST` di PostGIS dengan target waktu respons API < 500 ms. |
| **Akurasi Lokasi** | **NFR-02** | Pengambilan lokasi GPS menggunakan tingkat akurasi tinggi (`Location.Accuracy.High`), dengan fallback titik default Kampus UNLA (`-6.931222, 107.615306`) jika dijalankan di emulator tanpa mock GPS. |
| **Ketersediaan & Offline** | **NFR-03** | Aplikasi mendeteksi status jaringan secara real-time (`@react-native-community/netinfo`), menampilkan notifikasi offline yang jelas, menjaga isi keranjang tetap persisten, dan melakukan sinkronisasi ulang otomatis saat online. |
| **Keamanan & Privasi** | **NFR-04** | Password di-hash menggunakan autentikasi standar Supabase Auth (bcrypt), akses data dilindungi *Row Level Security (RLS)* PostgreSQL, dan izin lokasi hanya diminta saat aplikasi digunakan (*foreground permission*). |
| **Kegunaan & Visual** | **NFR-05** | Antarmuka responsif untuk berbagai ukuran layar Android, kontras teks memenuhi standar keterbacaan (WCAG AA), dengan sistem desain **Warm Culinary Modern** (Oren, Coklat, Krem Hangat, Sage Green) yang konsisten. |

---

## 6. Analisis Mendalam Komponen GIS (Bobot 25%)

Komponen GIS adalah inti utama proyek ini. Berikut pemetaan **8 fitur GIS wajib** beserta implementasi teknisnya:

| No | Fitur GIS Wajib | Implementasi Teknis di BiteGo |
| :---: | :--- | :--- |
| 1 | **GPS** | `expo-location` (`requestForegroundPermissionsAsync`, `getCurrentPositionAsync`, `watchPositionAsync`) untuk membaca koordinat perangkat Android. |
| 2 | **Geolocation** | Penentuan titik posisi pelanggan di peta + konversi koordinat ke alamat terbaca (*reverse geocoding* via OSM Nominatim / `Location.reverseGeocodeAsync`). |
| 3 | **Digital Mapping** | Peta interaktif berbasis tile **OpenStreetMap (OSM)** lengkap dengan zoom, pan, custom marker pin, dan popup info restoran. |
| 4 | **Spatial Database** | Tabel `restaurants` dan `delivery_locations` pada Supabase PostgreSQL menggunakan tipe `GEOGRAPHY(POINT, 4326)` dan indeks `CREATE INDEX ... USING GIST`. |
| 5 | **Nearest Restaurant** | Fungsi RPC PostgreSQL (`get_nearby_restaurants`) menggunakan `ST_DWithin` untuk filter radius (1–5 km) dan `ORDER BY ST_Distance` untuk pengurutan terdekat. |
| 6 | **Distance Calculation** | Dual-mode: (a) **Haversine Formula** di sisi klien/SQL untuk jarak garis lurus instan, dan (b) **OSRM Route Distance** untuk jarak tempuh mengikuti jalan raya. |
| 7 | **Route Mapping** | Memanggil endpoint OSRM (`route/v1/driving/{lon1},{lat1};{lon2},{lat2}?overview=full&geometries=geojson`) dan merender garis `Polyline` pada peta antara Restoran → Pelanggan dan Kurir → Pelanggan. |
| 8 | **Spatial Visualization** | Menampilkan persebaran seluruh restoran di kawasan Karapitan–Lengkong dengan warna pin per kategori, lingkaran batas radius 1–5 km, serta mode pengelompokan (*clustering* / kepadatan zona). |

### 6.1 Rumus Haversine (Jarak Garis Lurus)
Untuk menghitung jarak garis lurus antara titik pelanggan $(\phi_1, \lambda_1)$ dan restoran $(\phi_2, \lambda_2)$ dengan jari-jari bumi $R = 6.371\text{ km}$:

$$a = \sin^2\left(\frac{\Delta\phi}{2}\right) + \cos(\phi_1)\cdot\cos(\phi_2)\cdot\sin^2\left(\frac{\Delta\lambda}{2}\right)$$

$$d = 2R \cdot \text{atan2}\left(\sqrt{a}, \sqrt{1-a}\right)$$

> **Perbedaan Kritis untuk Presentasi Evaluasi:** Rumus Haversine menghitung **jarak garis lurus** (*Euclidean on sphere* / *as-the-crow-flies*), sehingga cocok untuk penyaringan cepat dan pengurutan awal. Sedangkan **OSRM** menghitung **jarak jaringan jalan** (*road-network distance*) yang memperhitungkan belokan, jalan satu arah (seperti sebagian ruas jalan di Bandung), dan hambatan fisik sehingga akurat untuk menghitung ongkos kirim serta ETA pengantaran.

### 6.2 Contoh Kueri Spasial PostGIS (Nearest Restaurant dalam Radius)
```sql
SELECT
  r.restaurant_id,
  r.nama,
  r.kategori,
  r.alamat,
  r.rating,
  r.latitude,
  r.longitude,
  ROUND((ST_Distance(
    r.location,
    ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography
  ) / 1000.0)::numeric, 2) AS distance_km
FROM restaurants r
WHERE ST_DWithin(
  r.location,
  ST_SetSRID(ST_MakePoint(p_lng, p_lat), 4326)::geography,
  p_radius_km * 1000
)
ORDER BY distance_km ASC, r.rating DESC;
```

---

## 7. Rancangan Arsitektur Sistem & Alur Kerja

### 7.1 Diagram Arsitektur Sistem
```mermaid
flowchart TD
    subgraph Client["Aplikasi Mobile Android (Expo / React Native)"]
        UI["UI Screens (6 Halaman Wajib + Dashboard Statistik)"]
        GPS["GPS & Geolocation (expo-location)"]
        MAP["Peta GIS Interaktif (OpenStreetMap)"]
        OFFLINE["Offline Cache & Cart State (Zustand + AsyncStorage)"]
    end

    subgraph GIS_Ext["Layanan Peta & Routing Terbuka"]
        OSM["OpenStreetMap Tile Server & Nominatim"]
        OSRM["OSRM Routing API (Rute Jalan & ETA)"]
    end

    subgraph Backend["Backend & Spatial Cloud (Supabase)"]
        AUTH["Supabase Auth (Role: Customer / Admin / Courier)"]
        API["PostgREST & Spatial RPC Functions"]
        RT["Supabase Realtime (Live Order & Kurir)"]
        STORAGE["Supabase Storage (Foto Menu & Restoran)"]
        DB[("PostgreSQL + PostGIS (GEOGRAPHY POINT 4326)")]
    end

    UI --> GPS
    UI --> MAP
    UI --> OFFLINE
    MAP --> OSM
    UI --> OSRM
    UI --> AUTH
    UI --> API
    UI --> RT
    UI --> STORAGE
    API --> DB
    RT --> DB
```

### 7.2 Flowchart Alur Utama Pemesanan & Pelacakan GIS
```mermaid
flowchart LR
    A["Buka Aplikasi"] --> B{"Sudah Login?"}
    B -- "Tidak" --> C["Halaman Login / Registrasi"]
    C --> D["Minta Izin GPS"]
    B -- "Ya" --> D
    D --> E{"GPS Aktif?"}
    E -- "Ya" --> F["Ambil Koordinat Real-Time"]
    E -- "Tidak" --> G["Fallback Lokasi Default UNLA Karapitan"]
    F --> H["Beranda & Peta GIS (Query PostGIS Radius 1-5 km)"]
    G --> H
    H --> I["Pilih Restoran (dari List atau Marker Peta)"]
    I --> J["Lihat Detail Menu & Tambah ke Keranjang"]
    J --> K["Checkout: Cek Alamat GPS, Jarak OSRM & Ongkir"]
    K --> L["Konfirmasi Pembayaran Simulasi"]
    L --> M["Simpan Orders & Order_Details ke Supabase"]
    M --> N["Halaman Pelacakan Pesanan (Polyline Rute + Simulasi Kurir)"]
    N --> O["Pesanan Selesai & Masuk Statistik Transaksi"]
```

---

## 8. Rancangan Basis Data Spasial (ERD)

Struktur basis data memenuhi **seluruh 7 tabel wajib** dari spesifikasi tugas serta diperkaya atribut spasial PostGIS dan atribut fitur bonus.

### 8.1 Entity-Relationship Diagram (ERD)
```mermaid
erDiagram
    USERS ||--o{ ORDERS : "membuat"
    RESTAURANTS ||--o{ FOODS : "memiliki"
    RESTAURANTS ||--o{ ORDERS : "menerima"
    ORDERS ||--|{ ORDER_DETAILS : "berisi"
    FOODS ||--o{ ORDER_DETAILS : "dipesan_dalam"
    COURIERS ||--o{ ORDERS : "mengantar"
    ORDERS ||--o{ DELIVERY_LOCATIONS : "melacak"

    USERS {
        uuid user_id PK
        string nama
        string email UK
        string password_hash
        string role "customer | admin | courier"
        string no_hp
        timestamp created_at
    }

    RESTAURANTS {
        uuid restaurant_id PK
        string nama
        string kategori
        string alamat
        double latitude
        double longitude
        geography location "GEOGRAPHY(POINT, 4326)"
        float rating
        string jam_buka
        string foto_url
        boolean is_open
    }

    FOODS {
        uuid food_id PK
        uuid restaurant_id FK
        string nama_makanan
        string deskripsi
        integer harga
        string kategori_menu
        string foto
        boolean is_available
    }

    ORDERS {
        uuid order_id PK
        uuid user_id FK
        uuid restaurant_id FK
        uuid courier_id FK
        timestamp tanggal
        integer subtotal
        integer ongkir
        integer total
        string status "confirmed | cooking | picked_up | delivering | completed"
        string alamat_pengiriman
        double dest_latitude
        double dest_longitude
        float jarak_km
        integer estimasi_menit
        string metode_pembayaran
    }

    ORDER_DETAILS {
        uuid detail_id PK
        uuid order_id FK
        uuid food_id FK
        integer jumlah
        integer harga
    }

    COURIERS {
        uuid courier_id PK
        string nama
        string nomor_telepon
        string plat_kendaraan
        float rating
    }

    DELIVERY_LOCATIONS {
        uuid delivery_id PK
        uuid order_id FK
        double latitude
        double longitude
        geography location "GEOGRAPHY(POINT, 4326)"
        timestamp timestamp
    }
```

### 8.2 Catatan Skema PostGIS
- Kolom `location` pada `restaurants` dan `delivery_locations` bertipe `GEOGRAPHY(POINT, 4326)` yang otomatis disinkronkan dari `latitude` dan `longitude` melalui trigger PostgreSQL (sehingga baik kolom lat/lng biasa maupun objek spasial PostGIS selalu konsisten).
- Penambahan indeks spasial:
  - `CREATE INDEX idx_restaurants_location ON restaurants USING GIST (location);`
  - `CREATE INDEX idx_delivery_locations_order_time ON delivery_locations (order_id, timestamp DESC);`

---

## 9. Rancangan Dataset Studi Kasus (20 Restoran Populer Nyata — Sekitar UNLA Bandung)

Seluruh data restoran di bawah ini merupakan **tempat kuliner nyata dan populer di Kota Bandung** yang terdaftar pada Google Maps/OpenStreetMap (bukan data fiktif). Titik koordinat disebar secara strategis di **4 ring radius (1 km, 2 km, 3 km, hingga 5 km)** dari pusat Kampus UNLA (`-6.931222, 107.615306`) agar fitur **Nearest Restaurant**, **Filter Radius 1–5 km**, **Spatial Visualization**, dan **OSRM Routing** dapat didemonstrasikan secara realistis.

Total kapasitas dataset: **20 restoran populer nyata** dengan **40 menu andalan** (2x lipat dari syarat minimum tugas).

| No | Zona Radius | Nama Restoran / Kuliner Populer | Kategori | Alamat Asli (Bandung) | Koordinat Maps (Lat, Lng) | Estimasi Jarak dari UNLA | 2 Menu Andalan (Total 40 Menu) |
| :---: | :---: | :--- | :--- | :--- | :--- | :---: | :--- |
| 1 | **≤ 1 km** | **Liwet Ma Uho** | Nasi & Sunda | Jl. Karapitan No. 139 (Seberang UNLA) | `-6.93105, 107.61565` | ~0,05 km | Paket Nasi Liwet Ayam Goreng (Rp24.000), Sayur Asem + Tahu Tempe (Rp12.000) |
| 2 | **≤ 1 km** | **Teras Japan Karapitan** | Jepang & Western | Jl. Karapitan No. 125, Cikawao | `-6.93080, 107.61590` | ~0,08 km | Beef Yakiniku Bento (Rp34.000), Chicken Teriyaki Don (Rp28.000) |
| 3 | **≤ 1 km** | **Suki n Friends** | Jepang & Western | Jl. Karapitan No. 60, Lengkong | `-6.92930, 107.61740` | ~0,31 km | Paket Suki Tomyum Personal (Rp38.000), Steamboat Kaldu Ayam (Rp35.000) |
| 4 | **≤ 1 km** | **Kandang Ayam Karapitan** | Nasi & Sunda | Jl. Karapitan No. 48, Cikawao | `-6.92865, 107.61815` | ~0,42 km | Ayam Geprek Saus Keju (Rp23.000), Rice Bowl Ayam Lada Hitam (Rp25.000) |
| 5 | **≤ 1 km** | **Rumah Lezat Simplisio** | Jepang & Western | Jl. Karapitan No. 45A, Burangrang | `-6.92840, 107.61845` | ~0,47 km | Chizu Sio Ramen (Rp32.000), Cheesy Baked Pasta (Rp30.000) |
| 6 | **≤ 1 km** | **Martabak San Francisco** | Jajanan & Minuman | Jl. Burangrang No. 42, Malabar | `-6.92710, 107.61950` | ~0,65 km | Martabak Manis Coklat Keju (Rp45.000), Martabak Telor Daging Sapi (Rp48.000) |
| 7 | **≤ 1 km** | **Batagor Riri** | Jajanan & Minuman | Jl. Burangrang No. 41, Malabar | `-6.92690, 107.61940` | ~0,66 km | Batagor Goreng Bumbu Kacang (Rp25.000), Batagor Kuah Spesial (Rp26.000) |
| 8 | **≤ 1 km** | **Bakso Malang Enggal** | Mi & Bakso | Jl. Burangrang No. 12, Malabar | `-6.92510, 107.61850` | ~0,77 km | Bakso Malang Komplit Parasmanan (Rp26.000), Mie Bakso Urat + Siomay (Rp24.000) |
| 9 | **≤ 1 km** | **Warung Steak Simantan** | Sate & Bakaran | Jl. Lengkong Kecil No. 42, Paledang | `-6.92340, 107.61360` | ~0,89 km | Sirloin Meltique Steak BBQ (Rp39.000), Chicken Crispy Steak Mushroom (Rp29.000) |
| 10 | **1–2 km** | **Warung Nasi Ibu Imas** | Nasi & Sunda | Jl. Balonggede No. 69, Regol | `-6.92586, 107.60728` | ~1,07 km | Paket Nasi Ayam Bakar + Karedok Leunca (Rp29.000), Paket Gepuk Empal + Sambal Dadak (Rp32.000) |
| 11 | **1–2 km** | **Sate & Gule Kambing H.M. Harris** | Sate & Bakaran | Jl. Asia Afrika No. 155, Sumur Bandung | `-6.92180, 107.61730` | ~1,07 km | Sate Kambing Muda 10 Tusuk (Rp48.000), Gule Kambing Hangat + Nasi (Rp38.000) |
| 12 | **1–2 km** | **Mie Kocok Mang Dadeng** | Mi & Bakso | Jl. K.H. Ahmad Dahlan No. 67, Turangga | `-6.93240, 107.62580` | ~1,17 km | Mie Kocok Spesial Kikil + Sumsum (Rp36.000), Mie Kocok Biasa Bakso (Rp28.000) |
| 13 | **1–2 km** | **Batagor Kingsley** | Jajanan & Minuman | Jl. Veteran No. 25, Kebon Pisang | `-6.92050, 107.61830` | ~1,24 km | Batagor Kering Porsi Reguler (Rp28.000), Siomay Ikan Tenggiri Komplit (Rp28.000) |
| 14 | **1–2 km** | **Mie Naripan** | Mi & Bakso | Jl. Naripan No. 108, Kebon Pisang | `-6.91780, 107.61580` | ~1,49 km | Mie Yamin Manis Babat Pangsit (Rp34.000), Mie Kuah Bakso Komplit (Rp32.000) |
| 15 | **1–2 km** | **Braga Permai** | Jepang & Western | Jl. Braga No. 58, Sumur Bandung | `-6.91750, 107.60940` | ~1,66 km | Classic Tenderloin Steak (Rp68.000), Macedonia Heritage Ice Cream (Rp35.000) |
| 16 | **2–3 km** | **Sumber Hidangan** | Jajanan & Minuman | Jl. Braga No. 20–22, Sumur Bandung | `-6.91420, 107.60830` | ~2,04 km | Roti Krenten Klasik + Butter (Rp18.000), Es Krim Mocca Heritage (Rp22.000) |
| 17 | **2–3 km** | **Nasi Kalong** | Nasi & Sunda | Jl. L.L.R.E. Martadinata No. 199, Cihapit | `-6.91150, 107.62790` | ~2,60 km | Nasi Merah + Ayam Goreng Madu (Rp33.000), Nasi Merah + Buncis Bakar & Tahu (Rp26.000) |
| 18 | **2–3 km** | **Cuanki Serayu** | Mi & Bakso | Jl. Serayu No. 2, Cihapit | `-6.90820, 107.62310` | ~2,70 km | Cuanki Kuah Komplit (Rp22.000), Batagor Kuah Serayu (Rp22.000) |
| 19 | **3–5 km** | **Bakso Semar Cihampelas** | Mi & Bakso | Jl. Cihampelas No. 68, Tamansari | `-6.90380, 107.60460` | ~3,27 km | Bakso Rusuk Tetelan Komplit (Rp32.000), Mie Yamin Bakso Urat (Rp27.000) |
| 20 | **3–5 km** | **Iga Bakar Si Jangkung** | Sate & Bakaran | Jl. Cipaganti No. 75G, Pasteur | `-6.89250, 107.60580` | ~4,43 km | Iga Bakar Sapi Hotplate Cobek (Rp48.000), Nasi Goreng Kambing Si Jangkung (Rp38.000) |

### 9.1 Distribusi Spasial untuk Demo Filter Radius
| Filter Radius | Jumlah Restoran Tampil | Manfaat Demonstrasi GIS |
| :---: | :---: | :--- |
| **1 km** | **9 restoran** | Menampilkan klaster kuliner sangat dekat di koridor Jl. Karapitan, Burangrang, dan Lengkong Kecil. |
| **2 km** | **15 restoran** (+6) | Menjangkau kawasan kuliner legendaris Balonggede, Asia Afrika, Ahmad Dahlan, Veteran, Naripan, dan Braga. |
| **3 km** | **18 restoran** (+3) | Menambah kawasan Braga Utara dan Cihapit/Riau. |
| **5 km** | **20 restoran** (+2) | Menjangkau seluruh kawasan hingga Cihampelas dan Cipaganti untuk simulasi pengantaran jarak jauh & perbedaan ongkir/ETA OSRM. |

> *Catatan Presisi Koordinat:* Saat fase seeding database Supabase (Tahap 4), setiap titik koordinat di atas akan tetap diverifikasi ulang di atas tile OpenStreetMap agar seluruh pin benar-benar tepat menempel pada ruas jalan dan bangunan aslinya.

---

## 10. Arah Desain Visual & Sistem Warna (Pratinjau untuk PRD & Stitch)

Untuk menciptakan identitas visual yang **eye-catching, modern, tidak alay, dan profesional** dengan nuansa **Oren + Coklat + Pelengkap**:

### 10.1 Palet Warna — *Warm Culinary Modern*

| Peran Token | Nama Warna | Kode Hex | Penggunaan Utama |
| :--- | :--- | :--- | :--- |
| **Primary** | Burnt Tangerine | `#E86A24` | Tombol CTA utama (*Pesan Sekarang*, *Tambah*), tab aktif, pin restoran terpilih, badge highlight. |
| **Primary Hover / Dark** | Deep Terracotta | `#C85315` | State tekan (*pressed*) tombol utama dan gradien halus aksen. |
| **Primary Soft / Tint** | Soft Apricot | `#FDF0E7` | Latar belakang chip kategori aktif, highlight badge jarak & promo ringan. |
| **Secondary / Brand Anchor** | Espresso Brown | `#3D251E` | Teks judul utama (H1–H3), header aksen premium, tombol sekunder gelap, kontras kuat. |
| **Supporting Brown** | Warm Cocoa | `#7A543E` | Ikon sekunder, sub-header, aksen navigasi dan elemen *artisan*. |
| **Background Canvas** | Warm Alabaster | `#FAF7F2` | Latar belakang utama layar agar hangat, bersih, dan membuat foto makanan serta peta menonjol. |
| **Surface / Card** | Pure Warm White | `#FFFFFF` | Card restoran, card menu, modal, bottom sheet peta, kolom input. |
| **Border & Divider** | Warm Sand | `#EAE0D5` | Garis tepi card yang halus, pembatas daftar, latar input pasif. |
| **Text Secondary** | Warm Taupe | `#786960` | Deskripsi menu, alamat, label meta, placeholder. |
| **Accent Pelengkap (GIS & Status)** | Muted Sage Green | `#2E7D5B` | Status *Buka*, *Pesanan Selesai*, marker lokasi pengguna/tujuan, serta garis rute aktif di peta. |
| **Accent Info (Kurir / Rute)** | Warm Amber Gold | `#D99B26` | Rating bintang, status *Sedang Dimasak*, badge rekomendasi. |
| **Error / Alert** | Brick Red | `#C93B2B` | Validasi form error, status *Tutup*, peringatan koneksi offline. |

### 10.2 Prinsip Visual Anti-Alay & Profesional
1. **Proporsi 60-30-10:** 60% kanvas netral hangat (`#FAF7F2` & `#FFFFFF`), 30% struktur coklat elegan (`#3D251E` & `#7A543E`), 10% aksen oren (`#E86A24`) dan sage (`#2E7D5B`) pada titik aksi terpenting saja.
2. **Tipografi Bersih:** Kombinasi font sans-serif modern geometris/humanis (misal **Plus Jakarta Sans** atau **Inter**) dengan hierarki ukuran yang jelas antara nama restoran, harga, dan jarak GIS.
3. **Kartu & Spasi Lega:** Radius sudut konsisten (`16px` untuk card, `12px` untuk tombol/input, `999px` untuk chip filter), bayangan lembut (*soft warm shadow*), tanpa gradien neon berlebihan.

---

## 11. Pemetaan Kepatuhan Rubrik Penilaian & Pertanyaan Evaluasi

### 11.1 Kepatuhan terhadap Rubrik Penilaian (100%)
| Aspek Penilaian | Bobot | Strategi Pemenuhan Proyek |
| :--- | :---: | :--- |
| Desain UI/UX aplikasi | 15% | PRD detail + desain Stitch → Figma berbasis *Warm Culinary Modern*, alur 6 halaman + bonus yang konsisten. |
| Implementasi pemrograman Mobile | 20% | Kode bersih Expo + TypeScript + Expo Router, navigasi mulus, penanganan error/offline, build APK Android. |
| Integrasi teknologi GIS & GPS | **25%** | GPS real-time, peta OSM, spatial query PostGIS (`ST_DWithin`/`ST_Distance`), Haversine vs OSRM road routing, radius 1–5 km, clustering, live tracking kurir. |
| Database & pengelolaan data | 15% | 7 tabel wajib di Supabase PostgreSQL + PostGIS, seeding 20 restoran populer nyata & 40 menu kawasan UNLA–Bandung. |
| Fitur pemesanan makanan | 10% | Keranjang persisten, ongkir berbasis jarak, pembayaran simulasi, manajemen status pesanan & riwayat. |
| Pengujian & demonstrasi | 10% | Skenario uji fungsional & spasial (black-box testing), demonstrasi langsung di smartphone Android + video demo. |
| Dokumentasi & laporan | 5% | Dokumen Analisis, PRD, ERD, Flowchart, dokumentasi pengujian, dan laporan proyek terstruktur. |

### 11.2 Kesiapan Jawaban 8 Pertanyaan Evaluasi
Dokumen dan arsitektur yang dirancang secara langsung memampukan pengembang menjawab seluruh 8 pertanyaan evaluasi saat presentasi:
1. **Fungsi GIS:** Memetakan sebaran restoran, mengukur jarak akurat, memfilter berdasarkan radius lokasi, dan memvisualisasikan rute pengantaran.
2. **Penentuan Lokasi GPS:** Menggunakan sensor GPS perangkat melalui `expo-location` (Fused Location Provider Android) untuk memperoleh latitude, longitude, dan akurasi.
3. **Pencarian Restoran Terdekat:** Menggunakan kueri spasial PostGIS (`ST_DWithin` + `ORDER BY ST_Distance`) dengan cadangan rumus Haversine.
4. **Jarak Garis Lurus vs Jaringan Jalan:** Aplikasi menampilkan keduanya (Haversine = jarak udara terpendek; OSRM = jarak aktual mengikuti jalan raya & arah lalu lintas untuk ETA & ongkir).
5. **Penyimpanan Koordinat di Database:** Disimpan dalam kolom `latitude`/`longitude` (`DOUBLE PRECISION`) sekaligus tipe spasial `GEOGRAPHY(POINT, 4326)` berindeks `GiST` di PostgreSQL/PostGIS.
6. **Fungsi Peta Digital (OSM/MapLibre):** Merender tile peta dasar, marker restoran & pengguna, lingkaran radius, serta overlay polyline rute pengantaran.
7. **Penanganan Koneksi Terputus:** Deteksi status jaringan (`NetInfo`), menampilkan mode offline, membaca cache katalog terakhir, mempertahankan keranjang di `AsyncStorage`, dan memblokir pengiriman order ganda hingga koneksi pulih.
8. **Posisi Kurir Dinamis:** Koordinat kurir disimulasikan bergerak bertahap mengikuti titik koordinat polyline OSRM, disimpan berkala ke tabel `delivery_locations`, dan disiarkan melalui Supabase Realtime agar marker bergerak mulus di peta pelanggan.

---

## 12. Rencana Tahapan Eksekusi (Dengan Gerbang Konfirmasi)

Setiap tahap di bawah ini **akan dikonfirmasi terlebih dahulu kepada pengguna** sebelum dieksekusi:

1. **Tahap 1 (Saat Ini):** Review & persetujuan **Dokumen Analisis Pengembangan Perangkat Lunak** ini.
2. **Tahap 2:** Penyusunan **PRD (Product Requirements Document)** lengkap dengan spesifikasi layar demi layar, komponen UI, copywriting, dan **Design Prompt khusus untuk Google Stitch** agar user bisa langsung menghasilkan desain UI profesional.
3. **Tahap 3:** Finalisasi desain UI/UX (Stitch → Figma) oleh user, lalu validasi kesesuaian layar sebelum coding.
4. **Tahap 4:** Setup Database & Spatial Schema di **Supabase (PostgreSQL + PostGIS)** beserta script SQL seeding 20 restoran populer nyata kawasan UNLA–Bandung & 40 menu.
5. **Tahap 5:** Inisialisasi project **Expo (React Native + TypeScript)** dan implementasi bertahap seluruh modul UI, GIS, Pemesanan, Pelacakan Kurir, dan Dashboard Statistik.
6. **Tahap 6:** Pengujian (fungsional, GIS, mode offline), build **APK Android**, serta penyusunan dokumentasi pengujian & bahan laporan proyek.
