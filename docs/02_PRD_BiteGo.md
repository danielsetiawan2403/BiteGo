# Product Requirements Document (PRD)
## **BiteGo** — Aplikasi Pemesanan Makanan Berbasis GIS (Kawasan UNLA, Bandung)

| Atribut | Detail |
| :--- | :--- |
| **Nama Produk** | **BiteGo** |
| **Versi Dokumen** | v1.0 (Design-Ready for Google Stitch & Expo Development) |
| **Referensi Analisis** | [01_Dokumen_Analisis_Pengembangan_Perangkat_Lunak.md](./01_Dokumen_Analisis_Pengembangan_Perangkat_Lunak.md) |
| **Target Platform** | Android Mobile (Expo / React Native + TypeScript), Resolusi Desain `390 × 844 px` |
| **Bahasa Antarmuka (UI)** | Bahasa Indonesia (Natural, Ringkas, Profesional) |
| **Wilayah Studi Kasus** | Universitas Langlangbuana (UNLA), Jl. Karapitan No. 116, Bandung (`-6.931222, 107.615306`) — **20 Restoran Populer Nyata & 40 Menu** |
| **Arah Visual** | **Warm Culinary Modern** — Perpaduan Oren (`#E86A24`), Coklat (`#3D251E` & `#7A543E`), Krem Hangat (`#FAF7F2`), dan Sage Green (`#2E7D5B`) |

---

## 1. Ringkasan Produk & Tujuan Desain

**BiteGo** adalah aplikasi pemesanan makanan mobile berbasis **Geographic Information System (GIS)** yang dirancang untuk mahasiswa Universitas Langlangbuana (UNLA) dan warga di sekitar kawasan Karapitan–Lengkong, Kota Bandung.

### Tujuan Utama Produk
1. Memudahkan pengguna menemukan **20 restoran populer nyata di Bandung** berdasarkan lokasi GPS real-time, filter radius **1–5 km**, kategori makanan, dan rekomendasi gabungan **jarak terdekat + rating**.
2. Memvisualisasikan data spasial secara intuitif pada peta digital **OpenStreetMap** (pin lokasi pengguna, persebaran/cluster 20 restoran, lingkaran radius, perbandingan jarak garis lurus **Haversine** vs jarak jaringan jalan **OSRM**, serta garis rute pengantaran).
3. Menyediakan alur pemesanan makanan yang mulus dari pemilihan menu, keranjang, kalkulasi ongkir berbasis jarak jalan, pembayaran simulasi, hingga **pelacakan kurir dinamis** secara langsung.
4. Menyajikan **Dashboard Statistik GIS & Transaksi** sebagai fitur nilai tambah yang merangkum persebaran mitra kuliner dan performa pesanan.

---

## 2. Arsitektur Informasi & Struktur Navigasi (Role-Based Access Control)

BiteGo menerapkan pemisahan navigasi berbasis hak akses (**RBAC**) secara nyata:
- Halaman **Registrasi** khusus mendaftarkan akun **Pelanggan (`customer`)** (tidak ada opsi daftar bebas sebagai Admin).
- Akun **Admin (`admin`)** disiapkan melalui *database seeding* (`admin@bitego.id`) dan otomatis diarahkan ke **Panel Admin** saat login.

### 2.1 Bottom Navigation Bar — Pelanggan (`customer`)
1. **Beranda** (*Home icon*) — Lokasi GPS, pencarian, kategori, rekomendasi terdekat, daftar restoran.
2. **Peta GIS** (*Map Pin icon*) — Peta interaktif full-screen, radius 1–5 km, filter kategori, mode cluster/persebaran, bottom sheet info jarak.
3. **Pesanan** (*Receipt/Bag icon*) — Pesanan aktif (pintasan ke Live Tracking) & riwayat pesanan.
4. **Profil** (*User icon*) — Identitas pelanggan, pengaturan demo GPS UNLA, status cache offline, logout.

> **Floating Cart Bar (Pelanggan):** Ketika keranjang berisi minimal 1 item, bar melayang berwarna **Espresso Brown (`#3D251E`)** dengan tombol aksi **Burnt Tangerine (`#E86A24`)** muncul di atas bottom bar (di Beranda & Detail Restoran) untuk akses cepat ke halaman **Keranjang & Pemesanan**.

### 2.2 Bottom Navigation Bar — Panel Admin (`admin`)
1. **Statistik** (*BarChart icon*) — Dashboard KPI, grafik distribusi kategori, zona radius 1–5 km, dan top restoran.
2. **Restoran** (*Store icon*) — Manajemen 20+ mitra restoran, CRUD restoran + *Map Coordinate Picker GIS*, serta kelola menu makanan.
3. **Pesanan** (*ClipboardList icon*) — Antrean pesanan masuk pelanggan & kontrol pembaruan status pengiriman secara real-time.
4. **Profil** (*Shield/User icon*) — Identitas admin, status hak akses, & logout.

### 2.3 Peta Alur Layar (User Flow — 13 Layar)
```mermaid
flowchart LR
    L1A["1A. Login (Multi-Role)"] <--> L1B["1B. Registrasi (Pelanggan)"]

    L1A -- "Role: customer" --> L2["2. Beranda (Tab)"]
    L1B --> L2
    L2 <--> L3["3. Peta GIS (Tab)"]
    L2 --> L4["4. Detail Restoran & Menu"]
    L3 --> L4
    L4 --> L5["5. Keranjang & Pemesanan"]
    L5 --> L6["6. Pelacakan Pesanan Live"]
    L2 <--> L7["7. Pesanan & Riwayat (Tab)"]
    L7 --> L6
    L2 <--> L8["8. Profil Pelanggan (Tab)"]

    L1A -- "Role: admin" --> L9["9. Admin: Dashboard Statistik (Tab)"]
    L9 <--> L10["10. Admin: Kelola Restoran & Menu (Tab)"]
    L10 --> L11["11. Admin: Form Restoran & Pin Peta GIS"]
    L9 <--> L12["12. Admin: Kelola Pesanan Masuk (Tab)"]
```

---

## 3. Design System — *Warm Culinary Modern*

Seluruh layar yang dibuat di **Google Stitch**, disempurnakan di **Figma**, dan diimplementasikan di **Expo** wajib mengikuti token desain berikut agar tampil **eye-catching, modern, tidak alay, dan profesional**.

### 3.1 Token Warna (Aturan Proporsi 60–30–10)

| Kategori | Token | Nama Warna | Hex | Penggunaan |
| :--- | :--- | :--- | :---: | :--- |
| **60% Netral Hangat** | `bg-canvas` | Warm Alabaster | `#FAF7F2` | Latar belakang utama seluruh halaman |
| | `bg-surface` | Pure White | `#FFFFFF` | Card restoran, card menu, bottom sheet, input aktif |
| | `border-subtle` | Warm Sand | `#EAE0D5` | Garis tepi card (`1px`), divider, latar chip pasif |
| **30% Struktur Coklat** | `brand-dark` | Espresso Brown | `#3D251E` | Judul utama (H1–H3), teks kuat, floating cart bar, header aksen |
| | `brand-brown` | Warm Cocoa | `#7A543E` | Sub-ikon, label kategori, aksen sekunder, border aktif lembut |
| | `text-muted` | Warm Taupe | `#786960` | Deskripsi menu, alamat, label meta, placeholder |
| **10% Aksen Utama** | `brand-primary` | Burnt Tangerine | `#E86A24` | Tombol CTA utama, tab aktif, badge jarak/promo, pin terpilih, polyline rute |
| | `brand-primary-dark` | Deep Terracotta | `#C85315` | State pressed tombol utama |
| | `brand-primary-soft` | Soft Apricot | `#FDF0E7` | Background chip/filter aktif, badge info ringan |
| **Aksen Semantik & GIS** | `accent-sage` | Muted Sage Green | `#2E7D5B` | Status *Buka*, *Pesanan Selesai*, marker lokasi GPS pelanggan, rute aman |
| | `accent-sage-soft` | Soft Sage Tint | `#E8F4EE` | Background badge status *Buka* / *Selesai* |
| | `accent-gold` | Warm Amber Gold | `#D99B26` | Bintang rating, status *Sedang Dimasak*, badge rekomendasi |
| | `accent-error` | Brick Red | `#C93B2B` | Pesan error validasi, status *Tutup*, banner *Mode Offline* |

