import type { BaliRegency } from './simulatorData';

export const BALI_DISTRICTS_BY_REGENCY: Record<BaliRegency, string[]> = {
  Denpasar: ['Denpasar Selatan', 'Denpasar Timur', 'Denpasar Barat', 'Denpasar Utara'],
  Badung: ['Kuta', 'Kuta Selatan', 'Kuta Utara', 'Mengwi', 'Abiansemal', 'Petang'],
  Gianyar: ['Ubud', 'Sukawati', 'Blahbatuh', 'Gianyar', 'Tampaksiring', 'Tegallalang', 'Payangan'],
  Tabanan: [
    'Tabanan',
    'Kediri',
    'Kerambitan',
    'Marga',
    'Selemadeg',
    'Selemadeg Barat',
    'Selemadeg Timur',
    'Baturiti',
    'Penebel',
    'Pupuan',
  ],
  Bangli: ['Bangli', 'Susut', 'Tembuku', 'Kintamani'],
  Klungkung: ['Klungkung', 'Banjarangkan', 'Dawan', 'Nusa Penida'],
  Karangasem: ['Karangasem', 'Abang', 'Bebandem', 'Manggis', 'Rendang', 'Selat', 'Kubu', 'Sidemen'],
  Buleleng: [
    'Buleleng',
    'Sukasada',
    'Banjar',
    'Seririt',
    'Busungbiu',
    'Kubutambahan',
    'Tejakula',
    'Gerokgak',
    'Sawan',
  ],
  Jembrana: ['Negara', 'Mendoyo', 'Pekutatan', 'Melaya', 'Jembrana'],
};

export function normalizeIndonesianPhone(raw: string): {
  formatted: string;
  e164: string;
  isValid: boolean;
  error: string | null;
} {
  const digits = raw.replace(/\D/g, '');
  if (!digits) {
    return { formatted: '', e164: '', isValid: false, error: 'Nomor WhatsApp wajib diisi.' };
  }

  let national = digits;
  if (digits.startsWith('62')) {
    national = digits.slice(2);
  } else if (digits.startsWith('0')) {
    national = digits.slice(1);
  }

  // Nomor seluler Indonesia umumnya diawali '8' dengan panjang 9–13 digit setelah +62
  if (!national.startsWith('8')) {
    return {
      formatted: `+62 ${national}`,
      e164: `+62${national}`,
      isValid: false,
      error: 'Gunakan nomor seluler Indonesia yang aktif (diawali 08 atau +628).',
    };
  }

  if (national.length < 9 || national.length > 12) {
    return {
      formatted: `+62 ${national}`,
      e164: `+62${national}`,
      isValid: false,
      error: 'Panjang nomor WhatsApp harus 10–13 digit (contoh: 081234567890).',
    };
  }

  const grouped = national.replace(/(\d{3})(\d{4})(\d+)/, '$1-$2-$3');
  return {
    formatted: `+62 ${grouped}`,
    e164: `+62${national}`,
    isValid: true,
    error: null,
  };
}

export interface AuthCodeArtifact {
  id:
    | 'phoneValidator'
    | 'formInput'
    | 'splashOnboarding'
    | 'loginScreen'
    | 'registerScreen'
    | 'authRbacService'
    | 'profileScreen';
  filename: string;
  path: string;
  language: 'ts' | 'tsx';
  summary: string;
  code: string;
}

