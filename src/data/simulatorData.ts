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
  | 'pending_review'
  | 'survey_scheduled'
  | 'rab_sent'
  | 'dp_paid'
  | 'in_progress'
  | 'completed'
  | 'cancelled';

export type RabCategory = 'material' | 'upah_tukang' | 'operasional';

export interface SimService {
  id: string;
  name: string;
  shortName: string;
  category: string;
  unit: string;
  priceMin: number;
  priceMax: number;
  surveyFee: number;
  durationHint: string;
  keywords: string[];
  supportsBoronganToggle?: boolean;
  scopeOfWork: string[];
  materialStandards: string[];
  pricingRows: { label: string; unit: string; min: number; max: number }[];
}

export interface PortfolioItem {
  id: string;
  title: string;
  location: string;
  duration: string;
  beforeCaption: string;
  afterCaption: string;
  beforeImage: string;
  afterImage: string;
}

export interface VerifiedReviewItem {
  id: string;
  customerName: string;
  location: string;
  serviceTag: string;
  rating: number;
  comment: string;
}

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'pf-ubud-1',
    title: 'Transformasi Teras & Batu Paras Villa Ubud',
    location: 'Ubud, Gianyar',
    duration: '18 Hari Kerja',
    beforeCaption: 'Sebelum · Dinding bata ekspos & dak tua',
    afterCaption: 'Sesudah · Batu Paras Kerobokan & Pergola Merbau',
    beforeImage: '/src/assets/images/portfolio_villa_before_renovation_1797175846753.jpg',
    afterImage: '/src/assets/images/portfolio_villa_after_renovation_1797175847318.jpg',
  },
];

export const VERIFIED_REVIEWS: VerifiedReviewItem[] = [
  {
    id: 'rev-1',
    customerName: 'Ni Luh Putu Sari',
    location: 'Ubud, Gianyar',
    serviceTag: 'Eksterior & Bali Style',
    rating: 5,
    comment:
      'RAB dibuka transparan sebelum tukang turun. Pemasangan batu paras Kerobokan sangat presisi dan tuntas tepat waktu.',
  },
  {
    id: 'rev-2',
    customerName: 'Bagus Mahendra',
    location: 'Canggu, Badung',
    serviceTag: 'Renovasi Total & Atap',
    rating: 5,
    comment:
      'Semua progres dipantau Admin pusat. Garansi bocor 90 hari memberi rasa aman untuk pengelolaan villa kami.',
  },
  {
    id: 'rev-3',
    customerName: 'Hendrawan Kusuma',
    location: 'Sanur, Denpasar',
    serviceTag: 'Sipil & Finishing',
    rating: 5,
    comment:
      'Pengerjaan cor dak dan pasang granit 80x80 sangat rapi dengan laser leveling. Tidak ada biaya siluman.',
  },
];