### 3.2 Tipografi
- **Font Family:** `Plus Jakarta Sans` (utama) dengan fallback `Inter` / `System Sans`.
- **Skala Tipografi:**
  - `H1 / Display`: `24px`, Bold (`700`), Line-height `32px`, Warna `#3D251E`
  - `H2 / Section Title`: `18px`, Bold (`700`), Line-height `24px`, Warna `#3D251E`
  - `H3 / Card Title`: `15px`, SemiBold (`600`), Line-height `20px`, Warna `#3D251E`
  - `Body`: `14px`, Regular (`400`), Line-height `20px`, Warna `#3D251E`
  - `Caption / Meta`: `12px`, Medium (`500`), Line-height `16px`, Warna `#786960`
  - `Price & Distance`: `14px–16px`, Bold (`700`), *Tabular Numbers* agar angka rupiah (`Rp24.000`) dan jarak (`0,47 km`) sejajar rapi.

### 3.3 Spacing, Radius, & Elevation
- **Padding Layar Horizontal:** `16px` – `20px`
- **Jarak Antar Section:** `20px` – `24px`
- **Jarak Antar Card:** `12px`
- **Border Radius:**
  - Card & Bottom Sheet: `16px` (Bottom sheet atas: `24px`)
  - Tombol Utama & Input Form: `12px`
  - Chip Kategori, Badge Rating, Badge Jarak: `999px` (*pill*)
- **Shadow (Warm Soft Shadow):** `0px 6px 20px rgba(61, 37, 30, 0.07)` — hindari bayangan hitam pekat.

### 3.4 Bahasa Visual Peta GIS (Konsisten di Layar 3 & 6)
- **Pin Lokasi Pengguna (GPS):** Titik bulat **Muted Sage Green (`#2E7D5B`)** bertepi putih `3px` dengan cincin radar transparan (`rgba(46, 125, 91, 0.2)`).
- **Pin Restoran Aktif / Dipilih:** Pin teardrop lebih besar berwarna **Burnt Tangerine (`#E86A24`)** dengan ikon garpu-sendok putih.
- **Pin Persebaran Kategori:**
  - *Nasi & Sunda*: `#E86A24`
  - *Mi & Bakso*: `#7A543E`
  - *Jepang & Western*: `#3D251E`
  - *Sate & Bakaran*: `#C85315`
  - *Jajanan & Minuman*: `#D99B26`
- **Lingkaran Radius (1–5 km):** Garis putus-putus `#E86A24` (`1.5px`) dengan isi lembut `rgba(232, 106, 36, 0.08)`.
- **Marker Kurir Live:** Lingkaran **Espresso Brown (`#3D251E`)** bertepi oren `#E86A24` dengan ikon skuter/motor putih.
- **Garis Rute Jalan (OSRM):** Garis rute solid `#E86A24` lebar `4px` dengan tepi putih agar kontras di atas peta OpenStreetMap.

### 3.5 Panduan Anti-Alay (*Do's & Don'ts*)
- **DO:** Gunakan foto makanan asli berkualitas tinggi dengan crop konsisten (`16:9` untuk banner resto, `1:1` untuk menu), banyak ruang napas (*whitespace*) `#FAF7F2`, dan ikon bergaya *outline/rounded* tipis (`Lucide` / `Feather`).
- **DON'T:** Jangan gunakan warna oren neon (`#FF5500` / `#FF6B00`), jangan pakai gradien warna-warni mencolok, jangan menumpuk terlalu banyak badge promo berkedip, dan jangan memenuhi layar dengan banner besar yang menutupi info jarak GIS.

---

## 4. Spesifikasi Detail Per Layar (13 Layar: 2 Auth + 7 Pelanggan + 4 Panel Admin)

---

### Layar 1A: Login (`/(auth)/login`)
- **Pemetaan Tugas:** Halaman 1 (Login pengguna, identitas & hak akses RBAC).
- **Tata Letak (Atas ke Bawah):**
  1. **Brand Header:** Latar `#FAF7F2` dengan aksen ilustrasi pin peta + mangkuk minimalis bernuansa `#E86A24` & `#3D251E`. Logo **BiteGo** (tipografi tebal: `Bite` warna `#3D251E`, `Go` warna `#E86A24`) + tagline *"Kuliner Terdekat, Dipandu Peta."*
  2. **Card Form Login (`#FFFFFF`, radius `20px`):**
     - Input **Email** (ikon amplop `#7A543E`, placeholder `nama@unla.ac.id`)
     - Input **Kata Sandi** (ikon gembok, toggle tampil/sembunyi)
     - Tombol CTA Penuh **Masuk** (`#E86A24`, teks putih Bold) — otomatis mendeteksi role akun (`customer` → Beranda Pelanggan; `admin` → Panel Admin).
  3. **Quick Demo Autofill (Untuk Mempermudah Presentasi Dosen):** Pilihan ringkas *"Isi Akun Demo:"* — tombol outline kecil **Akun Pelanggan** | **Akun Admin** yang mengisi kredensial demo seeded (bukan bypass auth, tetap melewati verifikasi login).
  4. **Footer Link:** *"Belum punya akun? **Daftar Pelanggan**"* (`#E86A24`).

### Layar 1B: Registrasi Pelanggan (`/(auth)/register`)
- **Pemetaan Tugas:** Halaman 1 (Registrasi akun & identitas pelanggan).
- **Catatan Keamanan & UX:** Tidak ada pilihan role bebas di halaman registrasi publik; setiap akun baru otomatis terdaftar dengan `role = customer`.
- **Tata Letak:**
  1. **Top Bar:** Tombol kembali + judul *"Daftar Akun BiteGo"*.
  2. **Sub-header singkat:** *"Buat akun pelanggan untuk mulai pesan kuliner terdekat sekitar kampus."*
  3. **Card Form Registrasi:**
     - Input **Nama Lengkap** (contoh: `Daniel Setiawan`)
     - Input **Email** (contoh: `daniel@unla.ac.id`)
     - Input **Nomor Telepon / WhatsApp** (contoh: `0812-3456-7890`)
     - Input **Kata Sandi** & **Konfirmasi Kata Sandi**
     - Tombol CTA Penuh **Daftar Sekarang** (`#E86A24`).
  4. **Footer:** *"Sudah punya akun? **Masuk**."*

---