export const AUTH_CODE_ARTIFACTS: AuthCodeArtifact[] = [
  {
    id: 'phoneValidator',
    filename: 'phoneBaliValidator.ts',
    path: 'src/utils/phoneBaliValidator.ts',
    language: 'ts',
    summary:
      'Validator otomatis format nomor WhatsApp Indonesia (+62 / 08xx ke standar E.164) serta daftar lengkap 9 Kabupaten/Kota beserta seluruh Kecamatan resmi di Provinsi Bali.',
    code: `import type { BaliRegency } from '../types/database';

export const BALI_DISTRICTS: Record<BaliRegency, string[]> = {
  Denpasar: ['Denpasar Selatan', 'Denpasar Timur', 'Denpasar Barat', 'Denpasar Utara'],
  Badung: ['Kuta', 'Kuta Selatan', 'Kuta Utara', 'Mengwi', 'Abiansemal', 'Petang'],
  Gianyar: ['Ubud', 'Sukawati', 'Blahbatuh', 'Gianyar', 'Tampaksiring', 'Tegallalang', 'Payangan'],
  Tabanan: [
    'Tabanan',
    'Kediri',
    'Kerambitan',
    'Marga',
    'Selemadeg',
    'Selemadeg Barat',
    'Selemadeg Timur',
    'Baturiti',
    'Penebel',
    'Pupuan',
  ],
  Bangli: ['Bangli', 'Susut', 'Tembuku', 'Kintamani'],
  Klungkung: ['Klungkung', 'Banjarangkan', 'Dawan', 'Nusa Penida'],
  Karangasem: ['Karangasem', 'Abang', 'Bebandem', 'Manggis', 'Rendang', 'Selat', 'Kubu', 'Sidemen'],
  Buleleng: [
    'Buleleng',
    'Sukasada',
    'Banjar',
    'Seririt',
    'Busungbiu',
    'Kubutambahan',
    'Tejakula',
    'Gerokgak',
    'Sawan',
  ],
  Jembrana: ['Negara', 'Mendoyo', 'Pekutatan', 'Melaya', 'Jembrana'],
};

export interface PhoneValidationResult {
  e164: string;        // Contoh: '+6281234567890'
  display: string;     // Contoh: '+62 812-3456-7890'
  isValid: boolean;
  errorMessage: string | null;
}

export function validateIndonesianPhone(input: string): PhoneValidationResult {
  const digitsOnly = input.replace(/\\D/g, '');

  if (!digitsOnly) {
    return {
      e164: '',
      display: '',
      isValid: false,
      errorMessage: 'Nomor WhatsApp wajib diisi.',
    };
  }

  let national = digitsOnly;
  if (digitsOnly.startsWith('62')) {
    national = digitsOnly.slice(2);
  } else if (digitsOnly.startsWith('0')) {
    national = digitsOnly.slice(1);
  }

  if (!national.startsWith('8')) {
    return {
      e164: \`+62\${national}\`,
      display: \`+62 \${national}\`,
      isValid: false,
      errorMessage: 'Nomor harus diawali 08 atau +628.',
    };
  }

  if (national.length < 9 || national.length > 12) {
    return {
      e164: \`+62\${national}\`,
      display: \`+62 \${national}\`,
      isValid: false,
      errorMessage: 'Panjang nomor harus 10–13 digit aktif.',
    };
  }

  const formatted = national.replace(/(\\d{3})(\\d{4})(\\d+)/, '$1-$2-$3');
  return {
    e164: \`+62\${national}\`,
    display: \`+62 \${formatted}\`,
    isValid: true,
    errorMessage: null,
  };
}`,
  },
  {
    id: 'formInput',
    filename: 'FormInput.tsx',
    path: 'src/components/common/FormInput.tsx',
    language: 'tsx',
    summary:
      'Komponen input modern & responsif (TextInput dengan prefix +62, toggle kata sandi, dan BaliDropdownPicker berbasis Modal Bottom Sheet dengan target sentuh >= 48px).',
    code: `import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  type TextInputProps,
} from 'react-native';
import { Eye, EyeOff, ChevronDown, Check, X } from 'lucide-react-native';
import { BALI_THEME } from '../../constants/theme';

interface FormInputProps extends TextInputProps {
  label: string;
  error?: string | null;
  helperText?: string;
  prefixText?: string;
  isPassword?: boolean;
  rightIcon?: React.ReactNode;
}

export function FormInput({
  label,
  error,
  helperText,
  prefixText,
  isPassword = false,
  rightIcon,
  ...rest
}: FormInputProps) {
  const [focused, setFocused] = useState(false);
  const [secureVisible, setSecureVisible] = useState(false);

  const borderClass = error
    ? 'border-red-500 bg-red-50/40'
    : focused
    ? 'border-navy-900 bg-white'
    : 'border-slate-200 bg-slate-50';

  return (
    <View className="mb-4 w-full">
      <Text className="mb-1.5 text-xs font-sans-semibold text-navy-900">
        {label}
      </Text>

      <View
        className={\`min-h-[50px] flex-row items-center rounded-xl border px-3.5 \${borderClass}\`}
      >
        {prefixText ? (
          <View className="mr-2.5 border-r border-slate-200 pr-2.5">
            <Text className="text-sm font-sans-semibold text-navy-900">
              {prefixText}
            </Text>
          </View>
        ) : null}

        <TextInput
          className="flex-1 py-3 text-sm font-sans text-navy-900"
          placeholderTextColor="#94A3B8"
          secureTextEntry={isPassword && !secureVisible}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...rest}
        />

        {isPassword ? (
          <TouchableOpacity
            onPress={() => setSecureVisible((prev) => !prev)}
            className="min-h-[44px] min-w-[44px] items-center justify-center"
            accessibilityLabel="Tampilkan atau sembunyikan kata sandi"
          >
            {secureVisible ? (
              <EyeOff size={18} color={BALI_THEME.colors.textMuted} />
            ) : (
              <Eye size={18} color={BALI_THEME.colors.textMuted} />
            )}
          </TouchableOpacity>
        ) : (
          rightIcon
        )}
      </View>

      {error ? (
        <Text className="mt-1 text-xs font-sans text-red-600">{error}</Text>
      ) : helperText ? (
        <Text className="mt-1 text-xs font-sans text-slate-500">{helperText}</Text>
      ) : null}
    </View>
  );
}

interface BaliDropdownProps {
  label: string;
  placeholder: string;
  value: string;
  options: string[];
  disabled?: boolean;
  error?: string | null;
  onSelect: (value: string) => void;
}

export function BaliDropdownPicker({
  label,
  placeholder,
  value,
  options,
  disabled = false,
  error,
  onSelect,
}: BaliDropdownProps) {
  const [open, setOpen] = useState(false);

  return (
    <View className="mb-4 w-full">
      <Text className="mb-1.5 text-xs font-sans-semibold text-navy-900">
        {label}
      </Text>

      <TouchableOpacity
        disabled={disabled}
        onPress={() => setOpen(true)}
        activeOpacity={0.75}
        className={\`min-h-[50px] flex-row items-center justify-between rounded-xl border px-3.5 \${
          disabled
            ? 'border-slate-200 bg-slate-100 opacity-60'
            : error
            ? 'border-red-500 bg-red-50/40'
            : 'border-slate-200 bg-slate-50'
        }\`}
      >
        <Text
          className={\`text-sm font-sans \${
            value ? 'text-navy-900' : 'text-slate-400'
          }\`}
        >
          {value || placeholder}
        </Text>
        <ChevronDown size={18} color={BALI_THEME.colors.textMuted} />
      </TouchableOpacity>

      {error ? <Text className="mt-1 text-xs text-red-600">{error}</Text> : null}

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View className="flex-1 justify-end bg-black/50">
          <View className="max-h-[70%] rounded-t-3xl bg-white px-5 pb-8 pt-4">
            <View className="mb-4 flex-row items-center justify-between border-b border-slate-100 pb-3">
              <Text className="text-base font-sans-bold text-navy-900">{label}</Text>
              <TouchableOpacity
                onPress={() => setOpen(false)}
                className="min-h-[44px] min-w-[44px] items-center justify-center"
              >
                <X size={20} color={BALI_THEME.colors.navyPrimary} />
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item}
              renderItem={({ item }) => {
                const selected = item === value;
                return (
                  <TouchableOpacity
                    onPress={() => {
                      onSelect(item);
                      setOpen(false);
                    }}
                    className="min-h-[48px] flex-row items-center justify-between border-b border-slate-100 py-3"
                  >
                    <Text
                      className={\`text-sm \${
                        selected
                          ? 'font-sans-bold text-navy-900'
                          : 'font-sans text-slate-700'
                      }\`}
                    >
                      {item}
                    </Text>
                    {selected ? <Check size={18} color={BALI_THEME.colors.amberHover} /> : null}
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}`,
  },
  {
    id: 'splashOnboarding',
    filename: 'OnboardingScreen.tsx',
    path: 'src/screens/auth/OnboardingScreen.tsx',
    language: 'tsx',
    summary:
      'Splash Screen otomatis & Onboarding 3 slide interaktif (FlatList horizontal paging) yang menyoroti Tukang Terverifikasi, Transparansi RAB, dan Garansi Pengerjaan seluruh Bali.',
    code: `import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Dimensions,
  type ViewToken,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ShieldCheck, FileSpreadsheet, Award, ArrowRight } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BALI_THEME } from '../../constants/theme';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: 'verified',
    eyebrow: '01 · Mitra Terkurasi',
    title: 'Tukang & Mandor Terverifikasi di Bali',
    description:
      'Setiap mitra tukang melalui verifikasi KTP, keahlian konstruksi tropis & ukiran Paras Bali, serta dipantau langsung oleh tim admin pusat.',
    Icon: ShieldCheck,
  },
  {
    id: 'rab',
    eyebrow: '02 · Rincian Jelas',
    title: 'Transparansi RAB Sebelum Pekerjaan Dimulai',
    description:
      'Admin menyusun Rencana Anggaran Biaya terperinci (material, upah, dan termin) yang bisa Anda periksa dan setujui langsung dari aplikasi.',
    Icon: FileSpreadsheet,
  },
  {
    id: 'warranty',
    eyebrow: '03 · Jangkauan 9 Wilayah',
    title: 'Garansi Pengerjaan di Seluruh Provinsi Bali',
    description:
      'Melayani Denpasar, Badung, Gianyar, Tabanan hingga Buleleng & Jembrana dengan garansi pemeliharaan pasca-serah terima.',
    Icon: Award,
  },
];

export function SplashBrandingScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-navy-900 px-8">
      <View className="h-16 w-16 items-center justify-center rounded-2xl bg-amber-500">
        <ShieldCheck size={32} color="#0F172A" />
      </View>
      <Text className="mt-5 text-2xl font-sans-bold tracking-tight text-white">
        Bali Konstruksi
      </Text>
      <Text className="mt-1.5 text-center text-xs font-sans text-slate-300">
        Layanan Bangun & Renovasi Terintegrasi Provinsi Bali
      </Text>
    </View>
  );
}

export default function OnboardingScreen({
  navigation,
}: NativeStackScreenProps<any, 'Onboarding'>) {
  const flatListRef = useRef<FlatList>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems[0]?.index != null) {
        setActiveIndex(viewableItems[0].index);
      }
    }
  ).current;

  const handleNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: activeIndex + 1, animated: true });
    } else {
      navigation.replace('Login');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-6 pt-3">
        <Text className="text-base font-sans-bold text-navy-900">Bali Konstruksi</Text>
        <TouchableOpacity
          onPress={() => navigation.replace('Login')}
          className="min-h-[44px] justify-center px-2"
        >
          <Text className="text-xs font-sans-semibold text-slate-500">Lewati</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 50 }}
        renderItem={({ item }) => {
          const IconComponent = item.Icon;
          return (
            <View style={{ width }} className="flex-1 justify-center px-6">
              <View className="mb-8 rounded-3xl border border-paras-200 bg-paras-100 p-8 items-center">
                <View className="h-20 w-20 items-center justify-center rounded-2xl bg-navy-900">
                  <IconComponent size={36} color={BALI_THEME.colors.amberPrimary} />
                </View>
              </View>
              <Text className="text-xs font-sans-semibold text-amber-700">
                {item.eyebrow}
              </Text>
              <Text className="mt-2 text-2xl font-sans-bold leading-snug text-navy-900">
                {item.title}
              </Text>
              <Text className="mt-3 text-sm font-sans leading-relaxed text-slate-600">
                {item.description}
              </Text>
            </View>
          );
        }}
      />

      <View className="flex-row items-center justify-between px-6 pb-8 pt-4">
        <View className="flex-row items-center gap-2">
          {SLIDES.map((slide, idx) => (
            <View
              key={slide.id}
              className={\`h-2 rounded-full \${
                idx === activeIndex ? 'w-7 bg-amber-500' : 'w-2 bg-slate-200'
              }\`}
            />
          ))}
        </View>

        <TouchableOpacity
          onPress={handleNext}
          className="min-h-[48px] flex-row items-center gap-2 rounded-xl bg-navy-900 px-5"
        >
          <Text className="text-sm font-sans-semibold text-white">
            {activeIndex === SLIDES.length - 1 ? 'Mulai Sekarang' : 'Lanjut'}
          </Text>
          <ArrowRight size={16} color="#F59E0B" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}`,
  },
  {
    id: 'authRbacService',
    filename: 'authRbacService.ts',
    path: 'src/services/authRbacService.ts',
    language: 'ts',
    summary:
      'Layanan Autentikasi Supabase (WhatsApp OTP & Email/Password) dan RBAC Auto-Router yang membaca role dari public.users (customer, admin, tukang) untuk mengarahkan dashboard.',
    code: `import { supabase } from './supabase';
import type { BaliRegency, UserProfile, UserRole } from '../types/database';
import { validateIndonesianPhone } from '../utils/phoneBaliValidator';

export type RbacDashboardRoute = 'CustomerRoot' | 'AdminRoot' | 'TukangRoot';

export function mapRoleToDashboard(role: UserRole): RbacDashboardRoute {
  switch (role) {
    case 'admin':
      return 'AdminRoot';
    case 'tukang':
      return 'TukangRoot';
    case 'customer':
    default:
      return 'CustomerRoot';
  }
}

export async function fetchUserProfileAndRoute(userId: string): Promise<{
  profile: UserProfile;
  targetRoute: RbacDashboardRoute;
}> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) {
    throw new Error('Profil pengguna tidak ditemukan di database.');
  }

  const profile = data as UserProfile;
  return {
    profile,
    targetRoute: mapRoleToDashboard(profile.role),
  };
}

/**
 * 1. Kirim OTP ke Nomor WhatsApp Indonesia (+62) via Supabase Phone/WhatsApp Provider
 */
export async function requestWhatsAppOtp(rawPhone: string) {
  const validated = validateIndonesianPhone(rawPhone);
  if (!validated.isValid) {
    throw new Error(validated.errorMessage ?? 'Nomor WhatsApp tidak valid.');
  }

  const { error } = await supabase.auth.signInWithOtp({
    phone: validated.e164,
    options: {
      channel: 'whatsapp', // Memerlukan Twilio WhatsApp / WhatsApp provider aktif di Supabase
    },
  });

  if (error) throw error;
  return validated.e164;
}

/**
 * 2. Verifikasi 6-digit OTP WhatsApp lalu deteksi Role RBAC otomatis
 */
export async function verifyWhatsAppOtpAndRoute(e164Phone: string, token: string) {
  const { data, error } = await supabase.auth.verifyOtp({
    phone: e164Phone,
    token: token.trim(),
    type: 'sms',
  });

  if (error || !data.user) {
    throw new Error(error?.message ?? 'Kode OTP salah atau kedaluwarsa.');
  }

  return fetchUserProfileAndRoute(data.user.id);
}

/**
 * 3. Login Email & Password + Deteksi Role RBAC otomatis
 */
export async function signInWithEmailAndRoute(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message ?? 'Email atau kata sandi tidak sesuai.');
  }

  return fetchUserProfileAndRoute(data.user.id);
}

/**
 * 4. Registrasi Customer Baru dengan alamat lengkap di Provinsi Bali
 */
export async function registerCustomerAccount(payload: {
  fullName: string;
  rawPhone: string;
  email: string;
  password: string;
  regency: BaliRegency;
  district: string;
  addressDetail: string;
}) {
  const phoneCheck = validateIndonesianPhone(payload.rawPhone);
  if (!phoneCheck.isValid) {
    throw new Error(phoneCheck.errorMessage ?? 'Format nomor WhatsApp tidak valid.');
  }

  const { data: authData, error: signUpError } = await supabase.auth.signUp({
    email: payload.email.trim().toLowerCase(),
    password: payload.password,
    phone: phoneCheck.e164,
    options: {
      data: {
        full_name: payload.fullName.trim(),
        role: 'customer',
      },
    },
  });

  if (signUpError || !authData.user) {
    throw new Error(signUpError?.message ?? 'Gagal mendaftarkan akun.');
  }

  const fullBaliAddress = \`Kec. \${payload.district}, Kab./Kota \${payload.regency}, Bali — \${payload.addressDetail.trim()}\`;

  const { error: profileError } = await supabase.from('users').insert({
    id: authData.user.id,
    full_name: payload.fullName.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: phoneCheck.e164,
    role: 'customer',
    regency: payload.regency,
    address: fullBaliAddress,
  });

  if (profileError) throw profileError;
  return fetchUserProfileAndRoute(authData.user.id);
}`,
  },
  {
    id: 'loginScreen',
    filename: 'LoginScreen.tsx',
    path: 'src/screens/auth/LoginScreen.tsx',
    language: 'tsx',
    summary:
      'Layar Masuk dual-mode: WhatsApp OTP (+62 auto-validasi) dan Email/Password, terhubung langsung ke RBAC auto-routing setelah autentikasi berhasil.',
    code: `import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormInput } from '../../components/common/FormInput';
import { validateIndonesianPhone } from '../../utils/phoneBaliValidator';
import {
  requestWhatsAppOtp,
  verifyWhatsAppOtpAndRoute,
  signInWithEmailAndRoute,
} from '../../services/authRbacService';

type LoginMethod = 'whatsapp' | 'email';

export default function LoginScreen({
  navigation,
}: NativeStackScreenProps<any, 'Login'>) {
  const [method, setMethod] = useState<LoginMethod>('whatsapp');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const phoneStatus = phoneInput ? validateIndonesianPhone(phoneInput) : null;

  const handleSendOtp = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const e164 = await requestWhatsAppOtp(phoneInput);
      setOtpSentTo(e164);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpSentTo) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const { targetRoute } = await verifyWhatsAppOtpAndRoute(otpSentTo, otpCode);
      navigation.reset({ index: 0, routes: [{ name: targetRoute }] });
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async () => {
    setErrorMsg(null);
    setLoading(true);
    try {
      const { targetRoute } = await signInWithEmailAndRoute(email, password);
      navigation.reset({ index: 0, routes: [{ name: targetRoute }] });
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView contentContainerClassName="flex-grow px-6 py-8">
          <View className="mb-8">
            <Text className="text-xs font-sans-semibold text-amber-700">
              Bali Konstruksi · Akses Terpadu
            </Text>
            <Text className="mt-1.5 text-2xl font-sans-bold text-navy-900">
              Masuk ke Akun Anda
            </Text>
            <Text className="mt-1 text-sm font-sans text-slate-600">
              Sistem otomatis mengarahkan ke dashboard Customer, Admin, atau Mitra Tukang.
            </Text>
          </View>

          {/* Segmented Control Metode Masuk */}
          <View className="mb-6 flex-row rounded-xl bg-slate-100 p-1">
            <TouchableOpacity
              onPress={() => {
                setMethod('whatsapp');
                setErrorMsg(null);
              }}
              className={\`min-h-[44px] flex-1 items-center justify-center rounded-lg \${
                method === 'whatsapp' ? 'bg-white' : ''
              }\`}
            >
              <Text
                className={\`text-xs font-sans-semibold \${
                  method === 'whatsapp' ? 'text-navy-900' : 'text-slate-500'
                }\`}
              >
                WhatsApp OTP
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setMethod('email');
                setErrorMsg(null);
              }}
              className={\`min-h-[44px] flex-1 items-center justify-center rounded-lg \${
                method === 'email' ? 'bg-white' : ''
              }\`}
            >
              <Text
                className={\`text-xs font-sans-semibold \${
                  method === 'email' ? 'text-navy-900' : 'text-slate-500'
                }\`}
              >
                Email & Kata Sandi
              </Text>
            </TouchableOpacity>
          </View>

          {errorMsg ? (
            <View className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
              <Text className="text-xs font-sans text-red-700">{errorMsg}</Text>
            </View>
          ) : null}

          {method === 'whatsapp' ? (
            <View>
              <FormInput
                label="Nomor WhatsApp"
                prefixText="+62"
                placeholder="812 3456 7890"
                keyboardType="phone-pad"
                value={phoneInput}
                onChangeText={setPhoneInput}
                error={phoneStatus && !phoneStatus.isValid ? phoneStatus.errorMessage : null}
                helperText={
                  phoneStatus?.isValid
                    ? \`Format tervalidasi: \${phoneStatus.display}\`
                    : 'Masukkan nomor aktif mulai dari 8xx atau 08xx'
                }
              />

              {otpSentTo ? (
                <>
                  <FormInput
                    label="Kode OTP (6 Digit dari WhatsApp)"
                    placeholder="Masukkan 6 digit OTP"
                    keyboardType="number-pad"
                    maxLength={6}
                    value={otpCode}
                    onChangeText={setOtpCode}
                  />
                  <TouchableOpacity
                    disabled={loading || otpCode.length < 6}
                    onPress={handleVerifyOtp}
                    className="mt-2 min-h-[50px] items-center justify-center rounded-xl bg-navy-900"
                  >
                    {loading ? (
                      <ActivityIndicator color="#F59E0B" />
                    ) : (
                      <Text className="text-sm font-sans-semibold text-white">
                        Verifikasi OTP & Masuk
                      </Text>
                    )}
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  disabled={loading || !phoneStatus?.isValid}
                  onPress={handleSendOtp}
                  className={\`mt-2 min-h-[50px] items-center justify-center rounded-xl \${
                    phoneStatus?.isValid ? 'bg-amber-500' : 'bg-slate-200'
                  }\`}
                >
                  {loading ? (
                    <ActivityIndicator color="#0F172A" />
                  ) : (
                    <Text className="text-sm font-sans-bold text-navy-900">
                      Kirim Kode OTP WhatsApp
                    </Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View>
              <FormInput
                label="Alamat Email"
                placeholder="nama@email.com"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
              <FormInput
                label="Kata Sandi"
                placeholder="Minimal 6 karakter"
                isPassword
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                disabled={loading || !email || password.length < 6}
                onPress={handleEmailLogin}
                className="mt-2 min-h-[50px] items-center justify-center rounded-xl bg-navy-900"
              >
                {loading ? (
                  <ActivityIndicator color="#F59E0B" />
                ) : (
                  <Text className="text-sm font-sans-semibold text-white">
                    Masuk dengan Email
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          <View className="mt-8 flex-row items-center justify-center gap-1.5">
            <Text className="text-xs font-sans text-slate-600">
              Belum memiliki akun Bali Konstruksi?
            </Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('Register')}
              className="min-h-[44px] justify-center"
            >
              <Text className="text-xs font-sans-bold text-amber-700">
                Daftar Sekarang
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}`,
  },
  {
    id: 'registerScreen',
    filename: 'RegisterScreen.tsx',
    path: 'src/screens/auth/RegisterScreen.tsx',
    language: 'tsx',
    summary:
      'Form Registrasi Customer lengkap: Nama Lengkap, Nomor WhatsApp (+62 auto-validasi), cascading dropdown Kabupaten/Kota -> Kecamatan di Bali, dan Alamat Detail proyek/domisili.',
    code: `import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { FormInput, BaliDropdownPicker } from '../../components/common/FormInput';
import {
  BALI_DISTRICTS,
  validateIndonesianPhone,
} from '../../utils/phoneBaliValidator';
import { registerCustomerAccount } from '../../services/authRbacService';
import type { BaliRegency } from '../../types/database';

const REGENCY_LIST = Object.keys(BALI_DISTRICTS) as BaliRegency[];

export default function RegisterScreen({
  navigation,
}: NativeStackScreenProps<any, 'Register'>) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [regency, setRegency] = useState<BaliRegency | ''>('');
  const [district, setDistrict] = useState('');
  const [addressDetail, setAddressDetail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const phoneCheck = phone ? validateIndonesianPhone(phone) : null;
  const districtOptions = regency ? BALI_DISTRICTS[regency] : [];

  const isFormComplete =
    fullName.trim().length >= 3 &&
    Boolean(phoneCheck?.isValid) &&
    email.includes('@') &&
    password.length >= 6 &&
    Boolean(regency) &&
    Boolean(district) &&
    addressDetail.trim().length >= 8;

  const handleRegister = async () => {
    if (!regency || !isFormComplete) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      const { targetRoute } = await registerCustomerAccount({
        fullName,
        rawPhone: phone,
        email,
        password,
        regency,
        district,
        addressDetail,
      });
      navigation.reset({ index: 0, routes: [{ name: targetRoute }] });
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="px-6 py-6">
        <Text className="text-xs font-sans-semibold text-amber-700">
          Registrasi Pelanggan · Wilayah Bali
        </Text>
        <Text className="mt-1 text-2xl font-sans-bold text-navy-900">
          Buat Akun Bali Konstruksi
        </Text>
        <Text className="mt-1 mb-6 text-sm font-sans text-slate-600">
          Alamat lokasi Anda membantu Admin menjadwalkan tim survei dan mandor terdekat.
        </Text>

        {errorMsg ? (
          <View className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <Text className="text-xs text-red-700">{errorMsg}</Text>
          </View>
        ) : null}

        <FormInput
          label="Nama Lengkap"
          placeholder="Contoh: Ni Luh Putu Sari"
          value={fullName}
          onChangeText={setFullName}
        />

        <FormInput
          label="Nomor WhatsApp Aktif"
          prefixText="+62"
          placeholder="812 3456 7890"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={setPhone}
          error={phoneCheck && !phoneCheck.isValid ? phoneCheck.errorMessage : null}
          helperText={
            phoneCheck?.isValid ? \`Tervalidasi: \${phoneCheck.display}\` : undefined
          }
        />

        <FormInput
          label="Email"
          placeholder="nama@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email}
          onChangeText={setEmail}
        />

        <FormInput
          label="Kata Sandi"
          placeholder="Minimal 6 karakter"
          isPassword
          value={password}
          onChangeText={setPassword}
        />

        <BaliDropdownPicker
          label="Kabupaten / Kota di Bali"
          placeholder="Pilih Kabupaten / Kota"
          value={regency}
          options={REGENCY_LIST}
          onSelect={(val) => {
            setRegency(val as BaliRegency);
            setDistrict('');
          }}
        />

        <BaliDropdownPicker
          label="Kecamatan"
          placeholder={
            regency ? 'Pilih Kecamatan' : 'Pilih Kabupaten / Kota terlebih dahulu'
          }
          value={district}
          options={districtOptions}
          disabled={!regency}
          onSelect={setDistrict}
        />

        <FormInput
          label="Alamat Lengkap (Jalan / Banjar / No. Rumah)"
          placeholder="Contoh: Jl. Raya Sanggingan No. 18, Banjar Lungsiakan"
          multiline
          numberOfLines={3}
          value={addressDetail}
          onChangeText={setAddressDetail}
        />

        <TouchableOpacity
          disabled={!isFormComplete || loading}
          onPress={handleRegister}
          className={\`mt-3 min-h-[52px] items-center justify-center rounded-xl \${
            isFormComplete ? 'bg-navy-900' : 'bg-slate-200'
          }\`}
        >
          {loading ? (
            <ActivityIndicator color="#F59E0B" />
          ) : (
            <Text
              className={\`text-sm font-sans-semibold \${
                isFormComplete ? 'text-white' : 'text-slate-400'
              }\`}
            >
              Daftar & Masuk ke Aplikasi
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}`,
  },
  {
    id: 'profileScreen',
    filename: 'ProfileScreen.tsx',
    path: 'src/screens/common/ProfileScreen.tsx',
    language: 'tsx',
    summary:
      'Halaman Profil Pengguna lintas peran (Customer, Admin, Tukang) dengan tampilan wilayah tugas Bali, validasi WhatsApp, dan tombol Keluar Aman.',
    code: `import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapPin, Phone, Shield, LogOut } from 'lucide-react-native';
import { supabase } from '../../services/supabase';
import type { UserProfile } from '../../types/database';
import { BALI_THEME } from '../../constants/theme';

const ROLE_LABELS = {
  customer: 'Pelanggan / Pemilik Properti',
  admin: 'Admin Pusat & Verifikator RAB',
  tukang: 'Mitra Mandor / Tukang Bali',
} as const;

export default function ProfileScreen() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProfile() {
      const { data: auth } = await supabase.auth.getUser();
      if (auth.user) {
        const { data } = await supabase
          .from('users')
          .select('*')
          .eq('id', auth.user.id)
          .single();
        setProfile(data as UserProfile);
      }
      setLoading(false);
    }
    loadProfile();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator color={BALI_THEME.colors.navyPrimary} />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="px-6 py-6">
        <View className="rounded-2xl bg-navy-900 p-5">
          <Text className="text-xs font-sans-semibold text-amber-400">
            {profile ? ROLE_LABELS[profile.role] : 'Pengguna'}
          </Text>
          <Text className="mt-1 text-xl font-sans-bold text-white">
            {profile?.full_name ?? 'Pengguna Bali Konstruksi'}
          </Text>
          <Text className="mt-0.5 text-xs font-sans text-slate-300">
            {profile?.email}
          </Text>
        </View>

        <View className="mt-6 rounded-2xl border border-slate-200 bg-white p-4">
          <View className="flex-row items-center gap-3 border-b border-slate-100 pb-3.5">
            <Phone size={18} color={BALI_THEME.colors.navyPrimary} />
            <View className="flex-1">
              <Text className="text-xs text-slate-500">WhatsApp Terverifikasi</Text>
              <Text className="text-sm font-sans-semibold text-navy-900">
                {profile?.phone}
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-3 border-b border-slate-100 py-3.5">
            <MapPin size={18} color={BALI_THEME.colors.navyPrimary} />
            <View className="flex-1">
              <Text className="text-xs text-slate-500">Wilayah Bali</Text>
              <Text className="text-sm font-sans-semibold text-navy-900">
                {profile?.regency}
              </Text>
              <Text className="mt-0.5 text-xs text-slate-600">{profile?.address}</Text>
            </View>
          </View>

          <View className="flex-row items-center gap-3 pt-3.5">
            <Shield size={18} color={BALI_THEME.colors.amberHover} />
            <View className="flex-1">
              <Text className="text-xs text-slate-500">Status Akses RBAC</Text>
              <Text className="text-sm font-sans-semibold text-navy-900">
                Role: {profile?.role.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          onPress={handleLogout}
          className="mt-8 min-h-[48px] flex-row items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50"
        >
          <LogOut size={16} color="#B91C1C" />
          <Text className="text-sm font-sans-semibold text-red-700">
            Keluar dari Akun
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}`,
  },
];
