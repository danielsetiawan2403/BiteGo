/**
 * BiteGo GIS Utility Module
 * - Koordinat referensi Kampus Universitas Langlangbuana (UNLA), Karapitan, Bandung
 * - Rumus Haversine (jarak garis lurus / great-circle distance)
 * - OSRM Routing API (jarak jaringan jalan & polyline rute nyata)
 * - Reverse Geocoding OSM Nominatim
 * - Kalkulator Ongkir, ETA, & Format Indonesia
 */

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface RouteResult {
  distanceKm: number;
  durationMin: number;
  /** Array of [latitude, longitude] points along the road network */
  coordinates: [number, number][];
  source: 'osrm' | 'haversine-fallback';
}

export const UNLA_CAMPUS_LOCATION: GeoPoint & { address: string } = {
  latitude: -6.931222,
  longitude: 107.615306,
  address: 'Jl. Karapitan No. 116, UNLA',
};

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Menghitung jarak garis lurus (km) antara dua koordinat menggunakan rumus Haversine.
 */
export function calculateHaversineKm(from: GeoPoint, to: GeoPoint): number {
  const dLat = toRadians(to.latitude - from.latitude);
  const dLng = toRadians(to.longitude - from.longitude);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
}

/**
 * Memanggil OSRM Public Routing API untuk mendapatkan jarak jaringan jalan,
 * estimasi waktu tempuh, dan geometri polyline rute nyata.
 * Jika offline atau timeout, otomatis fallback ke estimasi Haversine * 1.3.
 */
export async function fetchOsrmRoute(from: GeoPoint, to: GeoPoint): Promise<RouteResult> {
  const url =
    `https://router.project-osrm.org/route/v1/driving/` +
    `${from.longitude},${from.latitude};${to.longitude},${to.latitude}` +
    `?overview=full&geometries=geojson`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6500);

  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`OSRM HTTP ${res.status}`);
    }

    const json = await res.json();
    const route = json?.routes?.[0];
    if (!route?.geometry?.coordinates?.length) {
      throw new Error('OSRM route empty');
    }

    // OSRM returns [lng, lat]; Leaflet expects [lat, lng]
    const coords: [number, number][] = route.geometry.coordinates.map(
      (pt: [number, number]) => [pt[1], pt[0]]
    );

    const distanceKm = Number((route.distance / 1000).toFixed(2));
    // Motor di jalan kota Bandung rata-rata 20-25 km/jam, OSRM duration dalam detik
    const durationMin = Math.max(2, Math.ceil(route.duration / 60));

    return {
      distanceKm,
      durationMin,
      coordinates: coords,
      source: 'osrm',
    };
  } catch {
    clearTimeout(timer);
    // Fallback halus: interpolasi 16 titik agar simulasi kurir tetap bergerak mulus
    const straightKm = calculateHaversineKm(from, to);
    const roadKm = Number(Math.max(0.05, straightKm * 1.3).toFixed(2));
    const durationMin = Math.max(3, Math.ceil((roadKm / 20) * 60));

    const steps = 16;
    const coordinates: [number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      coordinates.push([
        from.latitude + (to.latitude - from.latitude) * t,
        from.longitude + (to.longitude - from.longitude) * t,
      ]);
    }

    return {
      distanceKm: roadKm,
      durationMin,
      coordinates,
      source: 'haversine-fallback',
    };
  }
}

/**
 * Reverse geocoding via OpenStreetMap Nominatim.
 */
export async function reverseGeocodeOSM(point: GeoPoint): Promise<string> {
  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2` +
      `&lat=${point.latitude}&lon=${point.longitude}&zoom=17`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'BiteGo-UNLA-GIS/1.0' },
    });
    if (!res.ok) return 'Jl. Karapitan, Kec. Lengkong, Bandung';
    const data = await res.json();
    const road = data?.address?.road || data?.address?.pedestrian;
    const suburb = data?.address?.suburb || data?.address?.village || data?.address?.city_district;
    if (road && suburb) return `${road}, ${suburb}`;
    if (road) return `${road}, Bandung`;
    return data?.display_name?.split(',').slice(0, 2).join(', ') || 'Kawasan Kampus UNLA, Bandung';
  } catch {
    return 'Jl. Karapitan No. 116, UNLA';
  }
}

/**
 * Ongkos kirim berbasis jarak rute jalan:
 * Dasar Rp5.000 (<= 1 km) + Rp2.500/km berikutnya, dibulatkan kelipatan Rp500.
 */
export function calculateDeliveryFee(distanceKm: number): number {
  if (distanceKm <= 1) return 5000;
  const extraKm = distanceKm - 1;
  const raw = 5000 + extraKm * 2500;
  return Math.ceil(raw / 500) * 500;
}

/**
 * Estimasi waktu total (waktu masak dapur 6 mnt + durasi perjalanan).
 */
export function estimateTotalEtaMinutes(distanceKm: number, roadDurationMin?: number): number {
  const travel = roadDurationMin ?? Math.max(2, Math.ceil((distanceKm / 18) * 60));
  return Math.max(4, travel + 4);
}

/**
 * Format angka Rupiah Indonesia (contoh: Rp24.000)
 */
export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount || 0);
  return 'Rp' + rounded.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Format jarak dengan koma Indonesia (contoh: 0,47 km)
 */
export function formatDistanceKm(km: number | undefined | null): string {
  const val = Number(km ?? 0);
  return `${val.toFixed(2).replace('.', ',')} km`;
}

/**
 * Format status pesanan ke label Bahasa Indonesia
 */
export function getOrderStatusLabel(status: string): string {
  switch (status) {
    case 'confirmed':
      return 'Menunggu Diproses';
    case 'cooking':
      return 'Sedang Dimasak';
    case 'picked_up':
      return 'Diambil Kurir';
    case 'delivering':
      return 'Dalam Perjalanan';
    case 'completed':
      return 'Selesai';
    case 'cancelled':
      return 'Dibatalkan';
    default:
      return status;
  }
}