### Layar 2: Beranda (`/(tabs)/index`)
- **Pemetaan Tugas:** Halaman 2 (Daftar restoran, kategori makanan, pencarian, rekomendasi restoran terdekat) + Bonus (radius 1–5 km, filter kategori, rekomendasi jarak & rating).
- **Tata Letak (Atas ke Bawah):**
  1. **Top Location Header (Sticky):**
     - Kiri: Ikon pin GPS `#E86A24` + label kecil *"Lokasi Anda (GPS)"* + alamat aktif bold `#3D251E` *"Jl. Karapitan No. 116, UNLA ▾"* (klik untuk refresh GPS atau ubah titik).
     - Kanan: Pill Radius cepat (`Radius 2 km` warna `#FDF0E7` teks `#E86A24`) + Avatar profil.
  2. **Offline Banner (Kondisional):** Muncul hanya saat internet mati — bar tipis `#C93B2B` teks putih: *"Koneksi terputus · Menampilkan data tersimpan"*.
  3. **Search Bar:** Input pill putih berborder `#EAE0D5`, ikon kaca pembesar `#7A543E`, placeholder *"Cari makanan atau restoran sekitar UNLA..."*, dan tombol ikon filter di kanan.
  4. **Banner Mini GIS Explorer (Hero Card Ringkas, bukan promo alay):**
     - Card gelap elegan warna **Espresso Brown (`#3D251E`)** dengan pola garis kontur peta halus di latar, teks *"20 Kuliner Populer di Sekitarmu"*, subteks *"Lihat sebaran & jarak rute jalan pada Peta GIS"*, tombol mini `#E86A24` *"Buka Peta →"*.
  5. **Chip Filter Kategori (Horizontal Scroll):**
     - `Semua` (aktif `#E86A24` teks putih) | `Nasi & Sunda` | `Mi & Bakso` | `Jepang & Western` | `Sate & Bakaran` | `Jajanan & Minuman`.
  6. **Filter Radius cepat (Segmented Pill Ringkas):**
     - `1 km` | `2 km` | `3 km` | `5 km` — langsung memfilter jumlah restoran tampil.
  7. **Section 1: Rekomendasi Terdekat & Rating Terbaik (Horizontal Card Carousel):**
     - Menampilkan 5 restoran skor terbaik (kombinasi jarak terdekat + rating tinggi, misal *Liwet Ma Uho*, *Batagor Riri*, *Bakso Malang Enggal*).
     - Setiap card (`width: 220px`): Foto `16:9`, badge rating `#D99B26` (misal `★ 4.8`), badge status buka `#2E7D5B`, nama resto, kategori, serta baris GIS: `0,05 km · 4 mnt`.
  8. **Section 2: Restoran di Sekitarmu (Vertical List):**
     - Header *"Restoran Sekitar Kampus (15 dalam 2 km)"* + opsi urutkan (`Terdekat` / `Rating`).
     - Setiap card list horizontal: Thumbnail foto `84×84` rounded `12px`, Nama Restoran (`#3D251E`), Kategori (`#786960`), Alamat singkat, baris bawah berisi Rating (`★ 4.7`), Jarak GIS (`0,47 km`), dan estimasi waktu rute (`~7 mnt`).

---

### Layar 3: Peta GIS Interaktif (`/(tabs)/map`)
- **Pemetaan Tugas:** Halaman 3 (Peta digital, lokasi pengguna, titik lokasi restoran, informasi jarak) + 8 Fitur GIS Wajib + Bonus (radius 1–5 km, filter kategori, visualisasi persebaran/clustering, perbandingan jarak Haversine vs rute OSRM).
- **Tata Letak:**
  1. **Full-Screen Interactive Map (OpenStreetMap):**
     - Menampilkan jaringan jalan kawasan Karapitan–Lengkong–Braga–Bandung.
     - Lingkaran batas radius visual (dashed `#E86A24`) berpusat di pin GPS pengguna (`#2E7D5B`).
     - 20 marker pin restoran berwarna sesuai kategori (atau lingkaran cluster angka misal `9` saat mode *Persebaran/Cluster* aktif).
     - Jika satu restoran dipilih, garis polyline rute jalan **OSRM** (`#E86A24`) langsung digambar dari lokasi pengguna ke restoran tersebut!
  2. **Floating Top Overlay (Transparan / Glassy di atas peta):**
     - Baris 1: Search bar mini + tombol toggle **Mode Persebaran / Cluster** (`Cluster` / `Pin`).
     - Baris 2: Chip horizontal **Filter Kategori** (`Semua`, `Nasi & Sunda`, `Mi & Bakso`, dst.).
  3. **Floating Right Controls:**
     - Tombol bulat putih **Recenter GPS** (ikon crosshair `#2E7D5B`)
     - Tombol **Legenda Kategori** (ikon info/layers `#3D251E`)
  4. **Floating Radius Selector Pill (di atas Bottom Sheet):**
     - Bar ringkas `#FFFFFF` ber-shadow: *"Radius:"* `1 km` | `2 km` | `3 km` | `5 km` (aktif `#E86A24`) + counter *"9 resto"*.
  5. **Draggable Bottom Sheet Restoran Terpilih (`#FFFFFF`, top radius `24px`):**
     - Handle drag abu hangat di tengah atas.
     - Foto thumbnail resto + Nama Restoran (contoh: **Rumah Lezat Simplisio**) + Badge kategori + Rating `★ 4.7` + Status `Buka`.
     - **Panel Metrik GIS Dual-Distance (Highlight Utama Presentasi!):** 2 kotak metrik berdampingan berlatar `#FAF7F2` border `#EAE0D5`:
       - Kotak 1: **Jarak Garis Lurus (Haversine)** → `0,47 km`
       - Kotak 2: **Jarak Rute Jalan (OSRM)** → `0,65 km · ~5 mnt`
     - Koordinat mini (`-6.92840, 107.61845`) sebagai bukti data spasial.
     - Tombol Aksi: Tombol sekunder outline coklat **Tampilkan Rute** & tombol utama `#E86A24` **Lihat Menu →**.

---

### Layar 4: Detail Restoran & Menu Makanan (`/restaurant/[id]`)
- **Pemetaan Tugas:** Halaman 4 (Foto makanan, nama & harga makanan, detail menu, tombol tambah ke keranjang).
- **Tata Letak:**
  1. **Collapsing Header Banner:** Foto restoran/makanan lebar (`height: 210px`) dengan tombol bulat kembali & tombol *Lihat di Peta* di sudut atas.
  2. **Card Info Restoran (Overlapping sedikit di bawah banner, radius `20px`):**
     - Nama Restoran (`#3D251E`, Bold `20px`), Kategori, Status `Buka` (`#2E7D5B`), Jam Operasional (`09.00 – 21.00`).
     - Alamat lengkap (contoh: *Jl. Karapitan No. 139, Cikawao, Bandung*).
     - 3 Pill Info Sejajar: `★ 4.8 (240+)` | `0,05 km (Haversine)` | `~4 mnt (Rute Jalan)`.
  3. **Daftar Menu Makanan:**
     - Judul section *"Daftar Menu"*.
     - Setiap **Card Menu (`#FFFFFF`, border `#EAE0D5`, radius `16px`)**:
       - Kiri: Foto makanan `88×88 px` rounded `12px`.
       - Tengah/Kanan: Nama makanan (`#3D251E`, SemiBold), deskripsi singkat 2 baris (`#786960`), Harga bold (`Rp24.000`, warna `#3D251E`).
       - Kanan Bawah: Tombol pill `+ Tambah` (`#E86A24`) yang berubah menjadi stepper `-  1  +` saat sudah masuk keranjang.
     - Klik pada card menu membuka **Bottom Sheet Detail Menu** (foto lebih besar, deskripsi lengkap, catatan opsional misal *"pedas sedang"*, dan tombol **Tambah ke Keranjang — Rp24.000**).
  4. **Sticky Floating Cart Bar** di bagian bawah layar (jika ada item di keranjang):
     - Latar `#3D251E`, kiri: *"2 item · Liwet Ma Uho"*, kanan: *"Rp36.000"* + tombol pill `#E86A24` *"Keranjang →"*.

---