export const SIM_SERVICES: SimService[] = [
  {
    id: 'srv-villa',
    name: 'Bangun Baru (Rumah, Villa, Ruko, Kost)',
    shortName: 'Bangun Baru',
    category: 'Bangun Baru',
    unit: 'per m2',
    priceMin: 4500000,
    priceMax: 7500000,
    surveyFee: 250000,
    durationHint: '4–8 bulan',
    keywords: ['bangun rumah', 'villa', 'ruko', 'kost'],
    supportsBoronganToggle: true,
    scopeOfWork: [
      'Pekerjaan bowplank, galian pondasi batu kali/footplate & sloof beton',
      'Struktur beton bertulang K-250/K-300, dinding hebel/bata & atap',
      'Instalasi MEP lengkap, finishing lantai granit hingga serah terima kunci',
    ],
    materialStandards: [
      'Besi ulir SNI (Master Steel) & semen Gresik/Tiga Roda',
      'Kabel listrik NYM/NYY Eterna & pipa air Wavin/Rucika PPR',
    ],
    pricingRows: [
      { label: 'Rumah / Kost Minimalis 1–2 Lantai', unit: 'per m2', min: 4500000, max: 5800000 },
      { label: 'Villa Tropis Bali Menengah–Mewah', unit: 'per m2', min: 6200000, max: 8500000 },
    ],
  },
  {
    id: 'srv-renovasi',
    name: 'Renovasi Total & Sebagian',
    shortName: 'Renovasi',
    category: 'Renovasi',
    unit: 'per m2',
    priceMin: 1650000,
    priceMax: 4900000,
    surveyFee: 200000,
    durationHint: '2–6 minggu',
    keywords: ['renovasi', 'perbaikan', 'upgrade villa', 'tambah lantai'],
    supportsBoronganToggle: true,
    scopeOfWork: [
      'Pembongkaran terukur bagian lama tanpa mengganggu struktur utama',
      'Perkuatan sloof/kolom tambahan serta penyambungan beton lama-baru',
      'Peremajaan atap, waterproofing kamar mandi, dan finishing ulang',
    ],
    materialStandards: [
      'Bonding agent Sika/MU untuk sambungan beton & mortar instan',
      'Cat eksterior weather-shield tahan iklim pesisir Bali',
    ],
    pricingRows: [
      { label: 'Renovasi Ringan (Cat, Plafon, Lantai)', unit: 'per m2', min: 1650000, max: 2800000 },
      { label: 'Renovasi Total & Perubahan Tata Ruang', unit: 'per m2', min: 3200000, max: 4900000 },
    ],
  },
  {
    id: 'srv-darurat',
    name: 'Perbaikan Darurat (Bocor, Pipa, Listrik)',
    shortName: 'Darurat',
    category: 'Perbaikan Darurat',
    unit: 'per titik',
    priceMin: 175000,
    priceMax: 650000,
    surveyFee: 100000,
    durationHint: 'Hari yang sama',
    keywords: ['tukang bocor', 'atap bocor', 'pipa mampet', 'korsleting', 'darurat'],
    scopeOfWork: [
      'Inspeksi cepat sumber rembesan atap/talang dan sumbatan pipa air',
      'Penggantian genteng pecah, pelapisan membran waterproofing & sealant',
      'Penanganan korsleting, MCB trip, serta perbaikan pompa air sumur/PDAM',
    ],
    materialStandards: [
      'Membran waterproofing tahan UV + MCB Schneider Electric Domae',
      'Pipa PVC AW Rucika & lem industri anti-rembes',
    ],
    pricingRows: [
      { label: 'Atap Bocor & Talang Rembes', unit: 'per titik', min: 250000, max: 650000 },
      { label: 'Pipa Mampet / Ganti Kran & Pompa', unit: 'per titik', min: 175000, max: 450000 },
      { label: 'Korsleting Listrik & Panel MCB', unit: 'per titik', min: 200000, max: 550000 },
    ],
  },
  {
    id: 'srv-sipil',
    name: 'Pekerjaan Sipil & Struktur',
    shortName: 'Sipil',
    category: 'Sipil & Struktur',
    unit: 'per m2',
    priceMin: 185000,
    priceMax: 1450000,
    surveyFee: 150000,
    durationHint: '1–3 minggu',
    keywords: ['cor dak', 'pondasi', 'pasang bata', 'hebel', 'beton'],
    supportsBoronganToggle: true,
    scopeOfWork: [
      'Galian pondasi batu kali/footplate, urugan sirtu padat & lantai kerja',
      'Pembesian wiremesh/ulir + bekisting kokoh untuk cor dak lantai',
      'Pasangan dinding bata ringan/hebel presisi beserta plester & acian halus',
    ],
    materialStandards: [
      'Beton ready-mix/molen minimal K-250 & besi SNI bersertifikat',
      'Bata ringan AAC 10cm Citicon/Blesscon dengan mortar perekat',
    ],
    pricingRows: [
      { label: 'Cor Dak Beton Bertulang + Bekisting', unit: 'per m2', min: 950000, max: 1450000 },
      { label: 'Pasang Dinding Hebel + Plester & Aci', unit: 'per m2', min: 185000, max: 295000 },
    ],
  },
  {
    id: 'srv-finishing',
    name: 'Finishing & Interior (Keramik, Plafon, Cat)',
    shortName: 'Finishing',
    category: 'Finishing & Interior',
    unit: 'per m2',
    priceMin: 55000,
    priceMax: 310000,
    surveyFee: 150000,
    durationHint: '5–14 hari',
    keywords: ['pasang keramik', 'granit', 'plafon', 'gypsum', 'pvc', 'pengecatan'],
    scopeOfWork: [
      'Perataan screed dan pasang keramik/granit tile dengan perata laser',
      'Pemasangan rangka hollow galvanis + plafon gypsum atau PVC anti-lembap',
      'Plamir alkali sealer & pengecatan interior/eksterior 3 lapis rata',
    ],
    materialStandards: [
      'Tile adhesive MU-400 anti-popping & gypsum Jayaboard 9mm / PVC',
      'Cat Dulux Weathershield / Jotun Jotashield tahan cuaca tropis',
    ],
    pricingRows: [
      { label: 'Pasang Granit Tile 60x60 / 80x80', unit: 'per m2', min: 165000, max: 310000 },
      { label: 'Plafon Gypsum / PVC Rangka Hollow', unit: 'per m2', min: 145000, max: 265000 },
      { label: 'Pengecatan Dinding 3 Lapis', unit: 'per m2', min: 55000, max: 95000 },
    ],
  },
  {
    id: 'srv-paras',
    name: 'Eksterior & Bali Style (Batu Alam, Kanopi, Pagar)',
    shortName: 'Bali Style',
    category: 'Eksterior & Bali Style',
    unit: 'per m2',
    priceMin: 480000,
    priceMax: 1450000,
    surveyFee: 150000,
    durationHint: '1–4 minggu',
    keywords: ['batu alam', 'batu paras', 'angkul-angkul', 'kanopi', 'pagar', 'stainless'],
    scopeOfWork: [
      'Pemasangan batu paras Kerobokan/Jogja, batu candi & coating anti-lumut',
      'Pembuatan angkul-angkul, tembok penyengker & bale bengong Bali',
      'Fabrikasi kanopi Alderon/kaca & pagar besi galvanis atau stainless SUS 304',
    ],
    materialStandards: [
      'Batu paras asli + coating Propan Stone Care tahan lembap',
      'Stainless Steel SUS 304 anti-karat khusus area pesisir Bali',
    ],
    pricingRows: [
      { label: 'Pasang Batu Paras / Batu Alam + Coating', unit: 'per m2', min: 480000, max: 950000 },
      { label: 'Kanopi Alderon / Pagar Besi & Stainless', unit: 'per m2', min: 650000, max: 1350000 },
    ],
  },
  {
    id: 'srv-desain',
    name: 'Jasa Desain (2D Denah, 3D Visual, Hitung RAB)',
    shortName: 'Desain & RAB',
    category: 'Jasa Desain',
    unit: 'per m2',
    priceMin: 45000,
    priceMax: 165000,
    surveyFee: 150000,
    durationHint: '5–10 hari',
    keywords: ['desain', 'denah', '3d visual', 'hitung rab', 'arsitek'],
    scopeOfWork: [
      'Ukur kontur lahan & konsultasi konsep arsitektur tropis Bali',
      'Gambar kerja 2D lengkap (denah, tampak, potongan, MEP) untuk PBG',
      'Rendering 3D eksterior/interior + rincian volume material RAB',
    ],
    materialStandards: [
      'Deliverable PDF terukur, file CAD/3D & spreadsheet RAB transparan',
    ],
    pricingRows: [
      { label: 'Gambar Denah 2D & Gambar Kerja', unit: 'per m2', min: 45000, max: 75000 },
      { label: 'Paket 3D Visual + Gambar Kerja + RAB', unit: 'per m2', min: 95000, max: 165000 },
    ],
  },
  {
    id: 'srv-borongan',
    name: 'Borongan Harian vs Borongan Penuh',
    shortName: 'Borongan',
    category: 'Borongan Kerja',
    unit: 'per HOK',
    priceMin: 185000,
    priceMax: 320000,
    surveyFee: 100000,
    durationHint: 'Fleksibel',
    keywords: ['borongan', 'harian', 'borongan penuh', 'upah tukang'],
    supportsBoronganToggle: true,
    scopeOfWork: [
      'Borongan Harian: Customer siapkan material, Admin kirim tukang terverifikasi',
      'Borongan Penuh: Terima beres tenaga + material sesuai RAB terikat garansi',
    ],
    materialStandards: [
      'Absensi tukang & laporan foto harian terpantau oleh Admin pusat',
    ],
    pricingRows: [
      { label: 'Tukang Terampil (Batu / Kayu / Keramik)', unit: 'per hari (HOK)', min: 185000, max: 230000 },
      { label: 'Mandor Kepala Pengawas Bali', unit: 'per hari (HOK)', min: 250000, max: 320000 },
      { label: 'Borongan Tenaga Saja (Non-Material)', unit: 'per m2', min: 950000, max: 1450000 },
    ],
  },
];

