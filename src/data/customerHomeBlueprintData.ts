export interface CustomerCodeArtifact {
  id:
    | 'gpsHook'
    | 'catalogData'
    | 'homeScreen'
    | 'allServicesModal'
    | 'serviceDetailSheet'
    | 'serviceDetailScreen';
  filename: string;
  path: string;
  language: 'ts' | 'tsx';
  summary: string;
  code: string;
}

export const CUSTOMER_HOME_ARTIFACTS: CustomerCodeArtifact[] = [
  {
    id: 'gpsHook',
    filename: 'useBaliGpsLocation.ts',
    path: 'src/hooks/useBaliGpsLocation.ts',
    language: 'ts',
    summary:
      'Custom hook Expo Location + Reverse Geocoding yang otomatis mendeteksi koordinat GPS customer dan memetakannya ke Kecamatan & Kabupaten/Kota resmi di Provinsi Bali.',
    code: `import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';
import type { BaliRegency } from '../types/database';

export interface BaliGpsState {
  loading: boolean;
  regency: BaliRegency;
  district: string;
  fullLabel: string;
  latitude: number | null;
  longitude: number | null;
  permissionStatus: 'granted' | 'denied' | 'undetermined';
  error: string | null;
}

const KNOWN_REGENCIES: BaliRegency[] = [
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

function normalizeBaliRegency(rawRegion?: string | null): BaliRegency {
  if (!rawRegion) return 'Denpasar';
  const matched = KNOWN_REGENCIES.find((reg) =>
    rawRegion.toLowerCase().includes(reg.toLowerCase())
  );
  return matched ?? 'Badung';
}

export function useBaliGpsLocation(defaultRegency: BaliRegency = 'Gianyar') {
  const [state, setState] = useState<BaliGpsState>({
    loading: true,
    regency: defaultRegency,
    district: 'Ubud',
    fullLabel: \`Ubud, \${defaultRegency}\`,
    latitude: null,
    longitude: null,
    permissionStatus: 'undetermined',
    error: null,
  });

  const detectLocation = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setState((prev) => ({
          ...prev,
          loading: false,
          permissionStatus: 'denied',
          error: 'Izin lokasi ditolak. Pilih wilayah Bali secara manual.',
        }));
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const geocoded = await Location.reverseGeocodeAsync({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });

      const place = geocoded[0];
      const detectedRegency = normalizeBaliRegency(
        place?.subregion ?? place?.city ?? place?.region
      );
      const detectedDistrict = place?.district ?? place?.street ?? 'Pusat Kota';

      setState({
        loading: false,
        regency: detectedRegency,
        district: detectedDistrict,
        fullLabel: \`\${detectedDistrict}, \${detectedRegency}\`,
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        permissionStatus: 'granted',
        error: null,
      });
    } catch {
      setState((prev) => ({
        ...prev,
        loading: false,
        error: 'Gagal membaca sinyal GPS. Pastikan GPS aktif.',
      }));
    }
  }, []);

  useEffect(() => {
    detectLocation();
  }, [detectLocation]);

  return { ...state, refreshLocation: detectLocation };
}`,
  },
  {
    id: 'catalogData',
    filename: 'customerCatalogData.ts',
    path: 'src/data/customerCatalogData.ts',
    language: 'ts',
    summary:
      'Master katalog 8 kategori layanan konstruksi lengkap beserta sub-layanan, cakupan kerja, standar material SNI/Bali, estimasi harga transparan per m2 / titik, portofolio Before-After, dan ulasan.',
    code: `export interface PriceLineItem {
  label: string;
  unit: string;
  priceMin: number;
  priceMax: number;
}

export interface ConstructionServiceCategory {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  iconName:
    | 'Building2'
    | 'Wrench'
    | 'AlertTriangle'
    | 'Layers'
    | 'PaintRoller'
    | 'Landmark'
    | 'Compass'
    | 'Users';
  keywords: string[];
  priceUnitLabel: string;
  startingPrice: number;
  surveyFee: number;
  scopeOfWork: string[];
  materialStandards: string[];
  pricingTable: PriceLineItem[];
  supportsBoronganToggle?: boolean;
}

export const CONSTRUCTION_CATEGORIES: ConstructionServiceCategory[] = [
  {
    id: 'cat-bangun-baru',
    slug: 'bangun-baru',
    title: 'Bangun Baru (Rumah, Villa, Ruko, Kost)',
    shortTitle: 'Bangun Baru',
    subtitle: 'Struktur penuh dari pondasi hingga serah terima kunci',
    iconName: 'Building2',
    keywords: ['bangun rumah', 'villa', 'ruko', 'kost', 'kontraktor'],
    priceUnitLabel: 'per m2',
    startingPrice: 4500000,
    surveyFee: 250000,
    supportsBoronganToggle: true,
    scopeOfWork: [
      'Pembersihan lahan, bowplank, dan penggalian pondasi batu kali / footplate',
      'Pekerjaan struktur beton bertulang (sloof, kolom, ring balok K-250/K-300)',
      'Pasangan dinding bata ringan (hebel) atau bata merah ekspose Bali',
      'Pemasangan atap baja ringan / kayu bengkirai, instalasi MEP, dan finishing kunci',
    ],
    materialStandards: [
      'Besi ulir & polos SNI (Master Steel / Krakatau Steel) diameter 10–13mm',
      'Semen Tiga Roda / Gresik + pasir hitam Karangasem tersaring',
      'Kabel listrik NYM/NYY Eterna SNI & pipa air panas/dingin Rucika / Wavin PPR',
    ],
    pricingTable: [
      { label: 'Rumah Tinggal / Kost Minimalis 1-2 Lantai', unit: 'per m2', priceMin: 4500000, priceMax: 5800000 },
      { label: 'Villa Tropis Bali Menengah - Mewah', unit: 'per m2', priceMin: 6200000, priceMax: 8500000 },
      { label: 'Ruko & Bangunan Komersial Struktur Berat', unit: 'per m2', priceMin: 4800000, priceMax: 6500000 },
    ],
  },
  {
    id: 'cat-renovasi',
    slug: 'renovasi-total-sebagian',
    title: 'Renovasi Total & Sebagian',
    shortTitle: 'Renovasi',
    subtitle: 'Upgrade ruangan, tambah lantai, atau peremajaan villa lama',
    iconName: 'Wrench',
    keywords: ['renovasi', 'perbaikan', 'tambah kamar', 'upgrade villa'],
    priceUnitLabel: 'per m2',
    startingPrice: 2800000,
    surveyFee: 200000,
    supportsBoronganToggle: true,
    scopeOfWork: [
      'Pembongkaran terukur bagian lama tanpa merusak struktur utama',
      'Perkuatan kolom/balok eksisting dan penyesuaian tata ruang baru',
      'Peremajaan jaringan pipa bocor, panel MCB, serta pelapisan lantai & dinding',
    ],
    materialStandards: [
      'Mortar perekat instan MU / Sika untuk penyambungan beton lama-baru',
      'Waterproofing SikaTop 107 Seal 2 komponen pada area basah & dak',
      'Cat eksterior weather-shield tahan kelembapan pesisir Bali',
    ],
    pricingTable: [
      { label: 'Renovasi Ringan (Cat, Plafon, Lantai)', unit: 'per m2', priceMin: 1650000, priceMax: 2800000 },
      { label: 'Renovasi Total / Perubahan Denah & Atap', unit: 'per m2', priceMin: 3200000, priceMax: 4900000 },
    ],
  },
  {
    id: 'cat-darurat',
    slug: 'perbaikan-darurat',
    title: 'Perbaikan Darurat',
    shortTitle: 'Darurat',
    subtitle: 'Atap bocor, pipa mampet, pompa mati & korsleting listrik',
    iconName: 'AlertTriangle',
    keywords: ['bocor', 'atap bocor', 'pipa mampet', 'korsleting', 'darurat', 'tukang cepat'],
    priceUnitLabel: 'per titik',
    startingPrice: 175000,
    surveyFee: 100000,
    scopeOfWork: [
      'Respon cepat inspeksi sumber kebocoran atap/talang atau sumbatan pipa',
      'Penggantian genteng pecah, flashing seng/aluminium, dan sealant elastomerik',
      'Pengecekan MCB trip, penggantian kabel hangus, dan normalisasi pompa air',
    ],
    materialStandards: [
      'Membran waterproofing bakar / Aquaproof Pro tahan UV tropis',
      'MCB Schneider Electric Domae asli & kabel NYM tembaga murni',
      'Fitting PVC AW tebal (Rucika) + lem pipa industri',
    ],
    pricingTable: [
      { label: 'Penanganan Atap Bocor & Pelapisan Talang', unit: 'per titik', priceMin: 250000, priceMax: 650000 },
      { label: 'Servis Pipa Mampet / Ganti Kran & Pompa', unit: 'per titik', priceMin: 175000, priceMax: 450000 },
      { label: 'Perbaikan Korsleting & Ganti MCB Panel', unit: 'per titik', priceMin: 200000, priceMax: 550000 },
    ],
  },
  {
    id: 'cat-sipil',
    slug: 'pekerjaan-sipil-struktur',
    title: 'Pekerjaan Sipil & Struktur',
    shortTitle: 'Sipil',
    subtitle: 'Cor dak beton, pondasi, sloof, dan pasang bata/hebel',
    iconName: 'Layers',
    keywords: ['cor dak', 'pondasi', 'pasang bata', 'hebel', 'beton', 'struktur'],
    priceUnitLabel: 'per m2',
    startingPrice: 185000,
    surveyFee: 150000,
    supportsBoronganToggle: true,
    scopeOfWork: [
      'Pekerjaan galian tanah, urugan sirtu padat, dan lantai kerja rabat beton',
      'Pembesian wiremesh M8/M10 atau besi ulir D10-D13 + bekisting papan/multiplek',
      'Pengecoran manual molen atau ready-mix Jayamix serta curing beton 7 hari',
      'Pasangan dinding bata ringan/hebel presisi beserta kolom praktis',
    ],
    materialStandards: [
      'Beton siap pakai minimal K-250 / K-300 (ready-mix atau takaran terukur)',
      'Bata ringan AAC 10cm (Citicon / Blesscon) + semen mortar perekat',
      'Batu kali keras asal Karangasem untuk pondasi lajur',
    ],
    pricingTable: [
      { label: 'Cor Dak Lantai Beton Bertulang + Bekisting', unit: 'per m2', priceMin: 950000, priceMax: 1450000 },
      { label: 'Pasang Dinding Hebel + Plester & Aci Halus', unit: 'per m2', priceMin: 185000, priceMax: 295000 },
      { label: 'Pondasi Batu Kali + Sloof Beton Bertulang', unit: 'per m1', priceMin: 720000, priceMax: 1150000 },
    ],
  },
  {
    id: 'cat-finishing',
    slug: 'finishing-interior',
    title: 'Finishing & Interior',
    shortTitle: 'Finishing',
    subtitle: 'Pasang keramik/granit, plafon gypsum/PVC, dan pengecatan',
    iconName: 'PaintRoller',
    keywords: ['pasang keramik', 'granit', 'plafon', 'gypsum', 'pvc', 'cat rumah', 'interior'],
    priceUnitLabel: 'per m2',
    startingPrice: 95000,
    surveyFee: 150000,
    scopeOfWork: [
      'Perataan screed lantai, pemasangan granit tile / keramik laser-leveling',
      'Rangka hollow galvanis 4x4 dan pemasangan plafon gypsum atau PVC anti-lembap',
      'Pengamplasan dinding, plamir alkali-resistant sealer, dan 2-3 lapis cat akhir',
    ],
    materialStandards: [
      'Tile adhesive (MU-400 / AM-40) agar granit tidak kopong / popping',
      'Gypsum Jayaboard 9mm tahan lendut atau Shunda Plafon PVC anti-rayap',
      'Cat Jotun Jotashield / Dulux Weathershield (eksterior) & Pentalite (interior)',
    ],
    pricingTable: [
      { label: 'Pasang Granit Tile 60x60 / 80x80 + Nat Epoxy', unit: 'per m2', priceMin: 165000, priceMax: 310000 },
      { label: 'Plafon Gypsum / PVC Rangka Hollow Galvanis', unit: 'per m2', priceMin: 145000, priceMax: 265000 },
      { label: 'Pengecatan Dinding Interior & Eksterior', unit: 'per m2', priceMin: 55000, priceMax: 95000 },
    ],
  },
  {
    id: 'cat-eksterior-bali',
    slug: 'eksterior-bali-style',
    title: 'Eksterior & Bali Style',
    shortTitle: 'Bali Style',
    subtitle: 'Batu alam, angkul-angkul, kanopi, pagar besi/stainless',
    iconName: 'Landmark',
    keywords: ['batu alam', 'batu paras', 'angkul-angkul', 'kanopi', 'pagar', 'style bali'],
    priceUnitLabel: 'per m2',
    startingPrice: 480000,
    surveyFee: 150000,
    scopeOfWork: [
      'Pemasangan batu paras Kerobokan / Jogja, batu candi, dan coating anti-lumut',
      'Pembangunan tembok penyengker, angkul-angkul, & bale bengong proporsi Bali',
      'Fabrikasi & pemasangan kanopi alderon/kaca tempered serta pagar besi/stainless 304',
    ],
    materialStandards: [
      'Batu paras Kerobokan padat + coating Propan Stone Care anti-jamur',
      'Stainless steel SUS 304 (anti-karat untuk wilayah pesisir Canggu/Sanur/Nusa Dua)',
      'Atap kanopi UPVC Alderon double layer peredam panas & suara hujan',
    ],
    pricingTable: [
      { label: 'Pemasangan Batu Paras / Batu Candi + Coating', unit: 'per m2', priceMin: 480000, priceMax: 950000 },
      { label: 'Pembuatan Angkul-Angkul & Tembok Penyengker Bali', unit: 'per paket', priceMin: 18500000, priceMax: 42000000 },
      { label: 'Kanopi Alderon / Pagar Besi Galvanis & Stainless', unit: 'per m2', priceMin: 650000, priceMax: 1350000 },
    ],
  },
  {
    id: 'cat-desain',
    slug: 'jasa-desain-rab',
    title: 'Jasa Desain & Hitung RAB',
    shortTitle: 'Desain & RAB',
    subtitle: '2D Denah IMB/PBG, 3D Visual tropis, dan RAB terperinci',
    iconName: 'Compass',
    keywords: ['desain', 'arsitek', 'denah', '3d visual', 'hitung rab', 'pbg'],
    priceUnitLabel: 'per m2',
    startingPrice: 45000,
    surveyFee: 150000,
    scopeOfWork: [
      'Pengukuran kontur lahan eksisting & konsultasi konsep arsitektur tropis Bali',
      'Gambar kerja 2D lengkap (denah, tampak, potongan, MEP) untuk pengajuan PBG',
      'Rendering 3D eksterior & interior fotorealistik + dokumen RAB volume material',
    ],
    materialStandards: [
      'Format deliverable PDF skala terukur, file CAD/SketchUp, dan spreadsheet RAB',
      'Mengacu aturan ketinggian bangunan & koefisien dasar bangunan Provinsi Bali',
    ],
    pricingTable: [
      { label: 'Gambar Denah 2D Lengkap & Kerja Lapangan', unit: 'per m2', priceMin: 45000, priceMax: 75000 },
      { label: 'Paket 3D Visual + Gambar Kerja + RAB Lengkap', unit: 'per m2', priceMin: 95000, priceMax: 165000 },
    ],
  },
  {
    id: 'cat-borongan',
    slug: 'borongan-harian-penuh',
    title: 'Borongan Harian vs Borongan Penuh',
    shortTitle: 'Borongan',
    subtitle: 'Pilih bayar tukang per HOK atau kontrak terima beres',
    iconName: 'Users',
    keywords: ['borongan', 'harian', 'tukang harian', 'borongan penuh', 'upah tukang'],
    priceUnitLabel: 'per HOK / m2',
    startingPrice: 185000,
    surveyFee: 100000,
    supportsBoronganToggle: true,
    scopeOfWork: [
      'Skema Borongan Harian: Customer membeli material sendiri, Admin menugaskan Mandor & Tukang terverifikasi dengan absensi harian',
      'Skema Borongan Penuh (Tenaga + Material): Harga kunci sesuai RAB yang disepakati, bebas repot belanja material dan pengawasan penuh oleh Admin',
    ],
    materialStandards: [
      'Laporan progres & nota material transparan di aplikasi setiap hari',
      'Garansi pemeliharaan khusus untuk skema Borongan Penuh hingga 90 hari',
    ],
    pricingTable: [
      { label: 'Tukang Terampil (Batu / Kayu / Keramik / Cat)', unit: 'per hari (HOK)', priceMin: 185000, priceMax: 230000 },
      { label: 'Mandor Kepala Pengawas Lapangan Bali', unit: 'per hari (HOK)', priceMin: 250000, priceMax: 320000 },
      { label: 'Borongan Tenaga Saja (Tanpa Material)', unit: 'per m2', priceMin: 950000, priceMax: 1450000 },
    ],
  },
];`,
  },
  {
    id: 'homeScreen',
    filename: 'HomeMenuScreen.tsx',
    path: 'src/screens/customer/HomeMenuScreen.tsx',
    language: 'tsx',
    summary:
      'Menu Utama & Katalog Jasa Konstruksi Bali ala Gojek: Header Lokasi Bali (GPS + picker 9 Kabupaten/Kota), Notifikasi & WA Admin (+6285184629758), Search Bar dinamis + filter cepat, Trust Banner Carousel, Grid 4 kolom (9 menu + Lainnya), Quick Action Strip, 3 Langkah Alur, Paket Terpopuler, dan Portofolio Testimoni Bali.',
    code: `import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Modal,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Building2,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Compass,
  Droplets,
  Landmark,
  Layers,
  LayoutGrid,
  MapPin,
  MessageCircle,
  Navigation,
  PaintRoller,
  RefreshCw,
  Search,
  Shield,
  ShieldCheck,
  Star,
  Wrench,
  X,
} from 'lucide-react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BALI_LOCATIONS, getKecamatanByKabupaten } from '../../constants/baliLocations';
import {
  BALI_PORTFOLIO_TESTIMONIALS,
  CONSTRUCTION_SERVICES_DATA,
  DYNAMIC_SEARCH_PLACEHOLDERS,
  QUICK_FILTER_TAGS,
  TRUST_PROMO_BANNERS,
  WORKFLOW_STEPS_3,
  type ConstructionServiceMenu,
  type QuickFilterTag,
  type ServiceIconKey,
} from '../../constants/servicesData';
import { BALI_THEME } from '../../constants/theme';
import { useBaliGpsLocation } from '../../hooks/useBaliGpsLocation';
import { openAdminWhatsApp } from '../../utils/whatsappHelper';
import { AllServicesModal } from '../../components/customer/AllServicesModal';
import { ServiceDetailSheet } from '../../components/customer/ServiceDetailSheet';
import type { BaliRegency, ServiceItem } from '../../types/database.types';
import type { CustomerStackParamList } from '../../types/navigation.types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_CARD_WIDTH = SCREEN_WIDTH - 52;

const SERVICE_ICON_MAP: Record<
  ServiceIconKey,
  React.ComponentType<{ size?: number; color?: string }>
> = {
  Building2,
  Wrench,
  AlertTriangle,
  Layers,
  PaintRoller,
  LayoutGrid,
  Shield,
  Landmark,
  Compass,
  Droplets,
};

export interface HomeMenuScreenProps {
  navigation?: NativeStackNavigationProp<CustomerStackParamList>;
  onSelectService?: (service: ServiceItem, selectedRegency: BaliRegency) => void;
  onOpenTracking?: () => void;
}

export function HomeMenuScreen({
  navigation,
  onSelectService,
  onOpenTracking,
}: HomeMenuScreenProps) {
  const gps = useBaliGpsLocation('Badung');

  const [selectedRegency, setSelectedRegency] = useState<BaliRegency>('Badung');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('Kapal, Mengwi');
  const [hasManualArea, setHasManualArea] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [activeQuickFilter, setActiveQuickFilter] = useState<QuickFilterTag>('Semua');
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(2);

  const [areaModalVisible, setAreaModalVisible] = useState(false);
  const [allServicesVisible, setAllServicesVisible] = useState(false);
  const [selectedService, setSelectedService] = useState<ConstructionServiceMenu | null>(null);

  useEffect(() => {
    if (!hasManualArea && !gps.loading && gps.district) {
      setSelectedRegency(gps.regency);
      setSelectedDistrict(gps.district);
    }
  }, [gps.loading, gps.regency, gps.district, hasManualArea]);

  useEffect(() => {
    const timer = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % DYNAMIC_SEARCH_PLACEHOLDERS.length);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CONSTRUCTION_SERVICES_DATA.filter((service) => {
      const matchesFilter =
        activeQuickFilter === 'Semua' || service.quickFilterTag === activeQuickFilter;
      if (!matchesFilter) return false;
      if (!query) return true;

      return (
        service.title.toLowerCase().includes(query) ||
        service.shortDesc.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query) ||
        service.keywords.some((kw) => kw.includes(query))
      );
    });
  }, [searchQuery, activeQuickFilter]);

  const primaryGridServices = useMemo(() => {
    const isFiltering = searchQuery.trim().length > 0 || activeQuickFilter !== 'Semua';
    if (isFiltering) {
      return filteredServices;
    }
    return CONSTRUCTION_SERVICES_DATA.slice(0, 9);
  }, [filteredServices, searchQuery, activeQuickFilter]);

  const featuredPackages = useMemo(
    () => CONSTRUCTION_SERVICES_DATA.filter((item) => item.isFeatured),
    []
  );

  const activeAreaDisplay = \`Bali • \${selectedDistrict}, \${selectedRegency}\`;

  const handleOpenWhatsAppAdmin = async (customTopic?: string) => {
    const message = customTopic
      ? \`Om Swastiastu Admin Bali Konstruksi, saya ingin konsultasi terkait \${customTopic} untuk lokasi proyek di \${selectedDistrict}, \${selectedRegency}.\`
      : \`Om Swastiastu Admin Bali Konstruksi, saya ingin konsultasi proyek/RAB di area \${selectedDistrict}, \${selectedRegency}.\`;

    const result = await openAdminWhatsApp({ message });
    if (!result.opened && result.error) {
      Alert.alert('Gagal Membuka WhatsApp', result.error);
    }
  };

  const handleNotificationPress = () => {
    setUnreadNotifications(0);
    Alert.alert(
      'Notifikasi Proyek Bali Konstruksi',
      '1. Pemilik Aplikasi siap menjadwalkan survei gratis area Denpasar, Badung & Gianyar.\\n2. Gunakan tab Pesanan untuk memantau status RAB & foto progres harian tukang.'
    );
  };

  const handleConfirmSelectService = (service: ConstructionServiceMenu) => {
    setSelectedService(null);
    setAllServicesVisible(false);

    if (onSelectService) {
      onSelectService(service, selectedRegency);
      return;
    }

    navigation?.navigate('BookingForm', {
      service: {
        id: service.id,
        slug: service.slug,
        name: service.title,
        category: service.category,
        description: service.fullDesc,
        price_unit: 'per m2',
        estimated_price_min: 0,
        estimated_price_max: 0,
        base_survey_fee: service.baseSurveyFee,
        work_scope: service.includedScope,
        material_standard: service.notes.join(' '),
        icon_name: service.iconName,
        is_active: true,
        sort_order: 1,
        created_at: new Date().toISOString(),
      },
    });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveQuickFilter('Semua');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={BALI_THEME.colors.navy} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. TOP HEADER & LOKASI PRESISI BALI */}
        <View style={styles.headerContainer}>
          <View style={styles.headerTopRow}>
            <View style={styles.greetingColumn}>
              <Text style={styles.greetingText}>Om Swastiastu, Selamat Datang</Text>
              <Text style={styles.brandSubTitle}>Cari Tukang & Kontraktor Terukur di Bali</Text>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setAreaModalVisible(true)}
                style={styles.locationPill}
              >
                <MapPin size={14} color={BALI_THEME.colors.gold} />
                {gps.loading && !hasManualArea ? (
                  <ActivityIndicator size="small" color={BALI_THEME.colors.gold} />
                ) : (
                  <Text numberOfLines={1} style={styles.locationText}>
                    Area Layanan: {activeAreaDisplay}
                  </Text>
                )}
                <ChevronDown size={14} color="#CBD5E1" />
              </TouchableOpacity>
            </View>

            <View style={styles.headerActionGroup}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={handleNotificationPress}
                style={styles.iconCircleButton}
                accessibilityLabel="Notifikasi proyek"
              >
                <Bell size={19} color={BALI_THEME.colors.white} />
                {unreadNotifications > 0 ? (
                  <View style={styles.notifBadge}>
                    <Text style={styles.notifBadgeText}>{unreadNotifications}</Text>
                  </View>
                ) : null}
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleOpenWhatsAppAdmin()}
                style={styles.waHeaderButton}
                accessibilityLabel="Chat WhatsApp Pemilik Aplikasi"
              >
                <MessageCircle size={17} color={BALI_THEME.colors.white} />
                <Text style={styles.waHeaderButtonText}>Admin</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* FLOATING SEARCH BAR & FILTER CEPAT */}
          <View style={styles.floatingSearchBox}>
            <Search size={18} color={BALI_THEME.colors.textMuted} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={DYNAMIC_SEARCH_PLACEHOLDERS[placeholderIndex]}
              placeholderTextColor={BALI_THEME.colors.textMuted}
              style={styles.searchInput}
              returnKeyType="search"
            />
            {searchQuery.length > 0 ? (
              <TouchableOpacity
                onPress={() => setSearchQuery('')}
                style={styles.clearSearchBtn}
                accessibilityLabel="Hapus pencarian"
              >
                <X size={16} color={BALI_THEME.colors.textMuted} />
              </TouchableOpacity>
            ) : null}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickFilterScroll}
          >
            {QUICK_FILTER_TAGS.map((tag) => {
              const isSelected = activeQuickFilter === tag;
              return (
                <TouchableOpacity
                  key={tag}
                  activeOpacity={0.8}
                  onPress={() => setActiveQuickFilter(tag)}
                  style={[
                    styles.quickFilterChip,
                    isSelected ? styles.quickFilterChipActive : styles.quickFilterChipIdle,
                  ]}
                >
                  <Text
                    style={[
                      styles.quickFilterText,
                      isSelected ? styles.quickFilterTextActive : styles.quickFilterTextIdle,
                    ]}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* 2. HERO PROMO & JAMINAN KEPERCAYAAN (TRUST BANNER CAROUSEL) */}
        <View style={styles.carouselWrapper}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            snapToInterval={BANNER_CARD_WIDTH + 12}
            decelerationRate="fast"
            contentContainerStyle={styles.carouselContent}
            onMomentumScrollEnd={(event) => {
              const offsetX = event.nativeEvent.contentOffset.x;
              const idx = Math.round(offsetX / (BANNER_CARD_WIDTH + 12));
              setActiveBannerIndex(Math.max(0, Math.min(idx, TRUST_PROMO_BANNERS.length - 1)));
            }}
          >
            {TRUST_PROMO_BANNERS.map((banner) => (
              <TouchableOpacity
                key={banner.id}
                activeOpacity={0.9}
                onPress={() => {
                  if (banner.targetFilter) {
                    setActiveQuickFilter(banner.targetFilter);
                  }
                }}
                style={[styles.bannerCard, { width: BANNER_CARD_WIDTH }]}
              >
                <View style={styles.bannerHeaderRow}>
                  <Text style={[styles.bannerEyebrow, { color: banner.accentColor }]}>
                    {banner.eyebrow}
                  </Text>
                  <View
                    style={[
                      styles.bannerBadge,
                      { backgroundColor: \`\${banner.accentColor}22\` },
                    ]}
                  >
                    <Text style={[styles.bannerBadgeText, { color: banner.accentColor }]}>
                      {banner.highlightBadge}
                    </Text>
                  </View>
                </View>

                <Text style={styles.bannerTitle}>{banner.title}</Text>
                <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>

                <View style={styles.bannerFooterRow}>
                  <ShieldCheck size={15} color={BALI_THEME.colors.gold} />
                  <Text style={styles.bannerFooterHint}>
                    Dikelola langsung oleh Pemilik Bali Konstruksi
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.carouselDotsRow}>
            {TRUST_PROMO_BANNERS.map((banner, idx) => (
              <View
                key={banner.id}
                style={[
                  styles.carouselDot,
                  idx === activeBannerIndex ? styles.carouselDotActive : styles.carouselDotIdle,
                ]}
              />
            ))}
          </View>
        </View>

        {/* 3. GRID MENU LAYANAN KONSTRUKSI (4 KOLOM ALA GOJEK) */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Layanan Konstruksi Bali</Text>
              <Text style={styles.sectionSubtitle}>
                Pilih jenis pekerjaan atau lihat semua {CONSTRUCTION_SERVICES_DATA.length} kategori jasa
              </Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={() => setAllServicesVisible(true)}
            >
              <Text style={styles.sectionLink}>Semua Jasa</Text>
            </TouchableOpacity>
          </View>

          {primaryGridServices.length === 0 ? (
            <View style={styles.emptySearchCard}>
              <Text style={styles.emptySearchTitle}>Layanan tidak ditemukan</Text>
              <Text style={styles.emptySearchDesc}>
                Tidak ada jasa yang cocok dengan "{searchQuery || activeQuickFilter}".
              </Text>
              <TouchableOpacity onPress={handleResetFilters} style={styles.resetFilterBtn}>
                <Text style={styles.resetFilterBtnText}>Tampilkan Semua Layanan</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.menuGrid}>
              {primaryGridServices.map((service) => {
                const IconComp = SERVICE_ICON_MAP[service.iconName];
                return (
                  <TouchableOpacity
                    key={service.id}
                    activeOpacity={0.78}
                    onPress={() => setSelectedService(service)}
                    style={styles.menuGridItem}
                  >
                    <View
                      style={[
                        styles.menuIconBox,
                        { backgroundColor: \`\${service.accentColor}14\` },
                      ]}
                    >
                      <IconComp size={24} color={service.accentColor} />
                      {service.badge ? (
                        <View
                          style={[
                            styles.miniGridBadge,
                            service.badge === 'Cepat'
                              ? styles.miniBadgeDanger
                              : service.badge === 'Baru'
                              ? styles.miniBadgeIndigo
                              : styles.miniBadgeAmber,
                          ]}
                        >
                          <Text style={styles.miniGridBadgeText}>{service.badge}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text numberOfLines={2} style={styles.menuGridTitle}>
                      {service.title}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              {/* TOMBOL KE-10: LAINNYA (BUKA ALLSERVICESMODAL) */}
              {searchQuery.trim().length === 0 && activeQuickFilter === 'Semua' ? (
                <TouchableOpacity
                  activeOpacity={0.78}
                  onPress={() => setAllServicesVisible(true)}
                  style={styles.menuGridItem}
                >
                  <View style={[styles.menuIconBox, styles.moreMenuIconBox]}>
                    <LayoutGrid size={24} color={BALI_THEME.colors.navy} />
                  </View>
                  <Text numberOfLines={2} style={styles.menuGridTitle}>
                    Lainnya
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        </View>

        {/* 4. QUICK ACTION STRIP (4 AKSI CEPAT ALA GOJEK) */}
        <View style={styles.sectionContainer}>
          <View style={styles.quickActionStrip}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setSelectedService(CONSTRUCTION_SERVICES_DATA[0])}
              style={styles.quickActionBtn}
            >
              <View style={[styles.quickActionCircle, { backgroundColor: '#FEF3C7' }]}>
                <Navigation size={18} color="#B45309" />
              </View>
              <Text style={styles.quickActionLabel}>Pesan Survei</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                const rabService =
                  CONSTRUCTION_SERVICES_DATA.find((s) => s.id === 'srv-desain-rab') ??
                  CONSTRUCTION_SERVICES_DATA[0];
                setSelectedService(rabService);
              }}
              style={styles.quickActionBtn}
            >
              <View style={[styles.quickActionCircle, { backgroundColor: '#EDE9FE' }]}>
                <Calculator size={18} color="#6D28D9" />
              </View>
              <Text style={styles.quickActionLabel}>Hitung RAB</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                if (onOpenTracking) {
                  onOpenTracking();
                  return;
                }
                navigation?.navigate('CustomerTabs');
              }}
              style={styles.quickActionBtn}
            >
              <View style={[styles.quickActionCircle, { backgroundColor: '#DBEAFE' }]}>
                <ClipboardList size={18} color="#1D4ED8" />
              </View>
              <Text style={styles.quickActionLabel}>Lacak Proyek</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => handleOpenWhatsAppAdmin('konsultasi proyek konstruksi')}
              style={styles.quickActionBtn}
            >
              <View style={[styles.quickActionCircle, { backgroundColor: '#DCFCE7' }]}>
                <MessageCircle size={18} color="#15803D" />
              </View>
              <Text style={styles.quickActionLabel}>Tanya Admin</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 5. CARA KERJA 3 LANGKAH BALI KONSTRUKSI */}
        <View style={styles.sectionContainer}>
          <View style={styles.workflowBox}>
            <Text style={styles.sectionTitle}>Alur Kerja Transparan (3 Langkah)</Text>
            <Text style={styles.sectionSubtitle}>
              Customer pesan → Admin survei & hitung RAB → Tukang kerjakan dengan foto harian
            </Text>

            <View style={styles.workflowList}>
              {WORKFLOW_STEPS_3.map((step) => (
                <View key={step.stepNumber} style={styles.workflowRow}>
                  <View style={styles.workflowStepCircle}>
                    <Text style={styles.workflowStepNumber}>{step.stepNumber}</Text>
                  </View>
                  <View style={styles.workflowTextWrap}>
                    <Text style={styles.workflowStepTitle}>{step.title}</Text>
                    <Text style={styles.workflowStepDesc}>{step.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* 6. PAKET LAYANAN TERPOPULER */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeaderRow}>
            <View>
              <Text style={styles.sectionTitle}>Paket Layanan Terpopuler</Text>
              <Text style={styles.sectionSubtitle}>
                Estimasi harga jelas untuk proyek di {selectedRegency} & seluruh Bali
              </Text>
            </View>
          </View>

          <View style={styles.featuredList}>
            {featuredPackages.map((pkg) => {
              const IconComp = SERVICE_ICON_MAP[pkg.iconName];
              return (
                <TouchableOpacity
                  key={pkg.id}
                  activeOpacity={0.85}
                  onPress={() => setSelectedService(pkg)}
                  style={styles.featuredCard}
                >
                  <View style={styles.featuredCardTop}>
                    <View
                      style={[
                        styles.featuredIconWrap,
                        { backgroundColor: \`\${pkg.accentColor}16\` },
                      ]}
                    >
                      <IconComp size={22} color={pkg.accentColor} />
                    </View>
                    <View style={styles.featuredTitleWrap}>
                      <View style={styles.featuredCategoryRow}>
                        <Text style={styles.featuredCategoryLabel}>{pkg.category}</Text>
                        {pkg.badge ? (
                          <View style={styles.featuredBadge}>
                            <Text style={styles.featuredBadgeText}>{pkg.badge}</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={styles.featuredTitle}>{pkg.title}</Text>
                    </View>
                  </View>

                  <Text style={styles.featuredDesc}>{pkg.shortDesc}</Text>

                  <View style={styles.featuredScopePreview}>
                    <CheckCircle2 size={14} color="#15803D" />
                    <Text numberOfLines={1} style={styles.featuredScopeText}>
                      {pkg.includedScope[0]}
                    </Text>
                  </View>

                  <View style={styles.featuredFooter}>
                    <View>
                      <Text style={styles.featuredPriceLabel}>Estimasi Mulai</Text>
                      <Text style={styles.featuredPriceValue}>{pkg.estimatedPriceText}</Text>
                    </View>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => handleConfirmSelectService(pkg)}
                      style={styles.chooseServiceBtn}
                    >
                      <Text style={styles.chooseServiceBtnText}>Pilih Layanan Ini</Text>
                      <ArrowRight size={14} color={BALI_THEME.colors.navy} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 7. PORTOFOLIO & TESTIMONI PROYEK BALI */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Portofolio & Testimoni Bali</Text>
          <Text style={styles.sectionSubtitle}>
            Proyek terverifikasi selesai di Badung, Denpasar & Gianyar
          </Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.portfolioScroll}
          >
            {BALI_PORTFOLIO_TESTIMONIALS.map((pf) => (
              <View key={pf.id} style={styles.portfolioCard}>
                <View style={styles.portfolioTopRow}>
                  <View style={styles.portfolioLocationPill}>
                    <MapPin size={12} color={BALI_THEME.colors.terracotta} />
                    <Text style={styles.portfolioLocationText}>
                      {pf.district}, {pf.regency}
                    </Text>
                  </View>
                  <View style={styles.portfolioStatusBadge}>
                    <Text style={styles.portfolioStatusText}>{pf.status}</Text>
                  </View>
                </View>

                <Text style={styles.portfolioTitle}>{pf.projectTitle}</Text>
                <Text style={styles.portfolioMeta}>
                  Durasi {pf.durationText} · Nilai Proyek {pf.totalValueText}
                </Text>

                <Text style={styles.portfolioQuote}>"{pf.reviewText}"</Text>

                <View style={styles.portfolioFooter}>
                  <Text style={styles.portfolioCustomer}>{pf.customerName}</Text>
                  <View style={styles.ratingBadge}>
                    <Star size={13} color="#F59E0B" fill="#F59E0B" />
                    <Text style={styles.ratingText}>{pf.rating}.0</Text>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>
      </ScrollView>

      {/* MODAL PILIH AREA 9 KABUPATEN/KOTA BALI */}
      <Modal
        visible={areaModalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setAreaModalVisible(false)}
      >
        <View style={styles.areaModalOverlay}>
          <View style={styles.areaModalSheet}>
            <View style={styles.areaModalHeader}>
              <Text style={styles.areaModalTitle}>Pilih Area Layanan Bali</Text>
              <TouchableOpacity
                onPress={() => setAreaModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <X size={20} color={BALI_THEME.colors.navy} />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => {
                setHasManualArea(false);
                gps.refreshLocation();
                setAreaModalVisible(false);
              }}
              style={styles.gpsRefreshRow}
            >
              <RefreshCw size={16} color={BALI_THEME.colors.navy} />
              <Text style={styles.gpsRefreshText}>Deteksi Lokasi GPS Saya Sekarang</Text>
            </TouchableOpacity>

            <FlatList
              data={BALI_LOCATIONS}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const isActiveRegency = item.id === selectedRegency;
                const districts = getKecamatanByKabupaten(item.id);

                return (
                  <View style={styles.regencyBlock}>
                    <Text
                      style={[
                        styles.regencyHeading,
                        isActiveRegency ? styles.regencyHeadingActive : null,
                      ]}
                    >
                      {item.kabupatenKota}
                    </Text>
                    <View style={styles.districtWrap}>
                      {districts.map((dist) => {
                        const isActiveDist =
                          isActiveRegency && selectedDistrict.toLowerCase() === dist.toLowerCase();
                        return (
                          <TouchableOpacity
                            key={\`\${item.id}-\${dist}\`}
                            onPress={() => {
                              setHasManualArea(true);
                              setSelectedRegency(item.id);
                              setSelectedDistrict(dist);
                              setAreaModalVisible(false);
                            }}
                            style={[
                              styles.districtChip,
                              isActiveDist ? styles.districtChipActive : null,
                            ]}
                          >
                            <Text
                              style={[
                                styles.districtChipText,
                                isActiveDist ? styles.districtChipTextActive : null,
                              ]}
                            >
                              {dist}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              }}
            />
          </View>
        </View>
      </Modal>

      {/* MODAL SEMUA LAYANAN (10 JASA KONSTRUKSI) */}
      <AllServicesModal
        visible={allServicesVisible}
        services={CONSTRUCTION_SERVICES_DATA}
        onClose={() => setAllServicesVisible(false)}
        onSelectService={(service) => {
          setAllServicesVisible(false);
          setSelectedService(service);
        }}
      />

      {/* BOTTOM SHEET DETAIL LAYANAN */}
      <ServiceDetailSheet
        visible={selectedService !== null}
        service={selectedService}
        activeLocationLabel={\`\${selectedDistrict}, \${selectedRegency}\`}
        onClose={() => setSelectedService(null)}
        onConsultWhatsApp={(service) => handleOpenWhatsAppAdmin(service.title)}
        onSelectService={handleConfirmSelectService}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BALI_THEME.colors.surface,
  },
  scrollContent: {
    paddingBottom: 36,
  },
  headerContainer: {
    backgroundColor: BALI_THEME.colors.navy,
    paddingHorizontal: BALI_THEME.spacing.screenPadding,
    paddingTop: BALI_THEME.spacing.md,
    paddingBottom: BALI_THEME.spacing.xl,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  greetingColumn: {
    flex: 1,
  },
  greetingText: {
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.medium,
    color: BALI_THEME.colors.gold,
  },
  brandSubTitle: {
    marginTop: 2,
    fontSize: BALI_THEME.typography.size.h2,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.white,
  },
  locationPill: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BALI_THEME.colors.navyElevated,
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: BALI_THEME.radius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: '100%',
  },
  locationText: {
    flexShrink: 1,
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.semiBold,
    fontWeight: '600',
    color: BALI_THEME.colors.white,
  },
  headerActionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircleButton: {
    width: 40,
    height: 40,
    borderRadius: BALI_THEME.radius.full,
    backgroundColor: BALI_THEME.colors.navyElevated,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: -3,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: BALI_THEME.colors.navy,
  },
  notifBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: BALI_THEME.colors.white,
  },
  waHeaderButton: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    borderRadius: BALI_THEME.radius.full,
    backgroundColor: '#16A34A',
  },
  waHeaderButtonText: {
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.white,
  },
  floatingSearchBox: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BALI_THEME.colors.white,
    borderRadius: BALI_THEME.radius.md,
    paddingHorizontal: 14,
    minHeight: 48,
    ...BALI_THEME.shadows.md,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: BALI_THEME.typography.size.caption + 1,
    fontFamily: BALI_THEME.typography.fontFamily.regular,
    color: BALI_THEME.colors.textPrimary,
    paddingVertical: 10,
  },
  clearSearchBtn: {
    padding: 4,
  },
  quickFilterScroll: {
    paddingTop: 12,
    gap: 8,
  },
  quickFilterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: BALI_THEME.radius.full,
    borderWidth: 1,
  },
  quickFilterChipActive: {
    backgroundColor: BALI_THEME.colors.gold,
    borderColor: BALI_THEME.colors.gold,
  },
  quickFilterChipIdle: {
    backgroundColor: BALI_THEME.colors.navyElevated,
    borderColor: '#334155',
  },
  quickFilterText: {
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.semiBold,
    fontWeight: '600',
  },
  quickFilterTextActive: {
    color: BALI_THEME.colors.navy,
  },
  quickFilterTextIdle: {
    color: '#E2E8F0',
  },
  carouselWrapper: {
    marginTop: BALI_THEME.spacing.lg,
  },
  carouselContent: {
    paddingHorizontal: BALI_THEME.spacing.screenPadding,
    gap: 12,
  },
  bannerCard: {
    backgroundColor: BALI_THEME.colors.navy,
    borderRadius: BALI_THEME.radius.lg,
    padding: BALI_THEME.spacing.lg,
    ...BALI_THEME.shadows.md,
  },
  bannerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bannerEyebrow: {
    fontSize: 10,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  bannerBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BALI_THEME.radius.sm,
  },
  bannerBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  bannerTitle: {
    marginTop: 8,
    fontSize: BALI_THEME.typography.size.h3,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.white,
    lineHeight: 22,
  },
  bannerSubtitle: {
    marginTop: 6,
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.regular,
    color: '#CBD5E1',
    lineHeight: 18,
  },
  bannerFooterRow: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bannerFooterHint: {
    fontSize: BALI_THEME.typography.size.micro,
    fontFamily: BALI_THEME.typography.fontFamily.medium,
    color: '#FDE68A',
  },
  carouselDotsRow: {
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  carouselDot: {
    height: 6,
    borderRadius: 3,
  },
  carouselDotActive: {
    width: 18,
    backgroundColor: BALI_THEME.colors.navy,
  },
  carouselDotIdle: {
    width: 6,
    backgroundColor: BALI_THEME.colors.borderStrong,
  },
  sectionContainer: {
    marginTop: BALI_THEME.spacing.xl,
    paddingHorizontal: BALI_THEME.spacing.screenPadding,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: BALI_THEME.typography.size.h3 + 1,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.textPrimary,
  },
  sectionSubtitle: {
    marginTop: 2,
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.regular,
    color: BALI_THEME.colors.textMuted,
  },
  sectionLink: {
    fontSize: BALI_THEME.typography.size.caption,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.terracotta,
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 16,
  },
  menuGridItem: {
    width: '23.5%',
    alignItems: 'center',
  },
  menuIconBox: {
    width: 58,
    height: 58,
    borderRadius: BALI_THEME.radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  moreMenuIconBox: {
    backgroundColor: BALI_THEME.colors.parasSurface,
    borderColor: BALI_THEME.colors.parasBorder,
  },
  miniGridBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    borderRadius: BALI_THEME.radius.sm,
  },
  miniBadgeAmber: {
    backgroundColor: BALI_THEME.colors.gold,
  },
  miniBadgeDanger: {
    backgroundColor: '#EF4444',
  },
  miniBadgeIndigo: {
    backgroundColor: '#6366F1',
  },
  miniGridBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: BALI_THEME.colors.white,
  },
  menuGridTitle: {
    marginTop: 7,
    textAlign: 'center',
    fontSize: 11.5,
    lineHeight: 15,
    fontFamily: BALI_THEME.typography.fontFamily.semiBold,
    fontWeight: '600',
    color: BALI_THEME.colors.textPrimary,
  },
  emptySearchCard: {
    backgroundColor: BALI_THEME.colors.white,
    borderRadius: BALI_THEME.radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: BALI_THEME.colors.borderStrong,
    padding: 20,
    alignItems: 'center',
  },
  emptySearchTitle: {
    fontSize: BALI_THEME.typography.size.body,
    fontWeight: '700',
    color: BALI_THEME.colors.textPrimary,
  },
  emptySearchDesc: {
    marginTop: 4,
    fontSize: BALI_THEME.typography.size.caption,
    color: BALI_THEME.colors.textMuted,
    textAlign: 'center',
  },
  resetFilterBtn: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: BALI_THEME.radius.md,
    backgroundColor: BALI_THEME.colors.navy,
  },
  resetFilterBtnText: {
    fontSize: BALI_THEME.typography.size.caption,
    fontWeight: '600',
    color: BALI_THEME.colors.white,
  },
  quickActionStrip: {
    flexDirection: 'row',
    backgroundColor: BALI_THEME.colors.white,
    borderRadius: BALI_THEME.radius.lg,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
    paddingVertical: 14,
    paddingHorizontal: 8,
    ...BALI_THEME.shadows.sm,
  },
  quickActionBtn: {
    flex: 1,
    alignItems: 'center',
  },
  quickActionCircle: {
    width: 42,
    height: 42,
    borderRadius: BALI_THEME.radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    marginTop: 6,
    fontSize: 11,
    fontFamily: BALI_THEME.typography.fontFamily.semiBold,
    fontWeight: '600',
    color: BALI_THEME.colors.textPrimary,
    textAlign: 'center',
  },
  workflowBox: {
    backgroundColor: BALI_THEME.colors.parasSurface,
    borderRadius: BALI_THEME.radius.lg,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.parasBorder,
    padding: BALI_THEME.spacing.lg,
  },
  workflowList: {
    marginTop: 14,
    gap: 12,
  },
  workflowRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  workflowStepCircle: {
    width: 32,
    height: 32,
    borderRadius: BALI_THEME.radius.md,
    backgroundColor: BALI_THEME.colors.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workflowStepNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: BALI_THEME.colors.gold,
  },
  workflowTextWrap: {
    flex: 1,
  },
  workflowStepTitle: {
    fontSize: BALI_THEME.typography.size.body,
    fontWeight: '700',
    color: BALI_THEME.colors.textPrimary,
  },
  workflowStepDesc: {
    marginTop: 2,
    fontSize: BALI_THEME.typography.size.caption,
    color: BALI_THEME.colors.textSecondary,
    lineHeight: 17,
  },
  featuredList: {
    gap: 12,
  },
  featuredCard: {
    backgroundColor: BALI_THEME.colors.white,
    borderRadius: BALI_THEME.radius.lg,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
    padding: BALI_THEME.spacing.lg,
    ...BALI_THEME.shadows.sm,
  },
  featuredCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featuredIconWrap: {
    width: 46,
    height: 46,
    borderRadius: BALI_THEME.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredTitleWrap: {
    flex: 1,
  },
  featuredCategoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featuredCategoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: BALI_THEME.colors.terracotta,
  },
  featuredBadge: {
    backgroundColor: BALI_THEME.colors.goldSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  featuredBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: BALI_THEME.colors.goldTextOnLight,
  },
  featuredTitle: {
    marginTop: 2,
    fontSize: BALI_THEME.typography.size.h3,
    fontWeight: '700',
    color: BALI_THEME.colors.textPrimary,
  },
  featuredDesc: {
    marginTop: 10,
    fontSize: BALI_THEME.typography.size.caption + 0.5,
    color: BALI_THEME.colors.textSecondary,
    lineHeight: 18,
  },
  featuredScopePreview: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: BALI_THEME.radius.sm,
  },
  featuredScopeText: {
    flex: 1,
    fontSize: 11.5,
    color: '#166534',
    fontWeight: '500',
  },
  featuredFooter: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: BALI_THEME.colors.surfaceMuted,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  featuredPriceLabel: {
    fontSize: 10.5,
    color: BALI_THEME.colors.textMuted,
  },
  featuredPriceValue: {
    fontSize: BALI_THEME.typography.size.body,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  chooseServiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: BALI_THEME.colors.gold,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: BALI_THEME.radius.md,
  },
  chooseServiceBtnText: {
    fontSize: BALI_THEME.typography.size.caption,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  portfolioScroll: {
    paddingTop: 12,
    gap: 12,
  },
  portfolioCard: {
    width: SCREEN_WIDTH - 76,
    backgroundColor: BALI_THEME.colors.white,
    borderRadius: BALI_THEME.radius.lg,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
    padding: BALI_THEME.spacing.lg,
    ...BALI_THEME.shadows.sm,
  },
  portfolioTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  portfolioLocationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: BALI_THEME.colors.parasSurface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BALI_THEME.radius.sm,
  },
  portfolioLocationText: {
    fontSize: 11,
    fontWeight: '600',
    color: BALI_THEME.colors.textPrimary,
  },
  portfolioStatusBadge: {
    backgroundColor: BALI_THEME.colors.status.success.bg,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.status.success.border,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BALI_THEME.radius.sm,
  },
  portfolioStatusText: {
    fontSize: 10,
    fontWeight: '700',
    color: BALI_THEME.colors.status.success.text,
  },
  portfolioTitle: {
    marginTop: 10,
    fontSize: BALI_THEME.typography.size.body,
    fontWeight: '700',
    color: BALI_THEME.colors.textPrimary,
    lineHeight: 20,
  },
  portfolioMeta: {
    marginTop: 4,
    fontSize: 11.5,
    fontWeight: '600',
    color: BALI_THEME.colors.terracotta,
  },
  portfolioQuote: {
    marginTop: 10,
    fontSize: BALI_THEME.typography.size.caption,
    color: BALI_THEME.colors.textSecondary,
    lineHeight: 18,
  },
  portfolioFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: BALI_THEME.colors.surfaceMuted,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  portfolioCustomer: {
    fontSize: BALI_THEME.typography.size.caption,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ratingText: {
    fontSize: BALI_THEME.typography.size.caption,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  areaModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  areaModalSheet: {
    maxHeight: '80%',
    backgroundColor: BALI_THEME.colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 24,
  },
  areaModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  areaModalTitle: {
    fontSize: BALI_THEME.typography.size.h2,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: BALI_THEME.radius.full,
    backgroundColor: BALI_THEME.colors.surfaceMuted,
  },
  gpsRefreshRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: BALI_THEME.colors.goldSoft,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: BALI_THEME.radius.md,
    marginBottom: 14,
  },
  gpsRefreshText: {
    fontSize: BALI_THEME.typography.size.caption,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  regencyBlock: {
    marginBottom: 16,
  },
  regencyHeading: {
    fontSize: BALI_THEME.typography.size.body,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
    marginBottom: 8,
  },
  regencyHeadingActive: {
    color: BALI_THEME.colors.terracotta,
  },
  districtWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  districtChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: BALI_THEME.radius.md,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
    backgroundColor: BALI_THEME.colors.surface,
  },
  districtChipActive: {
    backgroundColor: BALI_THEME.colors.navy,
    borderColor: BALI_THEME.colors.navy,
  },
  districtChipText: {
    fontSize: 12,
    fontWeight: '500',
    color: BALI_THEME.colors.textSecondary,
  },
  districtChipTextActive: {
    color: BALI_THEME.colors.white,
    fontWeight: '700',
  },
});`,
  },
  {
    id: 'allServicesModal',
    filename: 'AllServicesModal.tsx',
    path: 'src/components/customer/AllServicesModal.tsx',
    language: 'tsx',
    summary:
      'Modal semua kategori layanan konstruksi Bali lengkap dengan kolom pencarian cepat, 6 tab filter kategori (Semua, Darurat, Struktur, Finishing, Eksterior & Bali, Desain & RAB), dan preview cakupan kerja.',
    code: `import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AlertTriangle,
  Building2,
  ChevronRight,
  Compass,
  Droplets,
  Landmark,
  Layers,
  LayoutGrid,
  PaintRoller,
  Search,
  Shield,
  Wrench,
  X,
} from 'lucide-react-native';
import {
  MODAL_CATEGORY_TABS,
  type ConstructionServiceMenu,
  type ServiceIconKey,
} from '../../constants/servicesData';
import { BALI_THEME } from '../../constants/theme';
import type { ServiceCategory } from '../../types/database.types';

const ICON_MAP: Record<ServiceIconKey, React.ComponentType<{ size?: number; color?: string }>> = {
  Building2,
  Wrench,
  AlertTriangle,
  Layers,
  PaintRoller,
  LayoutGrid,
  Shield,
  Landmark,
  Compass,
  Droplets,
};

export interface AllServicesModalProps {
  visible: boolean;
  services: ConstructionServiceMenu[];
  onClose: () => void;
  onSelectService: (service: ConstructionServiceMenu) => void;
}

export function AllServicesModal({
  visible,
  services,
  onClose,
  onSelectService,
}: AllServicesModalProps) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('Semua');

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((item) => {
      const matchesCat = activeCategory === 'Semua' || item.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.shortDesc.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.includes(q))
      );
    });
  }, [services, query, activeCategory]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* TOP BAR MODAL */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Semua Jasa Konstruksi Bali</Text>
            <Text style={styles.subtitle}>{services.length} kategori layanan terverifikasi</Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
            accessibilityLabel="Tutup modal layanan"
          >
            <X size={20} color={BALI_THEME.colors.navy} />
          </TouchableOpacity>
        </View>

        {/* PENCARIAN DALAM MODAL */}
        <View style={styles.searchContainer}>
          <Search size={18} color={BALI_THEME.colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Ketik pekerjaan: cor dak, batu paras, plafon, bocor..."
            placeholderTextColor={BALI_THEME.colors.textMuted}
            style={styles.searchInput}
          />
          {query.length > 0 ? (
            <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
              <X size={16} color={BALI_THEME.colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* TAB KATEGORI */}
        <View style={styles.tabsWrapper}>
          <FlatList
            horizontal
            data={MODAL_CATEGORY_TABS}
            keyExtractor={(tab) => tab}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabsContent}
            renderItem={({ item: tab }) => {
              const isSelected = activeCategory === tab;
              return (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setActiveCategory(tab)}
                  style={[
                    styles.tabChip,
                    isSelected ? styles.tabChipActive : styles.tabChipIdle,
                  ]}
                >
                  <Text
                    style={[
                      styles.tabChipText,
                      isSelected ? styles.tabChipTextActive : styles.tabChipTextIdle,
                    ]}
                  >
                    {tab}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>

        {/* DAFTAR LAYANAN */}
        <FlatList
          data={filteredList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>Kategori atau kata kunci belum ditemukan</Text>
              <Text style={styles.emptyDesc}>
                Coba ganti kata kunci atau pilih tab "Semua" untuk melihat seluruh layanan Bali Konstruksi.
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setQuery('');
                  setActiveCategory('Semua');
                }}
                style={styles.resetButton}
              >
                <Text style={styles.resetButtonText}>Reset Pencarian</Text>
              </TouchableOpacity>
            </View>
          }
          renderItem={({ item }) => {
            const IconComp = ICON_MAP[item.iconName];
            return (
              <TouchableOpacity
                activeOpacity={0.82}
                onPress={() => onSelectService(item)}
                style={styles.serviceCard}
              >
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: \`\${item.accentColor}15\` },
                  ]}
                >
                  <IconComp size={23} color={item.accentColor} />
                </View>

                <View style={styles.cardBody}>
                  <View style={styles.cardTitleRow}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    {item.badge ? (
                      <View style={styles.badgePill}>
                        <Text style={styles.badgeText}>{item.badge}</Text>
                      </View>
                    ) : null}
                  </View>

                  <Text style={styles.cardDesc}>{item.shortDesc}</Text>

                  <View style={styles.cardMetaRow}>
                    <Text style={styles.priceText}>{item.estimatedPriceText}</Text>
                    <Text style={styles.categoryLabel}>{item.category}</Text>
                  </View>
                </View>

                <ChevronRight size={18} color={BALI_THEME.colors.textMuted} />
              </TouchableOpacity>
            );
          }}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BALI_THEME.colors.surface,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: BALI_THEME.spacing.screenPadding,
    paddingTop: BALI_THEME.spacing.lg,
    paddingBottom: BALI_THEME.spacing.md,
    backgroundColor: BALI_THEME.colors.white,
    borderBottomWidth: 1,
    borderBottomColor: BALI_THEME.colors.border,
  },
  title: {
    fontSize: BALI_THEME.typography.size.h2,
    fontFamily: BALI_THEME.typography.fontFamily.bold,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  subtitle: {
    marginTop: 2,
    fontSize: BALI_THEME.typography.size.caption,
    color: BALI_THEME.colors.textMuted,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: BALI_THEME.radius.full,
    backgroundColor: BALI_THEME.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    marginHorizontal: BALI_THEME.spacing.screenPadding,
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: BALI_THEME.colors.white,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
    borderRadius: BALI_THEME.radius.md,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: BALI_THEME.typography.size.caption + 1,
    color: BALI_THEME.colors.textPrimary,
  },
  clearBtn: {
    padding: 4,
  },
  tabsWrapper: {
    marginTop: 12,
  },
  tabsContent: {
    paddingHorizontal: BALI_THEME.spacing.screenPadding,
    gap: 8,
  },
  tabChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: BALI_THEME.radius.full,
    borderWidth: 1,
  },
  tabChipActive: {
    backgroundColor: BALI_THEME.colors.navy,
    borderColor: BALI_THEME.colors.navy,
  },
  tabChipIdle: {
    backgroundColor: BALI_THEME.colors.white,
    borderColor: BALI_THEME.colors.border,
  },
  tabChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tabChipTextActive: {
    color: BALI_THEME.colors.white,
  },
  tabChipTextIdle: {
    color: BALI_THEME.colors.textSecondary,
  },
  listContent: {
    paddingHorizontal: BALI_THEME.spacing.screenPadding,
    paddingTop: 14,
    paddingBottom: 28,
    gap: 10,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: BALI_THEME.colors.white,
    borderRadius: BALI_THEME.radius.lg,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
    padding: 14,
    ...BALI_THEME.shadows.sm,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: BALI_THEME.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardTitle: {
    fontSize: BALI_THEME.typography.size.body,
    fontWeight: '700',
    color: BALI_THEME.colors.textPrimary,
  },
  badgePill: {
    backgroundColor: BALI_THEME.colors.goldSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: BALI_THEME.colors.goldTextOnLight,
  },
  cardDesc: {
    marginTop: 3,
    fontSize: BALI_THEME.typography.size.caption,
    color: BALI_THEME.colors.textSecondary,
    lineHeight: 17,
  },
  cardMetaRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  priceText: {
    fontSize: 12,
    fontWeight: '700',
    color: BALI_THEME.colors.terracotta,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: BALI_THEME.colors.textMuted,
  },
  emptyBox: {
    marginTop: 24,
    backgroundColor: BALI_THEME.colors.white,
    borderRadius: BALI_THEME.radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: BALI_THEME.colors.borderStrong,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: BALI_THEME.typography.size.body,
    fontWeight: '700',
    color: BALI_THEME.colors.textPrimary,
  },
  emptyDesc: {
    marginTop: 6,
    fontSize: BALI_THEME.typography.size.caption,
    color: BALI_THEME.colors.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  resetButton: {
    marginTop: 14,
    backgroundColor: BALI_THEME.colors.navy,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: BALI_THEME.radius.md,
  },
  resetButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: BALI_THEME.colors.white,
  },
});`,
  },
  {
    id: 'serviceDetailSheet',
    filename: 'ServiceDetailSheet.tsx',
    path: 'src/components/customer/ServiceDetailSheet.tsx',
    language: 'tsx',
    summary:
      'Bottom-sheet modal detail layanan konstruksi Bali: menampilkan cakupan pekerjaan, catatan penting, sub-layanan, estimasi harga, tombol Tanya Admin (WA +6285184629758), dan CTA "Pilih Layanan Ini".',
    code: `import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Compass,
  Droplets,
  Landmark,
  Layers,
  LayoutGrid,
  MapPin,
  MessageCircle,
  PaintRoller,
  Shield,
  Wrench,
  X,
} from 'lucide-react-native';
import type { ConstructionServiceMenu, ServiceIconKey } from '../../constants/servicesData';
import { BALI_THEME } from '../../constants/theme';

const ICON_MAP: Record<ServiceIconKey, React.ComponentType<{ size?: number; color?: string }>> = {
  Building2,
  Wrench,
  AlertTriangle,
  Layers,
  PaintRoller,
  LayoutGrid,
  Shield,
  Landmark,
  Compass,
  Droplets,
};

export interface ServiceDetailSheetProps {
  visible: boolean;
  service: ConstructionServiceMenu | null;
  activeLocationLabel: string;
  onClose: () => void;
  onConsultWhatsApp: (service: ConstructionServiceMenu) => void;
  onSelectService: (service: ConstructionServiceMenu) => void;
}

export function ServiceDetailSheet({
  visible,
  service,
  activeLocationLabel,
  onClose,
  onConsultWhatsApp,
  onSelectService,
}: ServiceDetailSheetProps) {
  if (!service) return null;

  const IconComp = ICON_MAP[service.iconName];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          style={styles.backdropTapArea}
        />

        <View style={styles.sheetContainer}>
          <View style={styles.dragHandle} />

          {/* HEADER SHEET */}
          <View style={styles.sheetHeader}>
            <View
              style={[
                styles.sheetIconBox,
                { backgroundColor: \`\${service.accentColor}16\` },
              ]}
            >
              <IconComp size={26} color={service.accentColor} />
            </View>

            <View style={styles.sheetHeaderText}>
              <View style={styles.tagRow}>
                <Text style={styles.categoryTag}>{service.category}</Text>
                {service.badge ? (
                  <View style={styles.badgeChip}>
                    <Text style={styles.badgeChipText}>{service.badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.serviceTitle}>{service.title}</Text>
            </View>

            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Tutup detail layanan"
            >
              <X size={20} color={BALI_THEME.colors.navy} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            {/* RINGKASAN HARGA & LOKASI BALI */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryCol}>
                  <Text style={styles.summaryLabel}>Estimasi Biaya ({service.priceUnit})</Text>
                  <Text style={styles.summaryPrice}>{service.estimatedPriceText}</Text>
                </View>
                <View style={styles.durationPill}>
                  <Clock size={13} color={BALI_THEME.colors.navy} />
                  <Text style={styles.durationText}>{service.estimatedDuration}</Text>
                </View>
              </View>

              <View style={styles.locationRow}>
                <MapPin size={13} color={BALI_THEME.colors.terracotta} />
                <Text style={styles.locationText}>
                  Area proyek aktif: {activeLocationLabel}, Bali
                </Text>
              </View>
            </View>

            {/* DESKRIPSI LENGKAP */}
            <Text style={styles.fullDesc}>{service.fullDesc}</Text>

            {/* SUB-LAYANAN */}
            <Text style={styles.sectionHeading}>Jenis Pekerjaan Populer</Text>
            <View style={styles.subServicesWrap}>
              {service.subServices.map((sub) => (
                <View key={sub} style={styles.subServiceChip}>
                  <Text style={styles.subServiceText}>{sub}</Text>
                </View>
              ))}
            </View>

            {/* CAKUPAN PEKERJAAN */}
            <Text style={styles.sectionHeading}>Termasuk dalam Layanan</Text>
            <View style={styles.scopeCard}>
              {service.includedScope.map((scope, idx) => (
                <View key={idx} style={styles.scopeRow}>
                  <CheckCircle2 size={16} color="#15803D" style={styles.bulletIcon} />
                  <Text style={styles.scopeText}>{scope}</Text>
                </View>
              ))}
            </View>

            {/* CATATAN PENTING / KETENTUAN */}
            <Text style={styles.sectionHeading}>Catatan & Ketentuan RAB</Text>
            <View style={styles.notesCard}>
              {service.notes.map((note, idx) => (
                <View key={idx} style={styles.noteRow}>
                  <AlertCircle size={15} color={BALI_THEME.colors.terracotta} style={styles.bulletIcon} />
                  <Text style={styles.noteText}>{note}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          {/* STICKY BOTTOM CTA */}
          <View style={styles.footerActions}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => onConsultWhatsApp(service)}
              style={styles.waButton}
            >
              <MessageCircle size={18} color="#15803D" />
              <Text style={styles.waButtonText}>Tanya Admin</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => onSelectService(service)}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>Pilih Layanan Ini</Text>
              <ArrowRight size={17} color={BALI_THEME.colors.navy} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  backdropTapArea: {
    flex: 1,
  },
  sheetContainer: {
    maxHeight: '88%',
    backgroundColor: BALI_THEME.colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
  },
  dragHandle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: BALI_THEME.colors.borderStrong,
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: BALI_THEME.colors.border,
  },
  sheetIconBox: {
    width: 52,
    height: 52,
    borderRadius: BALI_THEME.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetHeaderText: {
    flex: 1,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryTag: {
    fontSize: 11.5,
    fontWeight: '700',
    color: BALI_THEME.colors.terracotta,
  },
  badgeChip: {
    backgroundColor: BALI_THEME.colors.goldSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeChipText: {
    fontSize: 10,
    fontWeight: '700',
    color: BALI_THEME.colors.goldTextOnLight,
  },
  serviceTitle: {
    marginTop: 2,
    fontSize: BALI_THEME.typography.size.h2,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: BALI_THEME.radius.full,
    backgroundColor: BALI_THEME.colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 24,
  },
  summaryCard: {
    backgroundColor: BALI_THEME.colors.parasSurface,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.parasBorder,
    borderRadius: BALI_THEME.radius.lg,
    padding: 14,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  summaryCol: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 11,
    color: BALI_THEME.colors.textSecondary,
  },
  summaryPrice: {
    marginTop: 2,
    fontSize: BALI_THEME.typography.size.h3,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: BALI_THEME.colors.white,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BALI_THEME.radius.md,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.parasBorder,
  },
  durationText: {
    fontSize: 11,
    fontWeight: '600',
    color: BALI_THEME.colors.navy,
  },
  locationRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: BALI_THEME.colors.parasBorder,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  locationText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: BALI_THEME.colors.textPrimary,
  },
  fullDesc: {
    marginTop: 14,
    fontSize: BALI_THEME.typography.size.body,
    color: BALI_THEME.colors.textSecondary,
    lineHeight: 21,
  },
  sectionHeading: {
    marginTop: 18,
    marginBottom: 8,
    fontSize: BALI_THEME.typography.size.body,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
  subServicesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  subServiceChip: {
    backgroundColor: BALI_THEME.colors.surfaceMuted,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: BALI_THEME.radius.md,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
  },
  subServiceText: {
    fontSize: 12,
    fontWeight: '600',
    color: BALI_THEME.colors.navy,
  },
  scopeCard: {
    backgroundColor: BALI_THEME.colors.surface,
    borderWidth: 1,
    borderColor: BALI_THEME.colors.border,
    borderRadius: BALI_THEME.radius.lg,
    padding: 14,
    gap: 10,
  },
  scopeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletIcon: {
    marginTop: 2,
  },
  scopeText: {
    flex: 1,
    fontSize: 12.5,
    color: BALI_THEME.colors.textPrimary,
    lineHeight: 18,
  },
  notesCard: {
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: BALI_THEME.radius.lg,
    padding: 14,
    gap: 10,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    color: '#78350F',
    lineHeight: 18,
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    borderTopWidth: 1,
    borderTopColor: BALI_THEME.colors.border,
    backgroundColor: BALI_THEME.colors.white,
  },
  waButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: BALI_THEME.radius.md,
    borderWidth: 1.5,
    borderColor: '#16A34A',
    backgroundColor: '#F0FDF4',
  },
  waButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#15803D',
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: BALI_THEME.radius.md,
    backgroundColor: BALI_THEME.colors.gold,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: BALI_THEME.colors.navy,
  },
});`,
  },
  {
    id: 'serviceDetailScreen',
    filename: 'ServiceDetailScreen.tsx',
    path: 'src/screens/customer/ServiceDetailScreen.tsx',
    language: 'tsx',
    summary:
      'Layar detail kategori layanan konstruksi: cakupan kerja terstruktur, standar material SNI & Bali, tabel estimasi harga transparan per m2 / per titik, toggle Borongan Harian vs Penuh, serta CTA Pesan Survei.',
    code: `import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, Shield, ArrowLeft, ArrowRight } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CONSTRUCTION_CATEGORIES } from '../../data/customerCatalogData';
import { BALI_THEME } from '../../constants/theme';

function formatRupiah(value: number) {
  return \`Rp \${value.toLocaleString('id-ID')}\`;
}

export default function ServiceDetailScreen({
  route,
  navigation,
}: NativeStackScreenProps<any, 'ServiceDetail'>) {
  const { categoryId, regency, district } = route.params as {
    categoryId: string;
    regency?: string;
    district?: string;
  };

  const category =
    CONSTRUCTION_CATEGORIES.find((c) => c.id === categoryId) ??
    CONSTRUCTION_CATEGORIES[0];

  const [boronganMode, setBoronganMode] = useState<'penuh' | 'harian'>('penuh');

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Top Bar */}
      <View className="flex-row items-center justify-between border-b border-slate-200 px-5 py-3.5">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="min-h-[44px] min-w-[44px] items-start justify-center"
        >
          <ArrowLeft size={20} color={BALI_THEME.colors.navyPrimary} />
        </TouchableOpacity>
        <Text
          numberOfLines={1}
          className="flex-1 text-center text-sm font-sans-bold text-navy-900"
        >
          {category.shortTitle}
        </Text>
        <View className="w-[44px]" />
      </View>

      <ScrollView contentContainerClassName="px-5 py-6 pb-28">
        <Text className="text-xs font-sans-semibold text-amber-700">
          Katalog Bali Konstruksi · {district ?? 'Lokasi'}, {regency ?? 'Bali'}
        </Text>
        <Text className="mt-1.5 text-2xl font-sans-bold text-navy-900">
          {category.title}
        </Text>
        <Text className="mt-2 text-sm font-sans leading-relaxed text-slate-600">
          {category.subtitle}
        </Text>

        {/* Toggle Skema Borongan Harian vs Penuh jika tersedia */}
        {category.supportsBoronganToggle ? (
          <View className="mt-5 rounded-xl bg-slate-100 p-1 flex-row">
            <TouchableOpacity
              onPress={() => setBoronganMode('penuh')}
              className={\`min-h-[44px] flex-1 items-center justify-center rounded-lg \${
                boronganMode === 'penuh' ? 'bg-white' : ''
              }\`}
            >
              <Text className="text-xs font-sans-bold text-navy-900">
                Borongan Penuh (Terima Beres)
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setBoronganMode('harian')}
              className={\`min-h-[44px] flex-1 items-center justify-center rounded-lg \${
                boronganMode === 'harian' ? 'bg-white' : ''
              }\`}
            >
              <Text className="text-xs font-sans-bold text-navy-900">
                Borongan Harian / Tenaga
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* 1. Cakupan Pekerjaan */}
        <View className="mt-6">
          <Text className="text-sm font-sans-bold text-navy-900 mb-3">
            Detail Cakupan Pekerjaan
          </Text>
          <View className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            {category.scopeOfWork.map((point, idx) => (
              <View key={idx} className="flex-row items-start gap-2.5">
                <CheckCircle2
                  size={16}
                  color={BALI_THEME.colors.amberHover}
                  style={{ marginTop: 2 }}
                />
                <Text className="flex-1 text-xs font-sans leading-relaxed text-slate-700">
                  {point}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* 2. Standar Material SNI & Arsitektur Bali */}
        <View className="mt-6">
          <Text className="text-sm font-sans-bold text-navy-900 mb-3">
            Standar Material yang Digunakan
          </Text>
          <View className="rounded-2xl border border-paras-200 bg-paras-100 p-4 space-y-2.5">
            {category.materialStandards.map((mat, idx) => (
              <View key={idx} className="flex-row items-start gap-2.5">
                <Shield
                  size={15}
                  color={BALI_THEME.colors.navyPrimary}
                  style={{ marginTop: 2 }}
                />
                <Text className="flex-1 text-xs font-sans leading-relaxed text-navy-900">
                  {mat}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* 3. Estimasi Harga Transparan */}
        <View className="mt-6">
          <Text className="text-sm font-sans-bold text-navy-900 mb-3">
            Estimasi Harga Transparan ({category.priceUnitLabel})
          </Text>
          <View className="overflow-hidden rounded-2xl border border-slate-200">
            {category.pricingTable.map((row, idx) => (
              <View
                key={idx}
                className={\`p-4 bg-white \${
                  idx < category.pricingTable.length - 1 ? 'border-b border-slate-100' : ''
                }\`}
              >
                <Text className="text-xs font-sans-semibold text-navy-900">
                  {row.label}
                </Text>
                <View className="mt-1 flex-row items-baseline justify-between">
                  <Text className="text-[11px] font-sans text-slate-500">
                    Satuan: {row.unit}
                  </Text>
                  <Text className="text-xs font-sans-bold text-amber-700">
                    {formatRupiah(row.priceMin)} – {formatRupiah(row.priceMax)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom CTA */}
      <View className="absolute inset-x-0 bottom-0 border-t border-slate-200 bg-white px-5 py-4">
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('CreateOrder', {
              serviceId: category.id,
              boronganMode,
            })
          }
          className="min-h-[50px] flex-row items-center justify-center gap-2 rounded-xl bg-navy-900 px-5"
        >
          <Text className="text-sm font-sans-semibold text-white">
            Pesan Survei Lokasi (Rp {category.surveyFee.toLocaleString('id-ID')})
          </Text>
          <ArrowRight size={16} color={BALI_THEME.colors.amberPrimary} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}`,
  },
];