### Layar 5: Keranjang & Pemesanan (`/cart`)
- **Pemetaan Tugas:** Halaman 5 (Daftar pesanan, jumlah makanan, total pembayaran, alamat pengiriman, pembayaran simulasi).
- **Tata Letak:**
  1. **Top Bar:** Tombol kembali + *"Keranjang & Pemesanan"*.
  2. **Section Alamat Pengiriman (Berbasis GPS):**
     - Card putih berborder `#EAE0D5` dengan peta mini pratinjau (`height: 100px`) yang menunjukkan titik pin pengiriman + garis singkat jarak ke restoran.
     - Label alamat hasil GPS: *"Kampus Universitas Langlangbuana, Jl. Karapitan No. 116"* + koordinat (`-6.93122, 107.61531`).
     - Tombol kecil `#E86A24` *"Ubah Titik di Peta"* + kolom catatan alamat (misal *"Depan Gerbang Utama / Gedung A"*).
  3. **Section Daftar Pesanan:**
     - Nama restoran asal (1 pesanan per restoran agar rute pengantaran jelas).
     - Daftar item menu lengkap dengan thumbnail mini, nama, harga satuan, dan stepper `-  1  +` / hapus.
  4. **Section Metode Pembayaran (Simulasi):**
     - Radio card rapi:
       - `Tunai (COD)` — Bayar langsung ke kurir
       - `QRIS (Simulasi)` — Konfirmasi instan
       - `E-Wallet (Simulasi)` — Saldo demo BiteGo
  5. **Section Rincian Pembayaran:**
     - Subtotal Makanan: `Rp36.000`
     - Ongkos Kirim *(0,65 km rute jalan × tarif dasar)*: `Rp5.000`
     - Biaya Layanan: `Rp1.000`
     - Garis putus-putus `#EAE0D5`
     - **Total Pembayaran:** `Rp42.000` (Bold `18px`, `#3D251E`).
  6. **Sticky Bottom CTA:** Tombol penuh `#E86A24` **"Pesan Sekarang · Rp42.000"** (nonaktif dengan peringatan jelas jika sedang offline).

---

### Layar 6: Pelacakan Pesanan Live (`/order/[id]/track`)
- **Pemetaan Tugas:** Halaman 6 (Lokasi restoran, lokasi pelanggan, posisi kurir, status pengiriman) + Fitur GIS Route Mapping & Simulasi Kurir Dinamis.
- **Tata Letak:**
  1. **Top Half — Peta Pelacakan Live (60% tinggi layar):**
     - Peta OpenStreetMap menampilkan 3 marker jelas:
       - **Pin Restoran** (`#E86A24`, ikon toko)
       - **Pin Pelanggan / Tujuan** (`#2E7D5B`, ikon rumah/kampus)
       - **Pin Kurir Bergerak** (`#3D251E` + ring `#E86A24`, ikon motor) yang melaju mengikuti titik **Polyline Rute OSRM**.
     - Floating Pill di atas peta: *"Estimasi Tiba: **6 menit** · Sisa jarak **0,42 km**"*.
     - Tombol kontrol demo (kecil & rapi di pojok peta): tombol **"Simulasi Gerak Kurir"** (`Play / Pause / Reset`) sehingga saat presentasi ke dosen, pergerakan kurir di sepanjang jalan Karapitan dapat didemonstrasikan kapan saja!
  2. **Bottom Half — Bottom Sheet Status Pengiriman (`#FFFFFF`, top radius `24px`):**
     - **Header Status:** Badge status aktif (contoh: `Dalam Perjalanan` warna `#FDF0E7` teks `#E86A24`) + Nomor Order `#BG-2026-001`.
     - **Stepper Timeline Horizontal / Vertikal (4 Tahap):**
       1. `Dikonfirmasi` ✓
       2. `Dimasak` ✓
       3. `Diantar Kurir` ● *(aktif)*
       4. `Selesai` ○
     - **Card Informasi Kurir:** Avatar bulat, nama kurir (contoh: *Rizky Pratama*), plat motor (`D 4821 AAB`), rating `★ 4.9`, tombol ikon telepon/chat simulasi (`#FAF7F2`).
     - **Ringkasan Pesanan Ringkas:** Nama restoran, jumlah item, total pembayaran, metode bayar.

---

### Layar 7: Pesanan & Riwayat (`/(tabs)/orders`)
- **Pemetaan Tugas:** Pendukung Halaman 5 & 6 serta UX lengkap.
- **Tata Letak:**
  1. **Header:** Judul *"Pesanan Saya"* + Segmented Tab: `Sedang Berjalan` | `Riwayat`.
  2. **Tab Sedang Berjalan:** Card pesanan aktif dengan badge status, nama resto, estimasi tiba, dan tombol utama `#E86A24` **"Lacak di Peta →"**.
  3. **Tab Riwayat:** Daftar pesanan selesai (status badge `#2E7D5B` `Selesai`), tanggal, total bayar, jarak tempuh, dan tombol sekunder *"Pesan Lagi"*.

---

### Layar 8: Profil Pelanggan (`/(tabs)/profile`)
- **Pemetaan Tugas:** Halaman 1 (Identitas pelanggan & hak akses) + Pengaturan GPS/Offline.
- **Tata Letak:**
  1. **Header Profil (`#3D251E` dengan aksen hangat):** Avatar inisial, Nama pengguna, Email, Nomor HP, dan Badge Role (`Pelanggan`).
  2. **Card Pengaturan Lokasi & Koneksi:**
     - **Koordinat GPS Saya** → menampilkan lat/lng terakhir + toggle *"Mode Demo Lokasi Kampus UNLA"* (`-6.93122, 107.61531`) agar mudah didemonstrasikan di emulator atau dalam ruangan.
     - **Status Koneksi & Cache Offline** → menampilkan status Online/Offline & jumlah data tersimpan lokal (`20 restoran · 40 menu`).
     - **Alamat Tersimpan** → titik pengantaran favorit sekitar kampus.
  3. **Tombol Keluar (Logout):** Outline `#C93B2B` (kembali ke Layar Login untuk pindah akun atau masuk sebagai Admin).

---

### Layar 9 (Panel Admin — Tab 1): Dashboard Statistik GIS & Transaksi (`/admin/stats`)
- **Pemetaan Tugas:** Tantangan Tambahan No. 6 (*Dashboard statistik jumlah restoran dan transaksi*) + Hak Akses Admin.
- **Tata Letak:**
  1. **Top Header Admin:** Badge peran *"Admin Panel"* (`#3D251E` teks putih), judul *"Dashboard Statistik"*, dan pill wilayah *"UNLA · Radius 5 km"*.
  2. **Grid 4 KPI Summary Cards (2×2):**
     - **Total Restoran:** `20` *(Terverifikasi GIS)* — aksen `#E86A24`
     - **Total Menu:** `40` *(5 Kategori)* — aksen `#7A543E`
     - **Total Transaksi:** Dinamis dari tabel `orders` (contoh: `48 Pesanan · Rp1,85 jt`) — aksen `#2E7D5B`
     - **Rata-rata Jarak Antar:** `1,35 km` *(OSRM)* — aksen `#3D251E`
  3. **Chart 1 — Distribusi Restoran per Kategori (Horizontal Bar Chart):**
     - `Mi & Bakso (5)`, `Nasi & Sunda (4)`, `Jepang & Western (4)`, `Jajanan & Minuman (4)`, `Sate & Bakaran (3)`.
  4. **Chart 2 — Persebaran Restoran per Zona Radius dari UNLA:**
     - `≤ 1 km: 9 resto` | `1–2 km: 6 resto` | `2–3 km: 3 resto` | `3–5 km: 2 resto`.
  5. **Daftar Top Restoran Terpopuler:** 3–5 restoran dengan pesanan terbanyak & rating tertinggi beserta jaraknya.
  6. **Bottom Navigation Bar Admin (4 Tab):** `Statistik` (aktif `#E86A24`), `Restoran`, `Pesanan`, `Profil`.

---

### Layar 10 (Panel Admin — Tab 2): Manajemen Restoran & Menu (`/admin/restaurants`)
- **Pemetaan Tugas:** Pengelolaan Data Spasial & Katalog (Rubrik Database 15% + GIS 25%).
- **Tata Letak:**
  1. **Top Bar:** Judul *"Kelola Restoran & Menu"* + tombol utama mini `#E86A24` **"+ Tambah"** di kanan atas.
  2. **Search Bar & Filter Kategori:** Cari nama restoran + chip filter (`Semua (20)`, `Nasi & Sunda`, `Mi & Bakso`, dst.).
  3. **Daftar Card Manajemen Restoran (`#FFFFFF`, border `#EAE0D5`, radius `16px`):**
     - Thumbnail foto + Nama Restoran (contoh: **Liwet Ma Uho**) + Toggle Switch status `Buka / Tutup` (`#2E7D5B`).
     - Info spasial ringkas: Kategori · Koordinat `-6.93105, 107.61565` · Jumlah menu (`2 menu`).
     - Baris Aksi (3 tombol rapi):
       - **Kelola Menu** (`#FDF0E7` teks `#E86A24`) → membuka bottom sheet/sub-layar CRUD menu (tambah/edit harga, foto, & toggle stok tersedia).
       - **Edit & Peta** (outline `#7A543E`) → membuka Layar 11.
       - **Hapus** (ikon tempat sampah `#C93B2B` dengan dialog konfirmasi).
  4. **Bottom Navigation Bar Admin:** Tab `Restoran` aktif `#E86A24`.