export interface SimRabItem {
  id: string;
  itemName: string;
  category: RabCategory;
  unit: string;
  quantity: number;
  unitPrice: number;
}

export type TukangRoleCategory =
  | 'Mandor'
  | 'Tukang Batu'
  | 'Tukang Kayu'
  | 'Tukang Besi/Las'
  | 'Tukang Listrik'
  | 'Kenek';

export interface SimTukang {
  id: string;
  name: string;
  roleCategory: TukangRoleCategory;
  specialty: string;
  regency: BaliRegency;
  rating: number;
  jobsDone: number;
  dailyRate: number;
  available: boolean;
}

export type TukangWorkStage =
  | 'menuju_lokasi'
  | 'mulai_bekerja'
  | 'progres_harian'
  | 'pekerjaan_selesai';

export interface SimProgressReport {
  id: string;
  timestamp: string;
  stage: TukangWorkStage;
  progressPercent: number;
  photoUrl: string;
  note: string;
  materialRequest: string;
  authorName: string;
}

export type SimPaymentPlan = 'termin_30_40_30' | 'lunas_100';

export type SimPaymentMethod =
  | 'VA BCA'
  | 'VA Mandiri'
  | 'VA BNI'
  | 'VA BRI'
  | 'VA BPD Bali'
  | 'QRIS'
  | 'E-Wallet (GoPay/OVO/Dana)'
  | 'Transfer Manual';

