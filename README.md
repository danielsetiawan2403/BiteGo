# BiteGo — Aplikasi Pemesanan Makanan Berbasis GIS (Expo + Supabase PostGIS)

Aplikasi mobile Android berbasis **Geographic Information System (GIS)** untuk wilayah studi kasus sekitar **Universitas Langlangbuana (UNLA), Jl. Karapitan No. 116, Bandung**.

## Tech Stack
- **Mobile:** Expo (React Native + TypeScript + Expo Router)
- **Database & Backend:** Supabase (PostgreSQL 17 + PostGIS `GEOGRAPHY(POINT, 4326)` + Auth RBAC + Realtime)
- **Peta & Routing GIS:** OpenStreetMap + Leaflet + OSRM Routing API + Rumus Haversine
- **GPS & Offline:** `expo-location`, `@react-native-community/netinfo`, `Zustand`, `AsyncStorage`

## Menjalankan Aplikasi (Development)
```bash
cd "D:\TUGAS\Tugas GIS Mobile\bitego-app"
npx expo start
```
Scan QR Code menggunakan aplikasi **Expo Go** di HP Android (atau tekan `a` jika menjalankan Android Emulator).

## Akun Demo Siap Pakai
- **Pelanggan:** `daniel@unla.ac.id` / `BiteGoUser123!`
- **Admin Panel:** `admin@bitego.id` / `BiteGoAdmin123!`

## Build APK Android (EAS Build)
```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```
Setelah selesai, tautan unduhan file `.apk` siap di-install langsung ke smartphone Android untuk presentasi & luaran tugas.