---

### Layar 11 (Panel Admin — Form Screen): Tambah/Edit Restoran & Pilih Titik Peta GIS (`/admin/restaurants/form`)
- **Pemetaan Tugas:** Input & pembaruan data spasial `GEOGRAPHY(POINT, 4326)` secara visual pada peta digital.
- **Tata Letak:**
  1. **Top Bar:** Tombol kembali + *"Tambah / Edit Restoran"*.
  2. **Section 1 — Pemilih Koordinat Peta GIS (Map Coordinate Picker):**
     - Peta OpenStreetMap interaktif (`height: 220px`, radius `16px`) dengan pin tengah `#E86A24` yang dapat digeser/ketuk untuk memilih lokasi restoran secara presisi.
     - Kotak baca koordinat real-time di bawah peta: `Latitude: -6.93105` | `Longitude: 107.61565` + tombol mini *"Gunakan GPS Saya"*.
  3. **Section 2 — Informasi Restoran:**
     - Upload/URL Foto Banner Restoran
     - Input **Nama Restoran**, **Pilih Kategori** (dropdown/chip), **Alamat Lengkap**, **Jam Operasional**, dan Toggle `Status Buka`.
  4. **Section 3 — Daftar Menu Restoran (Inline CRUD Ringkas):**
     - Daftar menu yang sudah terhubung dengan restoran + tombol outline **"+ Tambah Menu Baru"** (membuka modal input nama menu, harga, deskripsi, foto, status tersedia).
  5. **Sticky Bottom CTA:** Tombol penuh `#E86A24` **"Simpan Data Restoran & Koordinat"**.

---

### Layar 12 (Panel Admin — Tab 3): Manajemen Pesanan Masuk (`/admin/orders`)
- **Pemetaan Tugas:** Pengelolaan transaksi pesanan & pemicu pembaruan status real-time ke layar Pelacakan Pelanggan.
- **Tata Letak:**
  1. **Top Bar:** Judul *"Pesanan Masuk"* + badge counter aktif (`3 Aktif` warna `#FDF0E7` teks `#E86A24`).
  2. **Filter Status (Horizontal Pills):** `Semua` | `Perlu Diproses` | `Dimasak` | `Diantar` | `Selesai`.
  3. **Daftar Card Pesanan Admin (`#FFFFFF`, radius `16px`):**
     - Header: Nomor Order `#BG-2026-001` · Waktu pesan (`10:42 WIB`) · Badge status saat ini.
     - Info Pelanggan & GIS: Nama pelanggan (`Daniel Setiawan`) · Restoran (`Liwet Ma Uho`) · Jarak OSRM (`0,65 km`) · Alamat kirim (`Depan Gerbang UNLA`).
     - Ringkasan Item: `1x Paket Nasi Liwet Ayam Goreng, 1x Sayur Asem` · Total `Rp42.000 (QRIS Simulasi)`.
     - **Aksi Update Status 1-Klik (Real-time ke Supabase):**
       - Jika `Dikonfirmasi` → Tombol `#E86A24` **"Mulai Masak"**
       - Jika `Dimasak` → Tombol `#E86A24` **"Tugaskan Kurir & Mulai Antar"** (otomatis menetapkan kurir & mengaktifkan rute OSRM)
       - Jika `Diantar` → Tombol `#2E7D5B` **"Tandai Pesanan Selesai"** + tombol outline **"Pantau Peta"**
  4. **Bottom Navigation Bar Admin:** Tab `Pesanan` aktif `#E86A24`.

---

## 5. Aturan Logika Bisnis & GIS (Referensi Konsistensi Desain & Kode)

1. **Perhitungan Ongkos Kirim Berbasis Jarak Jalan (OSRM):**
   - Tarif dasar (`0 – 1 km`): `Rp5.000`
   - Tambahan per km berikutnya: `+Rp2.500 / km` (dibulatkan ke kelipatan `Rp500`)
   - Jika OSRM gagal/offline, fallback otomatis ke `jarak_haversine × 1.3` (faktor koreksi jaringan jalan) disertai keterangan *"Estimasi garis lurus"*.
2. **Estimasi Waktu Tiba (ETA):**
   - `ETA (menit) = Waktu Persiapan Dapur (8 menit) + Durasi Tempuh OSRM (menit)`.
3. **Skor Rekomendasi Cerdas (Jarak + Rating):**
   - Mengurutkan restoran dengan formula bobot: `60% Kedekatan Jarak (dinormalisasi)` + `40% Rating Restoran`.
4. **Simulasi Pergerakan Kurir Dinamis:**
   - Titik koordinat kurir bergerak melompat di sepanjang array koordinat `geometry.coordinates` dari OSRM setiap `2 detik`, mencatat titik ke tabel `delivery_locations`, dan memicu pembaruan status otomatis:
     - Progress `0%` → `Dikonfirmasi`
     - Progress `10%` → `Dimasak`
     - Progress `30%` → `Diantar Kurir`
     - Progress `100%` → `Selesai`
5. **Mode Offline (Evaluasi No. 7):**
   - Katalog 20 restoran & 40 menu yang terakhir dimuat disimpan di cache lokal.
   - Saat offline, pengguna tetap bisa menjelajahi daftar restoran dan mengedit keranjang, tetapi tombol *Pesan Sekarang* menampilkan notifikasi ramah *"Butuh koneksi internet untuk mengirim pesanan. Keranjang Anda tetap tersimpan aman."*

---

## 6. Panduan & Prompt Siap Pakai untuk Google Stitch

### Cara Menggunakan Prompt di Google Stitch
1. Buka **Google Stitch** dan pilih mode **Mobile App**.
2. Pada proyek baru di Stitch, masukkan **Master Design System Prompt** terlebih dahulu atau sertakan bagian **Style Block** di setiap prompt layar agar semua layar punya warna **Burnt Tangerine (`#E86A24`) + Espresso Brown (`#3D251E`) + Warm Alabaster (`#FAF7F2`) + Muted Sage (`#2E7D5B`)** yang seragam!
3. Generate layar satu per satu (total **13 layar**: 2 Auth + 7 Pelanggan + 4 Panel Admin), review hasilnya, lalu klik **Export to Figma** untuk merapikan prototipe & dikumpulkan di Siakad.

---

### Style Block (Tempel di Awal / Set sebagai Theme di Stitch)
```text
Design System for "BiteGo" — a modern, professional GIS-based food delivery mobile app (Indonesian UI language).
Color Palette (Warm Culinary Modern — strictly 60-30-10 balance, NOT neon, NOT garish):
- Background Canvas: Warm Alabaster (#FAF7F2)
- Surface / Cards: Pure White (#FFFFFF) with subtle Warm Sand border (#EAE0D5)
- Primary Accent (CTA buttons, active tabs, map route): Burnt Tangerine (#E86A24) with Soft Apricot tint (#FDF0E7)
- Secondary / Brand Dark Anchor (headings, strong labels, floating cart): Espresso Brown (#3D251E)
- Supporting Brown (secondary icons, subtle accents): Warm Cocoa (#7A543E) and Warm Taupe muted text (#786960)
- GIS & Positive Status Accent (user GPS dot, "Buka" status, completed badge): Muted Sage Green (#2E7D5B)
- Rating Star Accent: Warm Amber Gold (#D99B26)
Typography: Plus Jakarta Sans, clean hierarchy, tabular numbers for IDR prices and km distances.
Style: Rounded cards (16px), buttons/inputs (12px), pill chips (999px), soft warm shadows, generous whitespace, high-craft minimalist food photography, crisp thin outline icons.
```