export interface SimInstallment {
  id: string;
  stageKey: 'dp_30' | 'progres_40' | 'pelunasan_30' | 'lunas_100';
  label: string;
  percentage: number;
  amountIdr: number;
  status: 'unpaid' | 'pending_verification' | 'paid';
  method: SimPaymentMethod | null;
  referenceCode?: string;
  proofUrl?: string;
  invoiceNo: string;
  receiptNo?: string;
  paidAt?: string;
}

export interface SimWarrantyCertificate {
  certificateNo: string;
  coverageDays: 30 | 60 | 90;
  issuedAt: string;
  validUntil: string;
  coverageScope: string;
}

export const ADMIN_WA_E164 = '6285184629758';
export const ADMIN_WA_DISPLAY = '+62 851-8462-9758';

export function buildAdminWhatsAppUrl(message: string): string {
  return `https://wa.me/${ADMIN_WA_E164}?text=${encodeURIComponent(message)}`;
}

export interface SimNotificationItem {
  id: string;
  title: string;
  body: string;
  category: 'rab' | 'jadwal' | 'termin' | 'garansi' | 'dispatch';
  orderCode: string;
  isRead: boolean;
  createdAt: string;
}

export interface SimChatMessage {
  id: string;
  orderId: string;
  orderCode: string;
  senderName: string;
  senderRole: 'customer' | 'admin' | 'tukang';
  message: string;
  createdAt: string;
}

export interface SimWarrantyClaim {
  id: string;
  claimCode: string;
  orderId: string;
  orderCode: string;
  customerName: string;
  issueSummary: string;
  photoUrl: string;
  status: 'pending_admin' | 'scheduled_repair' | 'resolved';
  createdAt: string;
}

export interface SimTukangPayout {
  id: string;
  orderCode: string;
  projectTitle: string;
  tukangName: string;
  payoutType: 'Harian' | 'Borongan';
  amountIdr: number;
  status: 'pending' | 'transferred';
  paidAt: string;
}

export interface SimOrder {
  id: string;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  regency: BaliRegency;
  district: string;
  addressDetail: string;
  latitude: number;
  longitude: number;
  areaM2: number;
  surveyDate: string;
  startDate: string;
  status: OrderStatus;
  notes: string;
  workScopeChecklist: string[];
  photoUrls: string[];
  estimatedDurationDays: number;
  rabItems: SimRabItem[];
  rabApproved: boolean;
  cancelledReason?: string;
  internalCostIdr: number;
  paymentPlan: SimPaymentPlan;
  installments: SimInstallment[];
  assignedTukangId: string | null;
  assignedMemberIds: string[];
  workStage: TukangWorkStage;
  progressPercent: number;
  dailyReportNote: string;
  progressReports: SimProgressReport[];
  warrantyDays: 30 | 60 | 90;
  warrantyCertificate: SimWarrantyCertificate | null;
  ratingGiven: number | null;
  reviewComment: string;
  createdAt: string;
}

export const BALI_REGENCIES: { name: BaliRegency; hubDistricts: string }[] = [
  { name: 'Denpasar', hubDistricts: 'Renon, Sanur, Denpasar Barat' },
  { name: 'Badung', hubDistricts: 'Canggu, Seminyak, Jimbaran, Nusa Dua' },
  { name: 'Gianyar', hubDistricts: 'Ubud, Sukawati, Tegallalang' },
  { name: 'Tabanan', hubDistricts: 'Kediri, Tanah Lot, Baturiti' },
  { name: 'Bangli', hubDistricts: 'Kintamani, Susut, Kota Bangli' },
  { name: 'Klungkung', hubDistricts: 'Semarapura, Nusa Penida' },
  { name: 'Karangasem', hubDistricts: 'Amlapura, Candidasa, Amed' },
  { name: 'Buleleng', hubDistricts: 'Singaraja, Lovina, Seririt' },
  { name: 'Jembrana', hubDistricts: 'Negara, Medewi, Gilimanuk' },
];

