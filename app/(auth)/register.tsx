import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { useAuthStore } from '../../src/store/useAuthStore';

export default function RegisterScreen() {
  const router = useRouter();
  const signUpCustomer = useAuthStore((s) => s.signUpCustomer);
  const loading = useAuthStore((s) => s.loading);

  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [noHp, setNoHp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const handleRegister = async () => {
    if (!nama.trim() || !email.trim() || !noHp.trim() || !password) {
      Alert.alert('Form Belum Lengkap', 'Lengkapi seluruh data pendaftaran pelanggan.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Kata Sandi Terlalu Pendek', 'Kata sandi minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Konfirmasi Tidak Cocok', 'Kata sandi dan konfirmasi harus sama.');
      return;
    }

    const res = await signUpCustomer({ nama, email, noHp, password });
    if (res.error) {
      Alert.alert('Informasi Pendaftaran', res.error);
      return;
    }

    router.replace('/(tabs)');
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Sticky Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={20} color={Colors.espressoBrown} />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Daftar Akun BiteGo</Text>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.body}>
            <Text style={styles.subtitle}>
              Buat akun pelanggan untuk pesan kuliner terdekat sekitar kampus.
            </Text>

            <View style={[styles.card, Shadows.card]}>
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Nama Lengkap</Text>
                <View style={styles.inputWrap}>
                  <User size={19} color={Colors.warmCocoa} />
                  <TextInput
                    style={styles.input}
                    value={nama}
                    onChangeText={setNama}
                    placeholder="Daniel Setiawan"
                    placeholderTextColor={Colors.warmTaupe}
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email</Text>
                <View style={styles.inputWrap}>
                  <Mail size={19} color={Colors.warmCocoa} />
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="daniel@unla.ac.id"
                    placeholderTextColor={Colors.warmTaupe}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Nomor WhatsApp</Text>
                <View style={styles.inputWrap}>
                  <Phone size={19} color={Colors.warmCocoa} />
                  <TextInput
                    style={styles.input}
                    value={noHp}
                    onChangeText={setNoHp}
                    placeholder="0812-3456-7890"
                    placeholderTextColor={Colors.warmTaupe}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Kata Sandi</Text>
                <View style={styles.inputWrap}>
                  <Lock size={19} color={Colors.warmCocoa} />
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Minimal 6 karakter"
                    placeholderTextColor={Colors.warmTaupe}
                    secureTextEntry={!showPw}
                  />
                  <TouchableOpacity onPress={() => setShowPw((v) => !v)} style={styles.eyeBtn}>
                    {showPw ? (
                      <EyeOff size={19} color={Colors.warmCocoa} />
                    ) : (
                      <Eye size={19} color={Colors.warmCocoa} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Konfirmasi Kata Sandi</Text>
                <View style={styles.inputWrap}>
                  <Lock size={19} color={Colors.warmCocoa} />
                  <TextInput
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Ulangi kata sandi"
                    placeholderTextColor={Colors.warmTaupe}
                    secureTextEntry={!showConfirmPw}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirmPw((v) => !v)}
                    style={styles.eyeBtn}
                  >
                    {showConfirmPw ? (
                      <EyeOff size={19} color={Colors.warmCocoa} />
                    ) : (
                      <Eye size={19} color={Colors.warmCocoa} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                activeOpacity={0.9}
                disabled={loading}
                onPress={handleRegister}
                style={[styles.primaryBtn, loading && styles.disabledBtn]}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.pureWhite} />
                ) : (
                  <Text style={styles.primaryBtnText}>Daftar Sekarang</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Sudah punya akun?{' '}
              <Text onPress={() => router.back()} style={styles.footerLink}>
                Masuk
              </Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.warmAlabaster,
  },
  flex: { flex: 1 },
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
    fontSize: 18,
    color: Colors.espressoBrown,
  },
  scroll: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
    gap: 24,
  },
  body: {
    gap: 16,
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.warmTaupe,
  },
  card: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  fieldGroup: { gap: 6 },
  label: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.pureWhite,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    borderRadius: Radius.md,
    paddingHorizontal: 14,
    height: 48,
  },
  input: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.espressoBrown,
    paddingVertical: 0,
  },
  eyeBtn: { padding: 4 },
  primaryBtn: {
    marginTop: 4,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: { opacity: 0.7 },
  primaryBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.pureWhite,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 12,
  },
  footerText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.warmTaupe,
  },
  footerLink: {
    fontFamily: Fonts.semiBold,
    color: Colors.burntTangerineDeep,
  },
});
