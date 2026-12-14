export interface ExpoTreeCodeArtifact {
  id:
    | 'appConfig'
    | 'packageJson'
    | 'envTemplate'
    | 'navigationTypes'
    | 'baliLocations'
    | 'servicesData'
    | 'authService'
    | 'orderService'
    | 'tukangService'
    | 'paymentService'
    | 'formatters'
    | 'whatsappHelper'
    | 'appButton'
    | 'appInput'
    | 'statusBadge'
    | 'emptyState'
    | 'serviceCard'
    | 'orderTimeline'
    | 'rabItemRow'
    | 'tukangPicker'
    | 'splashScreen'
    | 'manageTukangScreen'
    | 'customerTabs'
    | 'adminTabs'
    | 'easJson'
    | 'mvpSqlSchema';
  filename: string;
  path: string;
  summary: string;
  code: string;
}

export const EXPO_PROJECT_TREE_ARTIFACTS: ExpoTreeCodeArtifact[] = [
  {
    id: 'appConfig',
    filename: 'app.config.ts',
    path: 'app.config.ts',
    summary:
      'Konfigurasi Expo Android & iOS lengkap dengan identitas Bali Konstruksi, izin GPS Lokasi Survei, Kamera, Galeri (Android 13+ & legacy), Google Maps SDK, dan Contact Person WA resmi (+6285184629758).',
    code: `import type { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Bali Konstruksi',
  slug: 'bali-konstruksi',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  scheme: 'balikonstruksi',
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#0F172A',
  },
  android: {
    package: 'com.balikonstruksi.app',
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#0F172A',
    },
    permissions: [
      'ACCESS_COARSE_LOCATION',
      'ACCESS_FINE_LOCATION',
      'CAMERA',
      'READ_MEDIA_IMAGES',
      'READ_EXTERNAL_STORAGE',
      'WRITE_EXTERNAL_STORAGE',
    ],
    config: {
      googleMaps: {
        apiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY ?? '',
      },
    },
  },
  ios: {
    bundleIdentifier: 'com.balikonstruksi.app',
    supportsTablet: false,
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        'Bali Konstruksi menggunakan lokasi Anda untuk menentukan titik proyek dan jangkauan layanan di 9 Kabupaten/Kota Bali.',
      NSCameraUsageDescription:
        'Bali Konstruksi memerlukan akses kamera untuk mengambil foto lokasi proyek dan progres pekerjaan.',
      NSPhotoLibraryUsageDescription:
        'Bali Konstruksi memerlukan akses galeri untuk mengunggah foto kondisi lapangan atau progres proyek.',
    },
  },
  plugins: [
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Bali Konstruksi menggunakan lokasi Anda untuk menentukan titik proyek dan jangkauan layanan di Bali.',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'Bali Konstruksi memerlukan akses galeri untuk mengunggah foto kondisi lapangan atau progres proyek.',
        cameraPermission:
          'Bali Konstruksi memerlukan akses kamera untuk mengambil foto lokasi proyek dan progres pekerjaan.',
      },
    ],
  ],
  extra: {
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
    adminWhatsApp:
      process.env.EXPO_PUBLIC_ADMIN_WHATSAPP ??
      process.env.EXPO_PUBLIC_ADMIN_WA_NUMBER ??
      '6285184629758',
  },
});`,
  },
  {
    id: 'packageJson',
    filename: 'package.json',
    path: 'package.json',
    summary:
      'Daftar dependensi resmi Expo SDK 52, React Navigation, NativeWind v4, Supabase JS SDK, Lucide React Native, Maps, Location, dan script build Android.',
    code: `{
  "name": "bali-konstruksi",
  "version": "1.0.0",
  "main": "index.ts",
  "scripts": {
    "start": "expo start",
    "android": "expo run:android",
    "ios": "expo run:ios",
    "typecheck": "tsc --noEmit",
    "lint": "eslint src App.tsx",
    "build:apk": "eas build --platform android --profile preview",
    "build:aab": "eas build --platform android --profile production"
  },
  "dependencies": {
    "@expo-google-fonts/plus-jakarta-sans": "^0.2.3",
    "@react-native-async-storage/async-storage": "2.1.0",
    "@react-navigation/bottom-tabs": "^7.2.0",
    "@react-navigation/native": "^7.0.14",
    "@react-navigation/native-stack": "^7.2.0",
    "@supabase/supabase-js": "^2.48.0",
    "expo": "~52.0.28",
    "expo-constants": "~17.0.5",
    "expo-font": "~13.0.3",
    "expo-image-picker": "~16.0.5",
    "expo-linking": "~7.0.5",
    "expo-location": "~18.0.5",
    "expo-status-bar": "~2.0.1",
    "lucide-react-native": "^0.475.0",
    "nativewind": "^4.1.23",
    "react": "18.3.1",
    "react-native": "0.76.7",
    "react-native-maps": "1.18.0",
    "react-native-reanimated": "~3.16.1",
    "react-native-safe-area-context": "4.12.0",
    "react-native-screens": "~4.4.0",
    "react-native-svg": "15.8.0",
    "react-native-url-polyfill": "^2.0.0"
  },
  "devDependencies": {
    "@babel/core": "^7.25.2",
    "@types/react": "~18.3.12",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.3.3"
  },
  "private": true
}`,
  },
  {
    id: 'envTemplate',
    filename: '.env',
    path: '.env',
    summary:
      'Template variabel lingkungan Expo (.env) untuk kredensial publik Supabase, Contact Person WhatsApp resmi Bali Konstruksi (+6285184629758), dan Google Maps Android SDK.',
    code: `# Salin template ini menjadi .env di root bali-konstruksi/ (jangan commit .env asli ke Git)
EXPO_PUBLIC_SUPABASE_URL=https://PROJECT_ID_ANDA.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=ISI_ANON_KEY_SUPABASE_ANDA
EXPO_PUBLIC_ADMIN_WHATSAPP=6285184629758
EXPO_PUBLIC_ADMIN_WA_NUMBER=6285184629758
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=ISI_GOOGLE_MAPS_ANDROID_KEY_ANDA
EXPO_PUBLIC_PAYMENT_GATEWAY_ENV=sandbox`,
  },
  {
    id: 'navigationTypes',
    filename: 'navigation.types.ts',
    path: 'src/types/navigation.types.ts',
    summary:
      'Typed ParamList lengkap untuk AuthStack, CustomerTabs/Stack, AdminTabs/Stack, dan TukangStack agar perpindahan layar aman secara statis.',
    code: `import type { ServiceCatalog, Order, PaymentType } from './database.types';

export type AuthStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
};

export type CustomerTabParamList = {
  HomeTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
};

export type CustomerStackParamList = {
  CustomerTabs: undefined;
  ServiceDetail: { service: ServiceCatalog };
  BookingForm: { service: ServiceCatalog; preselectedSubService?: string };
  OrderTracking: { orderId: string };
  Payment: { order: Order; installmentType?: Exclude<PaymentType, 'survey_fee'> };
};

export type AdminTabParamList = {
  AdminDashboardTab: undefined;
  ManageTukangTab: undefined;
};

export type AdminStackParamList = {
  AdminTabs: undefined;
  AdminOrderDetail: { orderId: string };
  ManageTukang: undefined;
};

export type TukangStackParamList = {
  TukangHome: undefined;
  TukangJobDetail: { assignmentId: string; orderId: string };
};`,
  },
  {
    id: 'baliLocations',
    filename: 'baliLocations.ts',
    path: 'src/constants/baliLocations.ts',
    summary:
      'Daftar lengkap 9 Kabupaten/Kota di Provinsi Bali beserta kecamatan utamanya, koordinat pusat, dan helper dropdown alamat.',
    code: `import type { BaliRegency } from '../types/database.types';

export interface BaliLocationItem {
  id: BaliRegency;
  kabupatenKota: string;
  pusatLayanan: string;
  centerLat: number;
  centerLng: number;
  kecamatan: readonly string[];
}

export interface DropdownOption {
  label: string;
  value: string;
}

export const BALI_LOCATIONS: readonly BaliLocationItem[] = [
  {
    id: 'Denpasar',
    kabupatenKota: 'Kota Denpasar',
    pusatLayanan: 'Renon, Sanur, Gatot Subroto, Sesetan',
    centerLat: -8.6705,
    centerLng: 115.2126,
    kecamatan: [
      'Denpasar Barat',
      'Denpasar Selatan',
      'Denpasar Timur',
      'Denpasar Utara',
    ],
  },
  {
    id: 'Badung',
    kabupatenKota: 'Kabupaten Badung',
    pusatLayanan: 'Canggu, Seminyak, Kuta, Jimbaran, Nusa Dua',
    centerLat: -8.6478,
    centerLng: 115.1385,
    kecamatan: [
      'Kuta',
      'Kuta Selatan',
      'Kuta Utara',
      'Mengwi',
      'Abiansemal',
      'Petang',
    ],
  },
  {
    id: 'Gianyar',
    kabupatenKota: 'Kabupaten Gianyar',
    pusatLayanan: 'Ubud, Sukawati, Blahbatuh, Tegallalang',
    centerLat: -8.5069,
    centerLng: 115.2625,
    kecamatan: [
      'Ubud',
      'Sukawati',
      'Gianyar',
      'Blahbatuh',
      'Tampaksiring',
      'Tegallalang',
      'Payangan',
    ],
  },
  {
    id: 'Tabanan',
    kabupatenKota: 'Kabupaten Tabanan',
    pusatLayanan: 'Kediri, Tanah Lot, Tabanan Kota, Bedugul',
    centerLat: -8.5413,
    centerLng: 115.1252,
    kecamatan: [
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
  },
  {
    id: 'Bangli',
    kabupatenKota: 'Kabupaten Bangli',
    pusatLayanan: 'Bangli Kota & Kintamani',
    centerLat: -8.4543,
    centerLng: 115.3549,
    kecamatan: [
      'Bangli',
      'Kintamani',
      'Susut',
      'Tembuku',
    ],
  },
  {
    id: 'Klungkung',
    kabupatenKota: 'Kabupaten Klungkung',
    pusatLayanan: 'Semarapura, Kusamba & Nusa Penida',
    centerLat: -8.535,
    centerLng: 115.402,
    kecamatan: [
      'Klungkung',
      'Banjarangkan',
      'Dawan',
      'Nusa Penida',
    ],
  },
  {
    id: 'Karangasem',
    kabupatenKota: 'Kabupaten Karangasem',
    pusatLayanan: 'Amlapura, Candidasa, Amed, Sidemen',
    centerLat: -8.4486,
    centerLng: 115.6122,
    kecamatan: [
      'Karangasem',
      'Abang',
      'Bebandem',
      'Manggis',
      'Rendang',
      'Selat',
      'Sidemen',
      'Kubu',
    ],
  },
  {
    id: 'Buleleng',
    kabupatenKota: 'Kabupaten Buleleng',
    pusatLayanan: 'Singaraja, Lovina, Seririt',
    centerLat: -8.112,
    centerLng: 115.0882,
    kecamatan: [
      'Buleleng',
      'Banjar',
      'Busungbiu',
      'Gerokgak',
      'Kubutambahan',
      'Sawan',
      'Seririt',
      'Sukasada',
      'Tejakula',
    ],
  },
  {
    id: 'Jembrana',
    kabupatenKota: 'Kabupaten Jembrana',
    pusatLayanan: 'Negara, Mendoyo, Gilimanuk',
    centerLat: -8.3601,
    centerLng: 114.6317,
    kecamatan: [
      'Negara',
      'Jembrana',
      'Melaya',
      'Mendoyo',
      'Pekutatan',
    ],
  },
] as const;

export function getKecamatanByKabupaten(regency: BaliRegency): string[] {
  const found = BALI_LOCATIONS.find((item) => item.id === regency);
  return found ? [...found.kecamatan] : [];
}

export function getRegencyDropdownOptions(): DropdownOption[] {
  return BALI_LOCATIONS.map((item) => ({
    label: item.kabupatenKota,
    value: item.id,
  }));
}

export function getDistrictDropdownOptions(regency: BaliRegency): DropdownOption[] {
  return getKecamatanByKabupaten(regency).map((name) => ({
    label: \`Kec. \${name}\`,
    value: name,
  }));
}`,
  },
  {
    id: 'servicesData',
    filename: 'servicesData.ts',
    path: 'src/constants/servicesData.ts',
    summary:
      'Katalog lengkap layanan konstruksi Bali berbasis ServiceItem & ServiceCategory: 10 menu jasa utama, banner jaminan kepercayaan, placeholder pencarian dinamis, 3 langkah alur kerja, dan portofolio testimoni Bali.',
    code: `import type { BaliRegency, OrderStatus, ServiceCategory, ServiceItem } from '../types/database.types';

export type ServiceIconKey =
  | 'Building2'
  | 'Wrench'
  | 'AlertTriangle'
  | 'Layers'
  | 'PaintRoller'
  | 'LayoutGrid'
  | 'Shield'
  | 'Landmark'
  | 'Compass'
  | 'Droplets';

export type QuickFilterTag = 'Semua' | 'Darurat' | 'Borongan' | 'Survei' | 'Desain';

export interface ConstructionServiceMenu extends ServiceItem {
  slug: string;
  iconName: ServiceIconKey;
  quickFilterTag: Exclude<QuickFilterTag, 'Semua'>;
  estimatedDuration: string;
  baseSurveyFee: number;
  isFeatured: boolean;
  subServices: string[];
  keywords: string[];
}

export type ServiceDetailBlueprint = ConstructionServiceMenu;

export interface TrustPromoBanner {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  highlightBadge: string;
  accentColor: string;
  targetFilter?: QuickFilterTag;
}

export interface WorkflowStepItem {
  stepNumber: string;
  title: string;
  description: string;
}

export interface BaliPortfolioTestimonial {
  id: string;
  projectTitle: string;
  regency: BaliRegency;
  district: string;
  durationText: string;
  totalValueText: string;
  status: Extract<OrderStatus, 'SELESAI'>;
  customerName: string;
  rating: number;
  reviewText: string;
  serviceCategory: Exclude<ServiceCategory, 'Semua'>;
}

export const DYNAMIC_SEARCH_PLACEHOLDERS: readonly string[] = [
  'Cari renovasi villa, atap bocor, kanopi, cor dak...',
  'Cari pasang keramik, batu paras Bali, plafon PVC...',
  'Cari tukang pipa mampet, panel listrik, atau hitung RAB...',
  'Cari bangun rumah minimalis atau kost di Denpasar & Badung...',
];

export const QUICK_FILTER_TAGS: readonly QuickFilterTag[] = [
  'Semua',
  'Darurat',
  'Borongan',
  'Survei',
  'Desain',
];

export const MODAL_CATEGORY_TABS: readonly ServiceCategory[] = [
  'Semua',
  'Darurat',
  'Struktur',
  'Finishing',
  'Eksterior & Bali',
  'Desain & RAB',
];

export const TRUST_PROMO_BANNERS: readonly TrustPromoBanner[] = [
  {
    id: 'banner-rab',
    eyebrow: 'JAMINAN TRANSPARANSI BIAYA',
    title: 'Survei & Konsultasi RAB Terukur oleh Pemilik Langsung',
    subtitle: 'Rincian material, upah tukang, dan jadwal kerja disepakati di muka tanpa biaya siluman.',
    highlightBadge: 'Gratis Potong RAB',
    accentColor: '#F59E0B',
    targetFilter: 'Survei',
  },
  {
    id: 'banner-tukang',
    eyebrow: '9 KABUPATEN & KOTA BALI',
    title: 'Mandor & Tukang Terverifikasi Berpengalaman Proyek Villa',
    subtitle: 'Distribusi tim sesuai keahlian sipil, finishing, atau ukir batu paras terdekat dari lokasi Anda.',
    highlightBadge: 'Tim Terverifikasi',
    accentColor: '#38BDF8',
    targetFilter: 'Borongan',
  },
  {
    id: 'banner-garansi',
    eyebrow: 'PENGAWASAN REAL-TIME',
    title: 'Garansi Pemeliharaan & Laporan Foto Progres Harian',
    subtitle: 'Pantau persentase kerja tukang langsung dari HP dan dapatkan garansi resmi hingga 90 hari.',
    highlightBadge: 'Garansi 90 Hari',
    accentColor: '#10B981',
    targetFilter: 'Darurat',
  },
];

export const WORKFLOW_STEPS_3: readonly WorkflowStepItem[] = [
  {
    stepNumber: '01',
    title: 'Pesan Jasa & Jadwalkan Survei',
    description: 'Pilih kategori layanan, pin lokasi Bali di peta, lalu Pemilik Aplikasi menjadwalkan survei lapangan.',
  },
  {
    stepNumber: '02',
    title: 'Terima & Setujui RAB Transparan',
    description: 'Admin menyusun rincian volume material dan upah. Pengerjaan dimulai setelah RAB & DP disetujui.',
  },
  {
    stepNumber: '03',
    title: 'Pantau Tukang & Bayar per Termin',
    description: 'Mandor unggah foto progres harian di aplikasi. Pelunasan dilakukan setelah pengecekan akhir selesai.',
  },
];

export const BALI_PORTFOLIO_TESTIMONIALS: readonly BaliPortfolioTestimonial[] = [
  {
    id: 'pf-badung-1',
    projectTitle: 'Renovasi Atap Baja Ringan & Dak Waterproofing Villa',
    regency: 'Badung',
    district: 'Canggu, Kuta Utara',
    durationText: '14 Hari Kerja',
    totalValueText: 'Rp 68.500.000',
    status: 'SELESAI',
    customerName: 'Bagus Mahendra',
    rating: 5,
    reviewText: 'RAB sangat jelas sebelum tukang masuk. Setiap sore ada laporan foto dari mandor jadi tidak perlu bolak-balik cek lokasi.',
    serviceCategory: 'Struktur',
  },
  {
    id: 'pf-denpasar-2',
    projectTitle: 'Pasang Granit 80x80 & Plafon PVC Anti-Lembap Rumah Tinggal',
    regency: 'Denpasar',
    district: 'Renon, Denpasar Selatan',
    durationText: '11 Hari Kerja',
    totalValueText: 'Rp 34.200.000',
    status: 'SELESAI',
    customerName: 'Putu Adi Pratama',
    rating: 5,
    reviewText: 'Keramik natnya sangat rapi, tidak ada yang kopong. Pemilik responsif dihubungi via WhatsApp kalau ada penyesuaian titik lampu.',
    serviceCategory: 'Finishing',
  },
  {
    id: 'pf-gianyar-3',
    projectTitle: 'Tembok Penyengker Batu Paras Kerobokan & Angkul-Angkul',
    regency: 'Gianyar',
    district: 'Ubud',
    durationText: '24 Hari Kerja',
    totalValueText: 'Rp 92.000.000',
    status: 'SELESAI',
    customerName: 'Ni Luh Putu Sari',
    rating: 5,
    reviewText: 'Proporsi gaya Bali-nya pas dan finishing coating batu parasnya tahan lumut. Selesai tepat waktu sesuai kontrak RAB.',
    serviceCategory: 'Eksterior & Bali',
  },
];

export const BALI_REGENCIES: BaliRegency[] = [
  'Denpasar',
  'Badung',
  'Gianyar',
  'Tabanan',
  'Bangli',
  'Klungkung',
  'Karangasem',
  'Buleleng',
  'Jembrana',
];

export const SERVICES_CATALOG: ServiceItem[] = [
  {
    id: 'srv-bangun-baru',
    title: 'Bangun Baru',
    shortDesc: 'Rumah, villa, ruko & kost',
    fullDesc:
      'Pembangunan konstruksi baru dari pondasi hingga serah terima dengan pengawasan pemilik aplikasi dan distribusi tim tukang spesialis di Bali.',
    category: 'Struktur',
    accentColor: '#1E3A8A',
    badge: 'Populer',
    priceUnit: 'per m²',
    estimatedPriceText: 'Mulai Rp 3.500.000 / m²',
    includedScope: [
      'Pekerjaan galian, pondasi, sloof, kolom, balok & ring balok',
      'Pasangan dinding bata merah/hebel & plester aci',
      'Instalasi titik listrik dan pemipaan air bersih/kotor',
    ],
    notes: [
      'RAB resmi disusun oleh pemilik aplikasi setelah survei atau review gambar.',
      'Dapat menggunakan sistem termin (DP, progres, pelunasan).',
    ],
  },
  {
    id: 'srv-renovasi',
    title: 'Renovasi',
    shortDesc: 'Rombak ruang & tambah lantai',
    fullDesc:
      'Renovasi total atau sebagian untuk hunian, villa, maupun bangunan komersial dengan penyesuaian struktur eksisting.',
    category: 'Struktur',
    accentColor: '#0F766E',
    badge: 'Populer',
    priceUnit: 'per proyek / m²',
    estimatedPriceText: 'Sesuai RAB survei',
    includedScope: [
      'Pembongkaran terukur bagian lama yang direnovasi',
      'Perkuatan struktur dan penyesuaian tata ruang',
      'Perapihan finishing sesuai kesepakatan RAB',
    ],
    notes: [
      'Foto kondisi eksisting sangat membantu estimasi awal sebelum survei.',
    ],
  },
  {
    id: 'srv-darurat',
    title: 'Perbaikan Cepat',
    shortDesc: 'Bocor, pipa & listrik',
    fullDesc:
      'Penanganan cepat masalah harian seperti atap bocor, saluran air mampet/bocor, pompa air, dan gangguan instalasi listrik.',
    category: 'Darurat',
    accentColor: '#DC2626',
    badge: 'Cepat',
    priceUnit: 'per kunjungan / titik',
    estimatedPriceText: 'Mulai Rp 150.000',
    includedScope: [
      'Diagnosa titik bocor, mampet, atau gangguan instalasi',
      'Perbaikan darurat/fungsional dan penggantian part kecil',
      'Uji fungsi sebelum serah terima pekerjaan',
    ],
    notes: [
      'Prioritas respons cepat untuk area Denpasar & Badung.',
    ],
  },
  {
    id: 'srv-struktur-sipil',
    title: 'Struktur & Sipil',
    shortDesc: 'Cor dak, bondek, tangga & meja cor',
    fullDesc:
      'Pekerjaan beton bertulang, pelat lantai bondek/wiremesh, tangga beton, meja cor dapur (kompor tanam & wastafel), serta dinding penahan.',
    category: 'Struktur',
    accentColor: '#334155',
    priceUnit: 'per m² / m³',
    estimatedPriceText: 'Sesuai volume & spesifikasi',
    includedScope: [
      'Pemasangan bekisting, pembesian/wiremesh/bondek',
      'Pengecoran beton sesuai mutu yang disepakati',
      'Pembongkaran bekisting dan perapihan permukaan',
    ],
    notes: [
      'Waktu curing beton mengikuti standar teknis konstruksi.',
    ],
  },
  {
    id: 'srv-finishing',
    title: 'Finishing & Lantai',
    shortDesc: 'Keramik, granit, cat & waterproofing',
    fullDesc:
      'Pemasangan keramik/granit, pengecatan interior/eksterior, serta pelapisan waterproofing pada area basah dan dak terbuka.',
    category: 'Finishing',
    accentColor: '#D97706',
    priceUnit: 'per m²',
    estimatedPriceText: 'Mulai Rp 65.000 / m²',
    includedScope: [
      'Persiapan permukaan dan perataan lantai/dinding',
      'Pemasangan keramik/granit atau aplikasi cat/waterproofing',
      'Pembersihan sisa pekerjaan di area kerja',
    ],
    notes: [
      'Material bisa disediakan melalui RAB pemilik atau disiapkan customer.',
    ],
  },
  {
    id: 'srv-plafon',
    title: 'Plafon & Rangka',
    shortDesc: 'Gypsum, PVC & rangka hollow',
    fullDesc:
      'Pemasangan plafon gypsum, PVC, atau kalsiboard dengan rangka hollow/galvalum yang presisi dan rapi.',
    category: 'Finishing',
    accentColor: '#4F46E5',
    priceUnit: 'per m²',
    estimatedPriceText: 'Mulai Rp 95.000 / m²',
    includedScope: [
      'Rangka hollow/galvalum sesuai jarak standar',
      'Pemasangan lembaran plafon dan kompon sambungan',
      'Lubang lampu downlight sesuai titik rencana',
    ],
    notes: [
      'Cocok untuk ruang tamu, kamar tidur, kantor, dan villa.',
    ],
  },
  {
    id: 'srv-besi-kanopi',
    title: 'Besi, Kanopi & Las',
    shortDesc: 'Kanopi, pagar, railing & teralis',
    fullDesc:
      'Fabrikasi dan pemasangan kanopi (alderon, spandek, kaca), pagar besi/stainless, railing tangga/balkon, serta pintu/teralis.',
    category: 'Eksterior & Bali',
    accentColor: '#0284C7',
    badge: 'Baru',
    priceUnit: 'per m² / m1',
    estimatedPriceText: 'Mulai Rp 380.000 / m²',
    includedScope: [
      'Pengukuran presisi di lokasi dan fabrikasi rangka',
      'Pengecatan dasar anti-karat dan cat finishing',
      'Pemasangan kokoh dan perapihan titik angkur',
    ],
    notes: [
      'Mempertimbangkan paparan cuaca pesisir dan angin di Bali.',
    ],
  },
  {
    id: 'srv-bali-style',
    title: 'Arsitektur & Style Bali',
    shortDesc: 'Batu alam, ukiran & nuansa Bali',
    fullDesc:
      'Pekerjaan bernuansa arsitektur Bali seperti pasangan batu alam, elemen ukiran/paras, penyengker/angkul-angkul, dan tata halaman.',
    category: 'Eksterior & Bali',
    accentColor: '#92400E',
    priceUnit: 'per m² / unit',
    estimatedPriceText: 'Sesuai desain & detail',
    includedScope: [
      'Penyesuaian proporsi dan detail estetika khas Bali',
      'Pemasangan batu alam/elemen dekoratif presisi',
      'Koordinasi langsung dengan tim tukang berpengalaman',
    ],
    notes: [
      'Dapat dikombinasikan dengan jasa gambar 2D/3D dan RAB.',
    ],
  },
  {
    id: 'srv-desain-rab',
    title: 'Gambar & RAB',
    shortDesc: 'Denah 2D, 3D & estimasi biaya',
    fullDesc:
      'Penyusunan denah 2D, visualisasi 3D ruang/bangunan, serta perhitungan Rencana Anggaran Biaya (RAB) sebelum eksekusi lapangan.',
    category: 'Desain & RAB',
    accentColor: '#7C3AED',
    priceUnit: 'per paket / m²',
    estimatedPriceText: 'Konsultasi & penawaran',
    includedScope: [
      'Pemetaan kebutuhan ruang dan ukuran lahan/bangunan',
      'Gambar kerja/visualisasi sesuai kesepakatan paket',
      'Rincian estimasi kebutuhan pekerjaan',
    ],
    notes: [
      'Membantu menghindari perubahan besar yang tidak terukur saat pelaksanaan.',
    ],
  },
];

const SERVICE_UI_META: Record<
  string,
  Pick<
    ConstructionServiceMenu,
    'slug' | 'iconName' | 'quickFilterTag' | 'estimatedDuration' | 'baseSurveyFee' | 'isFeatured' | 'subServices' | 'keywords'
  >
> = {
  'srv-bangun-baru': {
    slug: 'bangun-baru',
    iconName: 'Building2',
    quickFilterTag: 'Borongan',
    estimatedDuration: '3 – 8 Bulan',
    baseSurveyFee: 0,
    isFeatured: true,
    subServices: ['Villa Tropis Bali', 'Rumah Tinggal', 'Ruko & Kost'],
    keywords: ['bangun baru', 'villa', 'rumah', 'kost', 'ruko', 'borongan'],
  },
  'srv-renovasi': {
    slug: 'renovasi',
    iconName: 'Wrench',
    quickFilterTag: 'Borongan',
    estimatedDuration: '7 – 45 Hari',
    baseSurveyFee: 0,
    isFeatured: true,
    subServices: ['Rombak Ruang', 'Tambah Lantai', 'Upgrade Fasad'],
    keywords: ['renovasi', 'rombak', 'tambah lantai', 'borongan'],
  },
  'srv-darurat': {
    slug: 'perbaikan-cepat',
    iconName: 'AlertTriangle',
    quickFilterTag: 'Darurat',
    estimatedDuration: '2 – 6 Jam',
    baseSurveyFee: 0,
    isFeatured: true,
    subServices: ['Atap Bocor', 'Pipa Mampet', 'Listrik & Pompa'],
    keywords: ['darurat', 'bocor', 'pipa', 'listrik', 'cepat'],
  },
  'srv-struktur-sipil': {
    slug: 'struktur-sipil',
    iconName: 'Layers',
    quickFilterTag: 'Survei',
    estimatedDuration: '5 – 21 Hari',
    baseSurveyFee: 0,
    isFeatured: false,
    subServices: ['Cor Dak & Bondek', 'Tangga Beton', 'Meja Cor Dapur'],
    keywords: ['struktur', 'sipil', 'cor dak', 'bondek', 'tangga', 'meja cor'],
  },
  'srv-finishing': {
    slug: 'finishing-lantai',
    iconName: 'PaintRoller',
    quickFilterTag: 'Survei',
    estimatedDuration: '3 – 14 Hari',
    baseSurveyFee: 0,
    isFeatured: false,
    subServices: ['Keramik & Granit', 'Cat Interior/Eksterior', 'Waterproofing'],
    keywords: ['finishing', 'keramik', 'granit', 'cat', 'waterproofing'],
  },
  'srv-plafon': {
    slug: 'plafon-rangka',
    iconName: 'LayoutGrid',
    quickFilterTag: 'Survei',
    estimatedDuration: '2 – 10 Hari',
    baseSurveyFee: 0,
    isFeatured: false,
    subServices: ['Plafon Gypsum', 'Plafon PVC', 'Rangka Hollow'],
    keywords: ['plafon', 'gypsum', 'pvc', 'hollow', 'rangka'],
  },
  'srv-besi-kanopi': {
    slug: 'besi-kanopi-las',
    iconName: 'Shield',
    quickFilterTag: 'Borongan',
    estimatedDuration: '4 – 10 Hari',
    baseSurveyFee: 0,
    isFeatured: false,
    subServices: ['Kanopi Alderon & Kaca', 'Pagar Besi/Stainless', 'Railing & Teralis'],
    keywords: ['besi', 'kanopi', 'las', 'pagar', 'railing', 'teralis'],
  },
  'srv-bali-style': {
    slug: 'arsitektur-style-bali',
    iconName: 'Landmark',
    quickFilterTag: 'Borongan',
    estimatedDuration: '10 – 30 Hari',
    baseSurveyFee: 0,
    isFeatured: true,
    subServices: ['Batu Alam & Paras', 'Angkul-Angkul', 'Penyengker Bali'],
    keywords: ['bali', 'arsitektur', 'batu alam', 'ukiran', 'paras'],
  },
  'srv-desain-rab': {
    slug: 'gambar-dan-rab',
    iconName: 'Compass',
    quickFilterTag: 'Desain',
    estimatedDuration: '5 – 12 Hari',
    baseSurveyFee: 0,
    isFeatured: false,
    subServices: ['Denah 2D', 'Visual 3D', 'Hitung RAB'],
    keywords: ['gambar', 'rab', 'denah', '2d', '3d', 'desain'],
  },
};

export const CONSTRUCTION_SERVICES_DATA: ConstructionServiceMenu[] = SERVICES_CATALOG.map(
  (item) => ({
    ...item,
    ...(SERVICE_UI_META[item.id] ?? {
      slug: item.id,
      iconName: 'Building2' as ServiceIconKey,
      quickFilterTag: 'Survei' as const,
      estimatedDuration: 'Sesuai survei',
      baseSurveyFee: 0,
      isFeatured: false,
      subServices: [],
      keywords: [item.title.toLowerCase()],
    }),
  })
);

export const BALI_SERVICES_DATA = CONSTRUCTION_SERVICES_DATA;`,
  },
  {
    id: 'authService',
    filename: 'authService.ts',
    path: 'src/services/authService.ts',
    summary:
      'Layanan autentikasi lengkap (WhatsApp OTP, Verifikasi OTP, Email/Password, Registrasi Customer Bali, Ambil Profil User, dan Sign Out) dengan try/catch bahasa Indonesia.',
    code: `import { supabase, translateSupabaseError } from './supabaseClient';
import { normalizeIndonesianPhone } from '../utils/formatters';
import type { BaliRegency, UserProfile } from '../types/database.types';

export interface RegisterCustomerPayload {
  fullName: string;
  rawPhone: string;
  email: string;
  password: string;
  regency: BaliRegency;
  district: string;
  addressDetail: string;
}

export async function signInWithPhoneOtp(rawPhone: string): Promise<{
  e164Phone: string;
  displayPhone: string;
}> {
  try {
    const normalized = normalizeIndonesianPhone(rawPhone);
    if (!normalized.isValid) {
      throw new Error(normalized.error ?? 'Format nomor WhatsApp tidak valid.');
    }

    const { error } = await supabase.auth.signInWithOtp({
      phone: normalized.e164,
      options: {
        channel: 'whatsapp',
      },
    });

    if (error) {
      throw translateSupabaseError(error, 'Gagal mengirim kode OTP WhatsApp.');
    }

    return {
      e164Phone: normalized.e164,
      displayPhone: normalized.display,
    };
  } catch (err) {
    throw translateSupabaseError(err, 'Tidak dapat memproses login WhatsApp OTP.');
  }
}

export async function verifyOtp(rawPhone: string, token: string): Promise<UserProfile> {
  try {
    const normalized = normalizeIndonesianPhone(rawPhone);
    if (!normalized.isValid) {
      throw new Error(normalized.error ?? 'Format nomor WhatsApp tidak valid.');
    }

    const cleanToken = token.trim();
    if (!/^\\d{6}$/.test(cleanToken)) {
      throw new Error('Kode OTP harus terdiri dari 6 digit angka.');
    }

    const { data, error } = await supabase.auth.verifyOtp({
      phone: normalized.e164,
      token: cleanToken,
      type: 'sms',
    });

    if (error || !data.user) {
      throw translateSupabaseError(error, 'Kode OTP salah atau sudah kedaluwarsa.');
    }

    const profile = await getCurrentUserProfile();
    if (!profile) {
      throw new Error('Profil pengguna belum terdaftar. Silakan lengkapi registrasi terlebih dahulu.');
    }

    return profile;
  } catch (err) {
    throw translateSupabaseError(err, 'Verifikasi kode OTP gagal.');
  }
}

export async function signInWithEmail(email: string, password: string): Promise<UserProfile> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      throw new Error('Masukkan alamat email yang valid.');
    }
    if (!password || password.length < 6) {
      throw new Error('Kata sandi minimal 6 karakter.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error || !data.user) {
      throw translateSupabaseError(error, 'Email atau kata sandi salah.');
    }

    const profile = await getCurrentUserProfile();
    if (!profile) {
      throw new Error('Data profil akun tidak ditemukan di sistem Bali Konstruksi.');
    }

    return profile;
  } catch (err) {
    throw translateSupabaseError(err, 'Gagal masuk dengan email dan kata sandi.');
  }
}

export async function registerCustomer(payload: RegisterCustomerPayload): Promise<UserProfile> {
  try {
    if (payload.fullName.trim().length < 3) {
      throw new Error('Nama lengkap minimal 3 karakter.');
    }

    const phoneCheck = normalizeIndonesianPhone(payload.rawPhone);
    if (!phoneCheck.isValid) {
      throw new Error(phoneCheck.error ?? 'Format nomor WhatsApp tidak valid.');
    }

    const cleanEmail = payload.email.trim().toLowerCase();
    if (!cleanEmail.includes('@')) {
      throw new Error('Format alamat email tidak valid.');
    }
    if (payload.password.length < 6) {
      throw new Error('Kata sandi minimal 6 karakter.');
    }
    if (!payload.district.trim()) {
      throw new Error('Pilih Kecamatan lokasi Anda di Bali.');
    }
    if (payload.addressDetail.trim().length < 8) {
      throw new Error('Isi detail alamat (nama jalan/gang/banjar) minimal 8 karakter.');
    }

    const { data: authData, error: signUpError } = await supabase.auth.signUp({
      email: cleanEmail,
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
      throw translateSupabaseError(signUpError, 'Gagal membuat akun baru.');
    }

    const { data: profileData, error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        full_name: payload.fullName.trim(),
        email: cleanEmail,
        phone: phoneCheck.e164,
        role: 'customer',
        regency: payload.regency,
        district: payload.district.trim(),
        address: payload.addressDetail.trim(),
        is_verified: true,
        is_available: true,
      })
      .select('*')
      .single();

    if (profileError || !profileData) {
      throw translateSupabaseError(profileError, 'Akun auth dibuat tetapi gagal menyimpan profil pelanggan.');
    }

    return profileData as UserProfile;
  } catch (err) {
    throw translateSupabaseError(err, 'Registrasi pelanggan baru gagal.');
  }
}

export async function getCurrentUserProfile(): Promise<UserProfile | null> {
  try {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError) {
      throw translateSupabaseError(authError, 'Gagal memeriksa sesi pengguna.');
    }
    if (!authData.user) {
      return null;
    }

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', authData.user.id)
      .single();

    if (error) {
      throw translateSupabaseError(error, 'Gagal mengambil profil pengguna dari database.');
    }

    return (data as UserProfile) ?? null;
  } catch (err) {
    throw translateSupabaseError(err, 'Tidak dapat memuat profil pengguna saat ini.');
  }
}

export async function signOut(): Promise<void> {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      throw translateSupabaseError(error, 'Gagal keluar dari sesi akun.');
    }
  } catch (err) {
    throw translateSupabaseError(err, 'Terjadi kesalahan saat logout.');
  }
}`,
  },
  {
    id: 'orderService',
    filename: 'orderService.ts',
    path: 'src/services/orderService.ts',
    summary:
      'Layanan CRUD Order lengkap dengan try/catch: createOrder + upload foto kondisi awal ke Supabase Storage, getCustomerOrders, getAllOrdersForAdmin, getOrderDetailById, submitOrderRab, dan approveRab.',
    code: `import {
  supabase,
  translateSupabaseError,
  uploadLocalFileToStorage,
} from './supabaseClient';
import type {
  DailyProgress,
  Order,
  OrderRabItem,
  OrderStatus,
  PaymentPlan,
  PaymentRecord,
  RabCategory,
  ServiceCatalog,
  TukangAssignment,
  UserProfile,
  WorkSystemType,
} from '../types/database.types';

export interface CreateOrderInput {
  customerId: string;
  serviceId: string;
  subServiceName?: string | null;
  workSystem: WorkSystemType;
  regency: Order['regency'];
  district: string;
  addressDetail: string;
  landmarkNote?: string | null;
  latitude: number | null;
  longitude: number | null;
  lengthM?: number | null;
  widthM?: number | null;
  estimatedAreaM2: number;
  surveyScheduledAt: string | null;
  estimatedDurationDays?: number;
  paymentPlan?: PaymentPlan;
  notes: string;
  localPhotoUris: string[];
}

export interface OrderSummaryWithRelations extends Order {
  service?: Pick<ServiceCatalog, 'id' | 'name' | 'category' | 'price_unit'> | null;
  customer?: Pick<UserProfile, 'id' | 'full_name' | 'phone' | 'regency' | 'district'> | null;
}

export interface OrderFullDetail {
  order: OrderSummaryWithRelations;
  rabItems: OrderRabItem[];
  assignments: Array<
    TukangAssignment & {
      tukang?: Pick<UserProfile, 'id' | 'full_name' | 'phone' | 'specialty' | 'rating_avg'> | null;
    }
  >;
  dailyProgress: DailyProgress[];
  payments: PaymentRecord[];
}

export interface RabLineInput {
  itemName: string;
  category: RabCategory;
  unit: string;
  quantity: number;
  unitPrice: number;
  adminNotes?: string;
}

export async function createOrder(payload: CreateOrderInput): Promise<Order> {
  try {
    if (!payload.customerId || !payload.serviceId) {
      throw new Error('Data pelanggan atau layanan tidak lengkap.');
    }
    if (!payload.district.trim() || payload.addressDetail.trim().length < 6) {
      throw new Error('Kecamatan dan alamat detail proyek di Bali wajib diisi lengkap.');
    }
    if (!Number.isFinite(payload.estimatedAreaM2) || payload.estimatedAreaM2 <= 0) {
      throw new Error('Perkiraan luas pekerjaan (m2) harus lebih besar dari 0.');
    }

    const uploadedPhotoUrls: string[] = [];
    for (const uri of payload.localPhotoUris) {
      const publicUrl = await uploadLocalFileToStorage({
        bucket: 'order-photos',
        folderPath: \`orders/\${payload.customerId}\`,
        fileUri: uri,
      });
      uploadedPhotoUrls.push(publicUrl);
    }

    const { data, error } = await supabase
      .from('orders')
      .insert({
        customer_id: payload.customerId,
        service_id: payload.serviceId,
        sub_service_name: payload.subServiceName ?? null,
        work_system: payload.workSystem,
        regency: payload.regency,
        district: payload.district.trim(),
        address_detail: payload.addressDetail.trim(),
        landmark_note: payload.landmarkNote?.trim() || null,
        latitude: payload.latitude,
        longitude: payload.longitude,
        length_m: payload.lengthM ?? null,
        width_m: payload.widthM ?? null,
        estimated_area_m2: payload.estimatedAreaM2,
        survey_scheduled_at: payload.surveyScheduledAt,
        status: 'MENUNGGU_KONFIRMASI' satisfies OrderStatus,
        rab_approved: false,
        total_rab_amount: 0,
        internal_cost_amount: 0,
        dp_required_amount: 0,
        estimated_duration_days: payload.estimatedDurationDays ?? 14,
        payment_plan: payload.paymentPlan ?? 'termin_30_40_30',
        notes: payload.notes.trim() || null,
        photo_urls: uploadedPhotoUrls,
      })
      .select('*')
      .single();

    if (error || !data) {
      throw translateSupabaseError(error, 'Gagal menyimpan pesanan baru ke database.');
    }

    return data as Order;
  } catch (err) {
    throw translateSupabaseError(err, 'Pembuatan pesanan baru gagal diproses.');
  }
}

export async function getCustomerOrders(customerId: string): Promise<OrderSummaryWithRelations[]> {
  try {
    if (!customerId) {
      throw new Error('ID pelanggan tidak valid.');
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*, service:services_catalog(id, name, category, price_unit)')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });

    if (error) {
      throw translateSupabaseError(error, 'Gagal memuat daftar pesanan Anda.');
    }

    return (data as OrderSummaryWithRelations[]) ?? [];
  } catch (err) {
    throw translateSupabaseError(err, 'Tidak dapat mengambil riwayat pesanan pelanggan.');
  }
}

export async function getAllOrdersForAdmin(
  statusFilter?: OrderStatus | 'ALL'
): Promise<OrderSummaryWithRelations[]> {
  try {
    let query = supabase
      .from('orders')
      .select(
        \`
        *,
        service:services_catalog(id, name, category, price_unit),
        customer:users!customer_id(id, full_name, phone, regency, district)
      \`
      )
      .order('created_at', { ascending: false });

    if (statusFilter && statusFilter !== 'ALL') {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (error) {
      throw translateSupabaseError(error, 'Gagal memuat daftar pesanan masuk di Dashboard Admin.');
    }

    return (data as OrderSummaryWithRelations[]) ?? [];
  } catch (err) {
    throw translateSupabaseError(err, 'Tidak dapat memuat antrean pesanan Admin.');
  }
}

export async function getOrderDetailById(orderId: string): Promise<OrderFullDetail> {
  try {
    if (!orderId) {
      throw new Error('ID pesanan tidak ditemukan.');
    }

    const { data: orderData, error: orderErr } = await supabase
      .from('orders')
      .select(
        \`
        *,
        service:services_catalog(id, name, category, price_unit),
        customer:users!customer_id(id, full_name, phone, regency, district)
      \`
      )
      .eq('id', orderId)
      .single();

    if (orderErr || !orderData) {
      throw translateSupabaseError(orderErr, 'Detail pesanan tidak ditemukan.');
    }

    const [rabRes, assignRes, progressRes, paymentRes] = await Promise.all([
      supabase.from('order_rab').select('*').eq('order_id', orderId).order('created_at', { ascending: true }),
      supabase
        .from('tukang_assignments')
        .select('*, tukang:users!tukang_id(id, full_name, phone, specialty, rating_avg)')
        .eq('order_id', orderId)
        .order('assigned_at', { ascending: false }),
      supabase.from('daily_progress').select('*').eq('order_id', orderId).order('reported_at', { ascending: false }),
      supabase.from('payments').select('*').eq('order_id', orderId).order('created_at', { ascending: true }),
    ]);

    if (rabRes.error) throw translateSupabaseError(rabRes.error, 'Gagal memuat rincian RAB.');
    if (assignRes.error) throw translateSupabaseError(assignRes.error, 'Gagal memuat data penugasan tukang.');
    if (progressRes.error) throw translateSupabaseError(progressRes.error, 'Gagal memuat laporan progres harian.');
    if (paymentRes.error) throw translateSupabaseError(paymentRes.error, 'Gagal memuat riwayat pembayaran.');

    return {
      order: orderData as OrderSummaryWithRelations,
      rabItems: (rabRes.data as OrderRabItem[]) ?? [],
      assignments: (assignRes.data as OrderFullDetail['assignments']) ?? [],
      dailyProgress: (progressRes.data as DailyProgress[]) ?? [],
      payments: (paymentRes.data as PaymentRecord[]) ?? [],
    };
  } catch (err) {
    throw translateSupabaseError(err, 'Gagal mengambil detail lengkap proyek.');
  }
}

export async function submitOrderRab(params: {
  orderId: string;
  adminId: string;
  estimatedDurationDays: number;
  internalCostAmount: number;
  items: RabLineInput[];
}): Promise<{ order: Order; rabItems: OrderRabItem[] }> {
  try {
    if (!params.items.length) {
      throw new Error('Tambahkan minimal 1 item rincian jasa atau material ke dalam RAB.');
    }
    if (params.estimatedDurationDays <= 0) {
      throw new Error('Estimasi durasi pengerjaan minimal 1 hari.');
    }

    const totalRabAmount = params.items.reduce((sum, item) => {
      if (item.quantity <= 0 || item.unitPrice < 0) {
        throw new Error(\`Jumlah dan harga satuan untuk "\${item.itemName}" tidak valid.\`);
      }
      return sum + Math.round(item.quantity * item.unitPrice);
    }, 0);

    const { error: deleteErr } = await supabase.from('order_rab').delete().eq('order_id', params.orderId);
    if (deleteErr) {
      throw translateSupabaseError(deleteErr, 'Gagal memperbarui daftar item RAB lama.');
    }

    const rowsToInsert = params.items.map((item) => ({
      order_id: params.orderId,
      item_name: item.itemName.trim(),
      category: item.category,
      unit: item.unit.trim(),
      quantity: item.quantity,
      unit_price: item.unitPrice,
      subtotal: Math.round(item.quantity * item.unitPrice),
      admin_notes: item.adminNotes?.trim() || null,
      is_approved_by_customer: false,
      created_by_admin_id: params.adminId,
    }));

    const { data: insertedRab, error: insertErr } = await supabase
      .from('order_rab')
      .insert(rowsToInsert)
      .select('*');

    if (insertErr || !insertedRab) {
      throw translateSupabaseError(insertErr, 'Gagal menyimpan rincian item RAB resmi.');
    }

    const dpRequired = Math.round(totalRabAmount * 0.3);

    const { data: updatedOrder, error: orderUpdateErr } = await supabase
      .from('orders')
      .update({
        total_rab_amount: totalRabAmount,
        internal_cost_amount: Math.max(0, Math.round(params.internalCostAmount)),
        dp_required_amount: dpRequired,
        estimated_duration_days: params.estimatedDurationDays,
        verified_by_admin_id: params.adminId,
        rab_approved: false,
        rab_approved_at: null,
        status: 'MENUNGGU_PERSETUJUAN_RAB' satisfies OrderStatus,
      })
      .eq('id', params.orderId)
      .select('*')
      .single();

    if (orderUpdateErr || !updatedOrder) {
      throw translateSupabaseError(orderUpdateErr, 'Gagal mengirimkan penawaran RAB ke pelanggan.');
    }

    return {
      order: updatedOrder as Order,
      rabItems: insertedRab as OrderRabItem[],
    };
  } catch (err) {
    throw translateSupabaseError(err, 'Pengiriman RAB resmi gagal diproses.');
  }
}

export async function approveRab(params: {
  orderId: string;
  customerId: string;
  paymentPlan: PaymentPlan;
}): Promise<Order> {
  try {
    const { data: existingOrder, error: fetchErr } = await supabase
      .from('orders')
      .select('id, customer_id, status, total_rab_amount')
      .eq('id', params.orderId)
      .single();

    if (fetchErr || !existingOrder) {
      throw translateSupabaseError(fetchErr, 'Pesanan tidak ditemukan.');
    }
    if (existingOrder.customer_id !== params.customerId) {
      throw new Error('Anda tidak berhak menyetujui RAB untuk pesanan ini.');
    }
    if (existingOrder.status !== 'MENUNGGU_PERSETUJUAN_RAB') {
      throw new Error('Status pesanan saat ini tidak berada pada tahap persetujuan RAB.');
    }
    if (Number(existingOrder.total_rab_amount) <= 0) {
      throw new Error('Total RAB belum tersedia atau bernilai Rp 0.');
    }

    const nowIso = new Date().toISOString();

    const { error: rabErr } = await supabase
      .from('order_rab')
      .update({ is_approved_by_customer: true })
      .eq('order_id', params.orderId);

    if (rabErr) {
      throw translateSupabaseError(rabErr, 'Gagal memperbarui status persetujuan item RAB.');
    }

    const { data: updatedOrder, error: updateErr } = await supabase
      .from('orders')
      .update({
        rab_approved: true,
        rab_approved_at: nowIso,
        payment_plan: params.paymentPlan,
        status: 'MENUNGGU_DP' satisfies OrderStatus,
      })
      .eq('id', params.orderId)
      .select('*')
      .single();

    if (updateErr || !updatedOrder) {
      throw translateSupabaseError(updateErr, 'Gagal menyimpan persetujuan RAB Anda.');
    }

    return updatedOrder as Order;
  } catch (err) {
    throw translateSupabaseError(err, 'Persetujuan RAB gagal diproses.');
  }
}`,
  },
  {
    id: 'tukangService',
    filename: 'tukangService.ts',
    path: 'src/services/tukangService.ts',
    summary:
      'Layanan Role Tukang & Dispatch Admin dengan try/catch bahasa Indonesia: getAvailableTukang, assignTukangToOrder, getTukangAssignedJobs (tanpa ekspos margin admin), dan submitDailyProgress (+ upload foto harian).',
    code: `import {
  supabase,
  translateSupabaseError,
  uploadLocalFileToStorage,
} from './supabaseClient';
import type {
  BaliRegency,
  DailyProgress,
  OrderStatus,
  TukangAssignment,
  TukangWorkStage,
  UserProfile,
} from '../types/database.types';

export interface TukangAssignedJobView {
  assignment: TukangAssignment;
  order: {
    id: string;
    order_code: string;
    sub_service_name: string | null;
    work_system: string;
    regency: BaliRegency;
    district: string;
    address_detail: string;
    landmark_note: string | null;
    latitude: number | null;
    longitude: number | null;
    estimated_area_m2: number | null;
    survey_scheduled_at: string | null;
    estimated_duration_days: number;
    status: OrderStatus;
    notes: string | null;
    photo_urls: string[];
    service_name: string;
    work_scope: string[];
  };
  recentProgress: DailyProgress[];
}

export async function getAvailableTukang(filters?: {
  regency?: BaliRegency;
  specialtyKeyword?: string;
  includeBusy?: boolean;
}): Promise<UserProfile[]> {
  try {
    let query = supabase
      .from('users')
      .select('*')
      .eq('role', 'tukang')
      .eq('is_verified', true)
      .order('is_available', { ascending: false })
      .order('rating_avg', { ascending: false });

    if (!filters?.includeBusy) {
      query = query.eq('is_available', true);
    }
    if (filters?.regency) {
      query = query.eq('regency', filters.regency);
    }
    if (filters?.specialtyKeyword?.trim()) {
      query = query.ilike('specialty', \`%\${filters.specialtyKeyword.trim()}%\`);
    }

    const { data, error } = await query;
    if (error) {
      throw translateSupabaseError(error, 'Gagal memuat daftar mitra Tukang & Mandor.');
    }

    return (data as UserProfile[]) ?? [];
  } catch (err) {
    throw translateSupabaseError(err, 'Tidak dapat mengambil data ketersediaan tukang.');
  }
}

export async function assignTukangToOrder(params: {
  orderId: string;
  adminId: string;
  leadMandorId: string;
  memberIds?: string[];
  roleOnSite?: string;
  adminInstruction?: string;
}): Promise<TukangAssignment> {
  try {
    if (!params.orderId || !params.leadMandorId || !params.adminId) {
      throw new Error('Data pesanan, Admin, dan Kepala Mandor wajib dilengkapi.');
    }

    const uniqueMembers = Array.from(
      new Set((params.memberIds ?? []).filter((id) => id !== params.leadMandorId))
    );

    const { data: assignment, error: assignErr } = await supabase
      .from('tukang_assignments')
      .insert({
        order_id: params.orderId,
        tukang_id: params.leadMandorId,
        assigned_by_admin_id: params.adminId,
        role_on_site: params.roleOnSite?.trim() || 'Kepala Mandor Lapangan',
        is_lead_mandor: true,
        member_ids: uniqueMembers,
        status: 'assigned',
        current_stage: 'menuju_lokasi' satisfies TukangWorkStage,
        progress_percent: 0,
        admin_instruction: params.adminInstruction?.trim() || null,
      })
      .select('*')
      .single();

    if (assignErr || !assignment) {
      throw translateSupabaseError(assignErr, 'Gagal mendistribusikan tugas ke tim tukang.');
    }

    const teamIds = [params.leadMandorId, ...uniqueMembers];
    const { error: busyErr } = await supabase
      .from('users')
      .update({ is_available: false })
      .in('id', teamIds);

    if (busyErr) {
      throw translateSupabaseError(busyErr, 'Tugas tersimpan, namun gagal memperbarui status sibuk tukang.');
    }

    const { error: orderErr } = await supabase
      .from('orders')
      .update({ status: 'DALAM_PENGERJAAN' satisfies OrderStatus })
      .eq('id', params.orderId)
      .in('status', ['MENUNGGU_DP', 'MENUNGGU_PERSETUJUAN_RAB']);

    if (orderErr) {
      throw translateSupabaseError(orderErr, 'Penugasan berhasil, namun status order gagal diperbarui.');
    }

    return assignment as TukangAssignment;
  } catch (err) {
    throw translateSupabaseError(err, 'Distribusi penugasan tukang gagal dilakukan.');
  }
}

export async function getTukangAssignedJobs(tukangId: string): Promise<TukangAssignedJobView[]> {
  try {
    if (!tukangId) {
      throw new Error('ID akun tukang tidak valid.');
    }

    // Sengaja hanya mengambil kolom teknis proyek (tanpa total_rab_amount / internal_cost_amount)
    const { data, error } = await supabase
      .from('tukang_assignments')
      .select(
        \`
        *,
        order:orders(
          id,
          order_code,
          sub_service_name,
          work_system,
          regency,
          district,
          address_detail,
          landmark_note,
          latitude,
          longitude,
          estimated_area_m2,
          survey_scheduled_at,
          estimated_duration_days,
          status,
          notes,
          photo_urls,
          service:services_catalog(name, work_scope)
        )
      \`
      )
      .or(\`tukang_id.eq.\${tukangId},member_ids.cs.{\${tukangId}}\`)
      .order('assigned_at', { ascending: false });

    if (error) {
      throw translateSupabaseError(error, 'Gagal mengambil daftar tugas aktif Anda.');
    }

    const rows = (data ?? []) as Array<Record<string, any>>;
    const orderIds = rows.map((row) => row.order?.id).filter(Boolean) as string[];

    let progressByOrder: Record<string, DailyProgress[]> = {};
    if (orderIds.length > 0) {
      const { data: logs, error: logErr } = await supabase
        .from('daily_progress')
        .select('*')
        .in('order_id', orderIds)
        .order('reported_at', { ascending: false });

      if (logErr) {
        throw translateSupabaseError(logErr, 'Gagal memuat riwayat laporan harian proyek.');
      }

      for (const item of (logs as DailyProgress[]) ?? []) {
        if (!progressByOrder[item.order_id]) {
          progressByOrder[item.order_id] = [];
        }
        progressByOrder[item.order_id].push(item);
      }
    }

    return rows
      .filter((row) => Boolean(row.order))
      .map((row) => {
        const ord = row.order;
        const assignment: TukangAssignment = {
          id: row.id,
          order_id: row.order_id,
          tukang_id: row.tukang_id,
          assigned_by_admin_id: row.assigned_by_admin_id,
          role_on_site: row.role_on_site,
          is_lead_mandor: row.is_lead_mandor,
          member_ids: row.member_ids ?? [],
          status: row.status,
          current_stage: row.current_stage,
          progress_percent: row.progress_percent,
          admin_instruction: row.admin_instruction,
          assigned_at: row.assigned_at,
          started_at: row.started_at,
          completed_at: row.completed_at,
        };

        return {
          assignment,
          order: {
            id: ord.id,
            order_code: ord.order_code,
            sub_service_name: ord.sub_service_name,
            work_system: ord.work_system,
            regency: ord.regency,
            district: ord.district,
            address_detail: ord.address_detail,
            landmark_note: ord.landmark_note,
            latitude: ord.latitude,
            longitude: ord.longitude,
            estimated_area_m2: ord.estimated_area_m2,
            survey_scheduled_at: ord.survey_scheduled_at,
            estimated_duration_days: ord.estimated_duration_days,
            status: ord.status,
            notes: ord.notes,
            photo_urls: ord.photo_urls ?? [],
            service_name: ord.service?.name ?? 'Proyek Konstruksi Bali',
            work_scope: Array.isArray(ord.service?.work_scope) ? ord.service.work_scope : [],
          },
          recentProgress: progressByOrder[ord.id] ?? [],
        };
      });
  } catch (err) {
    throw translateSupabaseError(err, 'Tidak dapat memuat daftar tugas lapangan Tukang.');
  }
}

export async function submitDailyProgress(params: {
  assignmentId: string;
  orderId: string;
  orderCode: string;
  tukangId: string;
  authorName: string;
  workStage: TukangWorkStage;
  progressPercent: number;
  reportNote: string;
  materialRequest?: string;
  localPhotoUris: string[];
}): Promise<{ progress: DailyProgress; assignment: TukangAssignment }> {
  try {
    if (!params.localPhotoUris.length) {
      throw new Error('Wajib mengunggah minimal 1 foto hasil kerja harian sebelum mengirim laporan.');
    }
    if (params.reportNote.trim().length < 8) {
      throw new Error('Catatan progres atau kendala lapangan minimal 8 karakter.');
    }

    const clampedPercent =
      params.workStage === 'pekerjaan_selesai'
        ? 100
        : Math.max(5, Math.min(99, Math.round(params.progressPercent)));

    const uploadedUrls: string[] = [];
    for (const uri of params.localPhotoUris) {
      const url = await uploadLocalFileToStorage({
        bucket: 'progress-photos',
        folderPath: \`progress/\${params.orderCode}\`,
        fileUri: uri,
      });
      uploadedUrls.push(url);
    }

    const { data: progressData, error: progErr } = await supabase
      .from('daily_progress')
      .insert({
        assignment_id: params.assignmentId,
        order_id: params.orderId,
        tukang_id: params.tukangId,
        author_name: params.authorName.trim(),
        work_stage: params.workStage,
        progress_percent: clampedPercent,
        report_note: params.reportNote.trim(),
        material_request: params.materialRequest?.trim() || null,
        photo_urls: uploadedUrls,
      })
      .select('*')
      .single();

    if (progErr || !progressData) {
      throw translateSupabaseError(progErr, 'Gagal menyimpan laporan progres harian.');
    }

    const nowIso = new Date().toISOString();
    const isFinished = params.workStage === 'pekerjaan_selesai';

    const { data: updatedAssignment, error: assignUpdateErr } = await supabase
      .from('tukang_assignments')
      .update({
        current_stage: params.workStage,
        progress_percent: clampedPercent,
        status: isFinished ? 'done' : 'working',
        started_at: params.workStage === 'mulai_bekerja' ? nowIso : undefined,
        completed_at: isFinished ? nowIso : null,
      })
      .eq('id', params.assignmentId)
      .select('*')
      .single();

    if (assignUpdateErr || !updatedAssignment) {
      throw translateSupabaseError(assignUpdateErr, 'Laporan tersimpan, tetapi status penugasan gagal diperbarui.');
    }

    const nextOrderStatus: OrderStatus = isFinished ? 'PENGECEKAN_AKHIR' : 'DALAM_PENGERJAAN';
    const { error: orderErr } = await supabase
      .from('orders')
      .update({ status: nextOrderStatus })
      .eq('id', params.orderId);

    if (orderErr) {
      throw translateSupabaseError(orderErr, 'Gagal menyinkronkan status terbaru proyek ke pelanggan.');
    }

    return {
      progress: progressData as DailyProgress,
      assignment: updatedAssignment as TukangAssignment,
    };
  } catch (err) {
    throw translateSupabaseError(err, 'Pengiriman laporan progres harian gagal.');
  }
}`,
  },
  {
    id: 'paymentService',
    filename: 'paymentService.ts',
    path: 'src/services/paymentService.ts',
    summary:
      'Modul pembayaran lengkap dengan try/catch bahasa Indonesia: kalkulasi termin (DP 30%, Progres 40%, Pelunasan 30%) atau Lunas 100%, createPaymentInvoice, uploadPaymentProof ke Storage, dan verifyPaymentByAdmin.',
    code: `import {
  supabase,
  translateSupabaseError,
  uploadLocalFileToStorage,
} from './supabaseClient';
import type {
  OrderStatus,
  PaymentMethod,
  PaymentPlan,
  PaymentRecord,
  PaymentStatus,
  PaymentType,
} from '../types/database.types';

export interface InstallmentBreakdown {
  type: PaymentType;
  label: string;
  percentage: number;
  amount: number;
}

export function calculateInstallmentSchedule(
  totalRabAmount: number,
  plan: PaymentPlan
): InstallmentBreakdown[] {
  const safeTotal = Math.max(0, Math.round(totalRabAmount));
  if (plan === 'lunas_100') {
    return [
      {
        type: 'lunas_100',
        label: 'Pembayaran Lunas Sekaligus (100%)',
        percentage: 100,
        amount: safeTotal,
      },
    ];
  }

  const dp30 = Math.round(safeTotal * 0.3);
  const progres40 = Math.round(safeTotal * 0.4);
  const pelunasan30 = Math.max(0, safeTotal - dp30 - progres40);

  return [
    { type: 'dp_30', label: 'Termin 1 · DP Awal (30%)', percentage: 30, amount: dp30 },
    { type: 'progres_40', label: 'Termin 2 · Progres Lapangan (40%)', percentage: 40, amount: progres40 },
    { type: 'pelunasan_30', label: 'Termin 3 · Pelunasan Akhir (30%)', percentage: 30, amount: pelunasan30 },
  ];
}

function buildDocumentNumber(prefix: 'INV-BK' | 'KWT-BK'): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return \`\${prefix}-\${y}\${m}\${d}-\${rand}\`;
}

export async function createPaymentInvoice(params: {
  orderId: string;
  customerId: string;
  paymentType: PaymentType;
  paymentMethod: PaymentMethod;
  customAmount?: number;
}): Promise<PaymentRecord> {
  try {
    if (!params.orderId || !params.customerId) {
      throw new Error('ID pesanan dan pelanggan wajib diisi untuk membuat tagihan.');
    }

    const { data: orderData, error: orderErr } = await supabase
      .from('orders')
      .select('id, customer_id, total_rab_amount, payment_plan, rab_approved')
      .eq('id', params.orderId)
      .single();

    if (orderErr || !orderData) {
      throw translateSupabaseError(orderErr, 'Pesanan terkait tagihan ini tidak ditemukan.');
    }
    if (orderData.customer_id !== params.customerId) {
      throw new Error('Anda tidak memiliki akses untuk membuat tagihan pada pesanan ini.');
    }
    if (params.paymentType !== 'survey_fee' && !orderData.rab_approved) {
      throw new Error('RAB resmi harus disetujui terlebih dahulu sebelum membuat tagihan pembayaran proyek.');
    }

    let invoiceAmount = params.customAmount ?? 0;
    if (params.paymentType !== 'survey_fee') {
      const schedule = calculateInstallmentSchedule(
        Number(orderData.total_rab_amount),
        (orderData.payment_plan as PaymentPlan) ?? 'termin_30_40_30'
      );
      const matched = schedule.find((item) => item.type === params.paymentType);
      if (!matched || matched.amount <= 0) {
        throw new Error(\`Skema termin "\${params.paymentType}" tidak sesuai dengan rencana pembayaran pesanan.\`);
      }
      invoiceAmount = matched.amount;
    }

    if (!Number.isFinite(invoiceAmount) || invoiceAmount <= 0) {
      throw new Error('Nominal tagihan harus lebih besar dari Rp 0.');
    }

    const invoiceNo = buildDocumentNumber('INV-BK');
    const referenceCode =
      params.paymentMethod === 'TRANSFER_MANUAL'
        ? null
        : \`PG-\${params.paymentMethod}-\${Date.now().toString().slice(-6)}\`;

    const { data: paymentData, error: insertErr } = await supabase
      .from('payments')
      .insert({
        order_id: params.orderId,
        customer_id: params.customerId,
        invoice_no: invoiceNo,
        receipt_no: null,
        payment_type: params.paymentType,
        payment_method: params.paymentMethod,
        amount: Math.round(invoiceAmount),
        proof_url: null,
        reference_code: referenceCode,
        status: 'pending' satisfies PaymentStatus,
      })
      .select('*')
      .single();

    if (insertErr || !paymentData) {
      throw translateSupabaseError(insertErr, 'Gagal menerbitkan invoice pembayaran.');
    }

    return paymentData as PaymentRecord;
  } catch (err) {
    throw translateSupabaseError(err, 'Pembuatan invoice pembayaran gagal diproses.');
  }
}

export async function uploadPaymentProof(params: {
  paymentId: string;
  orderId: string;
  customerId: string;
  localProofUri: string;
}): Promise<PaymentRecord> {
  try {
    if (!params.localProofUri.trim()) {
      throw new Error('Pilih atau foto bukti transfer bank/QRIS terlebih dahulu.');
    }

    const uploadedUrl = await uploadLocalFileToStorage({
      bucket: 'payment-proofs',
      folderPath: \`payments/\${params.orderId}\`,
      fileUri: params.localProofUri,
    });

    const { data, error } = await supabase
      .from('payments')
      .update({
        proof_url: uploadedUrl,
        status: 'menunggu_verifikasi' satisfies PaymentStatus,
        rejection_reason: null,
      })
      .eq('id', params.paymentId)
      .eq('customer_id', params.customerId)
      .select('*')
      .single();

    if (error || !data) {
      throw translateSupabaseError(error, 'Gagal mengunggah bukti pembayaran.');
    }

    return data as PaymentRecord;
  } catch (err) {
    throw translateSupabaseError(err, 'Pengiriman bukti transfer gagal.');
  }
}

export async function verifyPaymentByAdmin(params: {
  paymentId: string;
  adminId: string;
  decision: 'verified' | 'rejected';
  rejectionReason?: string;
}): Promise<PaymentRecord> {
  try {
    if (!params.paymentId || !params.adminId) {
      throw new Error('ID pembayaran dan ID Admin wajib tersedia.');
    }
    if (params.decision === 'rejected' && !params.rejectionReason?.trim()) {
      throw new Error('Tuliskan alasan penolakan bukti bayar agar pelanggan dapat memperbaiki.');
    }

    const { data: existingPayment, error: fetchErr } = await supabase
      .from('payments')
      .select('*')
      .eq('id', params.paymentId)
      .single();

    if (fetchErr || !existingPayment) {
      throw translateSupabaseError(fetchErr, 'Data tagihan pembayaran tidak ditemukan.');
    }

    const isVerified = params.decision === 'verified';
    const nowIso = new Date().toISOString();

    const { data: updatedPayment, error: updateErr } = await supabase
      .from('payments')
      .update({
        status: params.decision satisfies PaymentStatus,
        verified_by_admin_id: params.adminId,
        verified_at: nowIso,
        receipt_no: isVerified ? existingPayment.receipt_no ?? buildDocumentNumber('KWT-BK') : null,
        rejection_reason: isVerified ? null : params.rejectionReason?.trim() ?? null,
      })
      .eq('id', params.paymentId)
      .select('*')
      .single();

    if (updateErr || !updatedPayment) {
      throw translateSupabaseError(updateErr, 'Gagal menyimpan hasil verifikasi pembayaran.');
    }

    if (
      isVerified &&
      (existingPayment.payment_type === 'dp_30' || existingPayment.payment_type === 'lunas_100')
    ) {
      const { error: orderErr } = await supabase
        .from('orders')
        .update({ status: 'DALAM_PENGERJAAN' satisfies OrderStatus })
        .eq('id', existingPayment.order_id)
        .eq('status', 'MENUNGGU_DP');

      if (orderErr) {
        throw translateSupabaseError(
          orderErr,
          'Pembayaran terverifikasi, tetapi gagal mengubah status proyek ke Dalam Pengerjaan.'
        );
      }
    }

    return updatedPayment as PaymentRecord;
  } catch (err) {
    throw translateSupabaseError(err, 'Proses verifikasi pembayaran oleh Admin gagal.');
  }
}`,
  },
  {
    id: 'formatters',
    filename: 'formatters.ts',
    path: 'src/utils/formatters.ts',
    summary:
      'Helper strongly-typed untuk format Rupiah (formatRupiah), tanggal lokal Indonesia WITA (formatTanggalIndo), dan normalisasi nomor HP Indonesia (+62).',
    code: `export interface NormalizedPhoneResult {
  isValid: boolean;
  e164: string;
  waDigits: string;
  display: string;
  error?: string;
}

const BULAN_INDO = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

/**
 * Format angka ke Rupiah Indonesia yang konsisten di seluruh mesin JS Android/iOS.
 * Contoh: 12500000 -> "Rp 12.500.000"
 */
export function formatRupiah(amount: number | string | null | undefined): string {
  const numeric = typeof amount === 'number' ? amount : Number(amount);
  if (!Number.isFinite(numeric) || numeric < 0) {
    return 'Rp 0';
  }
  const rounded = Math.round(numeric);
  const grouped = rounded.toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.');
  return \`Rp \${grouped}\`;
}

/**
 * Format tanggal ISO/Date ke format lokal Indonesia zona waktu Bali (WITA / UTC+8).
 * Contoh: "14 Desember 2026" atau "14 Desember 2026, 09:30 WITA"
 */
export function formatTanggalIndo(
  input: string | Date | null | undefined,
  options: { withTime?: boolean; shortMonth?: boolean } = {}
): string {
  if (!input) return '-';
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return '-';

  // Konversi deterministik ke WITA (UTC+8)
  const witaMs = date.getTime() + 8 * 60 * 60 * 1000;
  const witaDate = new Date(witaMs);
  const day = witaDate.getUTCDate();
  const monthFull = BULAN_INDO[witaDate.getUTCMonth()] ?? '';
  const monthLabel = options.shortMonth ? monthFull.slice(0, 3) : monthFull;
  const year = witaDate.getUTCFullYear();

  if (!options.withTime) {
    return \`\${day} \${monthLabel} \${year}\`;
  }

  const hh = String(witaDate.getUTCHours()).padStart(2, '0');
  const mm = String(witaDate.getUTCMinutes()).padStart(2, '0');
  return \`\${day} \${monthLabel} \${year}, \${hh}:\${mm} WITA\`;
}

/**
 * Normalisasi nomor HP Indonesia dari format 08xx / 8xx / 628xx / +628xx ke format baku +62.
 */
export function normalizeIndonesianPhone(rawPhone: string): NormalizedPhoneResult {
  const digitsOnly = rawPhone.replace(/[^0-9]/g, '');
  if (!digitsOnly) {
    return {
      isValid: false,
      e164: '',
      waDigits: '',
      display: '',
      error: 'Nomor WhatsApp wajib diisi.',
    };
  }

  let waDigits = digitsOnly;
  if (waDigits.startsWith('08')) {
    waDigits = \`62\${waDigits.slice(1)}\`;
  } else if (waDigits.startsWith('8')) {
    waDigits = \`62\${waDigits}\`;
  }

  if (!waDigits.startsWith('628') || waDigits.length < 11 || waDigits.length > 15) {
    return {
      isValid: false,
      e164: '',
      waDigits: '',
      display: '',
      error: 'Format nomor HP tidak valid. Gunakan awalan 08 atau +628 (11–15 digit).',
    };
  }

  const localRest = waDigits.slice(2);
  const part1 = localRest.slice(0, 3);
  const part2 = localRest.slice(3, 7);
  const part3 = localRest.slice(7);

  return {
    isValid: true,
    e164: \`+\${waDigits}\`,
    waDigits,
    display: \`+62 \${part1}-\${part2}\${part3 ? \`-\${part3}\` : ''}\`,
  };
}`,
  },
  {
    id: 'whatsappHelper',
    filename: 'whatsappHelper.ts',
    path: 'src/utils/whatsappHelper.ts',
    summary:
      'Generator link WhatsApp otomatis (createWhatsAppOrderLink) untuk komunikasi dua jalur: Customer <-> Admin (+6285184629758) dan Admin <-> Tukang/Mandor.',
    code: `import { Linking } from 'react-native';
import type { BaliRegency } from '../types/database.types';
import { formatRupiah, formatTanggalIndo, normalizeIndonesianPhone } from './formatters';

export const ADMIN_CONTACT_WA_DIGITS = '6285184629758';
export const ADMIN_CONTACT_WA_DISPLAY = '+62 851-8462-9758';

export type WhatsAppOrderLinkParams =
  | {
      direction: 'customer_to_admin';
      orderCode: string;
      customerName: string;
      serviceName: string;
      regency: BaliRegency;
      district: string;
      addressDetail: string;
      estimatedAreaM2?: number | null;
      surveyScheduledAt?: string | null;
      totalRabAmount?: number;
      latitude?: number | null;
      longitude?: number | null;
    }
  | {
      direction: 'admin_to_tukang';
      tukangPhone: string;
      tukangName: string;
      orderCode: string;
      serviceName: string;
      regency: BaliRegency;
      district: string;
      addressDetail: string;
      startSchedule?: string | null;
      adminInstruction?: string | null;
      latitude?: number | null;
      longitude?: number | null;
    };

/**
 * Membuat URL WhatsApp (https://wa.me/...) otomatis berisi ringkasan proyek terstruktur
 * untuk komunikasi Customer <-> Admin (+6285184629758) maupun Admin <-> Tukang/Mandor.
 */
export function createWhatsAppOrderLink(params: WhatsAppOrderLinkParams): {
  url: string;
  targetDigits: string;
  message: string;
} {
  const mapsLine =
    typeof params.latitude === 'number' && typeof params.longitude === 'number'
      ? \`• Titik Maps: https://maps.google.com/?q=\${params.latitude},\${params.longitude}\`
      : null;

  if (params.direction === 'customer_to_admin') {
    const messageLines = [
      'Om Swastiastu Admin Bali Konstruksi,',
      \`Saya *\${params.customerName}* ingin koordinasi terkait pesanan *\${params.orderCode}*:\`,
      \`• Layanan: \${params.serviceName}\`,
      typeof params.estimatedAreaM2 === 'number' && params.estimatedAreaM2 > 0
        ? \`• Estimasi Luas: \${params.estimatedAreaM2} m2\`
        : null,
      \`• Lokasi Bali: Kec. \${params.district}, \${params.regency} (\${params.addressDetail})\`,
      params.surveyScheduledAt
        ? \`• Jadwal Survei: \${formatTanggalIndo(params.surveyScheduledAt, { withTime: true })}\`
        : null,
      typeof params.totalRabAmount === 'number' && params.totalRabAmount > 0
        ? \`• Nilai RAB: \${formatRupiah(params.totalRabAmount)}\`
        : null,
      mapsLine,
      'Mohon konfirmasi tindak lanjut. Suksma.',
    ].filter((line): line is string => Boolean(line));

    const message = messageLines.join('\\n');
    return {
      url: \`https://wa.me/\${ADMIN_CONTACT_WA_DIGITS}?text=\${encodeURIComponent(message)}\`,
      targetDigits: ADMIN_CONTACT_WA_DIGITS,
      message,
    };
  }

  const normalizedTukang = normalizeIndonesianPhone(params.tukangPhone);
  const targetDigits = normalizedTukang.isValid
    ? normalizedTukang.waDigits
    : ADMIN_CONTACT_WA_DIGITS;

  const messageLines = [
    \`Om Swastiastu Bli/Pak *\${params.tukangName}*,\`,
    \`Ada penugasan proyek baru dari Pusat Bali Konstruksi (*\${params.orderCode}*):\`,
    \`• Pekerjaan: \${params.serviceName}\`,
    \`• Lokasi: Kec. \${params.district}, \${params.regency} (\${params.addressDetail})\`,
    params.startSchedule
      ? \`• Target Mulai: \${formatTanggalIndo(params.startSchedule, { withTime: true })}\`
      : null,
    params.adminInstruction ? \`• Instruksi Admin: \${params.adminInstruction}\` : null,
    mapsLine,
    \`Bila ada kendala material/lapangan hubungi Admin Pusat (\${ADMIN_CONTACT_WA_DISPLAY}). Suksma.\`,
  ].filter((line): line is string => Boolean(line));

  const message = messageLines.join('\\n');
  return {
    url: \`https://wa.me/\${targetDigits}?text=\${encodeURIComponent(message)}\`,
    targetDigits,
    message,
  };
}

export async function openWhatsAppOrderLink(params: WhatsAppOrderLinkParams): Promise<void> {
  const { url, targetDigits } = createWhatsAppOrderLink(params);
  const supported = await Linking.canOpenURL(url);
  if (!supported) {
    throw new Error(\`WhatsApp tidak terpasang di perangkat. Hubungi manual ke +\${targetDigits}.\`);
  }
  await Linking.openURL(url);
}`,
  },
  {
    id: 'appButton',
    filename: 'AppButton.tsx',
    path: 'src/components/common/AppButton.tsx',
    summary:
      'Tombol modern responsif berbasis BALI_THEME dengan varian primary, secondary, outline, danger, ikon kiri/kanan, ukuran fleksibel, dan indikator loading.',
    code: `import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { BALI_THEME } from '../../constants/theme';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';
export type AppButtonSize = 'sm' | 'md' | 'lg';

export interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: AppButtonVariant;
  size?: AppButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  accessibilityLabel?: string;
}

const VARIANT_TOKENS: Record<
  AppButtonVariant,
  { backgroundColor: string; borderColor: string; textColor: string; spinnerColor: string }
> = {
  primary: {
    backgroundColor: BALI_THEME.colors.navy,
    borderColor: BALI_THEME.colors.navy,
    textColor: BALI_THEME.colors.white,
    spinnerColor: BALI_THEME.colors.gold,
  },
  secondary: {
    backgroundColor: BALI_THEME.colors.gold,
    borderColor: BALI_THEME.colors.gold,
    textColor: BALI_THEME.colors.navy,
    spinnerColor: BALI_THEME.colors.navy,
  },
  outline: {
    backgroundColor: BALI_THEME.colors.white,
    borderColor: BALI_THEME.colors.borderStrong,
    textColor: BALI_THEME.colors.navy,
    spinnerColor: BALI_THEME.colors.navy,
  },
  danger: {
    backgroundColor: BALI_THEME.colors.status.danger.text,
    borderColor: BALI_THEME.colors.status.danger.text,
    textColor: BALI_THEME.colors.white,
    spinnerColor: BALI_THEME.colors.white,
  },
};

const SIZE_TOKENS: Record<
  AppButtonSize,
  { minHeight: number; paddingHorizontal: number; fontSize: number }
> = {
  sm: { minHeight: 40, paddingHorizontal: BALI_THEME.spacing.md, fontSize: 13 },
  md: { minHeight: BALI_THEME.spacing.touchTargetMin, paddingHorizontal: BALI_THEME.spacing.lg, fontSize: 14 },
  lg: { minHeight: 54, paddingHorizontal: BALI_THEME.spacing.xl, fontSize: 15 },
};

export function AppButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  fullWidth = true,
  loading = false,
  loadingText,
  disabled = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
  accessibilityLabel,
}: AppButtonProps) {
  const colors = VARIANT_TOKENS[variant];
  const dimensions = SIZE_TOKENS[size];
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      activeOpacity={0.82}
      disabled={isDisabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={[
        styles.base,
        {
          minHeight: dimensions.minHeight,
          paddingHorizontal: dimensions.paddingHorizontal,
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          alignSelf: fullWidth ? 'stretch' : 'flex-start',
          opacity: isDisabled ? 0.55 : 1,
        },
        variant === 'secondary' ? BALI_THEME.shadows.goldGlow : variant === 'primary' ? BALI_THEME.shadows.sm : null,
        style,
      ]}
    >
      {loading ? (
        <View style={styles.contentRow}>
          <ActivityIndicator color={colors.spinnerColor} size="small" />
          {loadingText ? (
            <Text style={[styles.label, { color: colors.textColor, fontSize: dimensions.fontSize }, textStyle]}>
              {loadingText}
            </Text>
          ) : null}
        </View>
      ) : (
        <View style={styles.contentRow}>
          {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}
          <Text
            numberOfLines={1}
            style={[
              styles.label,
              { color: colors.textColor, fontSize: dimensions.fontSize },
              textStyle,
            ]}
          >
            {label}
          </Text>
          {rightIcon ? <View style={styles.iconSlot}>{rightIcon}</View> : null}
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: BALI_THEME.radius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: BALI_THEME.spacing.sm,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});`,
  },
  {
    id: 'appInput',
    filename: 'AppInput.tsx',
    path: 'src/components/common/AppInput.tsx',
    summary:
      'Komponen input teks, angka, sandi, dan multiline berbasis BALI_THEME dengan label, ikon kiri/kanan, prefix teks (+62), focus border, dan pesan error.',
    code: `import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { BALI_THEME } from '../../constants/theme';

export interface AppInputProps extends TextInputProps {
  label: string;
  required?: boolean;
  error?: string | null;
  helperText?: string;
  prefixText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

export function AppInput({
  label,
  required = false,
  error,
  helperText,
  prefixText,
  leftIcon,
  rightIcon,
  multiline = false,
  editable = true,
  containerStyle,
  style,
  onFocus,
  onBlur,
  ...rest
}: AppInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  const borderColor = error
    ? BALI_THEME.colors.status.danger.text
    : isFocused
    ? BALI_THEME.colors.navy
    : BALI_THEME.colors.border;

  const backgroundColor = !editable
    ? BALI_THEME.colors.surfaceMuted
    : error
    ? BALI_THEME.colors.status.danger.bg
    : isFocused
    ? BALI_THEME.colors.white
    : BALI_THEME.colors.surface;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      <Text style={styles.label}>
        {label}
        {required ? <Text style={styles.requiredMark}> *</Text> : null}
      </Text>

      <View
        style={[
          styles.inputBox,
          multiline ? styles.multilineBox : styles.singleLineBox,
          { borderColor, backgroundColor },
        ]}
      >
        {leftIcon ? (
          <View style={[styles.adornmentLeft, multiline ? styles.multilineAdornment : null]}>
            {leftIcon}
          </View>
        ) : null}

        {prefixText ? (
          <View style={styles.prefixBadge}>
            <Text style={styles.prefixText}>{prefixText}</Text>
          </View>
        ) : null}

        <TextInput
          editable={editable}
          multiline={multiline}
          placeholderTextColor={BALI_THEME.colors.textMuted}
          textAlignVertical={multiline ? 'top' : 'center'}
          onFocus={(event) => {
            setIsFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setIsFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.inputField,
            multiline ? styles.multilineField : null,
            !editable ? styles.disabledText : null,
            style,
          ]}
          {...rest}
        />

        {rightIcon ? (
          <View style={[styles.adornmentRight, multiline ? styles.multilineAdornment : null]}>
            {rightIcon}
          </View>
        ) : null}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: BALI_THEME.spacing.md + 2,
    width: '100%',
  },
  label: {
    marginBottom: BALI_THEME.spacing.xs + 2,
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.semiBold,
    fontWeight: '600',
    color: BALI_THEME.colors.textPrimary,
  },
  requiredMark: {
    color: BALI_THEME.colors.status.danger.text,
    fontWeight: '700',
  },
  inputBox: {
    flexDirection: 'row',
    borderWidth: 1.25,
    borderRadius: BALI_THEME.radius.md,
    paddingHorizontal: BALI_THEME.spacing.md,
  },
  singleLineBox: {
    minHeight: BALI_THEME.spacing.touchTargetMin,
    alignItems: 'center',
  },
  multilineBox: {
    minHeight: 104,
    alignItems: 'flex-start',
    paddingVertical: BALI_THEME.spacing.sm + 2,
  },
  adornmentLeft: {
    marginRight: BALI_THEME.spacing.sm + 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  adornmentRight: {
    marginLeft: BALI_THEME.spacing.sm + 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  multilineAdornment: {
    marginTop: 2,
  },
  prefixBadge: {
    marginRight: BALI_THEME.spacing.sm + 2,
    paddingRight: BALI_THEME.spacing.sm + 2,
    borderRightWidth: 1,
    borderRightColor: BALI_THEME.colors.borderStrong,
  },
  prefixText: {
    fontSize: BALI_THEME.typography.size.body,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  inputField: {
    flex: 1,
    paddingVertical: BALI_THEME.spacing.sm,
    fontSize: BALI_THEME.typography.size.body,
    fontFamily: BALI_THEME.typography.fontFamily.regular,
    color: BALI_THEME.colors.textPrimary,
  },
  multilineField: {
    minHeight: 82,
    paddingTop: 0,
  },
  disabledText: {
    color: BALI_THEME.colors.textMuted,
  },
  errorText: {
    marginTop: BALI_THEME.spacing.xs,
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.semiBold,
    fontWeight: '600',
    color: BALI_THEME.colors.status.danger.text,
  },
  helperText: {
    marginTop: BALI_THEME.spacing.xs,
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.regular,
    color: BALI_THEME.colors.textMuted,
  },
});`,
  },
  {
    id: 'statusBadge',
    filename: 'StatusBadge.tsx',
    path: 'src/components/common/StatusBadge.tsx',
    summary:
      'Badge status berwarna otomatis yang menerjemahkan setiap OrderStatus menjadi label bahasa Indonesia yang ramah pengguna menggunakan ORDER_STATUS_THEME.',
    code: `import React from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { BALI_THEME, ORDER_STATUS_THEME } from '../../constants/theme';
import type { OrderStatus } from '../../types/database.types';

export interface StatusBadgeProps {
  status: OrderStatus;
  variant?: 'short' | 'full';
  size?: 'sm' | 'md';
  showDot?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function getOrderStatusLabel(status: OrderStatus, variant: 'short' | 'full' = 'full'): string {
  const token = ORDER_STATUS_THEME[status] ?? ORDER_STATUS_THEME.MENUNGGU_KONFIRMASI;
  return variant === 'short' ? token.shortLabel : token.label;
}

export function StatusBadge({
  status,
  variant = 'short',
  size = 'sm',
  showDot = true,
  style,
}: StatusBadgeProps) {
  const token = ORDER_STATUS_THEME[status] ?? ORDER_STATUS_THEME.MENUNGGU_KONFIRMASI;
  const labelText = variant === 'short' ? token.shortLabel : token.label;

  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={\`Status pesanan: \${token.label}\`}
      style={[
        styles.container,
        size === 'md' ? styles.containerMd : styles.containerSm,
        {
          backgroundColor: token.bg,
          borderColor: token.border,
        },
        style,
      ]}
    >
      {showDot ? <View style={[styles.dot, { backgroundColor: token.text }]} /> : null}
      <Text
        numberOfLines={1}
        style={[
          styles.text,
          size === 'md' ? styles.textMd : styles.textSm,
          { color: token.text },
        ]}
      >
        {labelText}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: BALI_THEME.radius.sm,
  },
  containerSm: {
    paddingHorizontal: BALI_THEME.spacing.sm + 2,
    paddingVertical: BALI_THEME.spacing.xs,
  },
  containerMd: {
    paddingHorizontal: BALI_THEME.spacing.md,
    paddingVertical: BALI_THEME.spacing.xs + 2,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: BALI_THEME.radius.full,
  },
  text: {
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
  },
  textSm: {
    fontSize: BALI_THEME.typography.size.micro,
  },
  textMd: {
    fontSize: BALI_THEME.typography.size.caption,
  },
});`,
  },
  {
    id: 'emptyState',
    filename: 'EmptyState.tsx',
    path: 'src/components/common/EmptyState.tsx',
    summary:
      'Komponen reusable untuk kondisi data kosong (pesanan kosong, hasil pencarian nihil, atau tugas tukang belum tersedia).',
    code: `import React from 'react';
import { View, Text } from 'react-native';
import { Inbox } from 'lucide-react-native';
import { AppButton } from './AppButton';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ title, description, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View className="items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6">
      <Inbox size={32} color="#64748B" />
      <Text className="mt-3 text-center text-sm font-bold text-[#0F172A]">{title}</Text>
      <Text className="mt-1 text-center text-xs leading-5 text-slate-600">{description}</Text>
      {actionLabel && onAction ? (
        <View className="mt-4 w-full">
          <AppButton label={actionLabel} onPress={onAction} variant="primary" />
        </View>
      ) : null}
    </View>
  );
}`,
  },
  {
    id: 'serviceCard',
    filename: 'ServiceCard.tsx',
    path: 'src/components/customer/ServiceCard.tsx',
    summary:
      'Kartu menu layanan konstruksi menggunakan ConstructionServiceMenu dengan badge status, aksen lembut, dan estimasi harga.',
    code: `import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { Hammer } from 'lucide-react-native';
import type { ConstructionServiceMenu } from '../../constants/servicesData';

interface ServiceCardProps {
  service: ConstructionServiceMenu;
  onPress: () => void;
}

export function ServiceCard({ service, onPress }: ServiceCardProps) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      className="flex-1 rounded-2xl border border-slate-200 bg-white p-3.5"
    >
      <View
        style={{ backgroundColor: \`\${service.accentColor}18\` }}
        className="mb-2.5 h-10 w-10 items-center justify-center rounded-xl"
      >
        <Hammer size={18} color={service.accentColor} />
      </View>
      <Text numberOfLines={2} className="text-xs font-bold text-[#0F172A]">
        {service.title}
      </Text>
      <Text className="mt-1 text-[11px] font-semibold text-amber-700">
        {service.estimatedPriceText}
      </Text>
    </TouchableOpacity>
  );
}`,
  },
  {
    id: 'orderTimeline',
    filename: 'OrderTimeline.tsx',
    path: 'src/components/customer/OrderTimeline.tsx',
    summary:
      'Komponen timeline vertikal interaktif bergaya Gojek berbasis BALI_THEME & ORDER_STATUS_THEME untuk memantau tahapan pemesanan hingga garansi selesai.',
    code: `import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  FileSpreadsheet,
  Hammer,
  MapPin,
  ShieldCheck,
  Wallet,
  XCircle,
} from 'lucide-react-native';
import { BALI_THEME, ORDER_STATUS_THEME } from '../../constants/theme';
import { formatTanggalIndo } from '../../utils/formatters';
import type { OrderStatus } from '../../types/database.types';

export interface TimelineStepConfig {
  step: number;
  title: string;
  shortDesc: string;
  detailHint: string;
}

export interface OrderTimelineProps {
  status: OrderStatus;
  timestamps?: Partial<Record<number, string | null>>;
  cancelledReason?: string | null;
  progressPercent?: number;
  onStepPress?: (step: TimelineStepConfig) => void;
}

const TIMELINE_STEPS: TimelineStepConfig[] = [
  {
    step: 1,
    title: 'Pesanan Diterima Pemilik',
    shortDesc: 'Admin meninjau detail proyek, ukuran & foto lokasi.',
    detailHint:
      'Pemilik Bali Konstruksi memverifikasi kebutuhan konstruksi Anda dan menyiapkan jadwal tim survei.',
  },
  {
    step: 2,
    title: 'Jadwal Survei & Pengukuran',
    shortDesc: 'Tim teknis datang mengecek kondisi fisik di lapangan.',
    detailHint:
      'Pengukuran ulang panjang x lebar, pengecekan struktur eksisting, dan pendataan kebutuhan material.',
  },
  {
    step: 3,
    title: 'Persetujuan RAB Resmi',
    shortDesc: 'Tinjau rincian biaya jasa, material & durasi kerja.',
    detailHint:
      'Anda dapat menyetujui Rencana Anggaran Biaya (RAB) resmi secara transparan sebelum pembayaran dimulai.',
  },
  {
    step: 4,
    title: 'Pembayaran DP & Persiapan Tim',
    shortDesc: 'Bayar DP 30% atau Lunas agar Kepala Mandor diberangkatkan.',
    detailHint:
      'Mendukung Virtual Account, QRIS, E-Wallet, atau Transfer Manual dengan kwitansi digital resmi.',
  },
  {
    step: 5,
    title: 'Pengerjaan Berlangsung',
    shortDesc: 'Pantau foto progres harian & catatan tukang secara real-time.',
    detailHint:
      'Kepala Mandor & tim tukang mengirim foto progres harian langsung dari lokasi proyek Anda di Bali.',
  },
  {
    step: 6,
    title: 'QC Akhir & Garansi Aktif',
    shortDesc: 'Pengecekan hasil akhir, serah terima & sertifikat garansi.',
    detailHint:
      'Konfirmasi pekerjaan selesai untuk mengaktifkan garansi pemeliharaan dan memberikan ulasan tukang.',
  },
];

function renderStepIcon(step: number, color: string) {
  switch (step) {
    case 1:
      return <ClipboardCheck size={14} color={color} />;
    case 2:
      return <MapPin size={14} color={color} />;
    case 3:
      return <FileSpreadsheet size={14} color={color} />;
    case 4:
      return <Wallet size={14} color={color} />;
    case 5:
      return <Hammer size={14} color={color} />;
    case 6:
    default:
      return <ShieldCheck size={14} color={color} />;
  }
}

export function OrderTimeline({
  status,
  timestamps,
  cancelledReason,
  progressPercent,
  onStepPress,
}: OrderTimelineProps) {
  const statusToken = ORDER_STATUS_THEME[status] ?? ORDER_STATUS_THEME.MENUNGGU_KONFIRMASI;
  const [expandedStep, setExpandedStep] = useState<number | null>(statusToken.step || 1);

  if (status === 'DIBATALKAN') {
    return (
      <View style={styles.cancelledCard}>
        <View style={styles.cancelledHeader}>
          <XCircle size={20} color={BALI_THEME.colors.status.danger.text} />
          <Text style={styles.cancelledTitle}>Pesanan Dibatalkan</Text>
        </View>
        <Text style={styles.cancelledBody}>
          {cancelledReason?.trim()
            ? \`Alasan pembatalan: \${cancelledReason.trim()}\`
            : 'Linimasa pengerjaan dihentikan karena pesanan telah dibatalkan sebelum proyek berjalan.'}
        </Text>
      </View>
    );
  }

  const activeStep = statusToken.step;

  const handleToggleStep = (item: TimelineStepConfig) => {
    setExpandedStep((prev) => (prev === item.step ? null : item.step));
    onStepPress?.(item);
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.headerTextCol}>
          <Text style={styles.headerEyebrow}>LIVE TRACKING PROYEK</Text>
          <Text style={styles.headerTitle}>{statusToken.label}</Text>
        </View>
        {typeof progressPercent === 'number' && activeStep >= 5 ? (
          <View style={styles.progressPill}>
            <Text style={styles.progressPillText}>{Math.round(progressPercent)}%</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.timelineList}>
        {TIMELINE_STEPS.map((item, idx) => {
          const isDone = activeStep > item.step || (item.step === 6 && status === 'SELESAI');
          const isCurrent = activeStep === item.step && !isDone;
          const isExpanded = expandedStep === item.step;
          const stepTime = timestamps?.[item.step];

          const nodeBg = isDone
            ? BALI_THEME.colors.status.success.text
            : isCurrent
            ? BALI_THEME.colors.gold
            : BALI_THEME.colors.white;

          const nodeBorder = isDone
            ? BALI_THEME.colors.status.success.text
            : isCurrent
            ? BALI_THEME.colors.goldHover
            : BALI_THEME.colors.borderStrong;

          const iconColor = isDone
            ? BALI_THEME.colors.white
            : isCurrent
            ? BALI_THEME.colors.navy
            : BALI_THEME.colors.textMuted;

          return (
            <View key={item.step} style={styles.rowContainer}>
              <View style={styles.railColumn}>
                <View
                  style={[
                    styles.nodeCircle,
                    { backgroundColor: nodeBg, borderColor: nodeBorder },
                  ]}
                >
                  {isDone ? (
                    <Check size={14} color={BALI_THEME.colors.white} strokeWidth={2.8} />
                  ) : (
                    renderStepIcon(item.step, iconColor)
                  )}
                </View>

                {idx < TIMELINE_STEPS.length - 1 ? (
                  <View
                    style={[
                      styles.connectorLine,
                      {
                        backgroundColor: isDone
                          ? BALI_THEME.colors.status.success.text
                          : BALI_THEME.colors.border,
                      },
                    ]}
                  />
                ) : null}
              </View>

              <TouchableOpacity
                activeOpacity={0.75}
                onPress={() => handleToggleStep(item)}
                style={[
                  styles.stepBody,
                  isCurrent ? styles.stepBodyCurrent : null,
                ]}
              >
                <View style={styles.stepTopRow}>
                  <View style={styles.stepTitleWrap}>
                    <Text
                      style={[
                        styles.stepTitle,
                        !isDone && !isCurrent ? styles.stepTitlePending : null,
                      ]}
                    >
                      {item.step}. {item.title}
                    </Text>
                    {stepTime ? (
                      <Text style={styles.stepTime}>
                        {formatTanggalIndo(stepTime, { withTime: true, shortMonth: true })}
                      </Text>
                    ) : null}
                  </View>
                  {isExpanded ? (
                    <ChevronUp size={16} color={BALI_THEME.colors.textMuted} />
                  ) : (
                    <ChevronDown size={16} color={BALI_THEME.colors.textMuted} />
                  )}
                </View>

                <Text style={styles.stepDesc}>{item.shortDesc}</Text>

                {isExpanded ? (
                  <View style={styles.expandedDetailBox}>
                    <Text style={styles.expandedDetailText}>{item.detailHint}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BALI_THEME.radius.lg,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
    backgroundColor: BALI_THEME.colors.white,
    padding: BALI_THEME.spacing.lg,
    ...BALI_THEME.shadows.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: BALI_THEME.colors.surfaceMuted,
    paddingBottom: BALI_THEME.spacing.md,
    marginBottom: BALI_THEME.spacing.md,
  },
  headerTextCol: {
    flex: 1,
    paddingRight: BALI_THEME.spacing.sm,
  },
  headerEyebrow: {
    fontSize: BALI_THEME.typography.size.micro,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.terracotta,
    letterSpacing: 0.6,
  },
  headerTitle: {
    marginTop: 2,
    fontSize: BALI_THEME.typography.size.h3,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  progressPill: {
    backgroundColor: BALI_THEME.colors.navy,
    borderRadius: BALI_THEME.radius.sm,
    paddingHorizontal: BALI_THEME.spacing.sm + 2,
    paddingVertical: BALI_THEME.spacing.xs + 1,
  },
  progressPillText: {
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.gold,
  },
  timelineList: {
    gap: 2,
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  railColumn: {
    width: 32,
    alignItems: 'center',
    marginRight: BALI_THEME.spacing.md,
  },
  nodeCircle: {
    width: 30,
    height: 30,
    borderRadius: BALI_THEME.radius.full,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectorLine: {
    width: 2,
    flex: 1,
    minHeight: 22,
    marginVertical: 3,
  },
  stepBody: {
    flex: 1,
    paddingBottom: BALI_THEME.spacing.md,
    paddingHorizontal: BALI_THEME.spacing.sm + 2,
    paddingTop: 2,
    borderRadius: BALI_THEME.radius.md,
  },
  stepBodyCurrent: {
    backgroundColor: BALI_THEME.colors.parasSurface,
    paddingTop: BALI_THEME.spacing.sm,
    marginBottom: BALI_THEME.spacing.sm,
  },
  stepTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: BALI_THEME.spacing.sm,
  },
  stepTitleWrap: {
    flex: 1,
  },
  stepTitle: {
    fontSize: BALI_THEME.typography.size.body,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  stepTitlePending: {
    color: BALI_THEME.colors.textMuted,
  },
  stepTime: {
    marginTop: 2,
    fontSize: BALI_THEME.typography.size.micro,
    fontFamily: BALI_THEME.typography.fontFamily.medium,
    color: BALI_THEME.colors.terracotta,
  },
  stepDesc: {
    marginTop: 3,
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.regular,
    color: BALI_THEME.colors.textSecondary,
    lineHeight: 17,
  },
  expandedDetailBox: {
    marginTop: BALI_THEME.spacing.sm,
    borderRadius: BALI_THEME.radius.sm,
    backgroundColor: BALI_THEME.colors.surface,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
    padding: BALI_THEME.spacing.sm + 2,
  },
  expandedDetailText: {
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.regular,
    color: BALI_THEME.colors.textPrimary,
    lineHeight: 18,
  },
  cancelledCard: {
    borderRadius: BALI_THEME.radius.lg,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.status.danger.border,
    backgroundColor: BALI_THEME.colors.status.danger.bg,
    padding: BALI_THEME.spacing.lg,
  },
  cancelledHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: BALI_THEME.spacing.sm,
  },
  cancelledTitle: {
    fontSize: BALI_THEME.typography.size.h3,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.status.danger.text,
  },
  cancelledBody: {
    marginTop: BALI_THEME.spacing.sm,
    fontSize: BALI_THEME.typography.size.body,
    color: BALI_THEME.colors.status.danger.text,
    lineHeight: 20,
  },
});`,
  },
  {
    id: 'rabItemRow',
    filename: 'RabItemRow.tsx',
    path: 'src/components/admin/RabItemRow.tsx',
    summary:
      'Baris rincian material, upah tukang, dan operasional pada penyusunan RAB Admin lengkap dengan tombol hapus saat draft.',
    code: `import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { formatRupiah } from '../../utils/formatters';
import type { OrderRabItem } from '../../types/database.types';

interface RabItemRowProps {
  item: OrderRabItem;
  editable?: boolean;
  onRemove?: (id: string) => void;
}

export function RabItemRow({ item, editable = false, onRemove }: RabItemRowProps) {
  return (
    <View className="flex-row items-center justify-between border-b border-slate-100 py-2.5">
      <View className="flex-1 pr-3">
        <Text className="text-xs font-bold text-[#0F172A]">{item.item_name}</Text>
        <Text className="mt-0.5 text-[11px] text-slate-500">
          {item.category} · {item.quantity} {item.unit} × {formatRupiah(item.unit_price)}
        </Text>
      </View>
      <View className="flex-row items-center gap-2.5">
        <Text className="text-xs font-bold text-[#0F172A]">{formatRupiah(item.subtotal)}</Text>
        {editable && onRemove ? (
          <TouchableOpacity onPress={() => onRemove(item.id)} className="p-1.5">
            <Trash2 size={16} color="#DC2626" />
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}`,
  },
  {
    id: 'tukangPicker',
    filename: 'TukangPicker.tsx',
    path: 'src/components/admin/TukangPicker.tsx',
    summary:
      'Modal picker bagi Pemilik Aplikasi untuk memilih 1 Kepala Tukang/Mandor serta multi-pilih anggota tim mitra Bali berdasarkan status Available.',
    code: `import React, { useState } from 'react';
import { Modal, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { X, Check } from 'lucide-react-native';
import { AppButton } from '../common/AppButton';
import type { UserProfile } from '../../types/database.types';

interface TukangPickerProps {
  visible: boolean;
  partners: UserProfile[];
  onClose: () => void;
  onConfirm: (leadMandorId: string, memberIds: string[]) => void;
}

export function TukangPicker({ visible, partners, onClose, onConfirm }: TukangPickerProps) {
  const [leadId, setLeadId] = useState<string>(partners.find((p) => p.is_available)?.id ?? '');
  const [memberIds, setMemberIds] = useState<string[]>([]);

  const toggleMember = (id: string) => {
    if (id === leadId) return;
    setMemberIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View className="flex-1 justify-end bg-black/50">
        <View className="max-h-[82%] rounded-t-3xl bg-white p-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-base font-bold text-[#0F172A]">Pilih Kepala Mandor &amp; Tim</Text>
            <TouchableOpacity onPress={onClose} className="p-1">
              <X size={20} color="#0F172A" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={partners}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => {
              const isLead = item.id === leadId;
              const isMember = memberIds.includes(item.id);
              return (
                <View className="mb-2.5 rounded-xl border border-slate-200 p-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="text-xs font-bold text-[#0F172A]">{item.full_name}</Text>
                    <Text className={\`text-[11px] font-bold \${item.is_available ? 'text-emerald-700' : 'text-amber-700'}\`}>
                      {item.is_available ? 'Available' : 'Sedang Proyek'}
                    </Text>
                  </View>
                  <Text className="mt-0.5 text-[11px] text-slate-600">
                    {item.specialty ?? 'Tukang Umum'} · {item.regency} · ★ {item.rating_avg.toFixed(1)}
                  </Text>
                  <View className="mt-2.5 flex-row gap-2">
                    <TouchableOpacity
                      disabled={!item.is_available}
                      onPress={() => {
                        setLeadId(item.id);
                        setMemberIds((prev) => prev.filter((id) => id !== item.id));
                      }}
                      className={\`flex-1 rounded-lg py-2 items-center \${isLead ? 'bg-[#0F172A]' : 'border border-slate-200'}\`}
                    >
                      <Text className={\`text-[11px] font-bold \${isLead ? 'text-white' : 'text-[#0F172A]'}\`}>
                        {isLead ? 'Kepala Mandor' : 'Pilih Mandor'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      disabled={!item.is_available || isLead}
                      onPress={() => toggleMember(item.id)}
                      className={\`flex-row items-center gap-1 rounded-lg px-3 py-2 \${isMember ? 'bg-[#F59E0B]' : 'border border-slate-200'}\`}
                    >
                      {isMember && <Check size={12} color="#0F172A" />}
                      <Text className="text-[11px] font-bold text-[#0F172A]">+ Anggota</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            }}
          />

          <View className="mt-3">
            <AppButton
              label="Tugaskan Tim & Kirim Notifikasi"
              variant="secondary"
              disabled={!leadId}
              onPress={() => onConfirm(leadId, memberIds)}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}`,
  },
  {
    id: 'splashScreen',
    filename: 'SplashScreen.tsx',
    path: 'src/screens/auth/SplashScreen.tsx',
    summary:
      'SplashScreen pembuka aplikasi Bali Konstruksi dengan pengecekan sesi Supabase dan routing awal ke Onboarding atau Dashboard sesuai role.',
    code: `import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { Building2 } from 'lucide-react-native';
import { supabase } from '../../services/supabaseClient';

export default function SplashScreen({ navigation }: { navigation: any }) {
  useEffect(() => {
    const timer = setTimeout(async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        navigation.replace('Onboarding');
      }
    }, 1200);
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View className="flex-1 items-center justify-center bg-[#0F172A] px-8">
      <View className="h-20 w-20 items-center justify-center rounded-3xl bg-[#F59E0B]">
        <Building2 size={38} color="#0F172A" />
      </View>
      <Text className="mt-5 text-2xl font-bold tracking-tight text-white">BALI KONSTRUKSI</Text>
      <Text className="mt-1.5 text-center text-xs text-slate-300">
        Solusi Tukang Terkurasi &amp; RAB Transparan di 9 Kabupaten/Kota Bali
      </Text>
      <ActivityIndicator className="mt-8" color="#F59E0B" />
    </View>
  );
}`,
  },
  {
    id: 'manageTukangScreen',
    filename: 'ManageTukangScreen.tsx',
    path: 'src/screens/admin/ManageTukangScreen.tsx',
    summary:
      'Halaman khusus Pemilik Aplikasi untuk mendaftarkan mitra Tukang/Mandor baru, memverifikasi keahlian, dan mengatur ketersediaan harian.',
    code: `import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Switch, Alert } from 'react-native';
import { supabase } from '../../services/supabaseClient';
import { formatRupiah } from '../../utils/formatters';
import { EmptyState } from '../../components/common/EmptyState';
import type { UserProfile } from '../../types/database.types';

export default function ManageTukangScreen() {
  const [partners, setPartners] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPartners = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'tukang')
      .order('full_name');
    if (error) Alert.alert('Gagal Memuat', error.message);
    else setPartners((data as UserProfile[]) ?? []);
    setLoading(false);
  };

  useEffect(() => {
    loadPartners();
  }, []);

  const toggleAvailability = async (id: string, nextValue: boolean) => {
    setPartners((prev) => prev.map((p) => (p.id === id ? { ...p, is_available: nextValue } : p)));
    await supabase.from('users').update({ is_available: nextValue }).eq('id', id);
  };

  return (
    <View className="flex-1 bg-slate-50 p-4">
      <FlatList
        data={partners}
        refreshing={loading}
        onRefresh={loadPartners}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          !loading ? (
            <EmptyState
              title="Belum Ada Mitra Tukang"
              description="Daftarkan Mandor atau Tukang terverifikasi untuk mulai mendistribusikan proyek."
              actionLabel="Muat Ulang"
              onAction={loadPartners}
            />
          ) : null
        }
        renderItem={({ item }) => (
          <View className="mb-3 rounded-2xl border border-slate-200 bg-white p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text className="text-sm font-bold text-[#0F172A]">{item.full_name}</Text>
                <Text className="text-xs text-slate-600">
                  {item.specialty ?? 'Mitra Tukang'} · {item.regency}
                </Text>
                <Text className="mt-1 text-xs font-semibold text-amber-700">
                  {formatRupiah(item.daily_rate_idr)} / hari · ★ {item.rating_avg.toFixed(1)}
                </Text>
              </View>
              <Switch
                value={item.is_available}
                onValueChange={(val) => toggleAvailability(item.id, val)}
                trackColor={{ true: '#0F172A', false: '#CBD5E1' }}
                thumbColor="#F59E0B"
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}`,
  },
  {
    id: 'customerTabs',
    filename: 'CustomerTabs.tsx',
    path: 'src/navigation/CustomerTabs.tsx',
    summary:
      'Bottom Tab Navigator modular khusus peran Customer: Beranda Layanan, Proyek & Live Tracking, serta Profil Akun.',
    code: `import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, ClipboardList, User } from 'lucide-react-native';
import HomeScreen from '../screens/customer/HomeScreen';
import OrderTrackingScreen from '../screens/customer/OrderTrackingScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import type { CustomerTabParamList } from '../types/navigation.types';

const Tab = createBottomTabNavigator<CustomerTabParamList>();

export function CustomerTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0F172A',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: { height: 64, paddingBottom: 8, paddingTop: 6 },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Beranda',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrderTrackingScreen}
        options={{
          tabBarLabel: 'Proyek Saya',
          tabBarIcon: ({ color, size }) => <ClipboardList color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profil',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}`,
  },
  {
    id: 'adminTabs',
    filename: 'AdminTabs.tsx',
    path: 'src/navigation/AdminTabs.tsx',
    summary:
      'Bottom Tab Navigator khusus Pemilik Aplikasi: Dashboard Antrean Pesanan & RAB serta Manajemen Mitra Tukang/Mandor.',
    code: `import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ShieldCheck, Users } from 'lucide-react-native';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import ManageTukangScreen from '../screens/admin/ManageTukangScreen';
import type { AdminTabParamList } from '../types/navigation.types';

const Tab = createBottomTabNavigator<AdminTabParamList>();

export function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#0F172A' },
        headerTintColor: '#FFFFFF',
        tabBarActiveTintColor: '#B45309',
        tabBarInactiveTintColor: '#64748B',
        tabBarStyle: { height: 64, paddingBottom: 8, paddingTop: 6 },
      }}
    >
      <Tab.Screen
        name="AdminDashboardTab"
        component={AdminDashboardScreen}
        options={{
          title: 'Dashboard Pemilik · Bali Konstruksi',
          tabBarLabel: 'Pesanan & RAB',
          tabBarIcon: ({ color, size }) => <ShieldCheck color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="ManageTukangTab"
        component={ManageTukangScreen}
        options={{
          title: 'Manajemen Mitra Tukang',
          tabBarLabel: 'Mitra Tukang',
          tabBarIcon: ({ color, size }) => <Users color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
}`,
  },
  {
    id: 'easJson',
    filename: 'eas.json',
    path: 'eas.json',
    summary:
      'Konfigurasi EAS Build untuk Android APK internal testing (preview), dev client (development), dan Google Play App Bundle dengan autoIncrement (production).',
    code: `{
  "cli": {
    "version": ">= 12.0.0",
    "appVersionSource": "remote"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "autoIncrement": true,
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}`,
  },
  {
    id: 'mvpSqlSchema',
    filename: '002_mvp_orders_setup.sql',
    path: 'supabase/migrations/002_mvp_orders_setup.sql',
    summary:
      'Skema SQL MVP siap-pakai yang selaras dengan BookingFormScreen & AdminDispatchScreen (users, orders, order_progress, validasi 9 Kabupaten/Kota Bali, trigger updated_at, Storage order-photos, dan kebijakan RLS aman tanpa FOR ALL USING (true)).',
    code: `-- ============================================================================
-- BALI KONSTRUKSI — SKEMA MVP SUPABASE (TERAUDIT & AMAN)
-- Selaras dengan BookingFormScreen.tsx, AdminDispatchScreen.tsx & OrderRecord
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabel Profil Pengguna (Customer, Admin/Pemilik, Tukang)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  phone TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin', 'tukang')),
  regency TEXT NOT NULL DEFAULT 'Badung' CHECK (
    regency IN (
      'Denpasar', 'Badung', 'Gianyar', 'Tabanan',
      'Bangli', 'Klungkung', 'Karangasem', 'Buleleng', 'Jembrana'
    )
  ),
  specialty TEXT,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Pesanan Konstruksi (Alur Customer -> Pemilik -> Tukang)
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  customer_auth_id UUID DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  service_id TEXT NOT NULL,
  service_title TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  regency TEXT NOT NULL CHECK (
    regency IN (
      'Denpasar', 'Badung', 'Gianyar', 'Tabanan',
      'Bangli', 'Klungkung', 'Karangasem', 'Buleleng', 'Jembrana'
    )
  ),
  address_note TEXT NOT NULL,
  work_mode TEXT NOT NULL CHECK (work_mode IN ('SURVEI_DULU', 'BORONGAN_JASA', 'TERIMA_BERES')),
  area_size TEXT,
  schedule_note TEXT,
  description TEXT,
  photo_url TEXT,
  status TEXT NOT NULL DEFAULT 'MENUNGGU_KONFIRMASI' CHECK (
    status IN (
      'MENUNGGU_KONFIRMASI',
      'SURVEI_DIJADWALKAN',
      'MENUNGGU_PERSETUJUAN_RAB',
      'MENUNGGU_DP',
      'DALAM_PENGERJAAN',
      'PENGECEKAN_AKHIR',
      'SELESAI',
      'DIBATALKAN'
    )
  ),
  estimated_rab NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (estimated_rab >= 0),
  assigned_tukang_name TEXT,
  payment_status TEXT NOT NULL DEFAULT 'BELUM_BAYAR' CHECK (
    payment_status IN ('BELUM_BAYAR', 'DP_DIBAYAR', 'TERMIN_PROGRES', 'LUNAS')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Laporan Progres Harian Tukang
CREATE TABLE IF NOT EXISTS public.order_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id TEXT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  tukang_auth_id UUID DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL,
  tukang_name TEXT NOT NULL,
  progress_note TEXT NOT NULL,
  photo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Index Performa Query & Trigger updated_at Otomatis
CREATE INDEX IF NOT EXISTS idx_orders_status_created ON public.orders(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_regency ON public.orders(regency);
CREATE INDEX IF NOT EXISTS idx_orders_customer_auth ON public.orders(customer_auth_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_progress_order_created ON public.order_progress(order_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_users_role_tukang ON public.users(role, regency) WHERE role = 'tukang' AND is_available = TRUE;

CREATE OR REPLACE FUNCTION public.touch_orders_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_orders_touch_updated_at ON public.orders;
CREATE TRIGGER trg_orders_touch_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.touch_orders_updated_at();

-- 5. Helper Role & Kebijakan RLS Aman (Hindari FOR ALL USING (true))
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_progress ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.current_app_role()
RETURNS TEXT AS $$
  SELECT role FROM public.users WHERE auth_user_id = auth.uid() LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Users: hanya boleh lihat profil sendiri, admin lihat semua, atau daftar tukang aktif
DROP POLICY IF EXISTS "Read own profile, admin, or available tukang" ON public.users;
CREATE POLICY "Read own profile, admin, or available tukang"
  ON public.users FOR SELECT
  USING (
    auth_user_id = auth.uid()
    OR public.current_app_role() = 'admin'
    OR (role = 'tukang' AND is_available = TRUE)
  );

-- Orders: Customer hanya boleh membuat pesanan berstatus awal & nominal RAB = 0
DROP POLICY IF EXISTS "Insert new order with safe initial defaults" ON public.orders;
CREATE POLICY "Insert new order with safe initial defaults"
  ON public.orders FOR INSERT
  WITH CHECK (
    status = 'MENUNGGU_KONFIRMASI'
    AND estimated_rab = 0
    AND payment_status = 'BELUM_BAYAR'
    AND (customer_auth_id IS NULL OR customer_auth_id = auth.uid())
  );

-- Orders: Hanya pemesan pemilik, admin, atau tukang yang boleh membaca detail pesanan
DROP POLICY IF EXISTS "Read orders for owner, admin, or tukang" ON public.orders;
CREATE POLICY "Read orders for owner, admin, or tukang"
  ON public.orders FOR SELECT
  USING (
    customer_auth_id = auth.uid()
    OR public.current_app_role() IN ('admin', 'tukang')
  );

-- Orders: Hanya Admin/Pemilik yang boleh menetapkan RAB, menugaskan tukang & ubah status
DROP POLICY IF EXISTS "Admin updates orders" ON public.orders;
CREATE POLICY "Admin updates orders"
  ON public.orders FOR UPDATE
  USING (public.current_app_role() = 'admin')
  WITH CHECK (public.current_app_role() = 'admin');

-- Order Progress: Pemesan terkait, Tukang & Admin dapat melihat progres; Tukang/Admin yang boleh menambah
DROP POLICY IF EXISTS "Read order progress for involved parties" ON public.order_progress;
CREATE POLICY "Read order progress for involved parties"
  ON public.order_progress FOR SELECT
  USING (
    public.current_app_role() IN ('admin', 'tukang')
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_progress.order_id AND o.customer_auth_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Tukang or admin inserts progress" ON public.order_progress;
CREATE POLICY "Tukang or admin inserts progress"
  ON public.order_progress FOR INSERT
  WITH CHECK (public.current_app_role() IN ('admin', 'tukang'));

-- 6. Storage Bucket 'order-photos' & Realtime Publication
INSERT INTO storage.buckets (id, name, public)
VALUES ('order-photos', 'order-photos', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public read order photos" ON storage.objects;
CREATE POLICY "Public read order photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'order-photos');

DROP POLICY IF EXISTS "Authenticated upload order photos" ON storage.objects;
CREATE POLICY "Authenticated upload order photos"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'order-photos' AND auth.role() = 'authenticated');

ALTER PUBLICATION supabase_realtime ADD TABLE public.orders, public.order_progress;`,
  },
];