export const SIM_TUKANG_PARTNERS: SimTukang[] = [
  {
    id: 'tk-1',
    name: 'I Wayan Sudarta',
    roleCategory: 'Mandor',
    specialty: 'Mandor Sipil & Villa Tropis',
    regency: 'Gianyar',
    rating: 4.9,
    jobsDone: 48,
    dailyRate: 265000,
    available: true,
  },
  {
    id: 'tk-2',
    name: 'I Made Sucipta',
    roleCategory: 'Tukang Batu',
    specialty: 'Tukang Batu Paras & Keramik Granit',
    regency: 'Badung',
    rating: 4.8,
    jobsDone: 62,
    dailyRate: 230000,
    available: true,
  },
  {
    id: 'tk-3',
    name: 'Komang Adi Wirawan',
    roleCategory: 'Tukang Besi/Las',
    specialty: 'Tukang Besi/Las Kanopi & Baja Ringan',
    regency: 'Denpasar',
    rating: 4.9,
    jobsDone: 39,
    dailyRate: 215000,
    available: true,
  },
  {
    id: 'tk-4',
    name: 'Ketut Budiarsa',
    roleCategory: 'Mandor',
    specialty: 'Mandor Kolam & Struktur Beton',
    regency: 'Tabanan',
    rating: 4.7,
    jobsDone: 27,
    dailyRate: 250000,
    available: false,
  },
  {
    id: 'tk-5',
    name: 'Nengah Ardana',
    roleCategory: 'Tukang Kayu',
    specialty: 'Tukang Kayu Jati, Merbau & Plafon',
    regency: 'Gianyar',
    rating: 4.8,
    jobsDone: 41,
    dailyRate: 225000,
    available: true,
  },
  {
    id: 'tk-6',
    name: 'Putu Eka Pratama',
    roleCategory: 'Tukang Listrik',
    specialty: 'Tukang Listrik Panel 3-Phase & Pompa',
    regency: 'Denpasar',
    rating: 4.9,
    jobsDone: 55,
    dailyRate: 220000,
    available: true,
  },
  {
    id: 'tk-7',
    name: 'Gede Sutama',
    roleCategory: 'Kenek',
    specialty: 'Kenek / Asisten Lapangan Terlatih',
    regency: 'Badung',
    rating: 4.7,
    jobsDone: 33,
    dailyRate: 155000,
    available: true,
  },
];

export const TUKANG_WORK_STAGE_META: Record<
  TukangWorkStage,
  { label: string; step: number; defaultPercent: number }
> = {
  menuju_lokasi: { label: 'Menuju Lokasi', step: 1, defaultPercent: 20 },
  mulai_bekerja: { label: 'Mulai Bekerja', step: 2, defaultPercent: 35 },
  progres_harian: { label: 'Progres Harian', step: 3, defaultPercent: 70 },
  pekerjaan_selesai: { label: 'Pekerjaan Selesai', step: 4, defaultPercent: 100 },
};