---

### Prompt 1A — Layar Login
```text
Create a mobile Login screen for "BiteGo", a GIS food delivery app in Bandung, Indonesia (Indonesian UI).
Use Warm Alabaster (#FAF7F2) background, Espresso Brown (#3D251E) headings, Burnt Tangerine (#E86A24) primary CTA, Warm Cocoa (#7A543E) icons, and Pure White (#FFFFFF) elevated card with Warm Sand (#EAE0D5) border.
Layout top-to-bottom:
- Minimalist top brand header with a clean map-pin + food bowl logo icon in #E86A24 and #3D251E, app name "BiteGo" ("Bite" in #3D251E, "Go" in #E86A24), subtitle "Kuliner Terdekat, Dipandu Peta."
- Clean white login card containing: "Email" input (placeholder "nama@unla.ac.id"), "Kata Sandi" input with eye-toggle icon, and a full-width Burnt Tangerine (#E86A24) button "Masuk".
- Subtle divider "Isi cepat akun demo" with two neat small outline pill buttons: "Pelanggan" and "Admin" in #7A543E border.
- Bottom link: "Belum punya akun? Daftar Pelanggan" ("Daftar Pelanggan" in #E86A24).
Keep it clean, airy, appetizing, and executive-professional.
```

### Prompt 1B — Layar Registrasi Pelanggan (Tanpa Pilihan Role)
```text
Create a mobile Customer Registration screen for "BiteGo" matching the Warm Culinary Modern design system (#FAF7F2 canvas, #FFFFFF card, #3D251E headings, #E86A24 primary CTA, #7A543E secondary accents).
Indonesian UI layout (strictly customer registration only, no role selector):
- Clean top bar with back arrow and title "Daftar Akun BiteGo".
- Short warm subtitle: "Buat akun pelanggan untuk pesan kuliner terdekat sekitar kampus."
- White elevated form card with clean rounded inputs: "Nama Lengkap" (placeholder "Daniel Setiawan"), "Email" (placeholder "daniel@unla.ac.id"), "Nomor WhatsApp" (placeholder "0812-3456-7890"), "Kata Sandi", and "Konfirmasi Kata Sandi".
- Full-width primary button "Daftar Sekarang" in Burnt Tangerine (#E86A24).
- Bottom text: "Sudah punya akun? Masuk" ("Masuk" in #E86A24).
```

### Prompt 2 — Layar Beranda (Home)
```text
Create a mobile Home screen for "BiteGo", a GIS food delivery app around Universitas Langlangbuana (UNLA) Bandung, Indonesia (Indonesian UI).
Style: Warm Alabaster (#FAF7F2) background, Espresso Brown (#3D251E) typography, Burnt Tangerine (#E86A24) accents, Warm Cocoa (#7A543E) secondary icons, Muted Sage Green (#2E7D5B) open status, Warm Amber Gold (#D99B26) star ratings.
Layout top-to-bottom:
- Sticky header: left shows GPS pin icon (#E86A24), small label "Lokasi Anda (GPS)", bold address "Jl. Karapitan No. 116, UNLA ▾"; right shows a Soft Apricot (#FDF0E7) pill badge "Radius 2 km" with #E86A24 text.
- White rounded search bar ("Cari makanan atau restoran sekitar UNLA...") with search and filter icons.
- Compact elegant Espresso Brown (#3D251E) GIS hero card with subtle topographic map line pattern in the background: title "20 Kuliner Populer di Sekitarmu", subtitle "Pantau sebaran & rute jalan di Peta GIS", and small Burnt Tangerine (#E86A24) button "Buka Peta →".
- Horizontal category filter chips: "Semua" (active #E86A24 white text), "Nasi & Sunda", "Mi & Bakso", "Jepang & Western", "Sate & Bakaran", "Jajanan".
- Compact radius filter bar: "1 km", "2 km" (active), "3 km", "5 km".
- Section "Rekomendasi Terdekat" (horizontal scrollable cards with realistic Indonesian food photos):
  1) "Liwet Ma Uho" — ★ 4.8, badge "Buka" (#2E7D5B), "0,05 km · 4 mnt"
  2) "Batagor Riri" — ★ 4.9, badge "Buka", "0,66 km · 6 mnt"
- Section "Restoran Sekitar Kampus" (vertical list cards with square 80px food thumbnails):
  1) "Rumah Lezat Simplisio" — Jepang & Western · Jl. Karapitan 45A · ★ 4.7 · 0,47 km · ~7 mnt
  2) "Bakso Malang Enggal" — Mi & Bakso · Jl. Burangrang 12 · ★ 4.8 · 0,77 km · ~8 mnt
  3) "Warung Nasi Ibu Imas" — Nasi & Sunda · Jl. Balonggede 69 · ★ 4.9 · 1,07 km · ~10 mnt
- Bottom navigation bar (white, subtle top border #EAE0D5) with 4 tabs: "Beranda" (active #E86A24), "Peta GIS", "Pesanan", "Profil".
```

### Prompt 3 — Layar Peta GIS Interaktif
```text
Create a full-screen interactive GIS Map screen for "BiteGo" (Indonesian UI), showing the Karapitan–Lengkong Bandung road map in clean soft warm-toned OpenStreetMap styling.
Color system: Burnt Tangerine (#E86A24), Espresso Brown (#3D251E), Warm Cocoa (#7A543E), Muted Sage Green (#2E7D5B), Pure White (#FFFFFF) floating surfaces.
Map details:
- User GPS location dot in Muted Sage Green (#2E7D5B) with soft green halo ring.
- Translucent dashed radius circle (#E86A24) around the user location representing "Radius 2 km".
- Multiple clean restaurant map pins colored by category (#E86A24, #7A543E, #3D251E, #D99B26), with one selected larger Burnt Tangerine (#E86A24) pin and a smooth route polyline (#E86A24) following city roads from the user GPS dot to the selected restaurant.
Floating UI overlays:
- Top floating search bar with a neat toggle pill on the right: "Cluster" icon button.
- Below search bar: horizontal category pills ("Semua", "Nasi & Sunda", "Mi & Bakso", "Jepang & Western").
- Floating right circular white buttons: Recenter GPS crosshair (#2E7D5B) and Map Legend icon (#3D251E).
- Floating radius selector pill right above the bottom sheet: "1 km | 2 km (active #E86A24) | 3 km | 5 km · 15 resto".
Bottom sheet (White #FFFFFF, 24px top radius, soft shadow):
- Drag handle, square photo, restaurant name "Rumah Lezat Simplisio", category "Jepang & Western", ★ 4.7, "Buka" pill (#E8F4EE / #2E7D5B).
- Side-by-side GIS distance comparison cards on Warm Alabaster (#FAF7F2) background:
  Left box: "Jarak Garis Lurus (Haversine)" -> "0,47 km"
  Right box: "Jarak Rute Jalan (OSRM)" -> "0,65 km · ~5 mnt"
- Small coordinate caption: "-6.92840, 107.61845 · Jl. Karapitan No. 45A"
- Two buttons: outline brown "Rute" and primary Burnt Tangerine (#E86A24) "Lihat Menu →".
- Bottom navigation bar with "Peta GIS" tab active in #E86A24.
```

