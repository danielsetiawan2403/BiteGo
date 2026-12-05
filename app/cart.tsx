import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import {
  ArrowLeft,
  Banknote,
  Building2,
  Camera,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  FileCheck2,
  Image as ImageIcon,
  Minus,
  Plus,
  QrCode,
  Store,
  Upload,
  WifiOff,
  X,
} from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../src/constants/theme';
import { LeafletMapView } from '../src/components/LeafletMapView';
import { QrisCardSvg } from '../src/components/QrisCardSvg';
import { useCartStore } from '../src/store/useCartStore';
import { useLocationStore } from '../src/store/useLocationStore';
import { useAuthStore } from '../src/store/useAuthStore';
import { useNetworkStore } from '../src/store/useNetworkStore';
import { createOrder, uploadPaymentProof } from '../src/services/dataService';
import {
  calculateDeliveryFee,
  calculateHaversineKm,
  estimateTotalEtaMinutes,
  fetchOsrmRoute,
  formatDistanceKm,
  formatRupiah,
  type GeoPoint,
} from '../src/lib/gis';

const PAYMENT_OPTIONS = [
  {
    id: 'QRIS (Simulasi)',
    label: 'QRIS (Simulasi)',
    sub: 'Scan QRIS lalu unggah bukti bayar',
    icon: 'qris',
    requiresProof: true,
  },
  {
    id: 'Transfer Bank (Simulasi)',
    label: 'Transfer Bank (VA / Rekening)',
    sub: 'Transfer BCA / Mandiri / BNI + unggah bukti',
    icon: 'bank',
    requiresProof: true,
  },
  {
    id: 'Tunai (COD)',
    label: 'Tunai (COD)',
    sub: 'Bayar langsung ke kurir saat pesanan tiba',
    icon: 'cash',
    requiresProof: false,
  },
] as const;

const BANK_ACCOUNTS = [
  { id: 'BCA', name: 'Bank BCA', va: '8801 0812 3456 7890', holder: 'PT BiteGo Kuliner Bandung' },
  { id: 'Mandiri', name: 'Bank Mandiri', va: '8902 0812 3456 7890', holder: 'PT BiteGo Kuliner Bandung' },
  { id: 'BNI', name: 'Bank BNI', va: '8810 0812 3456 7890', holder: 'PT BiteGo Kuliner Bandung' },
] as const;

const DEMO_RECEIPT_URL =
  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=600&q=80';

