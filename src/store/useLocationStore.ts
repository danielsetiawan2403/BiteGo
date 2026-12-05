import { create } from 'zustand';
import * as Location from 'expo-location';
import { UNLA_CAMPUS_LOCATION, reverseGeocodeOSM, type GeoPoint } from '../lib/gis';

interface LocationState {
  coords: GeoPoint;
  address: string;
  accuracyMeters: number | null;
  useCampusDemoMode: boolean;
  permissionStatus: 'undetermined' | 'granted' | 'denied';
  loadingGps: boolean;
  fetchCurrentGps: () => Promise<void>;
  toggleCampusDemoMode: (enabled: boolean) => Promise<void>;
  setCustomLocation: (point: GeoPoint, address?: string) => Promise<void>;
}

export const useLocationStore = create<LocationState>((set, get) => ({
  coords: {
    latitude: UNLA_CAMPUS_LOCATION.latitude,
    longitude: UNLA_CAMPUS_LOCATION.longitude,
  },
  address: UNLA_CAMPUS_LOCATION.address,
  accuracyMeters: 12,
  useCampusDemoMode: true,
  permissionStatus: 'undetermined',
  loadingGps: false,

  fetchCurrentGps: async () => {
    set({ loadingGps: true });
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        set({
          permissionStatus: 'denied',
          useCampusDemoMode: true,
          coords: {
            latitude: UNLA_CAMPUS_LOCATION.latitude,
            longitude: UNLA_CAMPUS_LOCATION.longitude,
          },
          address: UNLA_CAMPUS_LOCATION.address,
          accuracyMeters: null,
        });
        return;
      }

      set({ permissionStatus: 'granted' });

      if (get().useCampusDemoMode) {
        set({
          coords: {
            latitude: UNLA_CAMPUS_LOCATION.latitude,
            longitude: UNLA_CAMPUS_LOCATION.longitude,
          },
          address: UNLA_CAMPUS_LOCATION.address,
          accuracyMeters: 10,
        });
        return;
      }

      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const point: GeoPoint = {
        latitude: Number(pos.coords.latitude.toFixed(6)),
        longitude: Number(pos.coords.longitude.toFixed(6)),
      };

      const address = await reverseGeocodeOSM(point);
      set({
        coords: point,
        address,
        accuracyMeters: pos.coords.accuracy ? Math.round(pos.coords.accuracy) : null,
      });
    } catch {
      // Fallback aman ke Kampus UNLA agar demo tidak pernah macet
      set({
        coords: {
          latitude: UNLA_CAMPUS_LOCATION.latitude,
          longitude: UNLA_CAMPUS_LOCATION.longitude,
        },
        address: UNLA_CAMPUS_LOCATION.address,
      });
    } finally {
      set({ loadingGps: false });
    }
  },

  toggleCampusDemoMode: async (enabled: boolean) => {
    set({ useCampusDemoMode: enabled });
    if (enabled) {
      set({
        coords: {
          latitude: UNLA_CAMPUS_LOCATION.latitude,
          longitude: UNLA_CAMPUS_LOCATION.longitude,
        },
        address: UNLA_CAMPUS_LOCATION.address,
        accuracyMeters: 10,
      });
    } else {
      await get().fetchCurrentGps();
    }
  },

  setCustomLocation: async (point: GeoPoint, address?: string) => {
    const resolved = address || (await reverseGeocodeOSM(point));
    set({
      coords: {
        latitude: Number(point.latitude.toFixed(6)),
        longitude: Number(point.longitude.toFixed(6)),
      },
      address: resolved,
      useCampusDemoMode: false,
    });
  },
}));