### Prompt 4 — Layar Detail Restoran & Menu Makanan
```text
Create a mobile Restaurant Detail & Food Menu screen for "BiteGo" (Indonesian UI), matching the Warm Culinary Modern design system (#FAF7F2 canvas, #FFFFFF cards, #3D251E dark brown headings, #E86A24 Burnt Tangerine buttons, #2E7D5B sage green open badge).
Layout:
- Top hero food banner image (Indonesian Nasi Liwet platter) with floating white circular Back button and Map Pin button.
- Overlapping white rounded info card: Restaurant title "Liwet Ma Uho", category "Nasi & Sunda", green badge "Buka · 09.00–21.00", address "Jl. Karapitan No. 139 (Seberang UNLA)".
- Three compact metric pills in a row: "★ 4.8 (320+)", "0,05 km (Haversine)", "~4 mnt (Rute Jalan)".
- Section header "Daftar Menu" followed by clean horizontal menu cards (#FFFFFF, 16px radius, #EAE0D5 border):
  1) Photo + "Paket Nasi Liwet Ayam Goreng" + subtitle "Nasi liwet gurih, ayam goreng, tahu, tempe, sambal dadak" + price "Rp24.000" + active quantity stepper "- 1 +" in #E86A24.
  2) Photo + "Sayur Asem + Tahu Tempe" + subtitle "Kuah segar khas Sunda dengan lalapan" + price "Rp12.000" + pill button "+ Tambah" in #E86A24.
  3) Photo + "Es Teh Manis Kampus" + subtitle "Teh melati dingin segar" + price "Rp6.000" + pill button "+ Tambah".
- Sticky Floating Cart Bar at bottom in Espresso Brown (#3D251E): left "1 item · Liwet Ma Uho", right "Rp24.000" + Burnt Tangerine (#E86A24) button "Keranjang →".
```

### Prompt 5 — Layar Keranjang & Pemesanan (Checkout)
```text
Create a mobile Cart & Checkout screen for "BiteGo" (Indonesian UI), using Warm Alabaster (#FAF7F2) canvas, Pure White (#FFFFFF) cards with #EAE0D5 borders, Espresso Brown (#3D251E) headings, and Burnt Tangerine (#E86A24) primary actions.
Layout:
- Clean top bar with back arrow and title "Keranjang & Pemesanan".
- Delivery Location Card: compact embedded map snippet showing GPS pin (#2E7D5B), address "Universitas Langlangbuana, Jl. Karapitan No. 116", coordinate caption "-6.93122, 107.61531", link "Ubah Titik" (#E86A24), and a note input "Catatan: Depan Gerbang Utama".
- Order Items Card titled "Liwet Ma Uho":
  - "Paket Nasi Liwet Ayam Goreng" (Rp24.000) with "- 1 +" stepper
  - "Sayur Asem + Tahu Tempe" (Rp12.000) with "- 1 +" stepper
- Payment Method Card ("Metode Pembayaran — Simulasi") with clean radio options:
  - "QRIS (Simulasi)" (selected with #E86A24 radio & #FDF0E7 tint)
  - "Tunai (COD)"
  - "E-Wallet Demo"
- Payment Summary Card:
  - Subtotal Makanan: Rp36.000
  - Ongkos Kirim (0,65 km rute OSRM): Rp5.000
  - Biaya Layanan: Rp1.000
  - Bold Total Pembayaran: Rp42.000 (#3D251E)
- Sticky bottom full-width CTA button in Burnt Tangerine (#E86A24): "Pesan Sekarang · Rp42.000".
```

### Prompt 6 — Layar Pelacakan Pesanan Live (Order Tracking)
```text
Create a mobile Live Order Tracking GIS screen for "BiteGo" (Indonesian UI), using the Warm Culinary Modern design system (#E86A24 Burnt Tangerine, #3D251E Espresso Brown, #2E7D5B Muted Sage Green, #FFFFFF sheets).
Layout:
- Top 58% of screen: Live street map showing an active delivery route polyline in Burnt Tangerine (#E86A24) connecting 3 clear markers:
  1) Restaurant pin (#E86A24 store icon) labeled "Liwet Ma Uho"
  2) Customer pin (#2E7D5B campus/home icon) labeled "UNLA"
  3) Moving Courier marker (Espresso Brown #3D251E circle with #E86A24 border and white scooter icon) mid-way along the route.
- Floating top overlay pill (white, soft shadow): "Estimasi Tiba: 6 menit · Sisa 0,42 km" with back button on left.
- Small clean floating simulation pill on map bottom-right: "▶ Simulasi Kurir" (#3D251E with white text).
- Bottom 42% draggable white sheet (24px top radius):
  - Status pill "Dalam Perjalanan" (#FDF0E7 background, #E86A24 text) + Order ID "#BG-2026-001".
  - Clean 4-step horizontal progress bar: "Dikonfirmasi" (done #2E7D5B), "Dimasak" (done #2E7D5B), "Diantar" (active #E86A24), "Selesai" (inactive #EAE0D5).
  - Courier Info Card on #FAF7F2 surface: circular avatar, "Rizky Pratama · ★ 4.9", "Honda Beat · D 4821 AAB", and two circular icon buttons (Chat & Call in #FFFFFF with #7A543E icon).
  - Compact footer summary: "2 item · Total Rp42.000 (QRIS Simulasi)".
```

### Prompt 7 — Layar Pesanan & Riwayat
```text
Create a mobile Orders & History screen for "BiteGo" (Indonesian UI) in Warm Alabaster (#FAF7F2) canvas, Pure White (#FFFFFF) cards, Espresso Brown (#3D251E) headings, Burnt Tangerine (#E86A24) active accents, and Muted Sage Green (#2E7D5B) completed badges.
Layout:
- Header "Pesanan Saya" with 2-tab segmented control: "Sedang Berjalan" (active #E86A24) and "Riwayat".
- Active Order Card: thumbnail, "Liwet Ma Uho", status pill "Dalam Perjalanan" (#FDF0E7 / #E86A24), "2 item · Rp42.000 · 0,42 km lagi", full-width Burnt Tangerine button "Lacak Kurir di Peta →".
- Below it, section "Riwayat Terakhir" showing 2 completed cards:
  1) "Batagor Riri" — badge "Selesai" (#E8F4EE / #2E7D5B) · "2 item · Rp51.000 · 0,66 km" + outline brown button "Pesan Lagi".
  2) "Bakso Malang Enggal" — badge "Selesai" · "1 item · Rp31.000 · 0,77 km" + outline brown button "Pesan Lagi".
- Bottom navigation bar with "Pesanan" tab active in #E86A24.
```

### Prompt 8 — Layar Profil Pelanggan
```text
Create a mobile Customer Profile screen for "BiteGo" (Indonesian UI) in Warm Culinary Modern style (#FAF7F2 canvas, #3D251E Espresso Brown header card, #E86A24 Burnt Tangerine accents, #2E7D5B Sage Green status).
Layout:
- Top Espresso Brown (#3D251E) rounded profile card with warm subtle topographic contour pattern: circular avatar "DS", name "Daniel Setiawan", email "daniel@unla.ac.id · 0812-3456-7890", and Soft Apricot (#FDF0E7) role badge "Pelanggan".
- White grouped settings card ("Lokasi GIS & Aplikasi"):
  - Row with #2E7D5B GPS icon: "Mode GPS Kampus UNLA" with toggle switch ON and subtitle "-6.93122, 107.61531".
  - Row with #7A543E map pin icon: "Alamat Pengantaran Tersimpan" with subtitle "Jl. Karapitan No. 116, UNLA" and chevron →.
  - Row with #7A543E wifi icon: "Status Koneksi & Cache Offline" with green pill "Online · 20 resto tersimpan".
- Secondary outline button at bottom in Brick Red (#C93B2B): "Keluar Akun".
- Customer bottom navigation bar with "Profil" tab active in #E86A24 ("Beranda", "Peta GIS", "Pesanan", "Profil").
```