export const INITIAL_SIM_ORDERS: SimOrder[] = [
  {
    id: 'ord-1',
    orderCode: 'BK-202612-0041',
    customerName: 'Ni Luh Putu Sari',
    customerPhone: '+6281234567890',
    serviceId: 'srv-paras',
    serviceName: 'Pemasangan Batu Paras & Gaya Bali',
    regency: 'Gianyar',
    district: 'Ubud',
    addressDetail: 'Jl. Raya Sanggingan No. 18, Ubud',
    latitude: -8.5042,
    longitude: 115.2528,
    areaM2: 42,
    surveyDate: '14 Des 2026 · 10:00 WITA',
    startDate: '16 Des 2026 · 08:30 WITA',
    status: 'pending_review',
    notes: 'Pemasangan tembok penyengker depan villa menggunakan batu paras Kerobokan + 2 pilar angkul-angkul.',
    workScopeChecklist: [
      'Plester aci dasar & waterpass bidang tembok penyengker 42 m2',
      'Pemasangan batu paras Kerobokan potong presisi + nat rapat',
      'Pemasangan 2 pilar angkul-angkul & coating anti lumut',
    ],
    photoUrls: ['/src/assets/images/portfolio_villa_before_renovation_1797175846753.jpg'],
    estimatedDurationDays: 14,
    rabItems: [],
    rabApproved: false,
    internalCostIdr: 0,
    paymentPlan: 'termin_30_40_30',
    installments: [],
    assignedTukangId: null,
    assignedMemberIds: [],
    workStage: 'menuju_lokasi',
    progressPercent: 0,
    dailyReportNote: '',
    progressReports: [],
    warrantyDays: 90,
    warrantyCertificate: null,
    ratingGiven: null,
    reviewComment: '',
    createdAt: 'Baru saja',
  },
  {
    id: 'ord-2',
    orderCode: 'BK-202612-0039',
    customerName: 'Bagus Mahendra',
    customerPhone: '+6281338804421',
    serviceId: 'srv-renovasi',
    serviceName: 'Renovasi Atap Baja Ringan & Plafon',
    regency: 'Badung',
    district: 'Kuta Utara',
    addressDetail: 'Gg. Pantai Berawa No. 7B, Canggu, Kuta Utara',
    latitude: -8.6594,
    longitude: 115.1385,
    areaM2: 85,
    surveyDate: '13 Des 2026 · 14:00 WITA',
    startDate: '15 Des 2026 · 08:00 WITA',
    status: 'dp_paid',
    notes: 'Ganti rangka atap lapuk di area ruang tamu utama dan pasang plafon kayu lambersering.',
    workScopeChecklist: [
      'Pembongkaran rangka kayu atap lama & pembersihan area ruang tamu',
      'Pemasangan kuda-kuda baja ringan Taso C75.75 jarak reng standar SNI',
      'Pemasangan plafon lambersering kayu Merbau + finishing melamin doff',
    ],
    photoUrls: ['/src/assets/images/hero_bali_villa_construction_1797175535483.jpg'],
    estimatedDurationDays: 10,
    rabItems: [
      {
        id: 'rab-201',
        itemName: 'Rangka Baja Ringan Taso C75.75 SNI',
        category: 'material',
        unit: 'm2',
        quantity: 85,
        unitPrice: 185000,
      },
      {
        id: 'rab-202',
        itemName: 'Plafon Lambersering Kayu Merbau Oven',
        category: 'material',
        unit: 'm2',
        quantity: 85,
        unitPrice: 240000,
      },
      {
        id: 'rab-203',
        itemName: 'Upah Mandor & 3 Tukang (10 Hari)',
        category: 'upah_tukang',
        unit: 'paket',
        quantity: 1,
        unitPrice: 7800000,
      },
    ],
    rabApproved: true,
    internalCostIdr: 33150000,
    paymentPlan: 'termin_30_40_30',
    installments: [
      {
        id: 'pay-0039-t1',
        stageKey: 'dp_30',
        label: 'Termin 1 · DP Awal (30%)',
        percentage: 30,
        amountIdr: 13177500,
        status: 'paid',
        method: 'VA BPD Bali',
        referenceCode: '880190039112',
        invoiceNo: 'INV-BK2026120039-T1',
        receiptNo: 'KWT-0039-01',
        paidAt: '13 Des 2026 · 15:10 WITA',
      },
      {
        id: 'pay-0039-t2',
        stageKey: 'progres_40',
        label: 'Termin 2 · Progres >= 50% (40%)',
        percentage: 40,
        amountIdr: 17570000,
        status: 'unpaid',
        method: null,
        invoiceNo: 'INV-BK2026120039-T2',
      },
      {
        id: 'pay-0039-t3',
        stageKey: 'pelunasan_30',
        label: 'Termin 3 · Pelunasan QC (30%)',
        percentage: 30,
        amountIdr: 13177500,
        status: 'unpaid',
        method: null,
        invoiceNo: 'INV-BK2026120039-T3',
      },
    ],
    assignedTukangId: null,
    assignedMemberIds: [],
    workStage: 'menuju_lokasi',
    progressPercent: 0,
    dailyReportNote: '',
    progressReports: [],
    warrantyDays: 90,
    warrantyCertificate: null,
    ratingGiven: null,
    reviewComment: '',
    createdAt: '2 jam lalu',
  },
  {
    id: 'ord-3',
    orderCode: 'BK-202612-0034',
    customerName: 'Hendrawan Kusuma',
    customerPhone: '+628113990412',
    serviceId: 'srv-sipil',
    serviceName: 'Kolam Renang & Dek Kayu Ulin',
    regency: 'Denpasar',
    district: 'Denpasar Selatan',
    addressDetail: 'Jl. Danau Tamblingan No. 112, Sanur, Denpasar Selatan',
    latitude: -8.6915,
    longitude: 115.262,
    areaM2: 24,
    surveyDate: '10 Des 2026 · 09:30 WITA',
    startDate: '11 Des 2026 · 08:00 WITA',
    status: 'in_progress',
    notes: 'Kolam renang ukuran 6x4m finishing batu hijau Sukabumi + dek kayu ulin 12m2.',
    workScopeChecklist: [
      'Pembesian wiremesh double layer & pengecoran lantai/dinding beton K-300',
      'Aplikasi waterproofing membrane 2 lapis & tes rendam 48 jam',
      'Pemasangan batu hijau Sukabumi & dek kayu ulin anti-slip',
    ],
    photoUrls: ['/src/assets/images/portfolio_villa_after_renovation_1797175847318.jpg'],
    estimatedDurationDays: 28,
    rabItems: [
      {
        id: 'rab-301',
        itemName: 'Struktur Beton Bertulang K-300 & Waterproofing',
        category: 'material',
        unit: 'm2',
        quantity: 24,
        unitPrice: 2450000,
      },
      {
        id: 'rab-302',
        itemName: 'Batu Hijau Sukabumi & Sistem Pompa Hayward',
        category: 'material',
        unit: 'paket',
        quantity: 1,
        unitPrice: 28500000,
      },
      {
        id: 'rab-303',
        itemName: 'Upah Tim Konstruksi Kolam',
        category: 'upah_tukang',
        unit: 'paket',
        quantity: 1,
        unitPrice: 18500000,
      },
    ],
    rabApproved: true,
    internalCostIdr: 81400000,
    paymentPlan: 'termin_30_40_30',
    installments: [
      {
        id: 'pay-0034-t1',
        stageKey: 'dp_30',
        label: 'Termin 1 · DP Awal (30%)',
        percentage: 30,
        amountIdr: 31740000,
        status: 'paid',
        method: 'VA BCA',
        referenceCode: '390108110034',
        invoiceNo: 'INV-BK2026120034-T1',
        receiptNo: 'KWT-0034-01',
        paidAt: '10 Des 2026 · 14:20 WITA',
      },
      {
        id: 'pay-0034-t2',
        stageKey: 'progres_40',
        label: 'Termin 2 · Progres >= 50% (40%)',
        percentage: 40,
        amountIdr: 42320000,
        status: 'unpaid',
        method: null,
        invoiceNo: 'INV-BK2026120034-T2',
      },
      {
        id: 'pay-0034-t3',
        stageKey: 'pelunasan_30',
        label: 'Termin 3 · Pelunasan QC (30%)',
        percentage: 30,
        amountIdr: 31740000,
        status: 'unpaid',
        method: null,
        invoiceNo: 'INV-BK2026120034-T3',
      },
    ],
    assignedTukangId: 'tk-4',
    assignedMemberIds: ['tk-2', 'tk-7'],
    workStage: 'progres_harian',
    progressPercent: 65,
    dailyReportNote: 'Pengecoran lantai dasar selesai, hari ini lanjut waterproofing 2 lapis.',
    progressReports: [
      {
        id: 'rep-301',
        timestamp: '12 Des 2026 · 16:45 WITA',
        stage: 'progres_harian',
        progressPercent: 65,
        photoUrl: '/src/assets/images/portfolio_villa_after_renovation_1797175847318.jpg',
        note: 'Pengecoran lantai dasar selesai rata laser, hari ini lanjut pelapisan waterproofing 2 lapis.',
        materialRequest: 'Aman, stok semen waterproofing cukup untuk 2 hari ke depan.',
        authorName: 'Ketut Budiarsa',
      },
    ],
    warrantyDays: 90,
    warrantyCertificate: null,
    ratingGiven: null,
    reviewComment: '',
    createdAt: '3 hari lalu',
  },
];