export default function CartCheckoutScreen() {
  const router = useRouter();
  const { restaurant, items, addItem, decrementItem, clearCart } = useCartStore();
  const { coords, address, setCustomLocation } = useLocationStore();
  const profile = useAuthStore((s) => s.profile);
  const session = useAuthStore((s) => s.session);
  const isOnline = useNetworkStore((s) => s.isOnline);

  const [destCoords, setDestCoords] = useState<GeoPoint>(coords);
  const [destAddress, setDestAddress] = useState(address);
  const [catatanAlamat, setCatatanAlamat] = useState('Depan Gerbang Utama UNLA');
  const [paymentMethod, setPaymentMethod] = useState<string>('QRIS (Simulasi)');

  const [distanceKm, setDistanceKm] = useState<number>(0.5);
  const [etaMin, setEtaMin] = useState<number>(10);
  const [routeSource, setRouteSource] = useState<'osrm' | 'haversine-fallback'>('osrm');
  const [submitting, setSubmitting] = useState(false);

  // Modal Map Picker
  const [showPicker, setShowPicker] = useState(false);
  const [pickedTemp, setPickedTemp] = useState<GeoPoint>(coords);

  // Modal Invoice Pembayaran & Upload Bukti
  const [showInvoice, setShowInvoice] = useState(false);
  const [invoiceCode, setInvoiceCode] = useState('INV-BG-2026');
  const [selectedBank, setSelectedBank] = useState<(typeof BANK_ACCOUNTS)[number]>(BANK_ACCOUNTS[0]);
  const [proofUri, setProofUri] = useState<string | null>(null);
  const [copiedBank, setCopiedBank] = useState(false);

  useEffect(() => {
    if (!restaurant) return;
    let mounted = true;
    const straight = calculateHaversineKm(destCoords, {
      latitude: restaurant.latitude,
      longitude: restaurant.longitude,
    });
    setDistanceKm(straight);
    setEtaMin(estimateTotalEtaMinutes(straight));

    fetchOsrmRoute(
      { latitude: restaurant.latitude, longitude: restaurant.longitude },
      destCoords
    ).then((res) => {
      if (!mounted) return;
      setDistanceKm(res.distanceKm);
      setEtaMin(estimateTotalEtaMinutes(res.distanceKm, res.durationMin));
      setRouteSource(res.source);
    });
    return () => {
      mounted = false;
    };
  }, [restaurant, destCoords]);

  const subtotal = items.reduce((sum, i) => sum + i.food.harga * i.quantity, 0);
  const ongkir = calculateDeliveryFee(distanceKm);
  const biayaLayanan = 1000;
  const total = subtotal + ongkir + biayaLayanan;

  const isCod = paymentMethod === 'Tunai (COD)';
  const isBank = paymentMethod === 'Transfer Bank (Simulasi)';
  const requiresProof = !isCod;

  const openInvoiceModal = () => {
    if (!isOnline) {
      Alert.alert(
        'Sedang Offline',
        'Butuh koneksi internet untuk membuat invoice dan mengirim pesanan. Keranjang Anda tetap tersimpan aman.'
      );
      return;
    }
    setInvoiceCode(`INV-BG-${Math.floor(100000 + Math.random() * 900000)}`);
    setProofUri(null);
    setCopiedBank(false);
    setShowInvoice(true);
  };

  const handlePickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin Galeri Diperlukan', 'Aktifkan izin akses foto untuk mengunggah bukti pembayaran.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.75,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setProofUri(result.assets[0].uri);
    }
  };

  const handleTakePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin Kamera Diperlukan', 'Aktifkan izin kamera untuk memfoto bukti pembayaran.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.75,
    });
    if (!result.canceled && result.assets?.[0]?.uri) {
      setProofUri(result.assets[0].uri);
    }
  };

  const handleCopyVa = async () => {
    await Clipboard.setStringAsync(selectedBank.va.replace(/\s+/g, ''));
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  const handleConfirmOrder = async () => {
    if (requiresProof && !proofUri) {
      Alert.alert(
        'Bukti Pembayaran Wajib Diunggah',
        'Silakan unggah foto bukti pembayaran QRIS/Transfer terlebih dahulu sebelum konfirmasi pesanan.'
      );
      return;
    }

    const userId = profile?.user_id || session?.user?.id;
    if (!userId || !restaurant || items.length === 0) return;

    setSubmitting(true);
    try {
      let uploadedProofUrl: string | null = null;
      if (proofUri) {
        uploadedProofUrl = await uploadPaymentProof(proofUri, userId);
      }

      const finalMethod = isBank ? `Transfer ${selectedBank.id} (Simulasi)` : paymentMethod;

      const order = await createOrder({
        userId,
        restaurantId: restaurant.restaurant_id,
        subtotal,
        ongkir,
        biayaLayanan,
        total,
        alamatPengiriman: destAddress,
        catatanAlamat: catatanAlamat.trim(),
        destLatitude: destCoords.latitude,
        destLongitude: destCoords.longitude,
        jarakKm: distanceKm,
        estimasiMenit: etaMin,
        metodePembayaran: finalMethod,
        buktiPembayaranUrl: uploadedProofUrl,
        items: items.map((line) => ({
          foodId: line.food.food_id,
          namaMakanan: line.food.nama_makanan,
          jumlah: line.quantity,
          harga: line.food.harga,
          catatan: line.note,
        })),
      });

      setShowInvoice(false);
      clearCart();
      router.replace(`/order/${order.order_id}`);
    } catch (err: any) {
      Alert.alert('Gagal Memproses Pesanan', err?.message || 'Terjadi kesalahan saat mengunggah bukti atau menyimpan pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!restaurant || items.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={20} color={Colors.espressoBrown} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Keranjang & Pemesanan</Text>
        </View>
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyTitle}>Keranjang Masih Kosong</Text>
          <Text style={styles.emptySub}>
            Pilih restoran favorit di sekitar UNLA dan tambahkan menu ke keranjang.
          </Text>
          <TouchableOpacity onPress={() => router.replace('/(tabs)')} style={styles.emptyCta}>
            <Text style={styles.emptyCtaText}>Jelajahi Kuliner</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={Colors.espressoBrown} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Keranjang & Pemesanan</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Delivery Location Card */}
        <View style={[styles.card, Shadows.card]}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Lokasi Pengantaran</Text>
            <TouchableOpacity
              onPress={() => {
                setPickedTemp(destCoords);
                setShowPicker(true);
              }}
            >
              <Text style={styles.linkText}>Ubah Titik</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.mapPreviewRow}>
            <View style={styles.miniMapBox}>
              <LeafletMapView
                center={destCoords}
                zoom={15}
                userLocation={destCoords}
                interactive={false}
              />
            </View>
            <View style={styles.addrInfo}>
              <Text style={styles.addrTitle} numberOfLines={2}>
                {destAddress}
              </Text>
              <Text style={styles.coordText}>
                {destCoords.latitude.toFixed(5)}, {destCoords.longitude.toFixed(5)}
              </Text>
              <Text style={styles.etaBadgeText}>
                Jarak: {formatDistanceKm(distanceKm)} · ~{etaMin} mnt
              </Text>
            </View>
          </View>

          <View style={styles.noteInputWrap}>
            <Edit3 size={16} color={Colors.warmCocoa} />
            <TextInput
              style={styles.noteInput}
              value={catatanAlamat}
              onChangeText={setCatatanAlamat}
              placeholder="Catatan pengantaran (misal: Depan Gerbang Utama)"
              placeholderTextColor={Colors.warmTaupe}
            />
          </View>
        </View>

        {/* Order Items Card */}
        <View style={[styles.card, Shadows.card]}>
          <View style={[styles.cardHeaderRow, styles.cardHeaderBorder]}>
            <View style={styles.restoRow}>
              <Store size={18} color={Colors.warmCocoa} />
              <Text style={styles.cardTitle} numberOfLines={1}>
                {restaurant.nama}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push(`/restaurant/${restaurant.restaurant_id}`)}
            >
              <Text style={styles.linkText}>+ Tambah</Text>
            </TouchableOpacity>
          </View>

          {items.map((line, index) => (
            <View
              key={line.food.food_id}
              style={[styles.itemRow, index > 0 && styles.itemRowBorder]}
            >
              <Image
                source={{
                  uri:
                    line.food.foto ||
                    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80',
                }}
                style={styles.itemThumb}
              />
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={2}>
                  {line.food.nama_makanan}
                </Text>
                <Text style={styles.itemPrice}>{formatRupiah(line.food.harga)}</Text>
                {line.note ? <Text style={styles.itemNote}>Catatan: {line.note}</Text> : null}
              </View>
              <View style={styles.stepper}>
                <TouchableOpacity
                  onPress={() => decrementItem(line.food.food_id)}
                  style={styles.stepDecBtn}
                >
                  <Minus size={14} color={Colors.burntTangerineDeep} />
                </TouchableOpacity>
                <Text style={styles.stepQty}>{line.quantity}</Text>
                <TouchableOpacity
                  onPress={() => addItem(restaurant, line.food)}
                  style={styles.stepIncBtn}
                >
                  <Plus size={14} color={Colors.pureWhite} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* Payment Method Card */}
        <View style={[styles.card, Shadows.card]}>
          <Text style={styles.cardTitle}>Metode Pembayaran — Simulasi</Text>
          <View style={styles.payList}>
            {PAYMENT_OPTIONS.map((opt) => {
              const selected = paymentMethod === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  activeOpacity={0.85}
                  onPress={() => setPaymentMethod(opt.id)}
                  style={[styles.payOption, selected && styles.payOptionActive]}
                >
                  <View style={styles.payLeft}>
                    {opt.icon === 'qris' ? (
                      <QrCode
                        size={19}
                        color={selected ? Colors.burntTangerineDeep : Colors.warmCocoa}
                      />
                    ) : opt.icon === 'bank' ? (
                      <Building2
                        size={19}
                        color={selected ? Colors.burntTangerineDeep : Colors.warmCocoa}
                      />
                    ) : (
                      <Banknote
                        size={19}
                        color={selected ? Colors.burntTangerineDeep : Colors.warmCocoa}
                      />
                    )}
                    <View style={{ flex: 1 }}>
                      <Text style={styles.payLabel}>{opt.label}</Text>
                      <Text style={styles.paySub}>{opt.sub}</Text>
                    </View>
                  </View>
                  <View style={[styles.radioOuter, selected && styles.radioOuterActive]}>
                    {selected && <View style={styles.radioInner} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Payment Summary Card */}
        <View style={[styles.card, Shadows.card]}>
          <Text style={styles.cardTitle}>Rincian Pembayaran</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal Makanan</Text>
            <Text style={styles.summaryVal}>{formatRupiah(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>
              Ongkos Kirim ({formatDistanceKm(distanceKm)}{' '}
              {routeSource === 'osrm' ? 'rute OSRM' : 'estimasi'})
            </Text>
            <Text style={styles.summaryVal}>{formatRupiah(ongkir)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Biaya Layanan</Text>
            <Text style={styles.summaryVal}>{formatRupiah(biayaLayanan)}</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total Pembayaran</Text>
            <Text style={styles.totalVal}>{formatRupiah(total)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom CTA -> Membuka Modal Invoice */}
      <View style={styles.bottomBar}>
        {!isOnline && (
          <View style={styles.offlineWarn}>
            <WifiOff size={14} color={Colors.brickRed} />
            <Text style={styles.offlineWarnText}>
              Anda sedang offline. Keranjang aman, sambungkan internet untuk memesan.
            </Text>
          </View>
        )}
        <TouchableOpacity
          activeOpacity={0.9}
          disabled={!isOnline}
          onPress={openInvoiceModal}
          style={[styles.ctaBtn, !isOnline && { opacity: 0.6 }]}
        >
          <Text style={styles.ctaText}>Lanjut ke Pembayaran · {formatRupiah(total)}</Text>
        </TouchableOpacity>
      </View>

      {/* ==================== MODAL INVOICE PEMBAYARAN ==================== */}
      <Modal visible={showInvoice} animationType="slide">
        <SafeAreaView style={styles.safe}>
          <View style={styles.topBar}>
            <TouchableOpacity
              disabled={submitting}
              onPress={() => setShowInvoice(false)}
              style={styles.backBtn}
            >
              <X size={20} color={Colors.espressoBrown} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <Text style={styles.topTitle}>Invoice Pembayaran</Text>
              <Text style={styles.invCodeSub}>{invoiceCode}</Text>
            </View>
            <View style={styles.timerPill}>
              <Clock size={12} color={Colors.burntTangerineDeep} />
              <Text style={styles.timerText}>14:59</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.invScroll} showsVerticalScrollIndicator={false}>
            {/* Nominal Total Card */}
            <View style={[styles.invHeroCard, Shadows.card]}>
              <Text style={styles.invHeroLabel}>Total Tagihan · {restaurant.nama}</Text>
              <Text style={styles.invHeroAmount}>{formatRupiah(total)}</Text>
              <Text style={styles.invHeroMethod}>{paymentMethod}</Text>
            </View>

            {/* Konten khusus QRIS */}
            {paymentMethod === 'QRIS (Simulasi)' && (
              <View style={[styles.card, Shadows.card, { alignItems: 'center' }]}>
                <View style={styles.qrisHeader}>
                  <Text style={styles.qrisBadge}>QRIS STANDAR NASIONAL (SIMULASI)</Text>
                  <Text style={styles.qrisMerchant}>BiteGo · {restaurant.nama}</Text>
                </View>

                <QrisCardSvg size={184} />

                <View style={styles.guideBox}>
                  <Text style={styles.guideTitle}>Cara Bayar QRIS:</Text>
                  <Text style={styles.guideStep}>1. Scan kode QR di atas via m-Banking / e-Wallet Anda.</Text>
                  <Text style={styles.guideStep}>2. Pastikan nominal sesuai ({formatRupiah(total)}).</Text>
                  <Text style={styles.guideStep}>3. Screenshot & unggah bukti pembayaran di bawah ini.</Text>
                </View>
              </View>
            )}

            {/* Konten khusus Transfer Bank */}
            {isBank && (
              <View style={[styles.card, Shadows.card]}>
                <Text style={styles.cardTitle}>Pilih Bank Tujuan Transfer</Text>
                <View style={styles.bankTabs}>
                  {BANK_ACCOUNTS.map((b) => {
                    const active = selectedBank.id === b.id;
                    return (
                      <TouchableOpacity
                        key={b.id}
                        onPress={() => {
                          setSelectedBank(b);
                          setCopiedBank(false);
                        }}
                        style={[styles.bankTab, active && styles.bankTabActive]}
                      >
                        <Text style={[styles.bankTabText, active && { color: Colors.pureWhite }]}>
                          {b.id}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.vaBox}>
                  <Text style={styles.vaLabel}>Nomor Virtual Account / Rekening {selectedBank.name}</Text>
                  <View style={styles.vaRow}>
                    <Text style={styles.vaNumber}>{selectedBank.va}</Text>
                    <TouchableOpacity onPress={handleCopyVa} style={styles.copyBtn}>
                      <Copy size={14} color={Colors.burntTangerineDeep} />
                      <Text style={styles.copyBtnText}>{copiedBank ? 'Tersalin!' : 'Salin'}</Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.vaHolder}>a.n. {selectedBank.holder}</Text>
                </View>

                <View style={styles.guideBox}>
                  <Text style={styles.guideTitle}>Panduan Transfer:</Text>
                  <Text style={styles.guideStep}>1. Masuk ke aplikasi m-Banking {selectedBank.id} atau ATM.</Text>
                  <Text style={styles.guideStep}>2. Transfer tepat sebesar {formatRupiah(total)} ke nomor di atas.</Text>
                  <Text style={styles.guideStep}>3. Unggah foto/screenshot bukti transfer di bawah ini.</Text>
                </View>
              </View>
            )}

            {/* Konten khusus COD */}
            {isCod && (
              <View style={[styles.card, Shadows.card]}>
                <View style={styles.codBanner}>
                  <Banknote size={24} color={Colors.mutedSage} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.codTitle}>Pembayaran Tunai di Tempat (COD)</Text>
                    <Text style={styles.codSub}>
                      Mohon siapkan uang tunai sebesar {formatRupiah(total)} untuk dibayarkan
                      langsung kepada kurir saat pesanan tiba di {destAddress}.
                    </Text>
                  </View>
                </View>
              </View>
            )}

            {/* Upload Bukti Pembayaran (Wajib untuk QRIS & Transfer Bank) */}
            {requiresProof && (
              <View style={[styles.card, Shadows.card]}>
                <View style={styles.cardHeaderRow}>
                  <Text style={styles.cardTitle}>Unggah Bukti Pembayaran</Text>
                  <View style={styles.requiredPill}>
                    <Text style={styles.requiredText}>Wajib</Text>
                  </View>
                </View>

                {proofUri ? (
                  <View style={styles.proofPreviewWrap}>
                    <Image source={{ uri: proofUri }} style={styles.proofPreviewImg} />
                    <View style={styles.proofMetaRow}>
                      <View style={styles.proofOk}>
                        <FileCheck2 size={15} color={Colors.mutedSage} />
                        <Text style={styles.proofOkText}>Bukti pembayaran siap dikirim</Text>
                      </View>
                      <TouchableOpacity onPress={() => setProofUri(null)}>
                        <Text style={styles.changeProofText}>Ganti</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <View style={styles.uploadBox}>
                    <Upload size={26} color={Colors.warmCocoa} />
                    <Text style={styles.uploadTitle}>Belum ada bukti pembayaran</Text>
                    <Text style={styles.uploadSub}>
                      Pilih screenshot dari galeri, foto struk, atau gunakan struk simulasi demo.
                    </Text>
                    <View style={styles.uploadBtnsRow}>
                      <TouchableOpacity onPress={handlePickFromGallery} style={styles.uploadBtn}>
                        <ImageIcon size={15} color={Colors.espressoBrown} />
                        <Text style={styles.uploadBtnText}>Galeri</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={handleTakePhoto} style={styles.uploadBtn}>
                        <Camera size={15} color={Colors.espressoBrown} />
                        <Text style={styles.uploadBtnText}>Kamera</Text>
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity
                      onPress={() => setProofUri(DEMO_RECEIPT_URL)}
                      style={styles.demoProofBtn}
                    >
                      <Text style={styles.demoProofText}>Gunakan Contoh Struk Simulasi</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}
          </ScrollView>

          <View style={styles.bottomBar}>
            <TouchableOpacity
              activeOpacity={0.9}
              disabled={submitting || (requiresProof && !proofUri)}
              onPress={handleConfirmOrder}
              style={[
                styles.ctaBtn,
                (submitting || (requiresProof && !proofUri)) && { opacity: 0.5 },
              ]}
            >
              {submitting ? (
                <ActivityIndicator color={Colors.pureWhite} />
              ) : (
                <>
                  <CheckCircle2 size={18} color={Colors.pureWhite} />
                  <Text style={styles.ctaText}>
                    {isCod
                      ? 'Konfirmasi Pesanan COD'
                      : 'Kirim Bukti & Konfirmasi Pesanan'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Modal Ubah Titik Pengantaran di Peta */}
      <Modal visible={showPicker} animationType="slide">
        <SafeAreaView style={styles.safe}>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => setShowPicker(false)} style={styles.backBtn}>
              <X size={20} color={Colors.espressoBrown} />
            </TouchableOpacity>
            <Text style={styles.topTitle}>Pilih Titik Pengantaran</Text>
          </View>
          <View style={{ flex: 1 }}>
            <LeafletMapView
              center={pickedTemp}
              zoom={16}
              pickerMode
              onPickCoordinate={(pt) => setPickedTemp(pt)}
            />
          </View>
          <View style={styles.pickerFooter}>
            <Text style={styles.pickerCoords}>
              Titik dipilih: {pickedTemp.latitude.toFixed(5)}, {pickedTemp.longitude.toFixed(5)}
            </Text>
            <TouchableOpacity
              onPress={async () => {
                setDestCoords(pickedTemp);
                await setCustomLocation(pickedTemp);
                setDestAddress(useLocationStore.getState().address);
                setShowPicker(false);
              }}
              style={styles.ctaBtn}
            >
              <CheckCircle2 size={18} color={Colors.pureWhite} />
              <Text style={styles.ctaText}>Gunakan Titik Ini</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.warmSand,
    backgroundColor: Colors.warmAlabaster,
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
  invCodeSub: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  timerText: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    color: Colors.burntTangerineDeep,
    fontVariant: ['tabular-nums'],
  },
  scroll: {
    padding: Spacing.lg,
    paddingBottom: 110,
    gap: 14,
  },
  invScroll: {
    padding: Spacing.lg,
    paddingBottom: 32,
    gap: 14,
  },
  invHeroCard: {
    backgroundColor: Colors.espressoBrown,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: 4,
  },
  invHeroLabel: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.warmSand,
  },
  invHeroAmount: {
    fontFamily: Fonts.bold,
    fontSize: 28,
    color: Colors.pureWhite,
    fontVariant: ['tabular-nums'],
  },
  invHeroMethod: {
    marginTop: 4,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: Radius.full,
    paddingHorizontal: 12,
    paddingVertical: 4,
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.softApricot,
  },
  qrisHeader: {
    alignItems: 'center',
    gap: 2,
  },
  qrisBadge: {
    fontFamily: Fonts.bold,
    fontSize: 11,
    letterSpacing: 0.6,
    color: Colors.burntTangerineDeep,
  },
  qrisMerchant: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  bankTabs: {
    flexDirection: 'row',
    gap: 8,
  },
  bankTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    backgroundColor: Colors.warmAlabaster,
    alignItems: 'center',
  },
  bankTabActive: {
    backgroundColor: Colors.burntTangerine,
    borderColor: Colors.burntTangerine,
  },
  bankTabText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  vaBox: {
    backgroundColor: Colors.warmAlabaster,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    padding: 14,
    gap: 6,
  },
  vaLabel: {
    fontFamily: Fonts.medium,
    fontSize: 11,
    color: Colors.warmTaupe,
  },
  vaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  vaNumber: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  copyBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 11,
    color: Colors.burntTangerineDeep,
  },
  vaHolder: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmCocoa,
  },
  guideBox: {
    width: '100%',
    backgroundColor: Colors.warmAlabaster,
    borderRadius: Radius.md,
    padding: 12,
    gap: 4,
  },
  guideTitle: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.espressoBrown,
    marginBottom: 2,
  },
  guideStep: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.warmTaupe,
  },
  codBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Colors.mutedSageTint,
    borderRadius: Radius.md,
    padding: 14,
  },
  codTitle: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  codSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.warmTaupe,
    marginTop: 2,
  },
  requiredPill: {
    backgroundColor: Colors.softApricot,
    borderRadius: Radius.full,
    paddingHorizontal: 9,
    paddingVertical: 2,
  },
  requiredText: {
    fontFamily: Fonts.bold,
    fontSize: 10,
    color: Colors.burntTangerineDeep,
  },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.warmCocoa,
    borderRadius: Radius.lg,
    backgroundColor: Colors.warmAlabaster,
    padding: 18,
    alignItems: 'center',
    gap: 8,
  },
  uploadTitle: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.espressoBrown,
  },
  uploadSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
    textAlign: 'center',
  },
  uploadBtnsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  uploadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmCocoa,
    borderRadius: Radius.full,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  uploadBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  demoProofBtn: {
    marginTop: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  demoProofText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
    textDecorationLine: 'underline',
  },
  proofPreviewWrap: {
    gap: 10,
  },
  proofPreviewImg: {
    width: '100%',
    height: 190,
    borderRadius: Radius.md,
    backgroundColor: Colors.warmAlabaster,
  },
  proofMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  proofOk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  proofOkText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.mutedSage,
  },
  changeProofText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.brickRed,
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
    gap: 8,
  },
  cardHeaderBorder: {
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.warmSand,
  },
  restoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  cardTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
  },
  linkText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.burntTangerineDeep,
  },
  mapPreviewRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  miniMapBox: {
    width: 96,
    height: 82,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.warmSand,
  },
  addrInfo: {
    flex: 1,
    gap: 3,
  },
  addrTitle: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  coordText: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  etaBadgeText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.mutedSage,
    fontVariant: ['tabular-nums'],
  },
  noteInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.warmAlabaster,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    height: 42,
  },
  noteInput: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  itemRowBorder: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.warmSand,
  },
  itemThumb: {
    width: 54,
    height: 54,
    borderRadius: Radius.md,
    backgroundColor: Colors.softApricot,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  itemPrice: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    color: Colors.warmTaupe,
    fontVariant: ['tabular-nums'],
  },
  itemNote: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.warmCocoa,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.softApricot,
    borderWidth: 1,
    borderColor: Colors.burntTangerine,
    borderRadius: Radius.full,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  stepDecBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIncBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.burntTangerine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepQty: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    color: Colors.espressoBrown,
    minWidth: 14,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  payList: {
    gap: 8,
  },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.warmSand,
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    gap: 10,
  },
  payOptionActive: {
    backgroundColor: Colors.softApricot,
    borderColor: Colors.burntTangerine,
  },
  payLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  payLabel: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.espressoBrown,
  },
  paySub: {
    fontFamily: Fonts.regular,
    fontSize: 11,
    color: Colors.warmTaupe,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.warmSand,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOuterActive: {
    borderColor: Colors.burntTangerine,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.burntTangerine,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryLabel: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.warmTaupe,
  },
  summaryVal: {
    fontFamily: Fonts.semiBold,
    fontSize: 13,
    color: Colors.espressoBrown,
    fontVariant: ['tabular-nums'],
  },
  summaryDivider: {
    height: 1,
    backgroundColor: Colors.warmSand,
    marginVertical: 2,
  },
  totalLabel: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    color: Colors.espressoBrown,
  },
  totalVal: {
    fontFamily: Fonts.bold,
    fontSize: 17,
    color: Colors.burntTangerineDeep,
    fontVariant: ['tabular-nums'],
  },
  bottomBar: {
    backgroundColor: Colors.pureWhite,
    borderTopWidth: 1,
    borderColor: Colors.warmSand,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    gap: 8,
  },
  offlineWarn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.brickRedTint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
  },
  offlineWarnText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 11,
    color: Colors.brickRed,
  },
  ctaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
  },
  ctaText: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    color: Colors.pureWhite,
    fontVariant: ['tabular-nums'],
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
    gap: 10,
  },
  emptyTitle: {
    fontFamily: Fonts.bold,
    fontSize: 18,
    color: Colors.espressoBrown,
  },
  emptySub: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.warmTaupe,
    textAlign: 'center',
  },
  emptyCta: {
    marginTop: 6,
    backgroundColor: Colors.burntTangerine,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: Radius.md,
  },
  emptyCtaText: {
    fontFamily: Fonts.semiBold,
    fontSize: 14,
    color: Colors.pureWhite,
  },
  pickerFooter: {
    backgroundColor: Colors.pureWhite,
    borderTopWidth: 1,
    borderColor: Colors.warmSand,
    padding: Spacing.lg,
    gap: 10,
  },
  pickerCoords: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