### Prompt 9 — Layar Panel Admin: Dashboard Statistik GIS & Transaksi
```text
Create a mobile Admin Analytics Dashboard screen for "BiteGo" (Indonesian UI), matching the Warm Culinary Modern design system (#FAF7F2 canvas, #FFFFFF cards with #EAE0D5 borders, #3D251E Espresso Brown headings, #E86A24 Burnt Tangerine, #7A543E Warm Cocoa, #2E7D5B Muted Sage Green).
Layout:
- Top bar: Espresso Brown (#3D251E) pill badge "Admin Panel", title "Dashboard Statistik", and right Soft Apricot pill "UNLA · 5 km".
- 2x2 KPI Summary Cards grid:
  1) "Total Restoran" -> "20" (subtext "Terverifikasi GIS", icon #E86A24)
  2) "Total Menu" -> "40" (subtext "5 Kategori", icon #7A543E)
  3) "Total Transaksi" -> "48" (subtext "Omzet Rp1,85 jt", icon #2E7D5B)
  4) "Rata-rata Jarak" -> "1,35 km" (subtext "Rute OSRM", icon #3D251E)
- Card "Persebaran Restoran per Kategori": clean horizontal bar chart with rounded bars in warm orange/brown/sage palette:
  - Mi & Bakso: 5
  - Nasi & Sunda: 4
  - Jepang & Western: 4
  - Jajanan & Minuman: 4
  - Sate & Bakaran: 3
- Card "Sebaran Zona Radius dari UNLA": clean 4-column visual pill breakdown: "≤1 km (9)", "1–2 km (6)", "2–3 km (3)", "3–5 km (2)".
- Card "Restoran Terpopuler": ranked list of top 3 ("Liwet Ma Uho — 14 pesanan", "Warung Nasi Ibu Imas — 11 pesanan", "Batagor Riri — 9 pesanan").
- Admin bottom navigation bar (white, subtle top border #EAE0D5) with 4 tabs: "Statistik" (active #E86A24), "Restoran", "Pesanan", "Profil".
Make the charts clean, minimalist, readable, and executive-looking.
```

### Prompt 10 — Layar Panel Admin: Kelola Restoran & Menu
```text
Create a mobile Admin Restaurant & Menu Management screen for "BiteGo" (Indonesian UI), using Warm Alabaster (#FAF7F2) canvas, Pure White (#FFFFFF) cards with #EAE0D5 borders, Espresso Brown (#3D251E) headings, Burnt Tangerine (#E86A24) primary actions, and Muted Sage Green (#2E7D5B) open toggles.
Layout:
- Top bar: title "Kelola Restoran" on left, compact Burnt Tangerine (#E86A24) pill button "+ Tambah" on right.
- White rounded search bar ("Cari nama restoran atau alamat...") + horizontal category chips ("Semua (20)" active #E86A24, "Nasi & Sunda", "Mi & Bakso", "Jepang & Western").
- List of clean management cards (#FFFFFF, 16px radius):
  1) Square thumbnail + "Liwet Ma Uho" + green toggle switch ON ("Buka"), subtitle "Nasi & Sunda · 2 menu · -6.93105, 107.61565". Bottom action row with 3 neat buttons: Soft Apricot pill "Kelola Menu", outline brown pill "Edit & Peta", and subtle red trash icon.
  2) Square thumbnail + "Rumah Lezat Simplisio" + toggle ON, subtitle "Jepang & Western · 2 menu · -6.92840, 107.61845", same action row.
  3) Square thumbnail + "Batagor Riri" + toggle ON, subtitle "Jajanan & Minuman · 2 menu · -6.92690, 107.61940", same action row.
- Admin bottom navigation bar with "Restoran" tab active in #E86A24 ("Statistik", "Restoran", "Pesanan", "Profil").
```

### Prompt 11 — Layar Panel Admin: Form Tambah/Edit Restoran & Pin Peta GIS
```text
Create a mobile Admin Add/Edit Restaurant Form with GIS Map Coordinate Picker screen for "BiteGo" (Indonesian UI), using Warm Culinary Modern design system (#FAF7F2 canvas, #FFFFFF cards, #3D251E headings, #E86A24 primary accent, #2E7D5B GPS accent).
Layout:
- Top bar with back arrow and title "Edit Restoran & Titik GIS".
- Card 1 "Titik Lokasi Peta (PostGIS)":
  - Interactive clean street map widget (200px height, 16px rounded corners) showing Jl. Karapitan Bandung with a centered draggable Burnt Tangerine (#E86A24) pin marker and floating white "Geser peta untuk pilih titik" caption.
  - Below map: two side-by-side read-only coordinate boxes on #FAF7F2 ("Latitude: -6.93105" and "Longitude: 107.61565") + small outline button "Gunakan GPS" (#2E7D5B).
- Card 2 "Detail Restoran":
  - Inputs: "Nama Restoran" ("Liwet Ma Uho"), "Kategori" (chip selector), "Alamat Lengkap" ("Jl. Karapitan No. 139, Bandung"), "Jam Buka" ("09.00 – 21.00"), and "Status Buka" toggle switch.
- Card 3 "Daftar Menu (2)":
  - Compact rows showing "Paket Nasi Liwet Ayam Goreng · Rp24.000" (edit icon + stock toggle) and outline button "+ Tambah Menu Baru" in #E86A24.
- Sticky bottom full-width CTA button in Burnt Tangerine (#E86A24): "Simpan Restoran & Koordinat".
```

### Prompt 12 — Layar Panel Admin: Kelola Pesanan Masuk
```text
Create a mobile Admin Incoming Orders Management screen for "BiteGo" (Indonesian UI), matching Warm Culinary Modern style (#FAF7F2 canvas, #FFFFFF cards, #3D251E headings, #E86A24 primary CTA, #2E7D5B completed status, #D99B26 cooking badge).
Layout:
- Top bar: title "Pesanan Masuk" with Soft Apricot counter badge "3 Aktif" (#FDF0E7 / #E86A24).
- Horizontal status filter pills: "Semua", "Baru (1)" (active #E86A24), "Dimasak (1)", "Diantar (1)", "Selesai".
- Clean operational order cards (#FFFFFF, 16px radius, #EAE0D5 border):
  1) Card 1 (Status "Dikonfirmasi"): Header "#BG-2026-004 · 10:45 WIB" + amber badge "Menunggu Diproses". Details: "Daniel Setiawan → Liwet Ma Uho", GIS tag "0,65 km (OSRM) · Gerbang UNLA", items "1x Nasi Liwet Ayam, 1x Sayur Asem", total "Rp42.000 · QRIS". Full-width #E86A24 button: "Terima & Mulai Masak".
  2) Card 2 (Status "Dimasak"): Header "#BG-2026-003 · 10:32 WIB" + orange badge "Sedang Dimasak". Details: "Siti Rahma → Batagor Riri", GIS tag "0,82 km · Jl. Lengkong". Full-width #E86A24 button: "Tugaskan Kurir & Mulai Antar".
  3) Card 3 (Status "Diantar"): Header "#BG-2026-002 · 10:15 WIB" + sage badge "Diantar Kurir". Details: "Kurir: Rizky Pratama · Sisa 0,3 km". Two buttons: outline brown "Pantau Peta" and #2E7D5B "Tandai Selesai".
- Admin bottom navigation bar with "Pesanan" tab active in #E86A24 ("Statistik", "Restoran", "Pesanan", "Profil").
```

---

## 7. Checklist Sebelum Lanjut ke Tahap Implementasi (Expo & Supabase)

Setelah desain selesai dibuat di **Google Stitch** (dan diekspor ke **Figma** untuk kebutuhan unggah di Siakad):
- [ ] Seluruh 6 halaman wajib + halaman bonus sudah memiliki tampilan visual final.
- [ ] User membagikan screenshot / referensi final desain dari Stitch/Figma (jika ada penyesuaian layout).
- [ ] Konfirmasi masuk ke **Tahap 4:** Setup Skema SQL **Supabase (PostgreSQL + PostGIS)** + seeding 20 restoran & 40 menu.
- [ ] Konfirmasi masuk ke **Tahap 5:** Inisialisasi project **Expo (React Native + TypeScript)** sesuai desain final.