export const INITIAL_NOTIFICATIONS: SimNotificationItem[] = [
  {
    id: 'ntf-1',
    title: 'Tim Tukang Bekerja di Lokasi Sanur',
    body: 'Mandor Ketut Budiarsa memperbarui progres 65% beserta foto waterproofing kolam renang.',
    category: 'dispatch',
    orderCode: 'BK-202612-0034',
    isRead: false,
    createdAt: '15 menit lalu',
  },
  {
    id: 'ntf-2',
    title: 'Pengingat Tagihan Termin 2 (40%)',
    body: 'Progres lapangan telah melewati 50%. Silakan cek invoice Termin 2 di tab Proyek.',
    category: 'termin',
    orderCode: 'BK-202612-0034',
    isRead: false,
    createdAt: '2 jam lalu',
  },
  {
    id: 'ntf-3',
    title: 'Pesanan Baru Diterima Admin Pusat',
    body: 'Admin Bali Konstruksi sedang menjadwalkan survei untuk pemasangan batu paras Ubud.',
    category: 'jadwal',
    orderCode: 'BK-202612-0041',
    isRead: true,
    createdAt: 'Hari ini',
  },
];

export const INITIAL_CHAT_MESSAGES: SimChatMessage[] = [
  {
    id: 'msg-1',
    orderId: 'ord-3',
    orderCode: 'BK-202612-0034',
    senderName: 'Admin Bali Konstruksi',
    senderRole: 'admin',
    message: 'Selamat pagi Bapak Hendrawan, Mandor Ketut & tim sudah tiba di lokasi Sanur untuk pengerjaan waterproofing.',
    createdAt: '08:40 WITA',
  },
  {
    id: 'msg-2',
    orderId: 'ord-3',
    orderCode: 'BK-202612-0034',
    senderName: 'Ketut Budiarsa (Mandor)',
    senderRole: 'tukang',
    message: 'Batu hijau Sukabumi & lem waterproofing sudah siap pasang, kami kirim foto progres sore ini.',
    createdAt: '09:15 WITA',
  },
];

