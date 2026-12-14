export interface FolderNavTarget {
  tab:
    | 'folders'
    | 'sql'
    | 'theme'
    | 'code'
    | 'auth'
    | 'customerHome'
    | 'bookingFlow'
    | 'adminDispatch'
    | 'tukangApp'
    | 'finalPhase'
    | 'extendedModules'
    | 'qaAudit'
    | 'projectTree';
  subId?: string;
}

export interface FolderNode {
  name: string;
  type: 'folder' | 'file';
  description?: string;
  codeKey?: CodeTabId;
  navTarget?: FolderNavTarget;
  children?: FolderNode[];
}

export type CodeTabId =
  | 'install'
  | 'app'
  | 'navigator'
  | 'theme'
  | 'tailwind'
  | 'types'
  | 'supabase'
  | 'sql';

export interface CodeArtifact {
  id: CodeTabId;
  filename: string;
  path: string;
  language: 'bash' | 'tsx' | 'ts' | 'js' | 'sql';
  summary: string;
  code: string;
}

export const FOLDER_STRUCTURE: FolderNode[] = [
  {
    name: 'bali-konstruksi',
    type: 'folder',
    description: 'Root proyek React Native (Expo) + TypeScript + Tailwind CSS (NativeWind) + Supabase',
    children: [
      {
        name: 'app.config.ts',
        type: 'file',
        description: 'Konfigurasi Expo, izin GPS/Kamera, & identitas aplikasi',
        navTarget: { tab: 'projectTree', subId: 'appConfig' },
      },
      {
        name: 'eas.json',
        type: 'file',
        description: 'Konfigurasi EAS Build Android (APK preview & App Bundle produksi Play Store)',
        navTarget: { tab: 'projectTree', subId: 'easJson' },
      },
      {
        name: 'package.json',
        type: 'file',
        description: 'Daftar library & script build',
        navTarget: { tab: 'projectTree', subId: 'packageJson' },
      },
      {
        name: '.env',
        type: 'file',
        description: 'Template variabel lingkungan (Supabase URL/Key, WhatsApp Admin +6285184629758, Google Maps Key)',
        navTarget: { tab: 'projectTree', subId: 'envTemplate' },
      },
      {
        name: 'src',
        type: 'folder',
        description: 'Kode sumber utama modular berbasis peran & fitur',
        children: [
          {
            name: 'types',
            type: 'folder',
            description: 'Definisi TypeScript agar terhindar dari error tipe data',
            children: [
              {
                name: 'database.types.ts',
                type: 'file',
                description: 'Tipe tabel Supabase (User, Order, RAB, Tukang, Payment)',
                codeKey: 'types',
                navTarget: { tab: 'code', subId: 'types' },
              },
              {
                name: 'navigation.types.ts',
                type: 'file',
                description: 'Tipe parameter antar halaman (React Navigation)',
                navTarget: { tab: 'projectTree', subId: 'navigationTypes' },
              },
            ],
          },
          {
            name: 'constants',
            type: 'folder',
            description: 'Data statis & sistem desain',
            children: [
              {
                name: 'theme.ts',
                type: 'file',
                description: 'Palet warna (Navy, Gold, White), ukuran font, & shadow',
                codeKey: 'theme',
                navTarget: { tab: 'theme' },
              },
              {
                name: 'baliLocations.ts',
                type: 'file',
                description: 'Data 9 Kabupaten/Kota & Kecamatan di Bali',
                navTarget: { tab: 'projectTree', subId: 'baliLocations' },
              },
              {
                name: 'servicesData.ts',
                type: 'file',
                description: 'Katalog lengkap jasa konstruksi & estimasi harga',
                navTarget: { tab: 'projectTree', subId: 'servicesData' },
              },
            ],
          },
          {
            name: 'services',
            type: 'folder',
            description: 'Koneksi API & logika backend Supabase',
            children: [
              {
                name: 'supabaseClient.ts',
                type: 'file',
                description: 'Inisialisasi koneksi Supabase',
                codeKey: 'supabase',
                navTarget: { tab: 'code', subId: 'supabase' },
              },
              {
                name: 'authService.ts',
                type: 'file',
                description: 'Login OTP WA, Register, & cek Role user',
                navTarget: { tab: 'projectTree', subId: 'authService' },
              },
              {
                name: 'orderService.ts',
                type: 'file',
                description: 'Buat pesanan, input RAB, & update status',
                navTarget: { tab: 'projectTree', subId: 'orderService' },
              },
              {
                name: 'tukangService.ts',
                type: 'file',
                description: 'Distribusi tugas & upload foto progres harian',
                navTarget: { tab: 'projectTree', subId: 'tukangService' },
              },
              {
                name: 'paymentService.ts',
                type: 'file',
                description: 'Hitung termin (DP/Progres/Lunas) & verifikasi bayar',
                navTarget: { tab: 'projectTree', subId: 'paymentService' },
              },
            ],
          },
          {
            name: 'utils',
            type: 'folder',
            description: 'Fungsi pembantu (Helper)',
            children: [
              {
                name: 'formatters.ts',
                type: 'file',
                description: 'Format Rupiah (Rp), tanggal Indonesia, & nomor HP (+62)',
                navTarget: { tab: 'projectTree', subId: 'formatters' },
              },
              {
                name: 'whatsappHelper.ts',
                type: 'file',
                description: 'Generator link wa.me otomatis beserta ringkasan order (+6285184629758)',
                navTarget: { tab: 'projectTree', subId: 'whatsappHelper' },
              },
              {
                name: 'orderStateMachine.ts',
                type: 'file',
                description: 'Guard transisi status 3-role & anti bentrok status (Audit QA)',
                navTarget: { tab: 'qaAudit', subId: 'orderStateMachine' },
              },
            ],
          },
          {
            name: 'components',
            type: 'folder',
            description: 'Komponen UI yang bisa dipakai ulang (Reusable)',
            children: [
              {
                name: 'common',
                type: 'folder',
                children: [
                  {
                    name: 'AppButton.tsx',
                    type: 'file',
                    description: 'Tombol standar (Primary, Amber, Outline, Danger, Loading)',
                    navTarget: { tab: 'projectTree', subId: 'appButton' },
                  },
                  {
                    name: 'AppInput.tsx',
                    type: 'file',
                    description: 'Input form dengan label, ikon, & pesan error',
                    navTarget: { tab: 'projectTree', subId: 'appInput' },
                  },
                  {
                    name: 'StatusBadge.tsx',
                    type: 'file',
                    description: 'Label status berwarna (Menunggu, Survei, Dikerjakan, Selesai)',
                    navTarget: { tab: 'projectTree', subId: 'statusBadge' },
                  },
                  {
                    name: 'EmptyState.tsx',
                    type: 'file',
                    description: 'Tampilan saat daftar pesanan/data masih kosong',
                    navTarget: { tab: 'projectTree', subId: 'emptyState' },
                  },
                ],
              },
              {
                name: 'customer',
                type: 'folder',
                children: [
                  {
                    name: 'ServiceCard.tsx',
                    type: 'file',
                    description: 'Kartu menu layanan di Home',
                    navTarget: { tab: 'projectTree', subId: 'serviceCard' },
                  },
                  {
                    name: 'AllServicesModal.tsx',
                    type: 'file',
                    description: 'Modal semua layanan dengan pencarian & filter kategori Bali',
                    navTarget: { tab: 'customerHome', subId: 'allServicesModal' },
                  },
                  {
                    name: 'ServiceDetailSheet.tsx',
                    type: 'file',
                    description: 'Bottom sheet rincian cakupan kerja, catatan & CTA pilih layanan',
                    navTarget: { tab: 'customerHome', subId: 'serviceDetailSheet' },
                  },
                  {
                    name: 'OrderTimeline.tsx',
                    type: 'file',
                    description: 'Garis waktu pelacakan progres ala Gojek',
                    navTarget: { tab: 'projectTree', subId: 'orderTimeline' },
                  },
                ],
              },
              {
                name: 'admin',
                type: 'folder',
                children: [
                  {
                    name: 'RabItemRow.tsx',
                    type: 'file',
                    description: 'Baris rincian material & jasa pada form RAB',
                    navTarget: { tab: 'projectTree', subId: 'rabItemRow' },
                  },
                  {
                    name: 'TukangPicker.tsx',
                    type: 'file',
                    description: 'Modal pemilihan Kepala Tukang/Mandor & tim',
                    navTarget: { tab: 'projectTree', subId: 'tukangPicker' },
                  },
                ],
              },
            ],
          },
          {
            name: 'screens',
            type: 'folder',
            description: 'Halaman utama dibagi berdasarkan peran (Role)',
            children: [
              {
                name: 'auth',
                type: 'folder',
                children: [
                  {
                    name: 'SplashScreen.tsx',
                    type: 'file',
                    description: 'Splash Screen & cek sesi Supabase awal',
                    navTarget: { tab: 'projectTree', subId: 'splashScreen' },
                  },
                  {
                    name: 'OnboardingScreen.tsx',
                    type: 'file',
                    description: '3 slide interaktif keunggulan Bali Konstruksi',
                    navTarget: { tab: 'auth', subId: 'splashOnboarding' },
                  },
                  {
                    name: 'LoginScreen.tsx',
                    type: 'file',
                    description: 'Login OTP WhatsApp (+62) & Email/Password',
                    navTarget: { tab: 'auth', subId: 'loginScreen' },
                  },
                  {
                    name: 'RegisterScreen.tsx',
                    type: 'file',
                    description: 'Registrasi Customer + dropdown Kabupaten/Kecamatan Bali',
                    navTarget: { tab: 'auth', subId: 'registerScreen' },
                  },
                ],
              },
              {
                name: 'customer',
                type: 'folder',
                children: [
                  {
                    name: 'HomeMenuScreen.tsx',
                    type: 'file',
                    description: 'Menu utama & katalog layanan konstruksi Bali (GPS, Banner, Grid 4 kolom, Paket & Portofolio)',
                    navTarget: { tab: 'customerHome', subId: 'homeScreen' },
                  },
                  {
                    name: 'ServiceDetailScreen.tsx',
                    type: 'file',
                    description: 'Cakupan kerja, standar material & tarif per m2/titik',
                    navTarget: { tab: 'customerHome', subId: 'serviceDetailScreen' },
                  },
                  {
                    name: 'BookingFormScreen.tsx',
                    type: 'file',
                    description: 'Form pemesanan cerdas, ukuran m2, foto lapangan & pin Maps Bali',
                    navTarget: { tab: 'bookingFlow', subId: 'createOrderScreen' },
                  },
                  {
                    name: 'OrderTrackingScreen.tsx',
                    type: 'file',
                    description: 'Live tracking 6 tahap ala Gojek, galeri foto tukang & garansi',
                    navTarget: { tab: 'finalPhase', subId: 'liveOrderTrackingScreen' },
                  },
                  {
                    name: 'PaymentScreen.tsx',
                    type: 'file',
                    description: 'Pembayaran Termin 30/40/30 vs Lunas, VA/QRIS/Manual & Invoice PDF',
                    navTarget: { tab: 'finalPhase', subId: 'paymentCheckoutScreen' },
                  },
                ],
              },
              {
                name: 'admin',
                type: 'folder',
                description: 'Panel Pemilik Aplikasi',
                children: [
                  {
                    name: 'AdminDashboardScreen.tsx',
                    type: 'file',
                    description: 'Statistik real-time & daftar pesanan masuk',
                    navTarget: { tab: 'adminDispatch', subId: 'adminDashboardScreen' },
                  },
                  {
                    name: 'AdminDispatchScreen.tsx',
                    type: 'file',
                    description: 'Kelola antrean pesanan, jadwal survei, RAB resmi & distribusi ke tukang 9 area Bali',
                    navTarget: { tab: 'adminDispatch', subId: 'adminDispatchScreen' },
                  },
                  {
                    name: 'AdminOrderDetailScreen.tsx',
                    type: 'file',
                    description: 'Verifikasi foto/Maps, input RAB resmi & verifikasi bukti bayar',
                    navTarget: { tab: 'adminDispatch', subId: 'adminOrderDetailScreen' },
                  },
                  {
                    name: 'ManageTukangScreen.tsx',
                    type: 'file',
                    description: 'Manajemen daftar Tukang/Mandor & status ketersediaan',
                    navTarget: { tab: 'projectTree', subId: 'manageTukangScreen' },
                  },
                ],
              },
              {
                name: 'tukang',
                type: 'folder',
                description: 'Panel Mitra Tukang / Mandor',
                children: [
                  {
                    name: 'TukangHomeScreen.tsx',
                    type: 'file',
                    description: 'Daftar tugas aktif tanpa margin pemilik + tombol navigasi Maps',
                    navTarget: { tab: 'tukangApp', subId: 'tukangHomeScreen' },
                  },
                  {
                    name: 'TukangJobDetailScreen.tsx',
                    type: 'file',
                    description: 'Update 4 tahap kerja & wajib unggah foto progres harian',
                    navTarget: { tab: 'tukangApp', subId: 'tukangJobDetailScreen' },
                  },
                ],
              },
            ],
          },
          {
            name: 'navigation',
            type: 'folder',
            description: 'Pengaturan perpindahan layar',
            children: [
              {
                name: 'RootNavigator.tsx',
                type: 'file',
                description: 'Pemisah otomatis rute Auth vs Customer vs Admin vs Tukang',
                codeKey: 'navigator',
                navTarget: { tab: 'code', subId: 'navigator' },
              },
              {
                name: 'CustomerTabs.tsx',
                type: 'file',
                description: 'Bottom Tab Bar untuk Customer',
                navTarget: { tab: 'projectTree', subId: 'customerTabs' },
              },
              {
                name: 'AdminTabs.tsx',
                type: 'file',
                description: 'Bottom Tab Bar untuk Pemilik Aplikasi',
                navTarget: { tab: 'projectTree', subId: 'adminTabs' },
              },
            ],
          },
        ],
      },
      {
        name: 'supabase/migrations/001_bali_konstruksi_schema.sql',
        type: 'file',
        description: 'Skema PostgreSQL Supabase lengkap (7 tabel, RLS, trigger auto-RAB, Realtime)',
        codeKey: 'sql',
        navTarget: { tab: 'sql' },
      },
      {
        name: 'supabase/migrations/002_mvp_orders_setup.sql',
        type: 'file',
        description: 'Skema MVP ringkas (users, orders, order_progress) + Storage order-photos & RLS teraudit',
        navTarget: { tab: 'projectTree', subId: 'mvpSqlSchema' },
      },
    ],
  },
];

