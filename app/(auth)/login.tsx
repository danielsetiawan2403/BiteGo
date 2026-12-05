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
import { Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadows, Spacing } from '../../src/constants/theme';
import { BiteGoLogo } from '../../src/components/BiteGoLogo';
import { useAuthStore } from '../../src/store/useAuthStore';

export default function LoginScreen() {
  const router = useRouter();
  const signIn = useAuthStore((s) => s.signIn);
  const loading = useAuthStore((s) => s.loading);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Form Belum Lengkap', 'Masukkan email dan kata sandi Anda.');
      return;
    }

    const res = await signIn(email, password);
    if (res.error) {
      Alert.alert('Gagal Masuk', res.error);
      return;
    }

    if (res.profile?.role === 'admin') {
      router.replace('/(admin)/stats');
    } else {
      router.replace('/(tabs)');
    }
  };

  const fillDemoCustomer = () => {
    setEmail('daniel@unla.ac.id');
    setPassword('BiteGoUser123!');
  };

  const fillDemoAdmin = () => {
    setEmail('admin@bitego.id');
    setPassword('BiteGoAdmin123!');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Brand Header */}
          <View style={styles.header}>
            <BiteGoLogo size={40} boxed />
            <View style={styles.brandTextWrap}>
              <Text style={styles.brandTitle}>
                <Text style={{ color: Colors.espressoBrown }}>Bite</Text>
                <Text style={{ color: Colors.burntTangerine }}>Go</Text>
              </Text>
              <Text style={styles.tagline}>Kuliner Terdekat, Dipandu Peta.</Text>
            </View>
          </View>

          {/* Elevated Login Card */}
          <View style={styles.formSection}>
            <View style={[styles.card, Shadows.card]}>
              {/* Email */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email</Text>
                <View style={styles.inputWrap}>
                  <Mail size={19} color={Colors.warmCocoa} />
                  <TextInput
                    style={styles.input}
                    value={email}
                    onChangeText={setEmail}
                    placeholder="nama@unla.ac.id"
                    placeholderTextColor={Colors.warmTaupe}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    autoComplete="email"
                  />
                </View>
              </View>

              {/* Password */}
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Kata Sandi</Text>
                <View style={styles.inputWrap}>
                  <Lock size={19} color={Colors.warmCocoa} />
                  <TextInput
                    style={styles.input}
                    value={password}
                    onChangeText={setPassword}
                    placeholder="Masukkan kata sandi"
                    placeholderTextColor={Colors.warmTaupe}
                    secureTextEntry={!showPassword}
                    autoComplete="password"
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword((prev) => !prev)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={styles.eyeBtn}
                  >
                    {showPassword ? (
                      <EyeOff size={19} color={Colors.warmCocoa} />
                    ) : (
                      <Eye size={19} color={Colors.warmCocoa} />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {/* CTA */}
              <TouchableOpacity
                activeOpacity={0.9}
                disabled={loading}
                onPress={handleLogin}
                style={[styles.primaryBtn, loading && styles.disabledBtn]}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.pureWhite} />
                ) : (
                  <Text style={styles.primaryBtnText}>Masuk</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Quick Demo Autofill */}
            <View style={styles.demoWrap}>
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Isi cepat akun demo</Text>
                <View style={styles.dividerLine} />
              </View>

              <View style={styles.demoRow}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={fillDemoCustomer}
                  style={styles.demoPill}
                >
                  <User size={15} color={Colors.warmCocoa} />
                  <Text style={styles.demoPillText}>Pelanggan</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={fillDemoAdmin}
                  style={styles.demoPill}
                >
                  <ShieldCheck size={15} color={Colors.warmCocoa} />
                  <Text style={styles.demoPillText}>Admin</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Footer Link */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Belum punya akun?{' '}
              <Text
                onPress={() => router.push('/(auth)/register')}
                style={styles.footerLink}
              >
                Daftar Pelanggan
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
  scroll: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: 32,
    gap: 28,
  },
  header: {
    paddingTop: 18,
    alignItems: 'center',
    gap: 12,
  },
  brandTextWrap: {
    alignItems: 'center',
    gap: 4,
  },
  brandTitle: {
    fontFamily: Fonts.bold,
    fontSize: 30,
    letterSpacing: -0.4,
  },
  tagline: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    color: Colors.warmTaupe,
  },
  formSection: {
    gap: 22,
  },
  card: {
    backgroundColor: Colors.pureWhite,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.warmSand,
    padding: Spacing.xl,
    gap: Spacing.lg,
  },
  fieldGroup: {
    gap: 6,
  },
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
  eyeBtn: {
    padding: 4,
  },
  primaryBtn: {
    marginTop: 4,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.burntTangerine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: {
    opacity: 0.7,
  },
  primaryBtnText: {
    fontFamily: Fonts.semiBold,
    fontSize: 15,
    color: Colors.pureWhite,
  },
  demoWrap: {
    alignItems: 'center',
    gap: 12,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.warmSand,
  },
  dividerText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.warmTaupe,
  },
  demoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  demoPill: {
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
  demoPillText: {
    fontFamily: Fonts.semiBold,
    fontSize: 12,
    color: Colors.espressoBrown,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 8,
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