export const INITIAL_WARRANTY_CLAIMS: SimWarrantyClaim[] = [
  {
    id: 'clm-1',
    claimCode: 'KLM-884210',
    orderId: 'ord-3',
    orderCode: 'BK-202612-0034',
    customerName: 'Hendrawan Kusuma',
    issueSummary: 'Pengecekan ulang nat dek kayu ulin di area tepi kolam.',
    photoUrl: '/src/assets/images/portfolio_villa_after_renovation_1797175847318.jpg',
    status: 'pending_admin',
    createdAt: 'Hari ini · 11:20 WITA',
  },
];

export const INITIAL_TUKANG_PAYOUTS: SimTukangPayout[] = [
  {
    id: 'paytk-1',
    orderCode: 'BK-202612-0034',
    projectTitle: 'Kolam Renang & Dek Kayu Ulin Sanur',
    tukangName: 'Ketut Budiarsa',
    payoutType: 'Borongan',
    amountIdr: 6500000,
    status: 'transferred',
    paidAt: '12 Des 2026 · 17:30 WITA',
  },
  {
    id: 'paytk-2',
    orderCode: 'BK-202612-0039',
    projectTitle: 'Renovasi Atap Baja Ringan Canggu',
    tukangName: 'I Wayan Sudarta',
    payoutType: 'Harian',
    amountIdr: 1850000,
    status: 'pending',
    paidAt: 'Jadwal cair Jumat 18:00 WITA',
  },
];

export function formatIDR(amount: number): string {
  if (!Number.isFinite(amount)) return 'Rp 0';
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return rounded < 0 ? `-Rp ${absFormatted}` : `Rp ${absFormatted}`;
}

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_review: ['survey_scheduled', 'cancelled'],
  survey_scheduled: ['rab_sent', 'cancelled'],
  rab_sent: ['dp_paid', 'survey_scheduled', 'cancelled'],
  dp_paid: ['in_progress'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
};

export function canTransitionOrderStatus(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_ORDER_TRANSITIONS[from].includes(to);
}

export const ORDER_STATUS_INFO: Record<
  OrderStatus,
  { label: string; step: number; shortHint: string }
> = {
  pending_review: {
    label: 'Menunggu Verifikasi Admin',
    step: 1,
    shortHint: 'Order baru masuk ke dashboard pemilik aplikasi',
  },
  survey_scheduled: {
    label: 'Survei Lokasi Dijadwalkan',
    step: 2,
    shortHint: 'Tim survei meninjau lokasi untuk akurasi RAB',
  },
  rab_sent: {
    label: 'RAB Terbit · Menunggu Persetujuan',
    step: 3,
    shortHint: 'Customer memeriksa rincian biaya & membayar DP 30%',
  },
  dp_paid: {
    label: 'DP Lunas · Siap Distribusi Tukang',
    step: 4,
    shortHint: 'Admin memilih Mandor/Tukang mitra sesuai wilayah',
  },
  in_progress: {
    label: 'Sedang Dikerjakan di Lapangan',
    step: 5,
    shortHint: 'Mandor memperbarui progres harian secara real-time',
  },
  completed: {
    label: 'Selesai & Diserahterimakan',
    step: 6,
    shortHint: 'Proyek tuntas dengan ulasan kualitas dari Customer',
  },
  cancelled: {
    label: 'Dibatalkan',
    step: 0,
    shortHint: 'Pesanan dibatalkan sebelum tahap pengerjaan dimulai',
  },
};
