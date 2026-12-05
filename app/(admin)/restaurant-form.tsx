import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Crosshair } from 'lucide-react-native';
import { CATEGORIES, Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { LeafletMapView } from '../../src/components/LeafletMapView';
import {
  fetchRestaurantDetail,
  upsertRestaurantAdmin,
} from '../../src/services/dataService';
import { useLocationStore } from '../../src/store/useLocationStore';
import { UNLA_CAMPUS_LOCATION } from '../../src/lib/gis';

const EDITABLE_CATEGORIES = CATEGORIES.filter((c) => c !== 'Semua');

export default function AdminRestaurantFormScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { coords, fetchCurrentGps } = useLocationStore();

  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);

  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState<string>('Nasi & Sunda');
  const [alamat, setAlamat] = useState('');
  const [jamBuka, setJamBuka] = useState('09.00 - 21.00');
  const [fotoUrl, setFotoUrl] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const [latitude, setLatitude] = useState<number>(UNLA_CAMPUS_LOCATION.latitude);
  const [longitude, setLongitude] = useState<number>(UNLA_CAMPUS_LOCATION.longitude);
  const [recenterTrigger, setRecenterTrigger] = useState(0);

  useEffect(() => {
    if (!id) {
      setNama('');
      setKategori('Nasi & Sunda');
      setAlamat('');
      setJamBuka('09.00 - 21.00');
      setFotoUrl('');
      setIsOpen(true);
      setLatitude(UNLA_CAMPUS_LOCATION.latitude);
      setLongitude(UNLA_CAMPUS_LOCATION.longitude);
      setLoading(false);
      return;
    }

    let mounted = true;
    setLoading(true);
    fetchRestaurantDetail(id)
      .then((res) => {
        if (!mounted || !res.restaurant) return;
        const r = res.restaurant;
        setNama(r.nama);
        setKategori(r.kategori);
        setAlamat(r.alamat);
        setJamBuka(r.jam_buka);
        setFotoUrl(r.foto_url || '');
        setIsOpen(r.is_open);
        setLatitude(r.latitude);
        setLongitude(r.longitude);
        setRecenterTrigger((n) => n + 1);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [id]);

  const handleSave = async () => {
    if (!nama.trim() || !alamat.trim()) {
      Alert.alert('Form Belum Lengkap', 'Nama restoran dan alamat wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      await upsertRestaurantAdmin({
        restaurant_id: id,
        nama: nama.trim(),
        kategori,
        alamat: alamat.trim(),
        latitude,
        longitude,
        jam_buka: jamBuka.trim() || '09.00 - 21.00',
        foto_url: fotoUrl.trim() || undefined,
        is_open: isOpen,
      });
      Alert.alert(
        'Tersimpan ke PostGIS!',
        `Data "${nama.trim()}" dan titik GEOGRAPHY(POINT, 4326) berhasil disimpan.`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (err: any) {
      Alert.alert('Gagal Menyimpan', err?.message || 'Periksa kembali input Anda.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={Colors.espressoBrown} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>
          {id ? 'Edit Restoran & Titik GIS' : 'Tambah Restoran & Titik GIS'}
        </Text>
      </View>

      {loading ? (
        <View style={styles.loaderWrap}>
          <ActivityIndicator size="large" color={Colors.burntTangerine} />
        </View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
            {/* Card 1: Map Coordinate Picker (PostGIS SRID 4326) */}
            <View style={[styles.card, Shadows.card]}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardTitle}>Titik Lokasi Peta (PostGIS)</Text>
                <View style={styles.sridPill}>
                  <Text style={styles.sridText}>SRID 4326</Text>
                </View>
              </View>

              <View style={styles.mapPickerBox}>
                <LeafletMapView
                  center={{ latitude, longitude }}
                  zoom={16}
                  pickerMode
                  recenterTrigger={recenterTrigger}
                  onPickCoordinate={(pt) => {
                    setLatitude(pt.latitude);
                    setLongitude(pt.longitude);
                  }}
                />
                <View style={styles.pickerCaption} pointerEvents="none">
                  <Text style={styles.pickerCaptionText}>Geser peta untuk pilih titik</Text>
                </View>
              </View>

              <View style={styles.coordsRow}>
                <View style={styles.coordBox}>
                  <Text style={styles.coordLabel}>Latitude</Text>
                  <Text style={styles.coordValue}>{latitude.toFixed(6)}</Text>
                </View>
                <View style={styles.coordBox}>
                  <Text style={styles.coordLabel}>Longitude</Text>
                  <Text style={styles.coordValue}>{longitude.toFixed(6)}</Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={async () => {
                  await fetchCurrentGps();
                  setLatitude(coords.latitude);
                  setLongitude(coords.longitude);
                  setRecenterTrigger((n) => n + 1);
                }}
                style={styles.gpsBtn}
              >
                <Crosshair size={16} color={Colors.mutedSage} />
                <Text style={styles.gpsBtnText}>Gunakan GPS Saat Ini</Text>
              </TouchableOpacity>
            </View>

            {/* Card 2: Detail Restoran */}
            <View style={[styles.card, Shadows.card]}>
              <Text style={styles.cardTitle}>Detail Restoran</Text>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Nama Restoran</Text>
                <TextInput
                  style={styles.input}
                  value={nama}
                  onChangeText={setNama}
                  placeholder="Contoh: Liwet Ma Uho"
                  placeholderTextColor={Colors.warmTaupe}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Kategori</Text>
                <View style={styles.catWrap}>
                  {EDITABLE_CATEGORIES.map((cat) => {
                    const active = kategori === cat;
                    return (
                      <TouchableOpacity
                        key={cat}
                        onPress={() => setKategori(cat)}
                        style={[styles.catChip, active && styles.catChipActive]}
                      >
                        <Text
                          style={[styles.catChipText, active && { color: Colors.pureWhite }]}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Alamat Lengkap</Text>
                <TextInput
                  style={styles.input}
                  value={alamat}
                  onChangeText={setAlamat}
                  placeholder="Jl. Karapitan No. 139, Bandung"
                  placeholderTextColor={Colors.warmTaupe}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Jam Operasional</Text>
                <TextInput
                  style={styles.input}
                  value={jamBuka}
                  onChangeText={setJamBuka}
                  placeholder="09.00 - 21.00"
                  placeholderTextColor={Colors.warmTaupe}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>URL Foto Banner (Opsional)</Text>
                <TextInput
                  style={styles.input}
                  value={fotoUrl}
                  onChangeText={setFotoUrl}
                  placeholder="https://images.unsplash.com/..."
                  placeholderTextColor={Colors.warmTaupe}
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.label}>Status Restoran Buka</Text>
                <Switch
                  value={isOpen}
                  onValueChange={setIsOpen}
                  trackColor={{ false: Colors.warmSand, true: Colors.mutedSage }}
                  thumbColor={Colors.pureWhite}
                />
              </View>
            </View>
          </ScrollView>

          <View style={styles.bottomBar}>
            <TouchableOpacity
              activeOpacity={0.9}
              disabled={saving}
              onPress={handleSave}
              style={[styles.ctaBtn, saving && { opacity: 0.7 }]}
            >
              {saving ? (
                <ActivityIndicator color={Colors.pureWhite} />
              ) : (
                <Text style={styles.ctaText}>Simpan Restoran & Koordinat</Text>
              )}
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
  },
  loaderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.warmSand,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.espressoBrown,
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: 32,
    gap: 14,
  },
  card: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: Spacing.lg,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
  },
  sridPill: {
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  sridText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.mutedSage,
  },
  mapPickerBox: {
    height: 210,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.warmSand,
    position: 'relative',
  },
  pickerCaption: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  pickerCaptionText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.espressoBrown,
  },
  coordsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  coordBox: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  coordLabel: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.warmTaupe,
  },
  coordValue: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.mutedSage,
    backgroundColor: Colors.pureWhite,
  },
  gpsBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.mutedSage,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  input: {
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 44,
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  catWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  catChip: {
    backgroundColor: Colors.warmAlabaster,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  catChipActive: {
    backgroundColor: Colors.burntTangerine,
    borderColor: Colors.burntTangerine,
  },
  catChipText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.espressoBrown,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  bottomBar: {
    backgroundColor: Colors.pureWhite,
    borderTopWidth: 1,
    borderColor: Colors.warmSand,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
  },
  ctaBtn: {
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.pureWhite,
  },
});