export const CODE_ARTIFACTS: Record<CodeTabId, CodeArtifact> = {
  install: {
    id: 'install',
    filename: 'install-dependencies.sh',
    path: 'Terminal / Expo CLI',
    language: 'bash',
    summary:
      'Perintah instalasi lengkap untuk proyek React Native (Expo) + TypeScript, React Navigation v7, NativeWind v4, Supabase JS SDK, dan modul perangkat Android (GPS & Kamera).',
    code: `# 1. Inisialisasi proyek Expo TypeScript baru
npx create-expo-app@latest BaliKonstruksi --template blank-typescript
cd BaliKonstruksi

# 2. Instalasi React Navigation (Native Stack & Bottom Tabs)
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npx expo install react-native-screens react-native-safe-area-context

# 3. Instalasi NativeWind v4 + Tailwind CSS + Ikon Lucide
npm install nativewind tailwindcss@^3.4.17 lucide-react-native
npx expo install react-native-svg react-native-reanimated

# 4. Instalasi Supabase Client, AsyncStorage & Secure Env
npm install @supabase/supabase-js @react-native-async-storage/async-storage react-native-url-polyfill

# 5. Instalasi Fitur Native (Lokasi Survei GPS Bali & Upload Foto Proyek/RAB)
npx expo install expo-location expo-image-picker expo-font @expo-google-fonts/plus-jakarta-sans

# 6. Konfigurasi .env (simpan di root proyek, jangan commit ke Git)
# EXPO_PUBLIC_SUPABASE_URL=https://PROJECT_ID_ANDA.supabase.co
# EXPO_PUBLIC_SUPABASE_ANON_KEY=ISI_ANON_KEY_SUPABASE_ANDA
# EXPO_PUBLIC_ADMIN_WHATSAPP=6285184629758

# 7. Samakan versi dependensi dengan Expo SDK & cek kesiapan proyek
npx expo install --fix
npx expo-doctor

# 8. Login Expo & Build APK Android (Preview) atau App Bundle (Production) di server EAS
npx eas-cli login
npx eas-cli build --platform android --profile preview
# Untuk rilis Google Play Store (.aab):
# npx eas-cli build --platform android --profile production`,
  },

  sql: {
    id: 'sql',
    filename: '001_bali_konstruksi_schema.sql',
    path: 'supabase/migrations/001_bali_konstruksi_schema.sql',
    language: 'sql',
    summary:
      'Skema PostgreSQL lengkap untuk Supabase: 7 tabel relasional, tipe ENUM wilayah 9 Kabupaten/Kota Bali, trigger kalkulasi otomatis total RAB, kebijakan RLS per peran, dan Realtime publication.',
    code: `-- ============================================================================
-- BALI KONSTRUKSI — SUPABASE POSTGRESQL SCHEMA
-- Wilayah Layanan: Provinsi Bali (9 Kabupaten/Kota)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. ENUM DEFINITIONS
CREATE TYPE public.user_role AS ENUM ('customer', 'admin', 'tukang');

CREATE TYPE public.bali_regency AS ENUM (
  'Denpasar',
  'Badung',
  'Gianyar',
  'Tabanan',
  'Bangli',
  'Klungkung',
  'Karangasem',
  'Buleleng',
  'Jembrana'
);

CREATE TYPE public.order_status AS ENUM (
  'pending_review',     -- Pesanan baru masuk ke Dashboard Admin
  'survey_scheduled',   -- Admin menjadwalkan survei lapangan
  'rab_sent',           -- Admin mengirim rincian RAB ke Customer
  'dp_paid',            -- Customer menyetujui RAB & membayar DP (menunggu verifikasi/dispatch)
  'in_progress',        -- Admin telah menugaskan Mandor/Tukang & pekerjaan berjalan
  'completed',          -- Pekerjaan selesai & diserahterimakan
  'cancelled'           -- Pesanan dibatalkan
);

CREATE TYPE public.rab_category AS ENUM ('material', 'upah_tukang', 'operasional');
CREATE TYPE public.assignment_status AS ENUM ('assigned', 'accepted', 'working', 'done', 'declined');
CREATE TYPE public.payment_type AS ENUM ('survey_fee', 'dp_30', 'progres_40', 'pelunasan_30', 'lunas_100');
CREATE TYPE public.payment_status AS ENUM ('pending', 'verified', 'rejected');

-- 2. TABEL USERS (Terhubung dengan Supabase auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  role public.user_role NOT NULL DEFAULT 'customer',
  regency public.bali_regency NOT NULL DEFAULT 'Denpasar',
  address TEXT,
  avatar_url TEXT,
  -- Kolom khusus Mitra Tukang / Mandor
  specialty TEXT,                       -- misal: 'Mandor Sipil', 'Batu Paras & Gaya Bali', 'MEP Listrik'
  daily_rate_idr NUMERIC(12, 0) DEFAULT 0,
  experience_years INTEGER DEFAULT 0,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  rating_avg NUMERIC(3, 2) NOT NULL DEFAULT 0.00,
  total_jobs_done INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. TABEL SERVICES_CATALOG (Kategori Konstruksi Lengkap)
CREATE TABLE public.services_catalog (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,               -- 'Bangun Baru', 'Renovasi', 'Arsitektur Bali', 'MEP', 'Kolam & Taman'
  description TEXT NOT NULL,
  price_unit TEXT NOT NULL,             -- 'per m2', 'per titik', 'per paket'
  estimated_price_min NUMERIC(14, 0) NOT NULL,
  estimated_price_max NUMERIC(14, 0) NOT NULL,
  base_survey_fee NUMERIC(12, 0) NOT NULL DEFAULT 150000,
  icon_name TEXT NOT NULL DEFAULT 'Hammer',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. TABEL ORDERS (Tracking Lengkap dari Survei hingga Selesai)
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_code TEXT UNIQUE NOT NULL,      -- Format otomatis: BK-202612-0001
  customer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  service_id UUID NOT NULL REFERENCES public.services_catalog(id) ON DELETE RESTRICT,
  regency public.bali_regency NOT NULL,
  district TEXT NOT NULL,               -- Kecamatan, misal: 'Ubud', 'Kuta Utara', 'Sanur'
  address_detail TEXT NOT NULL,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  estimated_area_m2 NUMERIC(10, 2),
  survey_date TIMESTAMPTZ,
  status public.order_status NOT NULL DEFAULT 'pending_review',
  total_rab_amount NUMERIC(15, 0) NOT NULL DEFAULT 0,
  dp_required_amount NUMERIC(15, 0) NOT NULL DEFAULT 0,
  notes TEXT,
  photo_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  verified_by_admin_id UUID REFERENCES public.users(id),
  verified_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. TABEL ORDER_RAB (Rincian Biaya Transparan oleh Admin)
CREATE TABLE public.order_rab (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  item_name TEXT NOT NULL,
  category public.rab_category NOT NULL,
  unit TEXT NOT NULL,                   -- 'm2', 'm3', 'sak', 'HOK', 'ls'
  quantity NUMERIC(10, 2) NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(14, 0) NOT NULL CHECK (unit_price >= 0),
  subtotal NUMERIC(15, 0) GENERATED ALWAYS AS (ROUND(quantity * unit_price)) STORED,
  admin_notes TEXT,
  is_approved_by_customer BOOLEAN NOT NULL DEFAULT FALSE,
  approved_at TIMESTAMPTZ,
  created_by_admin_id UUID NOT NULL REFERENCES public.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. TABEL TUKANG_ASSIGNMENTS (Distribusi Pekerjaan oleh Admin)
CREATE TABLE public.tukang_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  tukang_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  assigned_by_admin_id UUID NOT NULL REFERENCES public.users(id),
  role_on_site TEXT NOT NULL DEFAULT 'Mandor Pelaksana',
  status public.assignment_status NOT NULL DEFAULT 'assigned',
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  admin_instruction TEXT,
  daily_report_notes TEXT,
  progress_photo_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  UNIQUE(order_id, tukang_id)
);

-- 7. TABEL PAYMENTS (Pembayaran Terverifikasi: Survei, DP 30%, Termin 50%, Pelunasan 20%)
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  payment_type public.payment_type NOT NULL,
  amount NUMERIC(15, 0) NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL,         -- 'Transfer BCA', 'Transfer BPD Bali', 'QRIS', 'Virtual Account'
  proof_url TEXT,
  status public.payment_status NOT NULL DEFAULT 'pending',
  verified_by_admin_id UUID REFERENCES public.users(id),
  verified_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. TABEL REVIEWS (Ulasan Customer & Perhitungan Rating Tukang)
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  order_id UUID UNIQUE NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  tukang_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  work_quality_score INTEGER NOT NULL CHECK (work_quality_score BETWEEN 1 AND 5),
  punctuality_score INTEGER NOT NULL CHECK (punctuality_score BETWEEN 1 AND 5),
  comment TEXT,
  photo_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. INDEXES UNTUK PERFORMA QUERY
CREATE INDEX idx_users_role_regency ON public.users(role, regency) WHERE is_verified = TRUE;
CREATE INDEX idx_orders_status_created ON public.orders(status, created_at DESC);
CREATE INDEX idx_orders_customer ON public.orders(customer_id, created_at DESC);
CREATE INDEX idx_orders_regency ON public.orders(regency);
CREATE INDEX idx_order_rab_order ON public.order_rab(order_id);
CREATE INDEX idx_assignments_tukang ON public.tukang_assignments(tukang_id, status);
CREATE INDEX idx_payments_order ON public.payments(order_id, status);

-- 10. TRIGGERS OTOMATIS (UPDATED_AT, ORDER_CODE, SYNC TOTAL RAB, RATING TUKANG)
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_orders_updated_at BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();
CREATE TRIGGER trg_order_rab_updated_at BEFORE UPDATE ON public.order_rab
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE SEQUENCE IF NOT EXISTS public.order_code_seq START 1;

CREATE OR REPLACE FUNCTION public.generate_order_code()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_code IS NULL OR NEW.order_code = '' THEN
    NEW.order_code := 'BK-' || TO_CHAR(NOW(), 'YYYYMM') || '-' || LPAD(NEXTVAL('public.order_code_seq')::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_orders_code BEFORE INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.generate_order_code();

-- Otomatis hitung ulang total_rab_amount & dp_required_amount (30%) pada tabel orders
CREATE OR REPLACE FUNCTION public.sync_order_rab_totals()
RETURNS TRIGGER AS $$
DECLARE
  v_order_id UUID;
  v_total NUMERIC(15, 0);
BEGIN
  v_order_id := COALESCE(NEW.order_id, OLD.order_id);
  SELECT COALESCE(SUM(subtotal), 0) INTO v_total FROM public.order_rab WHERE order_id = v_order_id;
  UPDATE public.orders
  SET total_rab_amount = v_total,
      dp_required_amount = ROUND(v_total * 0.30)
  WHERE id = v_order_id;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_sync_rab_totals
  AFTER INSERT OR UPDATE OR DELETE ON public.order_rab
  FOR EACH ROW EXECUTE FUNCTION public.sync_order_rab_totals();

-- Update rating rata-rata Tukang setelah Customer memberi ulasan
CREATE OR REPLACE FUNCTION public.update_tukang_rating_stats()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.users
  SET rating_avg = (SELECT ROUND(AVG(rating)::numeric, 2) FROM public.reviews WHERE tukang_id = NEW.tukang_id),
      total_jobs_done = (SELECT COUNT(*) FROM public.reviews WHERE tukang_id = NEW.tukang_id)
  WHERE id = NEW.tukang_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_update_tukang_rating
  AFTER INSERT ON public.reviews
  FOR EACH ROW EXECUTE FUNCTION public.update_tukang_rating_stats();

-- 11. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_rab ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tukang_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Users Policies
CREATE POLICY "Users read own profile or admin reads all" ON public.users
  FOR SELECT USING (id = auth.uid() OR public.is_admin() OR (role = 'tukang' AND is_verified = TRUE));
CREATE POLICY "Users update own profile" ON public.users
  FOR UPDATE USING (id = auth.uid() OR public.is_admin());

-- Services Catalog Policies
CREATE POLICY "Anyone authenticated can read active catalog" ON public.services_catalog
  FOR SELECT USING (is_active = TRUE OR public.is_admin());
CREATE POLICY "Only admin manages catalog" ON public.services_catalog
  FOR ALL USING (public.is_admin());

-- Orders Policies
CREATE POLICY "Customer reads own orders, Admin reads all, Tukang reads assigned" ON public.orders
  FOR SELECT USING (
    customer_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (SELECT 1 FROM public.tukang_assignments ta WHERE ta.order_id = orders.id AND ta.tukang_id = auth.uid())
  );
CREATE POLICY "Customer creates order" ON public.orders
  FOR INSERT WITH CHECK (customer_id = auth.uid());
CREATE POLICY "Admin updates any order" ON public.orders
  FOR UPDATE USING (public.is_admin());
CREATE POLICY "Customer cancels pending order or confirms handover" ON public.orders
  FOR UPDATE USING (customer_id = auth.uid())
  WITH CHECK (
    customer_id = auth.uid()
    AND status IN ('cancelled', 'completed')
  );

-- Order RAB Policies
CREATE POLICY "Customer & Admin view RAB" ON public.order_rab
  FOR SELECT USING (
    public.is_admin()
    OR EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_rab.order_id AND o.customer_id = auth.uid())
  );
CREATE POLICY "Only Admin inserts/updates/deletes RAB items" ON public.order_rab
  FOR ALL USING (public.is_admin());

-- Tukang Assignments Policies
CREATE POLICY "Admin & involved parties read assignments" ON public.tukang_assignments
  FOR SELECT USING (
    public.is_admin()
    OR tukang_id = auth.uid()
    OR EXISTS (SELECT 1 FROM public.orders o WHERE o.id = tukang_assignments.order_id AND o.customer_id = auth.uid())
  );
CREATE POLICY "Admin manages assignments, Tukang updates progress" ON public.tukang_assignments
  FOR UPDATE USING (public.is_admin() OR tukang_id = auth.uid());
CREATE POLICY "Only Admin creates assignments" ON public.tukang_assignments
  FOR INSERT WITH CHECK (public.is_admin());

-- Payments & Reviews Policies
CREATE POLICY "Customer & Admin read payments" ON public.payments
  FOR SELECT USING (customer_id = auth.uid() OR public.is_admin());
CREATE POLICY "Customer submits payment proof" ON public.payments
  FOR INSERT WITH CHECK (customer_id = auth.uid());
CREATE POLICY "Only Admin verifies payments" ON public.payments
  FOR UPDATE USING (public.is_admin());

CREATE POLICY "Public read reviews" ON public.reviews FOR SELECT USING (TRUE);
CREATE POLICY "Customer creates review for own completed order" ON public.reviews
  FOR INSERT WITH CHECK (
    customer_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.orders o WHERE o.id = reviews.order_id AND o.customer_id = auth.uid() AND o.status = 'completed')
  );

-- 12. AKTIFKAN SUPABASE REALTIME
ALTER PUBLICATION supabase_realtime ADD TABLE
  public.orders,
  public.order_rab,
  public.tukang_assignments,
  public.payments;

-- 13. SEED KATALOG KONSTRUKSI KHAS BALI
INSERT INTO public.services_catalog (slug, name, category, description, price_unit, estimated_price_min, estimated_price_max, base_survey_fee, icon_name, sort_order)
VALUES
  ('bangun-villa-rumah', 'Bangun Baru Villa & Rumah Tropis', 'Bangun Baru', 'Pembangunan struktur beton bertulang, dinding bata ringan, hingga serah terima kunci berstandar arsitektur Bali modern.', 'per m2', 4500000, 7500000, 250000, 'Building2', 1),
  ('batu-paras-gaya-bali', 'Pemasangan Batu Paras & Gaya Bali', 'Arsitektur Bali', 'Pengerjaan tembok penyengker, angkul-angkul, pilar candi bentar, dan ukiran batu alam Jogja/Palimanan/Kerobokan.', 'per m2', 650000, 1450000, 150000, 'Landmark', 2),
  ('renovasi-atap-plafon', 'Renovasi Atap Baja Ringan & Genteng', 'Renovasi', 'Perbaikan kebocoran, penggantian kuda-kuda baja ringan SNI atau kayu bengkirai, serta plafon gypsum/lambersering.', 'per m2', 320000, 780000, 150000, 'Home', 3),
  ('kolam-renang-hardscape', 'Kolam Renang & Dek Kayu Ulin', 'Kolam & Taman', 'Konstruksi kolam renang batu hijau Sukabumi, sistem sirkulasi skimmer/overflow, dan decking kayu ulin tahan cuaca.', 'per m2', 3800000, 5600000, 250000, 'Waves', 4),
  ('mep-listrik-plumbing', 'Instalasi Listrik, Pompa & Plumbing', 'MEP', 'Peremajaan panel MCB 3-phase, instalasi pipa air panas/dingin PPR, water heater, dan sistem septictank biofilter.', 'per titik', 175000, 450000, 100000, 'Zap', 5),
  ('bale-bengong-gazebo', 'Pembuatan Bale Bengong & Gazebo Jati', 'Arsitektur Bali', 'Pembuatan bale bengong ukir Bali atau gazebo kayu jati/kelapa lengkap dengan atap sirap atau alang-alang.', 'per paket', 14500000, 38000000, 150000, 'Trees', 6);`,
  },

  theme: {
    id: 'theme',
    filename: 'theme.ts',
    path: 'src/constants/theme.ts',
    language: 'ts',
    summary:
      'Sistem desain terpusat Bali Konstruksi: Deep Navy (#0F172A), Construction Gold (#F59E0B), Surface (#F8FAFC), warna semantik 8 status pesanan, spacing, border radius, tipografi, dan shadow lintas platform.',
    code: `import type { ViewStyle } from 'react-native';
import type { OrderStatus } from '../types/database.types';

export const BALI_THEME = {
  colors: {
    // Brand & Surface Core
    navy: '#0F172A',
    navyElevated: '#1E293B',
    navyMuted: '#334155',
    gold: '#F59E0B',
    goldHover: '#D97706',
    goldSoft: '#FEF3C7',
    goldTextOnLight: '#92400E',
    white: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceMuted: '#F1F5F9',

    // Sentuhan Arsitektur Bali Modern (Batu Paras & Sandstone hangat)
    parasSurface: '#F6F3EC',
    parasBorder: '#E7E1D5',
    terracotta: '#B45309',

    // Typography & Border Neutrals
    textPrimary: '#0F172A',
    textSecondary: '#475569',
    textMuted: '#64748B',
    border: '#E2E8F0',
    borderStrong: '#CBD5E1',

    // Semantic Status Colors
    status: {
      pending: { bg: '#FFFBEB', text: '#B45309', border: '#FDE68A' },
      info: { bg: '#EFF6FF', text: '#1D4ED8', border: '#BFDBFE' },
      indigo: { bg: '#EEF2FF', text: '#4338CA', border: '#C7D2FE' },
      progress: { bg: '#F0F9FF', text: '#0369A1', border: '#BAE6FD' },
      success: { bg: '#ECFDF5', text: '#15803D', border: '#BBF7D0' },
      danger: { bg: '#FEF2F2', text: '#B91C1C', border: '#FECACA' },
    },
  },

  typography: {
    fontFamily: {
      regular: 'PlusJakartaSans_400Regular',
      medium: 'PlusJakartaSans_500Medium',
      semiBold: 'PlusJakartaSans_600SemiBold',
      bold: 'PlusJakartaSans_700Bold',
      mono: 'JetBrainsMono_500Medium',
    },
    size: {
      display: 28,
      h1: 22,
      h2: 18,
      h3: 16,
      body: 14,
      caption: 12,
      micro: 11,
    },
  },

  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    screenPadding: 20,
    touchTargetMin: 48,
  },

  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },

  shadows: {
    sm: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.06,
      shadowRadius: 3,
      elevation: 2,
    } satisfies ViewStyle,
    md: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    } satisfies ViewStyle,
    lg: {
      shadowColor: '#0F172A',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.14,
      shadowRadius: 16,
      elevation: 8,
    } satisfies ViewStyle,
    goldGlow: {
      shadowColor: '#F59E0B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 5,
    } satisfies ViewStyle,
  },
} as const;

export const ORDER_STATUS_THEME: Record<
  OrderStatus,
  { label: string; shortLabel: string; step: number; bg: string; text: string; border: string }
> = {
  MENUNGGU_KONFIRMASI: {
    label: 'Menunggu Konfirmasi Admin',
    shortLabel: 'Menunggu',
    step: 1,
    ...BALI_THEME.colors.status.pending,
  },
  SURVEI_DIJADWALKAN: {
    label: 'Survei Lokasi Dijadwalkan',
    shortLabel: 'Survei',
    step: 2,
    ...BALI_THEME.colors.status.info,
  },
  MENUNGGU_PERSETUJUAN_RAB: {
    label: 'RAB Terbit · Perlu Persetujuan',
    shortLabel: 'Review RAB',
    step: 3,
    ...BALI_THEME.colors.status.pending,
  },
  MENUNGGU_DP: {
    label: 'RAB Disetujui · Menunggu DP',
    shortLabel: 'Menunggu DP',
    step: 4,
    ...BALI_THEME.colors.status.indigo,
  },
  DALAM_PENGERJAAN: {
    label: 'Dalam Pengerjaan Tukang',
    shortLabel: 'Dikerjakan',
    step: 5,
    ...BALI_THEME.colors.status.progress,
  },
  PENGECEKAN_AKHIR: {
    label: 'Pengecekan Akhir (QC) & Serah Terima',
    shortLabel: 'QC Akhir',
    step: 6,
    ...BALI_THEME.colors.status.info,
  },
  SELESAI: {
    label: 'Proyek Selesai & Bergaransi',
    shortLabel: 'Selesai',
    step: 6,
    ...BALI_THEME.colors.status.success,
  },
  DIBATALKAN: {
    label: 'Pesanan Dibatalkan',
    shortLabel: 'Dibatalkan',
    step: 0,
    ...BALI_THEME.colors.status.danger,
  },
};`,
  },

  tailwind: {
    id: 'tailwind',
    filename: 'tailwind.config.js',
    path: 'tailwind.config.js',
    language: 'js',
    summary:
      'Konfigurasi NativeWind v4 + Tailwind CSS agar className seperti bg-navy-900, text-amber-500, dan bg-paras-100 konsisten di Android & iOS.',
    code: `/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#090E1A',
          900: '#0F172A',
          800: '#1E293B',
          700: '#334155',
        },
        amber: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
        },
        paras: {
          50: '#FAF8F4',
          100: '#F6F3EC',
          200: '#E7E1D5',
          300: '#D6CCB9',
        },
      },
      fontFamily: {
        sans: ['PlusJakartaSans_400Regular'],
        'sans-semibold': ['PlusJakartaSans_600SemiBold'],
        'sans-bold': ['PlusJakartaSans_700Bold'],
      },
    },
  },
  plugins: [],
};`,
  },

  types: {
    id: 'types',
    filename: 'database.types.ts',
    path: 'src/types/database.types.ts',
    language: 'ts',
    summary:
      'Definisi TypeScript strict untuk UserRole, 8 OrderStatus, UserProfile, ServiceCatalog, Order, OrderRabItem, TukangAssignment, DailyProgress, dan PaymentRecord tanpa duplikasi.',
    code: `export type UserRole = 'customer' | 'admin' | 'tukang';

export type BaliRegency =
  | 'Denpasar'
  | 'Badung'
  | 'Gianyar'
  | 'Tabanan'
  | 'Bangli'
  | 'Klungkung'
  | 'Karangasem'
  | 'Buleleng'
  | 'Jembrana';

export type OrderStatus =
  | 'MENUNGGU_KONFIRMASI'
  | 'SURVEI_DIJADWALKAN'
  | 'MENUNGGU_PERSETUJUAN_RAB'
  | 'MENUNGGU_DP'
  | 'DALAM_PENGERJAAN'
  | 'PENGECEKAN_AKHIR'
  | 'SELESAI'
  | 'DIBATALKAN';

export type ServiceCategory =
  | 'Semua'
  | 'Darurat'
  | 'Struktur'
  | 'Finishing'
  | 'Eksterior & Bali'
  | 'Desain & RAB';

export interface ServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  category: Exclude<ServiceCategory, 'Semua'>;
  accentColor: string;
  badge?: 'Populer' | 'Cepat' | 'Baru';
  priceUnit: string;
  estimatedPriceText: string;
  includedScope: string[];
  notes: string[];
}

export interface OrderRecord {
  id: string;
  customerId: string;
  serviceId: string;
  serviceTitle: string;
  regency: BaliRegency;
  addressNote: string;
  workMode: 'SURVEI_DULU' | 'BORONGAN_JASA' | 'TERIMA_BERES';
  status: OrderStatus;
  estimatedRab: number;
  assignedTukangName?: string;
  createdAt: string;
}

export type WorkSystemType = 'SURVEI_DULU' | 'BORONGAN_JASA' | 'TERIMA_BERES';
export type RabCategory = 'material' | 'upah_tukang' | 'operasional';
export type TukangWorkStage = 'menuju_lokasi' | 'mulai_bekerja' | 'progres_harian' | 'pekerjaan_selesai';
export type AssignmentStatus = 'assigned' | 'accepted' | 'working' | 'done' | 'declined';
export type PaymentPlan = 'termin_30_40_30' | 'lunas_100';
export type PaymentType = 'survey_fee' | 'dp_30' | 'progres_40' | 'pelunasan_30' | 'lunas_100';
export type PaymentMethod =
  | 'VA_BCA'
  | 'VA_MANDIRI'
  | 'VA_BNI'
  | 'VA_BRI'
  | 'VA_BPD_BALI'
  | 'QRIS'
  | 'EWALLET'
  | 'TRANSFER_MANUAL';
export type PaymentStatus = 'pending' | 'menunggu_verifikasi' | 'verified' | 'rejected';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: UserRole;
  regency: BaliRegency;
  district: string | null;
  address: string | null;
  avatar_url: string | null;
  specialty: string | null;
  daily_rate_idr: number;
  experience_years: number;
  is_verified: boolean;
  is_available: boolean;
  rating_avg: number;
  total_jobs_done: number;
  created_at: string;
  updated_at: string;
}

export interface ServiceCatalog {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price_unit: 'per m2' | 'per titik' | 'per paket' | 'per hari';
  estimated_price_min: number;
  estimated_price_max: number;
  base_survey_fee: number;
  work_scope: string[];
  material_standard: string;
  icon_name: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Order {
  id: string;
  order_code: string;
  customer_id: string;
  service_id: string;
  sub_service_name: string | null;
  work_system: WorkSystemType;
  regency: BaliRegency;
  district: string;
  address_detail: string;
  landmark_note: string | null;
  latitude: number | null;
  longitude: number | null;
  length_m: number | null;
  width_m: number | null;
  estimated_area_m2: number | null;
  survey_scheduled_at: string | null;
  status: OrderStatus;
  rab_approved: boolean;
  rab_approved_at: string | null;
  total_rab_amount: number;
  internal_cost_amount: number;
  dp_required_amount: number;
  estimated_duration_days: number;
  payment_plan: PaymentPlan;
  notes: string | null;
  photo_urls: string[];
  cancelled_reason: string | null;
  verified_by_admin_id: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderRabItem {
  id: string;
  order_id: string;
  item_name: string;
  category: RabCategory;
  unit: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  admin_notes: string | null;
  is_approved_by_customer: boolean;
  created_by_admin_id: string;
  created_at: string;
  updated_at: string;
}

export interface TukangAssignment {
  id: string;
  order_id: string;
  tukang_id: string;
  assigned_by_admin_id: string;
  role_on_site: string;
  is_lead_mandor: boolean;
  member_ids: string[];
  status: AssignmentStatus;
  current_stage: TukangWorkStage;
  progress_percent: number;
  admin_instruction: string | null;
  assigned_at: string;
  started_at: string | null;
  completed_at: string | null;
}

export interface DailyProgress {
  id: string;
  assignment_id: string;
  order_id: string;
  tukang_id: string;
  author_name: string;
  work_stage: TukangWorkStage;
  progress_percent: number;
  report_note: string;
  material_request: string | null;
  photo_urls: string[];
  reported_at: string;
}

export interface PaymentRecord {
  id: string;
  order_id: string;
  customer_id: string;
  invoice_no: string;
  receipt_no: string | null;
  payment_type: PaymentType;
  payment_method: PaymentMethod;
  amount: number;
  proof_url: string | null;
  reference_code: string | null;
  status: PaymentStatus;
  verified_by_admin_id: string | null;
  verified_at: string | null;
  rejection_reason: string | null;
  created_at: string;
}`,
  },

  supabase: {
    id: 'supabase',
    filename: 'supabaseClient.ts',
    path: 'src/services/supabaseClient.ts',
    language: 'ts',
    summary:
      'Konfigurasi Supabase Client untuk React Native (AsyncStorage persistence & URL polyfill), translator pesan error bahasa Indonesia, uploader Supabase Storage, dan listener Realtime.',
    code: `import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import type { Order } from '../types/database.types';

const supabaseUrl =
  (Constants.expoConfig?.extra?.supabaseUrl as string | undefined) ||
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  '';

const supabaseAnonKey =
  (Constants.expoConfig?.extra?.supabaseAnonKey as string | undefined) ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

if (!isSupabaseConfigured) {
  console.warn(
    '[BaliKonstruksi] Variabel EXPO_PUBLIC_SUPABASE_URL atau EXPO_PUBLIC_SUPABASE_ANON_KEY belum diatur di file .env.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

export function translateSupabaseError(error: unknown, fallbackMessage: string): Error {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message: unknown }).message)
      : '';

  const lower = rawMessage.toLowerCase();

  if (lower.includes('network request failed') || lower.includes('failed to fetch')) {
    return new Error('Koneksi internet terputus. Periksa jaringan Wi-Fi atau data seluler Anda.');
  }
  if (lower.includes('invalid login credentials')) {
    return new Error('Email atau kata sandi tidak sesuai. Silakan periksa kembali.');
  }
  if (lower.includes('user already registered') || lower.includes('already exists')) {
    return new Error('Email atau nomor WhatsApp sudah terdaftar sebelumnya.');
  }
  if (lower.includes('token has expired') || lower.includes('otp') && lower.includes('expired')) {
    return new Error('Kode OTP sudah kedaluwarsa. Silakan minta kode OTP baru.');
  }
  if (lower.includes('jwt expired') || lower.includes('invalid jwt')) {
    return new Error('Sesi login Anda telah berakhir. Silakan masuk kembali.');
  }
  if (lower.includes('row-level security') || lower.includes('permission denied')) {
    return new Error('Anda tidak memiliki izin untuk melakukan tindakan ini.');
  }
  if (lower.includes('duplicate key')) {
    return new Error('Data sudah tercatat di sistem. Muat ulang halaman untuk melihat data terbaru.');
  }

  return new Error(rawMessage ? \`\${fallbackMessage} (\${rawMessage})\` : fallbackMessage);
}

export async function uploadLocalFileToStorage(params: {
  bucket: 'order-photos' | 'progress-photos' | 'payment-proofs';
  folderPath: string;
  fileUri: string;
  contentType?: string;
}): Promise<string> {
  try {
    if (params.fileUri.startsWith('http://') || params.fileUri.startsWith('https://')) {
      return params.fileUri;
    }

    const cleanExt = params.fileUri.split('.').pop()?.split('?')[0]?.toLowerCase() || 'jpg';
    const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'mp4', 'mov'].includes(cleanExt) ? cleanExt : 'jpg';
    const fileName = \`\${Date.now()}-\${Math.random().toString(36).slice(2, 8)}.\${safeExt}\`;
    const storagePath = \`\${params.folderPath}/\${fileName}\`;

    const response = await fetch(params.fileUri);
    if (!response.ok) {
      throw new Error('File lokal tidak dapat dibaca dari perangkat.');
    }

    const arrayBuffer = await response.arrayBuffer();
    const resolvedType =
      params.contentType ??
      (safeExt === 'png'
        ? 'image/png'
        : safeExt === 'webp'
        ? 'image/webp'
        : safeExt === 'mp4'
        ? 'video/mp4'
        : 'image/jpeg');

    const { error: uploadError } = await supabase.storage
      .from(params.bucket)
      .upload(storagePath, arrayBuffer, {
        contentType: resolvedType,
        upsert: false,
      });

    if (uploadError) {
      throw translateSupabaseError(uploadError, 'Gagal mengunggah file ke Supabase Storage.');
    }

    const { data } = supabase.storage.from(params.bucket).getPublicUrl(storagePath);
    if (!data?.publicUrl) {
      throw new Error('URL publik file tidak tersedia setelah unggah.');
    }

    return data.publicUrl;
  } catch (err) {
    throw translateSupabaseError(err, 'Gagal mengunggah berkas ke server.');
  }
}

export function subscribeOrderUpdates(
  orderId: string,
  onOrderChanged: (updatedOrder: Order) => void
): () => void {
  const channel = supabase
    .channel(\`order-tracking-\${orderId}\`)
    .on(
      'postgres_changes',
      {
        event: 'UPDATE',
        schema: 'public',
        table: 'orders',
        filter: \`id=eq.\${orderId}\`,
      },
      (payload) => {
        onOrderChanged(payload.new as Order);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}`,
  },

  app: {
    id: 'app',
    filename: 'App.tsx',
    path: 'App.tsx',
    language: 'tsx',
    summary:
      'Root aplikasi Bali Konstruksi: SafeAreaProvider, pemuatan font Plus Jakarta Sans, StatusBar Navy, dan NavigationContainer yang terhubung langsung ke RootNavigator.',
    code: `import React from 'react';
import { StatusBar, View, ActivityIndicator, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
} from '@expo-google-fonts/plus-jakarta-sans';

import { RootNavigator } from './src/navigation/RootNavigator';
import { BALI_THEME } from './src/constants/theme';

const NavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: BALI_THEME.colors.surface,
    card: BALI_THEME.colors.white,
    text: BALI_THEME.colors.navy,
    border: BALI_THEME.colors.border,
    primary: BALI_THEME.colors.gold,
  },
};

export default function App() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: BALI_THEME.colors.navy,
        }}
      >
        <ActivityIndicator size="large" color={BALI_THEME.colors.gold} />
        <Text style={{ marginTop: 14, color: BALI_THEME.colors.white, fontWeight: '600' }}>
          Menyiapkan Bali Konstruksi...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={BALI_THEME.colors.navy} />
      <NavigationContainer theme={NavigationTheme}>
        <RootNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}`,
  },

  navigator: {
    id: 'navigator',
    filename: 'RootNavigator.tsx',
    path: 'src/navigation/RootNavigator.tsx',
    language: 'tsx',
    summary:
      'Navigasi otomatis berbasis sesi Supabase & Role RBAC (AuthNavigator, CustomerNavigator, AdminNavigator, TukangNavigator) menggunakan BALI_THEME dan database.types.ts.',
    code: `import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { Session } from '@supabase/supabase-js';

import { BALI_THEME } from '../constants/theme';
import { supabase } from '../services/supabaseClient';
import { getCurrentUserProfile } from '../services/authService';
import { AppButton } from '../components/common/AppButton';
import type { UserProfile, UserRole } from '../types/database.types';
import type {
  AdminStackParamList,
  AuthStackParamList,
  CustomerStackParamList,
  TukangStackParamList,
} from '../types/navigation.types';

import { CustomerTabs } from './CustomerTabs';
import { AdminTabs } from './AdminTabs';

import SplashScreen from '../screens/auth/SplashScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

import ServiceDetailScreen from '../screens/customer/ServiceDetailScreen';
import BookingFormScreen from '../screens/customer/BookingFormScreen';
import OrderTrackingScreen from '../screens/customer/OrderTrackingScreen';
import PaymentScreen from '../screens/customer/PaymentScreen';

import AdminOrderDetailScreen from '../screens/admin/AdminOrderDetailScreen';
import ManageTukangScreen from '../screens/admin/ManageTukangScreen';

import TukangHomeScreen from '../screens/tukang/TukangHomeScreen';
import TukangJobDetailScreen from '../screens/tukang/TukangJobDetailScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const CustomerStack = createNativeStackNavigator<CustomerStackParamList>();
const AdminStack = createNativeStackNavigator<AdminStackParamList>();
const TukangStack = createNativeStackNavigator<TukangStackParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      initialRouteName="Splash"
      screenOptions={{ headerShown: false, animation: 'fade' }}
    >
      <AuthStack.Screen name="Splash" component={SplashScreen} />
      <AuthStack.Screen name="Onboarding" component={OnboardingScreen} />
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function CustomerNavigator() {
  return (
    <CustomerStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: BALI_THEME.colors.navy },
        headerTintColor: BALI_THEME.colors.white,
        headerTitleStyle: {
          fontFamily: BALI_THEME.typography.fontFamily.bold,
          fontSize: BALI_THEME.typography.size.h3,
        },
        contentStyle: { backgroundColor: BALI_THEME.colors.surface },
      }}
    >
      <CustomerStack.Screen
        name="CustomerTabs"
        component={CustomerTabs}
        options={{ headerShown: false }}
      />
      <CustomerStack.Screen
        name="ServiceDetail"
        component={ServiceDetailScreen}
        options={{ title: 'Detail Layanan Konstruksi' }}
      />
      <CustomerStack.Screen
        name="BookingForm"
        component={BookingFormScreen}
        options={{ title: 'Form Pemesanan Proyek' }}
      />
      <CustomerStack.Screen
        name="OrderTracking"
        component={OrderTrackingScreen}
        options={{ title: 'Live Tracking Proyek' }}
      />
      <CustomerStack.Screen
        name="Payment"
        component={PaymentScreen}
        options={{ title: 'Pembayaran & Kwitansi' }}
      />
    </CustomerStack.Navigator>
  );
}

function AdminNavigator() {
  return (
    <AdminStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: BALI_THEME.colors.navy },
        headerTintColor: BALI_THEME.colors.white,
        headerTitleStyle: {
          fontFamily: BALI_THEME.typography.fontFamily.bold,
          fontSize: BALI_THEME.typography.size.h3,
        },
        contentStyle: { backgroundColor: BALI_THEME.colors.surface },
      }}
    >
      <AdminStack.Screen
        name="AdminTabs"
        component={AdminTabs}
        options={{ headerShown: false }}
      />
      <AdminStack.Screen
        name="AdminOrderDetail"
        component={AdminOrderDetailScreen}
        options={{ title: 'Verifikasi Pesanan & RAB' }}
      />
      <AdminStack.Screen
        name="ManageTukang"
        component={ManageTukangScreen}
        options={{ title: 'Database Mitra Tukang' }}
      />
    </AdminStack.Navigator>
  );
}

function TukangNavigator() {
  return (
    <TukangStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: BALI_THEME.colors.navy },
        headerTintColor: BALI_THEME.colors.white,
        headerTitleStyle: {
          fontFamily: BALI_THEME.typography.fontFamily.bold,
          fontSize: BALI_THEME.typography.size.h3,
        },
        contentStyle: { backgroundColor: BALI_THEME.colors.surface },
      }}
    >
      <TukangStack.Screen
        name="TukangHome"
        component={TukangHomeScreen}
        options={{ headerShown: false }}
      />
      <TukangStack.Screen
        name="TukangJobDetail"
        component={TukangJobDetailScreen}
        options={{ title: 'Detail Tugas & Foto Harian' }}
      />
    </TukangStack.Navigator>
  );
}

export function RootNavigator() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const resolveSessionAndRole = useCallback(async (activeSession: Session | null) => {
    setAuthError(null);

    if (!activeSession?.user) {
      setSession(null);
      setProfile(null);
      setInitializing(false);
      return;
    }

    try {
      setSession(activeSession);
      const userProfile = await getCurrentUserProfile();
      setProfile(userProfile);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Gagal memverifikasi peran pengguna.';
      setAuthError(message);
    } finally {
      setInitializing(false);
    }
  }, []);

  const bootstrapAuth = useCallback(async () => {
    setInitializing(true);
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        throw error;
      }
      await resolveSessionAndRole(data.session);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Tidak dapat terhubung ke server autentikasi.';
      setAuthError(message);
      setInitializing(false);
    }
  }, [resolveSessionAndRole]);

  useEffect(() => {
    bootstrapAuth();

    const { data: authSubscription } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        resolveSessionAndRole(nextSession);
      }
    );

    return () => {
      authSubscription.subscription.unsubscribe();
    };
  }, [bootstrapAuth, resolveSessionAndRole]);

  if (initializing) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={BALI_THEME.colors.gold} />
        <Text style={styles.loadingTitle}>Bali Konstruksi</Text>
        <Text style={styles.loadingSubtitle}>Memeriksa sesi dan hak akses akun Anda...</Text>
      </View>
    );
  }

  if (authError && session) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Gagal Memuat Profil Akun</Text>
        <Text style={styles.errorDesc}>{authError}</Text>
        <View style={styles.errorActions}>
          <AppButton label="Coba Lagi" variant="secondary" onPress={bootstrapAuth} />
          <AppButton
            label="Keluar & Masuk Ulang"
            variant="outline"
            onPress={() => supabase.auth.signOut()}
          />
        </View>
      </View>
    );
  }

  if (!session || !profile) {
    return <AuthNavigator />;
  }

  const role: UserRole = profile.role;

  switch (role) {
    case 'admin':
      return <AdminNavigator />;
    case 'tukang':
      return <TukangNavigator />;
    case 'customer':
    default:
      return <CustomerNavigator />;
  }
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BALI_THEME.colors.navy,
    paddingHorizontal: BALI_THEME.spacing.xxl,
  },
  loadingTitle: {
    marginTop: BALI_THEME.spacing.lg,
    fontSize: BALI_THEME.typography.size.h1,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.white,
  },
  loadingSubtitle: {
    marginTop: BALI_THEME.spacing.xs + 2,
    fontSize: BALI_THEME.typography.size.body,
    color: BALI_THEME.colors.surfaceMuted,
    textAlign: 'center',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: BALI_THEME.colors.surface,
    paddingHorizontal: BALI_THEME.spacing.xxl,
  },
  errorTitle: {
    fontSize: BALI_THEME.typography.size.h2,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
    textAlign: 'center',
  },
  errorDesc: {
    marginTop: BALI_THEME.spacing.sm,
    fontSize: BALI_THEME.typography.size.body,
    color: BALI_THEME.colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  errorActions: {
    marginTop: BALI_THEME.spacing.xl,
    width: '100%',
    gap: BALI_THEME.spacing.sm + 2,
  },
});`,
  },
};
