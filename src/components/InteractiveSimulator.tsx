import { useState } from 'react';
import {
  MapPin,
  Hammer,
  ClipboardList,
  User,
  CheckCircle2,
  Plus,
  Trash2,
  Send,
  ShieldCheck,
  FileSpreadsheet,
  Award,
  ArrowRight,
  Star,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Building2,
  Landmark,
  Home,
  HardHat,
  LogOut,
  Search,
  Wrench,
  AlertTriangle,
  Layers,
  PaintRoller,
  Compass,
  Users,
  RefreshCw,
  ArrowLeft,
  Shield,
  Camera,
  Video,
  MessageCircle,
  Calendar,
  Clock,
  BellRing,
  Navigation,
  ExternalLink,
  X,
  Check,
  Image as ImageIcon,
  CreditCard,
  Download,
  FileText,
  Printer,
  Bell,
  MessageSquare,
  ShieldAlert,
  Wallet,
  TrendingUp,
  Sliders,
  Inbox,
  RotateCcw,
} from 'lucide-react';
import {
  BALI_REGENCIES,
  SIM_SERVICES,
  SIM_TUKANG_PARTNERS,
  ORDER_STATUS_INFO,
  TUKANG_WORK_STAGE_META,
  PORTFOLIO_ITEMS,
  VERIFIED_REVIEWS,
  ADMIN_WA_DISPLAY,
  buildAdminWhatsAppUrl,
  INITIAL_NOTIFICATIONS,
  INITIAL_CHAT_MESSAGES,
  INITIAL_WARRANTY_CLAIMS,
  INITIAL_TUKANG_PAYOUTS,
  canTransitionOrderStatus,
  formatIDR,
  type BaliRegency,
  type SimOrder,
  type RabCategory,
  type SimService,
  type SimTukang,
  type TukangRoleCategory,
  type TukangWorkStage,
  type SimPaymentPlan,
  type SimPaymentMethod,
  type SimInstallment,
  type SimNotificationItem,
  type SimChatMessage,
  type SimWarrantyClaim,
  type SimTukangPayout,
} from '../data/simulatorData';
import {
  BALI_DISTRICTS_BY_REGENCY,
  normalizeIndonesianPhone,
} from '../data/authBlueprintData';

type PhoneAppMode = 'auth' | 'customer' | 'tukang';
type AuthScreenStep = 'splash' | 'onboarding' | 'login' | 'register' | 'profile';
type CustomerTab = 'home' | 'orders' | 'chat' | 'notifications' | 'warranty' | 'profile';
type WorkSystemOption = 'survei_dulu' | 'borongan_jasa' | 'borongan_terima_beres';

interface InteractiveSimulatorProps {
  orders: SimOrder[];
  setOrders: React.Dispatch<React.SetStateAction<SimOrder[]>>;
  selectedOrderId: string;
  setSelectedOrderId: (id: string) => void;
}

const SERVICE_ICONS: Record<string, typeof Building2> = {
  'srv-villa': Building2,
  'srv-renovasi': Wrench,
  'srv-darurat': AlertTriangle,
  'srv-sipil': Layers,
  'srv-finishing': PaintRoller,
  'srv-paras': Landmark,
  'srv-desain': Compass,
  'srv-borongan': Users,
};

const WORK_SYSTEM_COPY: Record<WorkSystemOption, string> = {
  survei_dulu: 'Survei Lokasi Dulu (Gratis / Dipotong RAB)',
  borongan_jasa: 'Borongan Jasa Saja (Material dari Customer)',
  borongan_terima_beres: 'Borongan Terima Beres (Jasa + Material)',
};

const BALI_PIN_PRESETS: Record<string, { lat: number; lng: number; xPct: number; yPct: number }> = {
  Ubud: { lat: -8.5069, lng: 115.2625, xPct: 60, yPct: 54 },
  Canggu: { lat: -8.6594, lng: 115.1385, xPct: 48, yPct: 72 },
  Sanur: { lat: -8.6915, lng: 115.262, xPct: 61, yPct: 76 },
  Singaraja: { lat: -8.112, lng: 115.0882, xPct: 45, yPct: 18 },
};

const ADMIN_AVATAR_IMG = '/src/assets/images/avatar_admin_architect_1797175536322.jpg';
const MANDOR_AVATAR_IMG = '/src/assets/images/avatar_tukang_mandor_1797175534593.jpg';

const PAYMENT_METHOD_OPTIONS: SimPaymentMethod[] = [
  'VA BPD Bali',
  'VA BCA',
  'VA Mandiri',
  'VA BNI',
  'VA BRI',
  'QRIS',
  'E-Wallet (GoPay/OVO/Dana)',
  'Transfer Manual',
];

const GOJEK_TRACKING_STEPS = [
  { step: 1, title: 'Pesanan Diterima Pemilik', desc: 'Verifikasi awal oleh Admin Pusat' },
  { step: 2, title: 'Jadwal Survei & Pembuatan RAB', desc: 'Pengukuran lapangan & rincian biaya' },
  { step: 3, title: 'Persetujuan RAB & Pembayaran DP', desc: 'Skema Termin 30/40/30 atau Lunas' },
  { step: 4, title: 'Tim Tukang Ditugaskan & Menuju Lokasi', desc: 'Mandor & tim bergerak ke proyek' },
  { step: 5, title: 'Pengerjaan Berlangsung', desc: 'Galeri foto progres harian dari tukang' },
  { step: 6, title: 'Pengecekan Akhir (QC) & Selesai', desc: 'Serah terima & garansi digital' },
];

function buildSimInstallments(
  orderCode: string,
  totalRab: number,
  plan: SimPaymentPlan
): SimInstallment[] {
  const cleanCode = orderCode.replace(/[^A-Z0-9]/g, '');
  if (plan === 'lunas_100') {
    return [
      {
        id: `pay-${cleanCode}-full`,
        stageKey: 'lunas_100',
        label: 'Pembayaran Penuh (Lunas 100%)',
        percentage: 100,
        amountIdr: totalRab,
        status: 'unpaid',
        method: null,
        invoiceNo: `INV-${cleanCode}-FULL`,
      },
    ];
  }
  const dp = Math.round(totalRab * 0.3);
  const mid = Math.round(totalRab * 0.4);
  const rest = Math.max(0, totalRab - dp - mid);
  return [
    {
      id: `pay-${cleanCode}-t1`,
      stageKey: 'dp_30',
      label: 'Termin 1 · DP Awal (30%)',
      percentage: 30,
      amountIdr: dp,
      status: 'unpaid',
      method: null,
      invoiceNo: `INV-${cleanCode}-T1`,
    },
    {
      id: `pay-${cleanCode}-t2`,
      stageKey: 'progres_40',
      label: 'Termin 2 · Progres >= 50% (40%)',
      percentage: 40,
      amountIdr: mid,
      status: 'unpaid',
      method: null,
      invoiceNo: `INV-${cleanCode}-T2`,
    },
    {
      id: `pay-${cleanCode}-t3`,
      stageKey: 'pelunasan_30',
      label: 'Termin 3 · Pelunasan QC (30%)',
      percentage: 30,
      amountIdr: rest,
      status: 'unpaid',
      method: null,
      invoiceNo: `INV-${cleanCode}-T3`,
    },
  ];
}

const ONBOARDING_SLIDES = [
  {
    eyebrow: '01 · Mitra Terkurasi',
    title: 'Tukang & Mandor Terverifikasi di Bali',
    desc: 'Verifikasi KTP, keahlian konstruksi tropis & ukiran Paras Bali, dipantau penuh oleh tim admin.',
    Icon: ShieldCheck,
  },
  {
    eyebrow: '02 · Rincian Jelas',
    title: 'Transparansi RAB Sebelum Pekerjaan Dimulai',
    desc: 'Rincian material, upah tukang, dan termin pembayaran 30/50/20 disetujui langsung di aplikasi.',
    Icon: FileSpreadsheet,
  },
  {
    eyebrow: '03 · 9 Kabupaten/Kota',
    title: 'Garansi Pengerjaan di Seluruh Provinsi Bali',
    desc: 'Denpasar, Badung, Gianyar, Tabanan, Bangli, Klungkung, Karangasem, Buleleng hingga Jembrana.',
    Icon: Award,
  },
];

export function InteractiveSimulator({
  orders,
  setOrders,
  selectedOrderId,
  setSelectedOrderId,
}: InteractiveSimulatorProps) {
  const [phoneMode, setPhoneMode] = useState<PhoneAppMode>('customer');

  // Auth & Onboarding simulation state
  const [authStep, setAuthStep] = useState<AuthScreenStep>('onboarding');
  const [slideIdx, setSlideIdx] = useState(0);
  const [loginMethod, setLoginMethod] = useState<'whatsapp' | 'email'>('whatsapp');
  const [waInput, setWaInput] = useState('081234567890');
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpInput, setOtpInput] = useState('123456');
  const [emailInput, setEmailInput] = useState('sari.ubud@gmail.com');
  const [passwordInput, setPasswordInput] = useState('Bali2026!');
  const [showPass, setShowPass] = useState(false);

  // Register Customer form state
  const [regName, setRegName] = useState('I Gusti Ayu Pratiwi');
  const [regPhone, setRegPhone] = useState('081999112233');
  const [regRegency, setRegRegency] = useState<BaliRegency>('Gianyar');
  const [regDistrict, setRegDistrict] = useState('Ubud');
  const [regAddress, setRegAddress] = useState('Jl. Monkey Forest No. 45, Banjar Padang Tegal');
  const [activeProfile, setActiveProfile] = useState({
    name: 'Ni Luh Putu Sari',
    role: 'customer' as 'customer' | 'admin' | 'tukang',
    phone: '+62 812-3456-7890',
    regency: 'Gianyar' as BaliRegency,
    district: 'Ubud',
    address: 'Jl. Raya Sanggingan No. 18, Ubud, Bali',
  });
  const [rbacBanner, setRbacBanner] = useState<string | null>(null);

  // Customer app state
  const [customerTab, setCustomerTab] = useState<CustomerTab>('home');
  const [selectedRegency, setSelectedRegency] = useState<BaliRegency>('Gianyar');
  const [gpsDistrict, setGpsDistrict] = useState('Ubud');
  const [gpsDetecting, setGpsDetecting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [detailService, setDetailService] = useState<SimService | null>(null);
  const [boronganMode, setBoronganMode] = useState<'penuh' | 'harian'>('penuh');
  const [beforeAfterSplit, setBeforeAfterSplit] = useState(62);
  const [bookingService, setBookingService] = useState<SimService | null>(null);
  const [bookingSubService, setBookingSubService] = useState('');
  const [bookingWorkSystem, setBookingWorkSystem] = useState<WorkSystemOption>('survei_dulu');
  const [bookingLengthM, setBookingLengthM] = useState('7');
  const [bookingWidthM, setBookingWidthM] = useState('5');
  const [bookingDistrict, setBookingDistrict] = useState('Ubud');
  const [bookingAddress, setBookingAddress] = useState('Jl. Raya Pengosekan No. 22');
  const [bookingLandmark, setBookingLandmark] = useState('Masuk gang sebelah Pura Desa, gerbang kayu');
  const [bookingPin, setBookingPin] = useState({ lat: -8.5069, lng: 115.2625, xPct: 60, yPct: 54 });
  const [bookingSurveyDate, setBookingSurveyDate] = useState('2026-12-16');
  const [bookingTimeSlot, setBookingTimeSlot] = useState('10:00 WITA');
  const [bookingMedia, setBookingMedia] = useState<{ id: string; kind: 'foto' | 'video'; label: string }[]>([
    { id: 'med-1', kind: 'foto', label: 'kondisi_dinding_depan.jpg' },
  ]);
  const [bookingNotes, setBookingNotes] = useState('Pemasangan batu paras & perbaikan struktur teras');
  const [bookingFormError, setBookingFormError] = useState<string | null>(null);
  const [confirmedReceipt, setConfirmedReceipt] = useState<{
    orderCode: string;
    serviceName: string;
    subService: string;
    workSystem: WorkSystemOption;
    areaM2: number;
    locationLabel: string;
    landmark: string;
    schedule: string;
    lat: number;
    lng: number;
    waMessage: string;
    waUrl: string;
  } | null>(null);

  const handleSimulateGpsBali = () => {
    setGpsDetecting(true);
    setIsSimLoading(true);
    setTimeout(() => {
      const gpsSamples: { regency: BaliRegency; district: string }[] = [
        { regency: 'Badung', district: 'Kuta Utara' },
        { regency: 'Denpasar', district: 'Denpasar Selatan' },
        { regency: 'Gianyar', district: 'Ubud' },
        { regency: 'Tabanan', district: 'Kediri' },
      ];
      const currentIdx = gpsSamples.findIndex((s) => s.regency === selectedRegency);
      const next = gpsSamples[(currentIdx + 1) % gpsSamples.length];
      setSelectedRegency(next.regency);
      setGpsDistrict(next.district);
      setBookingDistrict(next.district);
      setGpsDetecting(false);
      setIsSimLoading(false);
    }, 450);
  };

  // Mutable Catalog & Partners state so Admin changes sync live
  const [servicesCatalog, setServicesCatalog] = useState<SimService[]>(SIM_SERVICES);
  const [tukangPartners, setTukangPartners] = useState<SimTukang[]>(SIM_TUKANG_PARTNERS);

  const filteredCustomerServices = servicesCatalog.filter((srv) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      srv.name.toLowerCase().includes(q) ||
      srv.shortName.toLowerCase().includes(q) ||
      srv.category.toLowerCase().includes(q) ||
      srv.keywords.some((kw) => kw.includes(q))
    );
  });

  // Admin RAB builder & Dispatch form state
  const [adminStatusFilter, setAdminStatusFilter] = useState<
    'all' | 'action_needed' | 'active' | 'cancelled'
  >('all');
  const [realtimeOrderAlert, setRealtimeOrderAlert] = useState<{
    orderCode: string;
    customerName: string;
    regency: string;
    serviceName: string;
  } | null>(null);
  const [newRabName, setNewRabName] = useState('');
  const [newRabCat, setNewRabCat] = useState<RabCategory>('material');
  const [newRabUnit, setNewRabUnit] = useState('m2');
  const [newRabQty, setNewRabQty] = useState('10');
  const [newRabPrice, setNewRabPrice] = useState('250000');
  const [dispatchFilter, setDispatchFilter] = useState<'Semua' | TukangRoleCategory>('Semua');
  const [selectedTukangToAssign, setSelectedTukangToAssign] = useState(SIM_TUKANG_PARTNERS[0].id);
  const [dispatchMemberIds, setDispatchMemberIds] = useState<string[]>(['tk-2', 'tk-7']);
  const [dispatchInstruction, setDispatchInstruction] = useState(
    'Cek akses jalan material sebelum bongkar muat, kirim foto progres harian sebelum 17:00 WITA.'
  );
  const [tukangNotifiedOrderIds, setTukangNotifiedOrderIds] = useState<string[]>([]);

  // Tukang Home & Job Detail state
  const [tukangTabFilter, setTukangTabFilter] = useState<'active' | 'completed'>('active');
  const [tukangActiveJobId, setTukangActiveJobId] = useState<string | null>(null);
  const [tukangStageDraft, setTukangStageDraft] = useState<TukangWorkStage>('progres_harian');
  const [tukangPhotoDraft, setTukangPhotoDraft] = useState<string>('');
  const [tukangReportInput, setTukangReportInput] = useState('');
  const [tukangMaterialDraft, setTukangMaterialDraft] = useState('');
  const [tukangFormError, setTukangFormError] = useState<string | null>(null);
  const [tukangSubmitSuccess, setTukangSubmitSuccess] = useState<string | null>(null);

  // Customer Live Tracking, Flexible Payments & Warranty state
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [paymentMethodChoice, setPaymentMethodChoice] = useState<SimPaymentMethod>('VA BPD Bali');
  const [manualProofDraft, setManualProofDraft] = useState<string>('');
  const [paymentFeedback, setPaymentFeedback] = useState<string | null>(null);
  const [warrantyDaysDraft, setWarrantyDaysDraft] = useState<30 | 60 | 90>(90);
  const [handoverRatingDraft, setHandoverRatingDraft] = useState<number>(5);
  const [handoverReviewDraft, setHandoverReviewDraft] = useState<string>('');
  const [invoiceModalData, setInvoiceModalData] = useState<{
    order: SimOrder;
    installment: SimInstallment;
  } | null>(null);

  // Extended Operational Modules state (Notifications, Chat, Warranty Claims, Tukang Earnings/Profile, Admin Finance/Directory/Catalog)
  const [notifications, setNotifications] = useState<SimNotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [chatMessages, setChatMessages] = useState<SimChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [chatOrderId, setChatOrderId] = useState<string>('ord-3');
  const [chatDraft, setChatDraft] = useState<string>('');
  const [warrantyClaims, setWarrantyClaims] = useState<SimWarrantyClaim[]>(INITIAL_WARRANTY_CLAIMS);
  const [claimOrderId, setClaimOrderId] = useState<string>('ord-3');
  const [claimSummaryDraft, setClaimSummaryDraft] = useState<string>('');
  const [claimFeedback, setClaimFeedback] = useState<string | null>(null);
  const [tukangPayouts, setTukangPayouts] = useState<SimTukangPayout[]>(INITIAL_TUKANG_PAYOUTS);
  const [tukangSubTab, setTukangSubTab] = useState<'tasks' | 'earnings' | 'profile'>('tasks');
  const [activeTukangPartnerId, setActiveTukangPartnerId] = useState<string>('tk-1');
  const [adminConsoleTab, setAdminConsoleTab] = useState<'dispatch' | 'tukang' | 'finance' | 'catalog'>('dispatch');
  const [newTukangName, setNewTukangName] = useState<string>('');
  const [newTukangRole, setNewTukangRole] = useState<TukangRoleCategory>('Tukang Batu');
  const [newTukangSpecialty, setNewTukangSpecialty] = useState<string>('Pemasangan Batu Paras & Keramik');
  const [newTukangRegency, setNewTukangRegency] = useState<BaliRegency>('Gianyar');
  const [newTukangRate, setNewTukangRate] = useState<string>('215000');
  const [adminTukangFeedback, setAdminTukangFeedback] = useState<string | null>(null);

  // QA Audit: Loading Skeleton, Network Error Simulation, Filters & Confirmation Dialogs
  const [isSimLoading, setIsSimLoading] = useState<boolean>(false);
  const [simNetworkError, setSimNetworkError] = useState<string | null>(null);
  const [customerOrderFilter, setCustomerOrderFilter] = useState<
    'all' | 'active' | 'completed' | 'cancelled'
  >('all');
  const [confirmDialog, setConfirmDialog] = useState<{
    kind: 'approve_rab' | 'cancel_order' | 'confirm_handover';
    orderId: string;
  } | null>(null);
  const [cancelReasonDraft, setCancelReasonDraft] = useState<string>('');
  const [confirmFeedback, setConfirmFeedback] = useState<string | null>(null);

  const triggerLoadingFlash = (ms = 320) => {
    setIsSimLoading(true);
    setTimeout(() => setIsSimLoading(false), ms);
  };

  const handleRetryNetwork = () => {
    setSimNetworkError(null);
    triggerLoadingFlash(350);
  };

  const selectedOrder = orders.find((o) => o.id === selectedOrderId) ?? orders[0];
  const phoneCheck = normalizeIndonesianPhone(waInput);
  const regPhoneCheck = normalizeIndonesianPhone(regPhone);

  const computedBookingArea = +(
    (Number(bookingLengthM) || 0) * (Number(bookingWidthM) || 0)
  ).toFixed(1);

  // Actions
  const handleCreateCustomerOrder = () => {
    if (!bookingService) return;
    if (computedBookingArea <= 0) {
      setBookingFormError('Panjang dan lebar area harus lebih dari 0 meter.');
      return;
    }
    if (bookingAddress.trim().length < 6) {
      setBookingFormError('Alamat lengkap dan patokan jalan wajib diisi.');
      return;
    }
    if (bookingNotes.trim().length < 10) {
      setBookingFormError('Isi detail kebutuhan proyek minimal 10 karakter.');
      return;
    }

    setBookingFormError(null);
    const newId = `ord-${Date.now()}`;
    const orderNum = String(42 + orders.length).padStart(4, '0');
    const orderCode = `BK-202612-${orderNum}`;
    const subLabel = bookingSubService || bookingService.pricingRows[0]?.label || bookingService.shortName;
    const scheduleLabel = `${bookingSurveyDate} · ${bookingTimeSlot}`;

    const created: SimOrder = {
      id: newId,
      orderCode,
      customerName: activeProfile.name,
      customerPhone: activeProfile.phone.replace(/[\s-]/g, ''),
      serviceId: bookingService.id,
      serviceName: `${bookingService.shortName} (${subLabel})`,
      regency: selectedRegency,
      district: bookingDistrict || BALI_DISTRICTS_BY_REGENCY[selectedRegency][0],
      addressDetail: `${bookingAddress} · Patokan: ${bookingLandmark || '-'}`,
      latitude: bookingPin.lat,
      longitude: bookingPin.lng,
      areaM2: computedBookingArea,
      surveyDate: scheduleLabel,
      startDate: `${bookingSurveyDate} · 08:30 WITA`,
      status: 'pending_review',
      rabApproved: false,
      notes: `[${WORK_SYSTEM_COPY[bookingWorkSystem]}] ${bookingNotes} (Lampiran: ${bookingMedia.length} media, Pin: ${bookingPin.lat.toFixed(4)}, ${bookingPin.lng.toFixed(4)})`,
      workScopeChecklist: [
        `Persiapan area kerja ${computedBookingArea} m2 (${subLabel})`,
        bookingNotes,
        'Pembersihan area proyek & pemeriksaan finishing akhir bersama Mandor',
      ],
      photoUrls: ['/src/assets/images/portfolio_villa_before_renovation_1797175846753.jpg'],
      estimatedDurationDays: computedBookingArea > 50 ? 21 : 12,
      rabItems: [],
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
    };

    const waMessage = [
      'Om Swastiastu Admin Bali Konstruksi,',
      `Saya telah mengirim pesanan baru (${orderCode}):`,
      `• Layanan: ${bookingService.name} — ${subLabel}`,
      `• Sistem: ${WORK_SYSTEM_COPY[bookingWorkSystem]}`,
      `• Estimasi Luas: ${computedBookingArea} m2 (${bookingLengthM}m x ${bookingWidthM}m)`,
      `• Lokasi: ${bookingDistrict}, ${selectedRegency} (${bookingPin.lat.toFixed(5)}, ${bookingPin.lng.toFixed(5)})`,
      `• Patokan: ${bookingLandmark || '-'}`,
      `• Jadwal Survei: ${scheduleLabel}`,
      'Mohon konfirmasi jadwal survei & RAB. Suksma.',
    ].join('\n');

    setOrders((prev) => [created, ...prev]);
    setSelectedOrderId(newId);
    setRealtimeOrderAlert({
      orderCode,
      customerName: activeProfile.name,
      regency: `${bookingDistrict}, ${selectedRegency}`,
      serviceName: `${bookingService.shortName} (${subLabel})`,
    });
    setConfirmedReceipt({
      orderCode,
      serviceName: bookingService.name,
      subService: subLabel,
      workSystem: bookingWorkSystem,
      areaM2: computedBookingArea,
      locationLabel: `${bookingDistrict}, ${selectedRegency}`,
      landmark: bookingLandmark,
      schedule: scheduleLabel,
      lat: bookingPin.lat,
      lng: bookingPin.lng,
      waMessage,
      waUrl: buildAdminWhatsAppUrl(waMessage),
    });
    setBookingService(null);
  };

  const handleAdminScheduleSurvey = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        if (!canTransitionOrderStatus(o.status, 'survey_scheduled')) return o;
        return { ...o, status: 'survey_scheduled' };
      })
    );
  };

  const handleAdminAddRabItem = (orderId: string) => {
    if (!newRabName.trim()) return;
    const qty = Math.max(1, Number(newRabQty) || 1);
    const price = Math.max(0, Number(newRabPrice) || 0);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              rabItems: [
                ...o.rabItems,
                {
                  id: `rab-${Date.now()}`,
                  itemName: newRabName.trim(),
                  category: newRabCat,
                  unit: newRabUnit || 'paket',
                  quantity: qty,
                  unitPrice: price,
                },
              ],
            }
          : o
      )
    );
    setNewRabName('');
  };

  const handleAdminAddPresetRab = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              rabItems: [
                {
                  id: `rab-p1-${Date.now()}`,
                  itemName: `Material Utama (${o.serviceName})`,
                  category: 'material',
                  unit: 'm2',
                  quantity: o.areaM2,
                  unitPrice: 450000,
                },
                {
                  id: `rab-p2-${Date.now()}`,
                  itemName: 'Upah Mandor & Tim Tukang Bali',
                  category: 'upah_tukang',
                  unit: 'paket',
                  quantity: 1,
                  unitPrice: 4800000,
                },
                {
                  id: `rab-p3-${Date.now()}`,
                  itemName: 'Mobilisasi & Pengangkutan Material',
                  category: 'operasional',
                  unit: 'ls',
                  quantity: 1,
                  unitPrice: 750000,
                },
              ],
            }
          : o
      )
    );
  };

  const handleAdminRemoveRabItem = (orderId: string, itemId: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, rabItems: o.rabItems.filter((item) => item.id !== itemId) }
          : o
      )
    );
  };

  const handleAdminSendRab = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder) return;
    const rabTotal = targetOrder.rabItems.reduce((s, item) => s + item.quantity * item.unitPrice, 0);
    if (rabTotal <= 0 || !canTransitionOrderStatus(targetOrder.status, 'rab_sent')) {
      setSimNetworkError('Tambahkan minimal 1 item RAB bernilai > Rp 0 sebelum mengirim penawaran.');
      return;
    }

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const total = o.rabItems.reduce((s, item) => s + item.quantity * item.unitPrice, 0);
        return {
          ...o,
          status: 'rab_sent',
          rabApproved: false,
          internalCostIdr: o.internalCostIdr > 0 ? o.internalCostIdr : Math.round(total * 0.76),
          installments: buildSimInstallments(o.orderCode, total, o.paymentPlan),
        };
      })
    );
    setNotifications((prev) => [
      {
        id: `ntf-${Date.now()}`,
        title: `RAB Resmi ${targetOrder.orderCode} Terbit`,
        body: `Admin menerbitkan rincian RAB proyek ${targetOrder.serviceName}. Silakan setujui RAB & lakukan pembayaran DP 30%.`,
        category: 'rab',
        orderCode: targetOrder.orderCode,
        isRead: false,
        createdAt: 'Baru saja',
      },
      ...prev,
    ]);
  };

  const handleConfirmApproveRab = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || targetOrder.status !== 'rab_sent') return;
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, rabApproved: true } : o))
    );
    setNotifications((prev) => [
      {
        id: `ntf-${Date.now()}`,
        title: `RAB ${targetOrder.orderCode} Disetujui`,
        body: 'Persetujuan RAB dicatat. Silakan pilih metode pembayaran DP 30% atau Lunas 100%.',
        category: 'rab',
        orderCode: targetOrder.orderCode,
        isRead: false,
        createdAt: 'Baru saja',
      },
      ...prev,
    ]);
    setConfirmDialog(null);
    setConfirmFeedback(null);
  };

  const handleConfirmCancelOrder = (orderId: string) => {
    const reason = cancelReasonDraft.trim();
    if (reason.length < 5) {
      setConfirmFeedback('Tuliskan alasan pembatalan minimal 5 karakter.');
      return;
    }
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || !canTransitionOrderStatus(targetOrder.status, 'cancelled')) {
      setConfirmFeedback('Pesanan yang sudah dibayar/berjalan tidak dapat dibatalkan langsung.');
      return;
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'cancelled',
              cancelledReason: reason,
              assignedTukangId: null,
              assignedMemberIds: [],
            }
          : o
      )
    );
    setNotifications((prev) => [
      {
        id: `ntf-${Date.now()}`,
        title: `Pesanan ${targetOrder.orderCode} Dibatalkan`,
        body: `Pesanan dibatalkan oleh Customer. Alasan: ${reason}`,
        category: 'jadwal',
        orderCode: targetOrder.orderCode,
        isRead: false,
        createdAt: 'Baru saja',
      },
      ...prev,
    ]);
    setCancelReasonDraft('');
    setConfirmFeedback(null);
    setConfirmDialog(null);
  };

  const handleSwitchPaymentPlan = (orderId: string, nextPlan: SimPaymentPlan) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const hasPaidAny = o.installments.some((inst) => inst.status === 'paid');
        if (hasPaidAny) return o;
        const total = o.rabItems.reduce((s, item) => s + item.quantity * item.unitPrice, 0);
        return {
          ...o,
          paymentPlan: nextPlan,
          installments: buildSimInstallments(o.orderCode, total, nextPlan),
        };
      })
    );
  };

  const handleCustomerPayInstallment = (orderId: string, installmentId: string) => {
    if (paymentMethodChoice === 'Transfer Manual' && !manualProofDraft) {
      setPaymentFeedback('Untuk Transfer Manual, wajib unggah foto bukti transfer terlebih dahulu.');
      return;
    }

    const isManual = paymentMethodChoice === 'Transfer Manual';
    const receiptNo = isManual ? undefined : `KWT-${String(Date.now()).slice(-6)}`;
    const refCode = isManual
      ? `TRF-${String(Date.now()).slice(-6)}`
      : `${paymentMethodChoice === 'QRIS' ? 'QRIS' : 'VA'}-${String(Date.now()).slice(-8)}`;

    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updatedInstallments = o.installments.map((inst) =>
          inst.id === installmentId
            ? {
                ...inst,
                status: isManual ? ('pending_verification' as const) : ('paid' as const),
                method: paymentMethodChoice,
                referenceCode: refCode,
                proofUrl: isManual ? manualProofDraft : undefined,
                receiptNo,
                paidAt: isManual ? undefined : 'Baru saja · WITA',
              }
            : inst
        );
        const paidTarget = updatedInstallments.find((i) => i.id === installmentId);
        const shouldAdvanceToDpPaid =
          !isManual &&
          o.status === 'rab_sent' &&
          (paidTarget?.stageKey === 'dp_30' || paidTarget?.stageKey === 'lunas_100');

        return {
          ...o,
          status: shouldAdvanceToDpPaid ? 'dp_paid' : o.status,
          installments: updatedInstallments,
        };
      })
    );

    if (isManual) {
      setManualProofDraft('');
      setPaymentFeedback(
        'Bukti transfer manual terkirim ke Dashboard Admin untuk verifikasi & penerbitan kwitansi.'
      );
    } else {
      setPaymentFeedback(
        `Pembayaran via ${paymentMethodChoice} berhasil (${receiptNo}). Kwitansi digital siap dicetak.`
      );
    }
  };

  const handleAdminVerifyManualPayment = (orderId: string, installmentId: string) => {
    const receiptNo = `KWT-${String(Date.now()).slice(-6)}`;
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updatedInstallments = o.installments.map((inst) =>
          inst.id === installmentId
            ? {
                ...inst,
                status: 'paid' as const,
                receiptNo,
                paidAt: 'Diverifikasi Admin · WITA',
              }
            : inst
        );
        const target = updatedInstallments.find((i) => i.id === installmentId);
        const shouldAdvanceToDpPaid =
          o.status === 'rab_sent' &&
          (target?.stageKey === 'dp_30' || target?.stageKey === 'lunas_100');

        return {
          ...o,
          status: shouldAdvanceToDpPaid ? 'dp_paid' : o.status,
          installments: updatedInstallments,
        };
      })
    );
  };

  const handleCustomerConfirmHandover = (orderId: string) => {
    const cleanReview =
      handoverReviewDraft.trim() ||
      'Pengerjaan rapi, progres terpantau jelas, dan garansi resmi langsung terbit.';
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const cleanCode = o.orderCode.replace(/[^A-Z0-9]/g, '');
        return {
          ...o,
          status: 'completed',
          progressPercent: 100,
          warrantyDays: warrantyDaysDraft,
          warrantyCertificate: {
            certificateNo: `GAR-${cleanCode}-${warrantyDaysDraft}D`,
            coverageDays: warrantyDaysDraft,
            issuedAt: '13 Des 2026',
            validUntil: warrantyDaysDraft === 90 ? '13 Mar 2027' : warrantyDaysDraft === 60 ? '11 Feb 2027' : '12 Jan 2027',
            coverageScope:
              'Jaminan pemeliharaan kebocoran, finishing, dan kekuatan struktur sesuai cakupan kerja Bali Konstruksi.',
          },
          ratingGiven: handoverRatingDraft,
          reviewComment: cleanReview,
        };
      })
    );
    setHandoverReviewDraft('');
  };

  const handleDownloadInvoiceHtml = (ord: SimOrder, inst: SimInstallment) => {
    const isPaid = inst.status === 'paid';
    const docCode = isPaid ? inst.receiptNo ?? inst.invoiceNo : inst.invoiceNo;
    const html = `<!doctype html>
<html lang="id"><head><meta charset="utf-8" /><title>${docCode}</title></head>
<body style="font-family:Arial,sans-serif;max-width:680px;margin:32px auto;color:#0f172a;">
  <div style="border-bottom:3px solid #0f172a;padding-bottom:12px;margin-bottom:20px;">
    <h1 style="margin:0;font-size:20px;">BALI KONSTRUKSI</h1>
    <p style="margin:4px 0 0;color:#b45309;font-weight:700;font-size:12px;">${
      isPaid ? 'KWITANSI PEMBAYARAN DIGITAL' : 'INVOICE TAGIHAN PROYEK'
    }</p>
  </div>
  <p><strong>No. Dokumen:</strong> ${docCode} | <strong>Kode Proyek:</strong> ${ord.orderCode}</p>
  <p><strong>Pelanggan:</strong> ${ord.customerName} (${ord.district}, ${ord.regency})</p>
  <p><strong>Layanan:</strong> ${ord.serviceName}</p>
  <div style="background:#f6f3ec;padding:16px;border-radius:8px;margin:16px 0;">
    <p style="margin:0;font-weight:700;">${inst.label}</p>
    <p style="margin:8px 0 0;font-size:22px;font-weight:700;">${formatIDR(inst.amountIdr)}</p>
    <p style="margin:6px 0 0;font-size:12px;">Metode: ${inst.method ?? '-'} | Status: ${
      isPaid ? 'LUNAS TERVERIFIKASI' : 'MENUNGGU PEMBAYARAN'
    }</p>
  </div>
  <p style="font-size:11px;color:#64748b;">Dokumen sah diterbitkan oleh platform Bali Konstruksi · Provinsi Bali.</p>
</body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${docCode}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAdminUpdateDuration = (orderId: string, days: number) => {
    const safeDays = Math.max(1, Math.min(365, days || 1));
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, estimatedDurationDays: safeDays } : o))
    );
  };

  const handleToggleDispatchMember = (tukangId: string) => {
    if (tukangId === selectedTukangToAssign) return;
    setDispatchMemberIds((prev) =>
      prev.includes(tukangId) ? prev.filter((id) => id !== tukangId) : [...prev, tukangId]
    );
  };

  const handleAdminAssignTukang = (orderId: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || !canTransitionOrderStatus(targetOrder.status, 'in_progress')) return;
    const cleanMembers = dispatchMemberIds.filter((id) => id !== selectedTukangToAssign);
    const assignedTeamSet = new Set([selectedTukangToAssign, ...cleanMembers]);

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: 'in_progress',
              assignedTukangId: selectedTukangToAssign,
              assignedMemberIds: cleanMembers,
              workStage: 'menuju_lokasi',
              progressPercent: Math.max(o.progressPercent, 20),
              dailyReportNote:
                dispatchInstruction.trim() ||
                o.dailyReportNote ||
                'Mandor & tim menuju lokasi untuk persiapan material awal.',
            }
          : o
      )
    );
    // Sinkronkan status ketersediaan mitra tukang agar tidak double-booking di antrean
    setTukangPartners((prev) =>
      prev.map((t) => (assignedTeamSet.has(t.id) ? { ...t, available: false } : t))
    );
    setTukangNotifiedOrderIds((prev) => (prev.includes(orderId) ? prev : [orderId, ...prev]));
  };

  const handleOpenTukangJob = (job: SimOrder) => {
    setTukangActiveJobId(job.id);
    setTukangStageDraft(job.workStage);
    setTukangPhotoDraft('');
    setTukangReportInput('');
    setTukangMaterialDraft('');
    setTukangFormError(null);
    setTukangSubmitSuccess(null);
  };

  const handleTukangSubmitDailyReport = (job: SimOrder) => {
    if (!tukangPhotoDraft.trim()) {
      setTukangFormError('Wajib unggah 1 foto hasil kerja harian sebelum mengirim laporan.');
      return;
    }
    if (tukangReportInput.trim().length < 8) {
      setTukangFormError('Isi catatan progres/kendala lapangan minimal 8 karakter.');
      return;
    }

    setTukangFormError(null);
    const stageMeta = TUKANG_WORK_STAGE_META[tukangStageDraft];
    const nextPercent =
      tukangStageDraft === 'pekerjaan_selesai'
        ? 100
        : tukangStageDraft === 'progres_harian' && job.progressPercent >= 70
          ? Math.min(95, job.progressPercent + 15)
          : Math.max(job.progressPercent, stageMeta.defaultPercent);
    const mandorName =
      tukangPartners.find((t) => t.id === job.assignedTukangId)?.name ?? 'Mandor Mitra';

    const newLog = {
      id: `rep-${Date.now()}`,
      timestamp: 'Baru saja · WITA',
      stage: tukangStageDraft,
      progressPercent: nextPercent,
      photoUrl: tukangPhotoDraft,
      note: tukangReportInput.trim(),
      materialRequest: tukangMaterialDraft.trim() || 'Stok material lapangan mencukupi.',
      authorName: mandorName,
    };

    const updatedStatus = nextPercent >= 100 ? ('completed' as const) : ('in_progress' as const);
    setOrders((prev) =>
      prev.map((o) =>
        o.id === job.id
          ? {
              ...o,
              workStage: tukangStageDraft,
              progressPercent: nextPercent,
              status: updatedStatus,
              dailyReportNote: tukangReportInput.trim(),
              progressReports: [newLog, ...o.progressReports],
            }
          : o
      )
    );
    if (nextPercent >= 100) {
      const teamIds = new Set(
        [job.assignedTukangId, ...job.assignedMemberIds].filter(Boolean) as string[]
      );
      setTukangPartners((prev) =>
        prev.map((t) => (teamIds.has(t.id) ? { ...t, available: true, jobsDone: t.jobsDone + 1 } : t))
      );
    }
    setSelectedOrderId(job.id);
    setTukangPhotoDraft('');
    setTukangReportInput('');
    setTukangMaterialDraft('');
    setTukangSubmitSuccess(
      `Status "${stageMeta.label}" & foto progres (${nextPercent}%) terkirim ke Admin & Customer.`
    );
  };

  const handleCustomerRateOrder = (orderId: string, stars: number) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ratingGiven: stars } : o))
    );
  };

  const handleRbacRoleLogin = (role: 'customer' | 'admin' | 'tukang') => {
    if (role === 'customer') {
      setActiveProfile({
        name: 'Ni Luh Putu Sari',
        role: 'customer',
        phone: phoneCheck.isValid ? phoneCheck.formatted : '+62 812-3456-7890',
        regency: 'Gianyar',
        district: 'Ubud',
        address: 'Jl. Raya Sanggingan No. 18, Ubud, Bali',
      });
      setRbacBanner('RBAC Terdeteksi: customer -> Mengarahkan ke CustomerRoot');
      setPhoneMode('customer');
      setCustomerTab('home');
    } else if (role === 'tukang') {
      setActiveProfile({
        name: 'I Wayan Sudarta',
        role: 'tukang',
        phone: '+62 813-3880-4421',
        regency: 'Gianyar',
        district: 'Sukawati',
        address: 'Br. Gelulung, Sukawati, Gianyar, Bali',
      });
      setRbacBanner('RBAC Terdeteksi: tukang -> Mengarahkan ke TukangRoot');
      setPhoneMode('tukang');
    } else {
      setActiveProfile({
        name: 'Made Wiratmaja (Pemilik)',
        role: 'admin',
        phone: ADMIN_WA_DISPLAY,
        regency: 'Denpasar',
        district: 'Denpasar Selatan',
        address: 'Jl. Tukad Yeh Aya No. 88, Renon, Denpasar',
      });
      setRbacBanner('RBAC Terdeteksi: admin -> Dashboard Admin Pusat Aktif di panel kanan');
      setAuthStep('profile');
    }
  };

  // Extended Operational Module Handlers
  const handleSendProjectChat = (senderRole: 'customer' | 'admin' | 'tukang', customOrderId?: string) => {
    const targetId = customOrderId ?? chatOrderId;
    const targetOrd = orders.find((o) => o.id === targetId) ?? orders[0];
    if (!chatDraft.trim() || !targetOrd) return;
    const senderName =
      senderRole === 'admin'
        ? 'Admin Bali Konstruksi'
        : senderRole === 'tukang'
          ? `${tukangPartners.find((t) => t.id === activeTukangPartnerId)?.name ?? 'Mandor'} (Mandor)`
          : activeProfile.name;
    setChatMessages((prev) => [
      ...prev,
      {
        id: `msg-${Date.now()}`,
        orderId: targetOrd.id,
        orderCode: targetOrd.orderCode,
        senderName,
        senderRole,
        message: chatDraft.trim(),
        createdAt: 'Baru saja · WITA',
      },
    ]);
    setChatDraft('');
  };

  const handleSubmitWarrantyClaim = () => {
    const targetOrd = orders.find((o) => o.id === claimOrderId) ?? orders[0];
    if (!targetOrd) return;
    if (claimSummaryDraft.trim().length < 10) {
      setClaimFeedback('Jelaskan keluhan garansi minimal 10 karakter.');
      return;
    }
    const claimCode = `KLM-${String(Date.now()).slice(-6)}`;
    setWarrantyClaims((prev) => [
      {
        id: `clm-${Date.now()}`,
        claimCode,
        orderId: targetOrd.id,
        orderCode: targetOrd.orderCode,
        customerName: activeProfile.name,
        issueSummary: claimSummaryDraft.trim(),
        photoUrl: '/src/assets/images/portfolio_villa_before_renovation_1797175846753.jpg',
        status: 'pending_admin',
        createdAt: 'Baru saja · WITA',
      },
      ...prev,
    ]);
    setNotifications((prev) => [
      {
        id: `ntf-${Date.now()}`,
        title: `Klaim Garansi ${claimCode} Terkirim`,
        body: `Laporan garansi untuk proyek ${targetOrd.orderCode} sudah masuk ke antrean Admin Pusat.`,
        category: 'garansi',
        orderCode: targetOrd.orderCode,
        isRead: false,
        createdAt: 'Baru saja',
      },
      ...prev,
    ]);
    setClaimSummaryDraft('');
    setClaimFeedback(`Klaim ${claimCode} berhasil dikirim ke Admin Pusat. Anda juga dapat langsung chat via WA.`);
  };

  const handleToggleTukangAvailability = (tukangId: string) => {
    setTukangPartners((prev) =>
      prev.map((t) => (t.id === tukangId ? { ...t, available: !t.available } : t))
    );
  };

  const handleAdminAddTukang = () => {
    if (newTukangName.trim().length < 3) {
      setAdminTukangFeedback('Nama tukang/mandor minimal 3 karakter.');
      return;
    }
    const createdPartner: SimTukang = {
      id: `tk-${Date.now()}`,
      name: newTukangName.trim(),
      roleCategory: newTukangRole,
      specialty: newTukangSpecialty.trim() || `${newTukangRole} Profesional Bali`,
      regency: newTukangRegency,
      rating: 5.0,
      jobsDone: 1,
      dailyRate: Math.max(120000, Number(newTukangRate) || 200000),
      available: true,
    };
    setTukangPartners((prev) => [createdPartner, ...prev]);
    setNewTukangName('');
    setAdminTukangFeedback(`${createdPartner.name} (${createdPartner.regency}) ditambahkan & siap ditugaskan.`);
  };

  const handleAdminUpdateServicePrice = (serviceId: string, nextMin: number, nextMax: number) => {
    setServicesCatalog((prev) =>
      prev.map((s) =>
        s.id === serviceId
          ? {
              ...s,
              priceMin: Math.max(25000, nextMin),
              priceMax: Math.max(nextMin, nextMax),
            }
          : s
      )
    );
  };

  const handleAdminScheduleWarrantyRepair = (claimId: string) => {
    const target = warrantyClaims.find((c) => c.id === claimId);
    setWarrantyClaims((prev) =>
      prev.map((c) => (c.id === claimId ? { ...c, status: 'scheduled_repair' } : c))
    );
    if (target) {
      setNotifications((prev) => [
        {
          id: `ntf-${Date.now()}`,
          title: `Perbaikan Garansi ${target.claimCode} Dijadwalkan`,
          body: `Admin telah menugaskan teknisi perbaikan gratis untuk ${target.orderCode}.`,
          category: 'garansi',
          orderCode: target.orderCode,
          isRead: false,
          createdAt: 'Baru saja',
        },
        ...prev,
      ]);
    }
  };

  const handleAdminMarkPayoutTransferred = (payoutId: string) => {
    setTukangPayouts((prev) =>
      prev.map((p) =>
        p.id === payoutId
          ? { ...p, status: 'transferred', paidAt: 'Ditransfer Admin · WITA' }
          : p
      )
    );
  };

  const handleRegisterSubmit = () => {
    if (!regPhoneCheck.isValid || regName.trim().length < 3) return;
    setActiveProfile({
      name: regName.trim(),
      role: 'customer',
      phone: regPhoneCheck.formatted,
      regency: regRegency,
      district: regDistrict,
      address: `${regAddress}, Kec. ${regDistrict}, ${regRegency}, Bali`,
    });
    setSelectedRegency(regRegency);
    setRbacBanner(`Akun Customer terdaftar (${regRegency}) -> Mengarahkan ke CustomerRoot`);
    setPhoneMode('customer');
    setCustomerTab('home');
  };

  const filteredAdminOrders = orders.filter((order) => {
    if (adminStatusFilter === 'action_needed') {
      return (
        order.status === 'pending_review' ||
        order.status === 'survey_scheduled' ||
        order.status === 'dp_paid'
      );
    }
    if (adminStatusFilter === 'active') {
      return order.status === 'rab_sent' || order.status === 'in_progress';
    }
    if (adminStatusFilter === 'cancelled') {
      return order.status === 'cancelled';
    }
    return true;
  });

  const selectedRabTotal = selectedOrder
    ? selectedOrder.rabItems.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0)
    : 0;
  const selectedDpAmount = Math.round(selectedRabTotal * 0.3);

  const adminKpiStats = {
    pesananBaru: orders.filter((o) => o.status === 'pending_review').length,
    sedangSurvei: orders.filter(
      (o) => o.status === 'survey_scheduled' || o.status === 'rab_sent'
    ).length,
    sedangDikerjakan: orders.filter((o) => o.status === 'in_progress').length,
    totalOmzet: orders
      .filter((o) => o.status === 'dp_paid' || o.status === 'in_progress' || o.status === 'completed')
      .reduce(
        (sum, ord) =>
          sum + ord.rabItems.reduce((itemSum, item) => itemSum + item.quantity * item.unitPrice, 0),
        0
      ),
  };

  const filteredTukangPartners = tukangPartners.filter((t) =>
    dispatchFilter === 'Semua' ? true : t.roleCategory === dispatchFilter
  );

  return (
    <section id="simulasi" className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-amber-700">
            Simulasi Interaktif End-to-End · Provinsi Bali
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Uji Alur Customer, Autentikasi RBAC, Admin RAB &amp; Distribusi Tukang
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Buat pesanan dari ponsel Customer di kiri, lalu verifikasi survei, susun rincian RAB,
            dan tugaskan Mandor Bali di Dashboard Admin kanan secara langsung.
          </p>
        </div>

        {/* Mode Switcher + QA Network Simulation Toggle */}
        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => {
              if (simNetworkError) {
                handleRetryNetwork();
              } else {
                setSimNetworkError(
                  'Koneksi Supabase terputus sementara (Simulasi Offline QA). Ketuk Coba Lagi untuk memulihkan sinkronisasi.'
                );
              }
            }}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
              simNetworkError
                ? 'border-red-300 bg-red-50 text-red-800 hover:bg-red-100'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            <span>{simNetworkError ? 'Pulihkan Koneksi' : 'Simulasi Error Jaringan'}</span>
          </button>

          <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => {
                setPhoneMode('auth');
                triggerLoadingFlash(260);
              }}
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                phoneMode === 'auth'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Auth &amp; Onboarding
            </button>
            <button
              type="button"
              onClick={() => {
                setPhoneMode('customer');
                triggerLoadingFlash(260);
              }}
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                phoneMode === 'customer'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Aplikasi Customer
            </button>
            <button
              type="button"
              onClick={() => {
                setPhoneMode('tukang');
                triggerLoadingFlash(260);
              }}
              className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                phoneMode === 'tukang'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Aplikasi Tukang
            </button>
          </div>
        </div>
      </div>

      {rbacBanner ? (
        <div className="mb-6 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-slate-900">
          <span>{rbacBanner}</span>
          <button
            type="button"
            onClick={() => setRbacBanner(null)}
            className="text-amber-800 hover:underline cursor-pointer"
          >
            Tutup
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* LEFT COLUMN: Interactive Android Mobile Device Viewport */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-[390px] overflow-hidden rounded-[32px] border-[6px] border-slate-900 bg-white shadow-xl">
            {/* Android Top Status Bar */}
            <div className="flex items-center justify-between bg-slate-900 px-5 py-2.5 text-[11px] font-medium text-white">
              <span className="tabular-nums">09:41 WITA</span>
              <span>Bali Konstruksi</span>
              <span className="text-amber-400">5G</span>
            </div>

            {/* PHONE BODY */}
            <div className="relative h-[640px] flex flex-col bg-white overflow-hidden">
              {simNetworkError && (
                <div className="border-b border-red-200 bg-red-50 px-3.5 py-2.5 text-[11px] text-red-900 flex items-center justify-between gap-2 shrink-0">
                  <span className="leading-snug font-medium">{simNetworkError}</span>
                  <button
                    type="button"
                    onClick={handleRetryNetwork}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-red-700 px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-red-800 cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Coba Lagi</span>
                  </button>
                </div>
              )}

              {isSimLoading && (
                <div className="absolute inset-0 z-20 bg-white/95 p-4 space-y-3">
                  <div className="h-24 w-full animate-pulse rounded-2xl bg-slate-200" />
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="h-16 animate-pulse rounded-xl bg-slate-200" />
                    <div className="h-16 animate-pulse rounded-xl bg-slate-200" />
                  </div>
                  <div className="h-32 w-full animate-pulse rounded-2xl bg-slate-200" />
                  <p className="text-center text-[11px] font-semibold text-slate-500">
                    Memuat data wilayah &amp; sinkronisasi proyek Bali...
                  </p>
                </div>
              )}

              {/* ============ MODE 1: AUTH & ONBOARDING ============ */}
              {phoneMode === 'auth' && (
                <div className="flex-1 flex flex-col overflow-y-auto">
                  {/* Auth Mini Step Switcher */}
                  <div className="flex items-center gap-1 border-b border-slate-200 bg-slate-50 px-3 py-2 overflow-x-auto">
                    {(
                      [
                        ['splash', 'Splash'],
                        ['onboarding', 'Onboarding'],
                        ['login', 'Login'],
                        ['register', 'Daftar'],
                        ['profile', 'Profil'],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAuthStep(id)}
                        className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                          authStep === id
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {authStep === 'splash' && (
                    <div className="flex-1 flex flex-col items-center justify-center bg-slate-900 px-8 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500">
                        <ShieldCheck className="h-8 w-8 text-slate-900" />
                      </div>
                      <h3 className="mt-5 text-2xl font-bold text-white">Bali Konstruksi</h3>
                      <p className="mt-2 text-xs leading-relaxed text-slate-300">
                        Layanan Bangun &amp; Renovasi Terintegrasi Seluruh Provinsi Bali
                      </p>
                      <button
                        type="button"
                        onClick={() => setAuthStep('onboarding')}
                        className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-5 text-xs font-bold text-slate-900 cursor-pointer"
                      >
                        <span>Lanjut ke Onboarding</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {authStep === 'onboarding' && (
                    <div className="flex-1 flex flex-col justify-between p-5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">Bali Konstruksi</span>
                        <button
                          type="button"
                          onClick={() => setAuthStep('login')}
                          className="min-h-[40px] px-2 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer"
                        >
                          Lewati
                        </button>
                      </div>

                      <div>
                        <div className="mb-6 flex flex-col items-center rounded-2xl border border-[#E7E1D5] bg-[#F6F3EC] p-7">
                          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900">
                            {(() => {
                              const SlideIcon = ONBOARDING_SLIDES[slideIdx].Icon;
                              return <SlideIcon className="h-8 w-8 text-amber-500" />;
                            })()}
                          </div>
                        </div>
                        <p className="text-xs font-semibold text-amber-700">
                          {ONBOARDING_SLIDES[slideIdx].eyebrow}
                        </p>
                        <h3 className="mt-1.5 text-xl font-bold leading-snug text-slate-900">
                          {ONBOARDING_SLIDES[slideIdx].title}
                        </h3>
                        <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                          {ONBOARDING_SLIDES[slideIdx].desc}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-4">
                        <div className="flex items-center gap-1.5">
                          {ONBOARDING_SLIDES.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              aria-label={`Slide ${idx + 1}`}
                              onClick={() => setSlideIdx(idx)}
                              className={`h-2 rounded-full transition-all cursor-pointer ${
                                idx === slideIdx ? 'w-6 bg-amber-500' : 'w-2 bg-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            if (slideIdx < ONBOARDING_SLIDES.length - 1) {
                              setSlideIdx(slideIdx + 1);
                            } else {
                              setAuthStep('login');
                            }
                          }}
                          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white cursor-pointer"
                        >
                          <span>
                            {slideIdx === ONBOARDING_SLIDES.length - 1 ? 'Mulai Masuk' : 'Lanjut'}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
                        </button>
                      </div>
                    </div>
                  )}

                  {authStep === 'login' && (
                    <div className="flex-1 p-5 space-y-4">
                      <div>
                        <p className="text-xs font-semibold text-amber-700">
                          Autentikasi Aman · RBAC Otomatis
                        </p>
                        <h3 className="mt-1 text-lg font-bold text-slate-900">
                          Masuk ke Bali Konstruksi
                        </h3>
                      </div>

                      <div className="flex rounded-xl bg-slate-100 p-1">
                        <button
                          type="button"
                          onClick={() => setLoginMethod('whatsapp')}
                          className={`min-h-[40px] flex-1 rounded-lg text-xs font-semibold cursor-pointer ${
                            loginMethod === 'whatsapp' ? 'bg-white text-slate-900' : 'text-slate-500'
                          }`}
                        >
                          WhatsApp OTP
                        </button>
                        <button
                          type="button"
                          onClick={() => setLoginMethod('email')}
                          className={`min-h-[40px] flex-1 rounded-lg text-xs font-semibold cursor-pointer ${
                            loginMethod === 'email' ? 'bg-white text-slate-900' : 'text-slate-500'
                          }`}
                        >
                          Email &amp; Sandi
                        </button>
                      </div>

                      {loginMethod === 'whatsapp' ? (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-900 mb-1">
                              Nomor WhatsApp Indonesia (+62)
                            </label>
                            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
                              <span className="mr-2 border-r border-slate-200 pr-2 text-xs font-bold text-slate-900">
                                +62
                              </span>
                              <input
                                type="tel"
                                value={waInput}
                                onChange={(e) => setWaInput(e.target.value)}
                                placeholder="081234567890"
                                className="w-full py-2.5 text-xs text-slate-900 bg-transparent focus:outline-none tabular-nums"
                              />
                            </div>
                            {phoneCheck.isValid ? (
                              <p className="mt-1 text-[11px] text-emerald-700 tabular-nums">
                                Tervalidasi otomatis: {phoneCheck.formatted}
                              </p>
                            ) : (
                              <p className="mt-1 text-[11px] text-red-600">{phoneCheck.error}</p>
                            )}
                          </div>

                          {otpRequested ? (
                            <div>
                              <label className="block text-xs font-semibold text-slate-900 mb-1">
                                Kode OTP WhatsApp (Demo: 123456)
                              </label>
                              <input
                                type="text"
                                maxLength={6}
                                value={otpInput}
                                onChange={(e) => setOtpInput(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-mono tracking-widest text-slate-900"
                              />
                              <button
                                type="button"
                                onClick={() => handleRbacRoleLogin('customer')}
                                className="mt-3 w-full min-h-[44px] rounded-xl bg-slate-900 text-xs font-semibold text-white cursor-pointer"
                              >
                                Verifikasi OTP &amp; Masuk
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              disabled={!phoneCheck.isValid}
                              onClick={() => setOtpRequested(true)}
                              className={`w-full min-h-[44px] rounded-xl text-xs font-bold cursor-pointer ${
                                phoneCheck.isValid
                                  ? 'bg-amber-500 text-slate-900'
                                  : 'bg-slate-200 text-slate-400'
                              }`}
                            >
                              Kirim Kode OTP WhatsApp
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-900 mb-1">
                              Email
                            </label>
                            <input
                              type="email"
                              value={emailInput}
                              onChange={(e) => setEmailInput(e.target.value)}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-900"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-slate-900 mb-1">
                              Kata Sandi
                            </label>
                            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
                              <input
                                type={showPass ? 'text' : 'password'}
                                value={passwordInput}
                                onChange={(e) => setPasswordInput(e.target.value)}
                                className="w-full py-2.5 text-xs text-slate-900 bg-transparent focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPass(!showPass)}
                                className="text-slate-500 cursor-pointer"
                              >
                                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRbacRoleLogin('customer')}
                            className="w-full min-h-[44px] rounded-xl bg-slate-900 text-xs font-semibold text-white cursor-pointer"
                          >
                            Masuk dengan Email
                          </button>
                        </div>
                      )}

                      {/* Quick RBAC Test Switcher */}
                      <div className="border-t border-slate-200 pt-3">
                        <p className="text-[11px] font-semibold text-slate-500 mb-2">
                          Simulasi Deteksi Role RBAC Otomatis:
                        </p>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleRbacRoleLogin('customer')}
                            className="min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11px] font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
                          >
                            Customer
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRbacRoleLogin('admin')}
                            className="min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11px] font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
                          >
                            Admin
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRbacRoleLogin('tukang')}
                            className="min-h-[38px] rounded-lg border border-slate-200 bg-slate-50 px-2 text-[11px] font-semibold text-slate-900 hover:bg-slate-100 cursor-pointer"
                          >
                            Tukang
                          </button>
                        </div>
                      </div>

                      <div className="text-center pt-1">
                        <button
                          type="button"
                          onClick={() => setAuthStep('register')}
                          className="text-xs font-semibold text-amber-700 hover:underline cursor-pointer"
                        >
                          Belum punya akun? Daftar Customer Bali
                        </button>
                      </div>
                    </div>
                  )}

                  {authStep === 'register' && (
                    <div className="flex-1 p-5 space-y-3 overflow-y-auto">
                      <div>
                        <p className="text-xs font-semibold text-amber-700">
                          Registrasi Customer · Provinsi Bali
                        </p>
                        <h3 className="mt-0.5 text-base font-bold text-slate-900">
                          Data Pemilik Properti
                        </h3>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-800 mb-1">
                          Nama Lengkap
                        </label>
                        <input
                          type="text"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-800 mb-1">
                          Nomor WhatsApp (+62)
                        </label>
                        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
                          <span className="mr-2 border-r border-slate-200 pr-2 text-xs font-bold text-slate-900">
                            +62
                          </span>
                          <input
                            type="tel"
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            className="w-full py-2 text-xs text-slate-900 bg-transparent focus:outline-none tabular-nums"
                          />
                        </div>
                        <p
                          className={`mt-1 text-[11px] ${
                            regPhoneCheck.isValid ? 'text-emerald-700' : 'text-red-600'
                          }`}
                        >
                          {regPhoneCheck.isValid
                            ? `Format Valid: ${regPhoneCheck.formatted}`
                            : regPhoneCheck.error}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-800 mb-1">
                            Kabupaten / Kota
                          </label>
                          <select
                            value={regRegency}
                            onChange={(e) => {
                              const nextReg = e.target.value as BaliRegency;
                              setRegRegency(nextReg);
                              setRegDistrict(BALI_DISTRICTS_BY_REGENCY[nextReg][0]);
                            }}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900"
                          >
                            {BALI_REGENCIES.map((r) => (
                              <option key={r.name} value={r.name}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-800 mb-1">
                            Kecamatan
                          </label>
                          <select
                            value={regDistrict}
                            onChange={(e) => setRegDistrict(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900"
                          >
                            {BALI_DISTRICTS_BY_REGENCY[regRegency].map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-800 mb-1">
                          Alamat Lengkap di Bali
                        </label>
                        <textarea
                          rows={2}
                          value={regAddress}
                          onChange={(e) => setRegAddress(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={!regPhoneCheck.isValid || regName.trim().length < 3}
                        onClick={handleRegisterSubmit}
                        className="w-full min-h-[44px] rounded-xl bg-slate-900 text-xs font-semibold text-white disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
                      >
                        Daftar &amp; Masuk ke Aplikasi
                      </button>
                    </div>
                  )}

                  {authStep === 'profile' && (
                    <div className="flex-1 p-5 space-y-4">
                      <div className="rounded-2xl bg-slate-900 p-4 text-white">
                        <p className="text-[11px] font-semibold text-amber-400">
                          Role RBAC: {activeProfile.role.toUpperCase()}
                        </p>
                        <h4 className="mt-1 text-base font-bold">{activeProfile.name}</h4>
                        <p className="mt-0.5 text-xs text-slate-300 tabular-nums">
                          {activeProfile.phone}
                        </p>
                      </div>

                      <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white px-4">
                        <div className="flex items-center gap-3 py-3">
                          <Phone className="h-4 w-4 text-slate-700 shrink-0" />
                          <div>
                            <p className="text-[11px] text-slate-500">WhatsApp Terverifikasi</p>
                            <p className="text-xs font-semibold text-slate-900 tabular-nums">
                              {activeProfile.phone}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 py-3">
                          <MapPin className="h-4 w-4 text-slate-700 shrink-0" />
                          <div>
                            <p className="text-[11px] text-slate-500">Wilayah Bali</p>
                            <p className="text-xs font-semibold text-slate-900">
                              Kec. {activeProfile.district}, {activeProfile.regency}
                            </p>
                            <p className="text-[11px] text-slate-600">{activeProfile.address}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 py-3">
                          <Lock className="h-4 w-4 text-amber-600 shrink-0" />
                          <div>
                            <p className="text-[11px] text-slate-500">Akses Modul</p>
                            <p className="text-xs font-semibold text-slate-900">
                              {activeProfile.role === 'admin'
                                ? 'AdminRoot (Dispatch & RAB)'
                                : activeProfile.role === 'tukang'
                                  ? 'TukangRoot (Tugas Lapangan)'
                                  : 'CustomerRoot (Order & Tracking)'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setAuthStep('login')}
                        className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Keluar / Ganti Akun</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ============ MODE 2: CUSTOMER APP ============ */}
              {phoneMode === 'customer' && (
                <>
                  <div className="flex-1 overflow-y-auto">
                    {customerTab === 'home' && !bookingService && !detailService && (
                      <div className="pb-5">
                        {/* 1. Gojek-Style Header: Personal Greeting + GPS Location + Search Bar */}
                        <div className="bg-slate-900 px-4 pb-6 pt-3.5 text-white">
                          <div className="flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] text-slate-300">
                                Om Swastiastu, {activeProfile.name.split(' ')[0]}
                              </p>
                              <div className="mt-0.5 flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                                <select
                                  aria-label="Pilih Kabupaten di Bali"
                                  value={selectedRegency}
                                  onChange={(e) => {
                                    const reg = e.target.value as BaliRegency;
                                    setSelectedRegency(reg);
                                    setGpsDistrict(BALI_DISTRICTS_BY_REGENCY[reg][0]);
                                    setBookingDistrict(BALI_DISTRICTS_BY_REGENCY[reg][0]);
                                  }}
                                  className="bg-slate-900 text-xs font-bold text-white focus:outline-none cursor-pointer"
                                >
                                  {BALI_REGENCIES.map((r) => (
                                    <option key={r.name} value={r.name}>
                                      {r.name}
                                    </option>
                                  ))}
                                </select>
                                <span className="truncate text-[11px] text-slate-300">
                                  · {gpsDistrict}
                                </span>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={handleSimulateGpsBali}
                              title="Deteksi Lokasi GPS Bali"
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-800 px-2.5 text-[10px] font-semibold text-amber-400 hover:bg-slate-700 shrink-0 cursor-pointer"
                            >
                              <RefreshCw
                                className={`h-3 w-3 ${gpsDetecting ? 'animate-spin' : ''}`}
                              />
                              <span>{gpsDetecting ? 'GPS...' : 'GPS Bali'}</span>
                            </button>
                          </div>

                          {/* Interactive Search Bar */}
                          <div className="mt-3 flex items-center rounded-xl bg-white px-3 py-2 text-slate-900">
                            <Search className="h-4 w-4 shrink-0 text-slate-400" />
                            <input
                              type="text"
                              value={searchQuery}
                              onChange={(e) => setSearchQuery(e.target.value)}
                              placeholder="Cari jasa tukang bocor, bangun rumah, kanopi, keramik..."
                              className="ml-2 w-full bg-transparent text-[11px] text-slate-900 placeholder:text-slate-400 focus:outline-none"
                            />
                            {searchQuery ? (
                              <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                className="text-[10px] font-semibold text-slate-500 cursor-pointer"
                              >
                                Reset
                              </button>
                            ) : null}
                          </div>
                        </div>

                        {/* Promo / Guarantee Banner */}
                        <div className="px-4 -mt-3.5">
                          <div className="flex items-center gap-3 rounded-2xl border border-[#E7E1D5] bg-[#F6F3EC] p-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900">
                              <ShieldCheck className="h-5 w-5 text-amber-400" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-slate-900">
                                Garansi Pengerjaan 90 Hari · RAB Transparan
                              </p>
                              <p className="text-[10px] text-slate-600 leading-snug">
                                Biaya survei dipotong 100% dari proyek jika RAB disetujui.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* 2. Grid Menu Layanan Konstruksi Lengkap (8 Kategori) */}
                        <div className="px-4 mt-5">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-xs font-bold text-slate-900">
                              Layanan Konstruksi Lengkap
                            </h3>
                            <span className="text-[11px] text-slate-500">
                              {filteredCustomerServices.length} Kategori
                            </span>
                          </div>

                          {filteredCustomerServices.length === 0 ? (
                            <div className="rounded-xl border border-slate-200 p-4 text-center text-xs text-slate-500">
                              Layanan tidak ditemukan. Coba kata kunci &quot;bocor&quot;,
                              &quot;villa&quot;, atau &quot;kanopi&quot;.
                            </div>
                          ) : (
                            <div className="grid grid-cols-4 gap-2.5">
                              {filteredCustomerServices.map((srv) => {
                                const Icon = SERVICE_ICONS[srv.id] ?? Hammer;
                                return (
                                  <button
                                    key={srv.id}
                                    type="button"
                                    onClick={() => setDetailService(srv)}
                                    className="flex flex-col items-center rounded-xl border border-slate-100 bg-white p-2 text-center hover:border-amber-400 transition-colors cursor-pointer"
                                  >
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-50 border border-slate-200">
                                      <Icon className="h-5 w-5 text-slate-900" />
                                    </div>
                                    <span className="mt-1.5 text-[10px] font-semibold leading-tight text-slate-900 line-clamp-2">
                                      {srv.shortName}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* 3. Portofolio Proyek di Bali (Before & After Slider) */}
                        <div className="px-4 mt-6">
                          <h3 className="text-xs font-bold text-slate-900">
                            Portofolio Proyek di Bali
                          </h3>
                          <p className="text-[10px] text-slate-500">
                            Geser slider untuk membandingkan Before &amp; After
                          </p>

                          {PORTFOLIO_ITEMS.map((pf) => (
                            <div
                              key={pf.id}
                              className="mt-2.5 overflow-hidden rounded-2xl border border-slate-200 bg-white"
                            >
                              <div className="relative h-36 w-full select-none overflow-hidden bg-slate-200">
                                <img
                                  src={pf.beforeImage}
                                  alt={pf.beforeCaption}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover"
                                />
                                <div
                                  className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-amber-400"
                                  style={{ width: `${beforeAfterSplit}%` }}
                                >
                                  <img
                                    src={pf.afterImage}
                                    alt={pf.afterCaption}
                                    referrerPolicy="no-referrer"
                                    className="h-full max-w-none object-cover"
                                    style={{ width: '346px' }}
                                  />
                                </div>
                                <div className="absolute bottom-2 left-2 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                                  Sesudah
                                </div>
                                <div className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                                  Sebelum
                                </div>
                              </div>

                              <div className="p-3">
                                <input
                                  type="range"
                                  min={0}
                                  max={100}
                                  value={beforeAfterSplit}
                                  onChange={(e) => setBeforeAfterSplit(Number(e.target.value))}
                                  aria-label="Geser pembanding Before dan After"
                                  className="w-full accent-amber-500 cursor-pointer"
                                />
                                <p className="mt-1 text-xs font-bold text-slate-900">{pf.title}</p>
                                <p className="text-[10px] text-slate-500">
                                  {pf.location} · {pf.duration}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* 4. Ulasan Pelanggan Terverifikasi */}
                        <div className="px-4 mt-6">
                          <h3 className="text-xs font-bold text-slate-900 mb-2">
                            Ulasan Pelanggan Terverifikasi
                          </h3>
                          <div className="space-y-2">
                            {VERIFIED_REVIEWS.map((rev) => (
                              <div
                                key={rev.id}
                                className="rounded-xl border border-slate-200 bg-white p-3"
                              >
                                <div className="flex items-center justify-between">
                                  <p className="text-[11px] font-bold text-slate-900">
                                    {rev.customerName}
                                  </p>
                                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-slate-900 tabular-nums">
                                    <Star className="h-3 w-3 fill-amber-400 text-amber-500" />
                                    {rev.rating}.0
                                  </span>
                                </div>
                                <p className="text-[10px] text-slate-500">
                                  {rev.location} · {rev.serviceTag}
                                </p>
                                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-700">
                                  &ldquo;{rev.comment}&rdquo;
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ServiceDetailScreen inside Mobile Simulator */}
                    {customerTab === 'home' && detailService && !bookingService && (
                      <div className="p-4 space-y-4">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                          <button
                            type="button"
                            onClick={() => setDetailService(null)}
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-800 cursor-pointer"
                          >
                            <ArrowLeft className="h-4 w-4" />
                          </button>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] font-semibold text-amber-700">
                              Detail Layanan · {gpsDistrict}, {selectedRegency}
                            </p>
                            <h3 className="truncate text-xs font-bold text-slate-900">
                              {detailService.name}
                            </h3>
                          </div>
                        </div>

                        {detailService.supportsBoronganToggle && (
                          <div className="flex rounded-xl bg-slate-100 p-1">
                            <button
                              type="button"
                              onClick={() => setBoronganMode('penuh')}
                              className={`min-h-[36px] flex-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                boronganMode === 'penuh' ? 'bg-white text-slate-900' : 'text-slate-500'
                              }`}
                            >
                              Borongan Penuh
                            </button>
                            <button
                              type="button"
                              onClick={() => setBoronganMode('harian')}
                              className={`min-h-[36px] flex-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                                boronganMode === 'harian' ? 'bg-white text-slate-900' : 'text-slate-500'
                              }`}
                            >
                              Borongan Harian
                            </button>
                          </div>
                        )}

                        <div>
                          <p className="text-xs font-bold text-slate-900 mb-2">
                            Cakupan Pekerjaan
                          </p>
                          <div className="space-y-2 rounded-xl border border-slate-200 p-3">
                            {detailService.scopeOfWork.map((item, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-700">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-bold text-slate-900 mb-2">
                            Standar Material SNI &amp; Bali
                          </p>
                          <div className="space-y-1.5 rounded-xl border border-[#E7E1D5] bg-[#F6F3EC] p-3">
                            {detailService.materialStandards.map((mat, idx) => (
                              <div key={idx} className="flex items-start gap-2 text-[11px] text-slate-900">
                                <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-800" />
                                <span>{mat}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="text-xs font-bold text-slate-900 mb-2">
                            Estimasi Harga Transparan ({detailService.unit})
                          </p>
                          <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                            {detailService.pricingRows.map((row, idx) => (
                              <div key={idx} className="p-3">
                                <p className="text-[11px] font-semibold text-slate-900">
                                  {row.label}
                                </p>
                                <div className="mt-0.5 flex items-center justify-between text-[10px]">
                                  <span className="text-slate-500">Satuan: {row.unit}</span>
                                  <span className="font-bold text-amber-700 tabular-nums">
                                    {formatIDR(row.min)} – {formatIDR(row.max)}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setBookingService(detailService);
                            setBookingSubService(detailService.pricingRows[0]?.label ?? detailService.shortName);
                            setBookingFormError(null);
                            setDetailService(null);
                            setBookingDistrict(BALI_DISTRICTS_BY_REGENCY[selectedRegency][0]);
                          }}
                          className="w-full min-h-[46px] rounded-xl bg-slate-900 text-xs font-semibold text-white cursor-pointer"
                        >
                          Pesan Survei Lokasi ({formatIDR(detailService.surveyFee)})
                        </button>
                      </div>
                    )}

                    {/* Confirmed Order Receipt with MENUNGGU_KONFIRMASI_ADMIN + WhatsApp Shortcut */}
                    {customerTab === 'home' && confirmedReceipt && !bookingService && (
                      <div className="p-4 space-y-3.5">
                        <div className="rounded-2xl bg-slate-900 p-4 text-center text-white">
                          <CheckCircle2 className="mx-auto h-9 w-9 text-amber-400" />
                          <p className="mt-2 text-[10px] font-mono font-semibold text-amber-300">
                            STATUS: MENUNGGU_KONFIRMASI_ADMIN
                          </p>
                          <h3 className="mt-1 text-sm font-bold">
                            Pesanan Berhasil Dikirim
                          </h3>
                          <p className="mt-0.5 font-mono text-xs text-slate-300">
                            ID: {confirmedReceipt.orderCode}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-slate-200 p-3.5 text-[11px] space-y-1.5 text-slate-700">
                          <p className="font-bold text-slate-900">Ringkasan Proyek</p>
                          <p>
                            Layanan: <span className="font-semibold">{confirmedReceipt.subService}</span>
                          </p>
                          <p>Sistem: {WORK_SYSTEM_COPY[confirmedReceipt.workSystem]}</p>
                          <p className="tabular-nums">
                            Luas: {confirmedReceipt.areaM2} m2 · Jadwal: {confirmedReceipt.schedule}
                          </p>
                          <p>
                            Lokasi: {confirmedReceipt.locationLabel} ({confirmedReceipt.lat.toFixed(4)},{' '}
                            {confirmedReceipt.lng.toFixed(4)})
                          </p>
                        </div>

                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-[10px] text-emerald-950">
                          <p className="font-bold mb-1">Pratinjau Pesan Otomatis WhatsApp Admin:</p>
                          <pre className="whitespace-pre-wrap font-sans leading-relaxed text-[10px]">
                            {confirmedReceipt.waMessage}
                          </pre>
                        </div>

                        <a
                          href={confirmedReceipt.waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Hubungi Admin via WhatsApp</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => {
                            setConfirmedReceipt(null);
                            setCustomerTab('orders');
                          }}
                          className="w-full min-h-[42px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
                        >
                          Pantau Status di Proyek Saya
                        </button>
                      </div>
                    )}

                    {/* Smart Booking Form inside Mobile */}
                    {customerTab === 'home' && bookingService && (
                      <div className="p-4 space-y-3.5">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                          <div>
                            <p className="text-[10px] font-semibold text-amber-700">
                              Form Pemesanan Cerdas
                            </p>
                            <h3 className="text-xs font-bold text-slate-900">
                              {bookingService.name}
                            </h3>
                          </div>
                          <button
                            type="button"
                            onClick={() => setBookingService(null)}
                            className="min-h-[34px] px-2 text-xs font-semibold text-slate-500 cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>

                        {bookingFormError ? (
                          <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                            {bookingFormError}
                          </div>
                        ) : null}

                        {/* Sub-layanan */}
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-800 mb-1">
                            Sub-Layanan Spesifik
                          </label>
                          <select
                            value={bookingSubService}
                            onChange={(e) => setBookingSubService(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs text-slate-900"
                          >
                            {bookingService.pricingRows.map((row) => (
                              <option key={row.label} value={row.label}>
                                {row.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Sistem Kerja */}
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-800 mb-1.5">
                            Pilihan Sistem Kerja
                          </label>
                          <div className="space-y-1.5">
                            {(Object.keys(WORK_SYSTEM_COPY) as WorkSystemOption[]).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setBookingWorkSystem(opt)}
                                className={`w-full rounded-xl border px-3 py-2 text-left text-[11px] font-semibold cursor-pointer ${
                                  bookingWorkSystem === opt
                                    ? 'border-slate-900 bg-[#F6F3EC] text-slate-900'
                                    : 'border-slate-200 bg-white text-slate-600'
                                }`}
                              >
                                {WORK_SYSTEM_COPY[opt]}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Panjang x Lebar */}
                        <div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                Panjang (meter)
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={bookingLengthM}
                                onChange={(e) => setBookingLengthM(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs tabular-nums"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                Lebar (meter)
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={bookingWidthM}
                                onChange={(e) => setBookingWidthM(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs tabular-nums"
                              />
                            </div>
                          </div>
                          <div className="mt-1.5 flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-[11px]">
                            <span className="text-slate-600">Estimasi Luas Area</span>
                            <span className="font-bold text-slate-900 tabular-nums">
                              {computedBookingArea} m2
                            </span>
                          </div>
                        </div>

                        {/* Upload Foto/Video Kondisi Lapangan */}
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-800 mb-1.5">
                            Foto / Video Kondisi Lapangan (Supabase Storage)
                          </label>
                          <div className="flex gap-2 mb-2">
                            <button
                              type="button"
                              onClick={() =>
                                setBookingMedia((prev) => [
                                  ...prev,
                                  {
                                    id: `med-${Date.now()}`,
                                    kind: 'foto',
                                    label: `foto_proyek_${prev.length + 1}.jpg`,
                                  },
                                ])
                              }
                              className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-900 cursor-pointer"
                            >
                              <Camera className="h-3.5 w-3.5" />
                              <span>+ Foto</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setBookingMedia((prev) => [
                                  ...prev,
                                  {
                                    id: `vid-${Date.now()}`,
                                    kind: 'video',
                                    label: `video_lapangan_${prev.length + 1}.mp4`,
                                  },
                                ])
                              }
                              className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-900 cursor-pointer"
                            >
                              <Video className="h-3.5 w-3.5" />
                              <span>+ Video</span>
                            </button>
                          </div>
                          {bookingMedia.length > 0 && (
                            <div className="space-y-1">
                              {bookingMedia.map((m) => (
                                <div
                                  key={m.id}
                                  className="flex items-center justify-between rounded-lg border border-slate-200 px-2.5 py-1.5 text-[10px]"
                                >
                                  <span className="truncate font-mono text-slate-700">
                                    [{m.kind.toUpperCase()}] {m.label}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setBookingMedia((prev) => prev.filter((x) => x.id !== m.id))
                                    }
                                    className="text-red-600 font-semibold ml-2 cursor-pointer"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Interactive Bali Pin Map */}
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-[11px] font-semibold text-slate-800">
                              Pin Lokasi Proyek di Peta Bali
                            </label>
                            <span className="font-mono text-[10px] text-slate-600 tabular-nums">
                              {bookingPin.lat.toFixed(4)}, {bookingPin.lng.toFixed(4)}
                            </span>
                          </div>
                          <div
                            onClick={(e) => {
                              const rect = e.currentTarget.getBoundingClientRect();
                              const xPct = Math.max(
                                8,
                                Math.min(92, ((e.clientX - rect.left) / rect.width) * 100)
                              );
                              const yPct = Math.max(
                                12,
                                Math.min(88, ((e.clientY - rect.top) / rect.height) * 100)
                              );
                              const lat = -8.06 - (yPct / 100) * 0.78;
                              const lng = 114.44 + (xPct / 100) * 1.24;
                              setBookingPin({ lat, lng, xPct, yPct });
                            }}
                            className="relative h-28 w-full overflow-hidden rounded-xl border border-slate-200 bg-[#E6EEF4] cursor-crosshair select-none"
                          >
                            {/* Stylized Bali Island Silhouette */}
                            <svg
                              viewBox="0 0 320 120"
                              className="h-full w-full"
                              aria-label="Peta Pin Lokasi Bali"
                            >
                              <path
                                d="M22,42 C55,22 105,16 165,18 C215,20 265,36 296,60 C285,78 248,92 212,92 C192,92 184,112 172,110 C158,108 152,88 122,84 C84,78 44,64 22,42 Z"
                                fill="#F6F3EC"
                                stroke="#CBD5E1"
                                strokeWidth="1.5"
                              />
                              <text x="176" y="68" fontSize="8" fill="#64748B">
                                Ubud
                              </text>
                              <text x="142" y="88" fontSize="8" fill="#64748B">
                                Canggu
                              </text>
                              <text x="192" y="92" fontSize="8" fill="#64748B">
                                Denpasar
                              </text>
                            </svg>
                            <div
                              style={{
                                left: `${bookingPin.xPct}%`,
                                top: `${bookingPin.yPct}%`,
                                transform: 'translate(-50%, -100%)',
                              }}
                              className="pointer-events-none absolute"
                            >
                              <MapPin className="h-6 w-6 fill-amber-500 text-slate-900 drop-shadow" />
                            </div>
                          </div>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {Object.entries(BALI_PIN_PRESETS).map(([label, pos]) => (
                              <button
                                key={label}
                                type="button"
                                onClick={() => setBookingPin(pos)}
                                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                Pin {label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                              Kabupaten/Kota
                            </label>
                            <select
                              value={selectedRegency}
                              onChange={(e) => {
                                const r = e.target.value as BaliRegency;
                                setSelectedRegency(r);
                                setBookingDistrict(BALI_DISTRICTS_BY_REGENCY[r][0]);
                              }}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
                            >
                              {BALI_REGENCIES.map((r) => (
                                <option key={r.name} value={r.name}>
                                  {r.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                              Kecamatan
                            </label>
                            <select
                              value={bookingDistrict}
                              onChange={(e) => setBookingDistrict(e.target.value)}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
                            >
                              {BALI_DISTRICTS_BY_REGENCY[selectedRegency].map((d) => (
                                <option key={d} value={d}>
                                  {d}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Alamat Jalan &amp; Catatan Patokan Gang
                          </label>
                          <input
                            type="text"
                            value={bookingAddress}
                            onChange={(e) => setBookingAddress(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs mb-1.5"
                          />
                          <input
                            type="text"
                            placeholder="Patokan (contoh: masuk gang sebelah Pura)"
                            value={bookingLandmark}
                            onChange={(e) => setBookingLandmark(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                          />
                        </div>

                        {/* Tanggal & Jam Survei */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 mb-1">
                              <Calendar className="h-3 w-3" />
                              <span>Tanggal Survei</span>
                            </label>
                            <input
                              type="date"
                              value={bookingSurveyDate}
                              onChange={(e) => setBookingSurveyDate(e.target.value)}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px]"
                            />
                          </div>
                          <div>
                            <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-700 mb-1">
                              <Clock className="h-3 w-3" />
                              <span>Jam (WITA)</span>
                            </label>
                            <select
                              value={bookingTimeSlot}
                              onChange={(e) => setBookingTimeSlot(e.target.value)}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px]"
                            >
                              <option value="09:00 WITA">09:00 WITA</option>
                              <option value="10:00 WITA">10:00 WITA</option>
                              <option value="14:00 WITA">14:00 WITA</option>
                              <option value="16:00 WITA">16:00 WITA</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                            Detail Kebutuhan untuk Admin
                          </label>
                          <textarea
                            rows={2}
                            value={bookingNotes}
                            onChange={(e) => setBookingNotes(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                          />
                        </div>

                        {/* Ringkasan & Pesan Sekarang */}
                        <div className="rounded-xl border border-[#E7E1D5] bg-[#F6F3EC] p-3 text-[11px] text-slate-800 space-y-0.5">
                          <p className="font-bold text-slate-900">Ringkasan Pesanan</p>
                          <p>
                            {bookingSubService} · {computedBookingArea} m2
                          </p>
                          <p>
                            {bookingDistrict}, {selectedRegency} · {bookingSurveyDate} ({bookingTimeSlot})
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleCreateCustomerOrder}
                          className="w-full min-h-[48px] rounded-xl bg-amber-500 text-xs font-bold text-slate-900 hover:bg-amber-400 cursor-pointer"
                        >
                          Pesan Sekarang
                        </button>
                      </div>
                    )}

                    {/* Customer Orders, Live Tracking, Termin Payment & Warranty */}
                    {customerTab === 'orders' && (() => {
                      const trackedOrder = trackingOrderId
                        ? orders.find((o) => o.id === trackingOrderId) ?? null
                        : null;

                      if (trackedOrder) {
                        const liveStep = (() => {
                          if (trackedOrder.status === 'cancelled') return 0;
                          if (trackedOrder.status === 'pending_review') return 1;
                          if (trackedOrder.status === 'survey_scheduled') return 2;
                          if (
                            trackedOrder.status === 'rab_sent' ||
                            trackedOrder.status === 'dp_paid'
                          )
                            return 3;
                          if (
                            trackedOrder.status === 'in_progress' &&
                            trackedOrder.workStage === 'menuju_lokasi'
                          )
                            return 4;
                          if (
                            trackedOrder.status === 'in_progress' &&
                            trackedOrder.progressPercent < 100
                          )
                            return 5;
                          return 6;
                        })();
                        const rabSum = trackedOrder.rabItems.reduce(
                          (sum, it) => sum + it.quantity * it.unitPrice,
                          0
                        );
                        const hasPaidAny = trackedOrder.installments.some(
                          (inst) => inst.status === 'paid'
                        );
                        const canCancelThisOrder =
                          ['pending_review', 'survey_scheduled', 'rab_sent'].includes(
                            trackedOrder.status
                          ) && !hasPaidAny;
                        const mandorPartner = tukangPartners.find(
                          (t) => t.id === trackedOrder.assignedTukangId
                        );

                        return (
                          <div className="p-4 space-y-4">
                            {/* Sub-Header Back to List */}
                            <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setTrackingOrderId(null);
                                  setPaymentFeedback(null);
                                }}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 cursor-pointer"
                              >
                                <ArrowLeft className="h-4 w-4" />
                                <span>Daftar Proyek</span>
                              </button>
                              <span className="font-mono text-[11px] font-bold text-slate-500">
                                {trackedOrder.orderCode}
                              </span>
                            </div>

                            {trackedOrder.status === 'cancelled' ? (
                              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 space-y-2">
                                <p className="text-xs font-bold text-red-900">
                                  Pesanan Ini Telah Dibatalkan
                                </p>
                                <p className="text-[11px] text-red-800">
                                  Alasan: {trackedOrder.cancelledReason ?? 'Dibatalkan oleh Customer.'}
                                </p>
                                <p className="text-[11px] text-slate-600">
                                  {trackedOrder.serviceName} · {trackedOrder.district},{' '}
                                  {trackedOrder.regency}
                                </p>
                              </div>
                            ) : (
                              <>
                                {/* Gojek-Style Live Status Header */}
                                <div className="rounded-2xl bg-slate-900 p-3.5 text-white space-y-2">
                                  <p className="text-[11px] font-semibold text-amber-400">
                                    Live Tracking · Tahap {liveStep}/6
                                  </p>
                                  <p className="text-sm font-bold">{trackedOrder.serviceName}</p>
                                  <p className="text-[11px] text-slate-300">
                                    {trackedOrder.district}, {trackedOrder.regency} · Progres{' '}
                                    <span className="font-bold tabular-nums text-white">
                                      {trackedOrder.progressPercent}%
                                    </span>
                                  </p>
                                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                                    <div
                                      className="h-full bg-amber-500 transition-all"
                                      style={{
                                        width: `${Math.max(
                                          15,
                                          trackedOrder.progressPercent || liveStep * 16
                                        )}%`,
                                      }}
                                    />
                                  </div>
                                </div>

                                {/* 6-Step Visual Timeline */}
                                <div className="rounded-2xl border border-slate-200 bg-white p-3.5">
                                  <p className="mb-3 text-xs font-bold text-slate-900">
                                    Linimasa Status Proyek
                                  </p>
                                  <div className="space-y-2.5">
                                    {GOJEK_TRACKING_STEPS.map((st, idx) => {
                                      const isDone =
                                        liveStep > st.step ||
                                        (st.step === 6 && trackedOrder.status === 'completed');
                                      const isActive = liveStep === st.step && !isDone;
                                      return (
                                        <div key={st.step} className="flex gap-2.5">
                                          <div className="flex flex-col items-center">
                                            <span
                                              className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
                                                isDone
                                                  ? 'bg-emerald-600 text-white'
                                                  : isActive
                                                    ? 'bg-amber-500 text-slate-900'
                                                    : 'border border-slate-300 bg-white text-slate-400'
                                              }`}
                                            >
                                              {isDone ? '✓' : st.step}
                                            </span>
                                            {idx < GOJEK_TRACKING_STEPS.length - 1 && (
                                              <span
                                                className={`my-0.5 h-3.5 w-0.5 ${
                                                  isDone ? 'bg-emerald-500' : 'bg-slate-200'
                                                }`}
                                              />
                                            )}
                                          </div>
                                          <div className="min-w-0">
                                            <p
                                              className={`text-[11px] font-bold ${
                                                isDone || isActive
                                                  ? 'text-slate-900'
                                                  : 'text-slate-400'
                                              }`}
                                            >
                                              {st.title}
                                            </p>
                                            <p className="text-[10px] text-slate-500">{st.desc}</p>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* Galeri Foto Progres Harian dari Tukang */}
                                <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2">
                                  <div className="flex items-center justify-between">
                                    <p className="text-xs font-bold text-slate-900">
                                      Galeri Foto Progres Tukang ({trackedOrder.progressReports.length})
                                    </p>
                                    {mandorPartner && (
                                      <span className="text-[10px] font-semibold text-slate-600">
                                        Mandor: {mandorPartner.name}
                                      </span>
                                    )}
                                  </div>
                                  {trackedOrder.progressReports.length === 0 ? (
                                    <p className="text-[11px] text-slate-500">
                                      Foto harian akan muncul di sini setelah tim tukang mulai bekerja.
                                    </p>
                                  ) : (
                                    <div className="flex gap-2.5 overflow-x-auto pb-1">
                                      {trackedOrder.progressReports.map((rep) => (
                                        <div
                                          key={rep.id}
                                          className="w-44 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                                        >
                                          <img
                                            src={rep.photoUrl}
                                            alt={`Foto progres ${rep.timestamp}`}
                                            referrerPolicy="no-referrer"
                                            className="h-24 w-full object-cover"
                                          />
                                          <div className="p-2 text-[10px]">
                                            <p className="font-bold text-slate-900 tabular-nums">
                                              {rep.progressPercent}% · {rep.timestamp}
                                            </p>
                                            <p className="mt-0.5 text-slate-600 line-clamp-2">
                                              {rep.note}
                                            </p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                {/* Konfirmasi Persetujuan RAB sebelum Membuka Pembayaran */}
                                {trackedOrder.status === 'rab_sent' &&
                                  !trackedOrder.rabApproved &&
                                  trackedOrder.rabItems.length > 0 && (
                                    <div className="rounded-2xl border-2 border-amber-400 bg-[#F6F3EC] p-3.5 space-y-2.5">
                                      <p className="text-xs font-bold text-slate-900">
                                        Tinjau &amp; Setujui Penawaran RAB ({trackedOrder.rabItems.length}{' '}
                                        item)
                                      </p>
                                      <div className="space-y-1 text-[11px] text-slate-700">
                                        {trackedOrder.rabItems.slice(0, 3).map((item) => (
                                          <div
                                            key={item.id}
                                            className="flex justify-between gap-2"
                                          >
                                            <span className="truncate">{item.itemName}</span>
                                            <span className="font-semibold tabular-nums shrink-0">
                                              {formatIDR(item.quantity * item.unitPrice)}
                                            </span>
                                          </div>
                                        ))}
                                        <div className="flex justify-between border-t border-amber-300/60 pt-1.5 font-bold text-slate-900">
                                          <span>Total RAB · {trackedOrder.estimatedDurationDays} hari</span>
                                          <span className="tabular-nums">{formatIDR(rabSum)}</span>
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setConfirmFeedback(null);
                                          setConfirmDialog({
                                            kind: 'approve_rab',
                                            orderId: trackedOrder.id,
                                          });
                                        }}
                                        className="w-full min-h-[40px] rounded-xl bg-slate-900 text-xs font-bold text-amber-400 hover:bg-slate-800 cursor-pointer"
                                      >
                                        Setujui RAB &amp; Lanjut Pembayaran
                                      </button>
                                    </div>
                                  )}

                                {/* Modul Pembayaran Fleksibel (Termin 30/40/30 vs Lunas 100%) */}
                                {trackedOrder.rabItems.length > 0 &&
                                  (trackedOrder.rabApproved || trackedOrder.status !== 'rab_sent') && (
                                  <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-3">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-xs font-bold text-slate-900">
                                      Pembayaran Proyek &amp; Invoice PDF
                                    </p>
                                    <p className="text-[11px] text-slate-500 tabular-nums">
                                      Total RAB: {formatIDR(rabSum)}
                                    </p>
                                  </div>
                                  <CreditCard className="h-4 w-4 text-amber-600" />
                                </div>

                                {/* Switch Termin vs Lunas */}
                                {!hasPaidAny && (
                                  <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSwitchPaymentPlan(
                                          trackedOrder.id,
                                          'termin_30_40_30'
                                        )
                                      }
                                      className={`rounded-lg py-1.5 text-[10px] font-bold cursor-pointer ${
                                        trackedOrder.paymentPlan === 'termin_30_40_30'
                                          ? 'bg-slate-900 text-white'
                                          : 'text-slate-600'
                                      }`}
                                    >
                                      Termin (30/40/30)
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleSwitchPaymentPlan(trackedOrder.id, 'lunas_100')
                                      }
                                      className={`rounded-lg py-1.5 text-[10px] font-bold cursor-pointer ${
                                        trackedOrder.paymentPlan === 'lunas_100'
                                          ? 'bg-slate-900 text-white'
                                          : 'text-slate-600'
                                      }`}
                                    >
                                      Lunas (100%)
                                    </button>
                                  </div>
                                )}

                                {/* Gateway & Manual Method Picker */}
                                <div>
                                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                    Kanal Pembayaran (Midtrans / Xendit / Manual)
                                  </label>
                                  <select
                                    value={paymentMethodChoice}
                                    onChange={(e) => {
                                      setPaymentMethodChoice(e.target.value as SimPaymentMethod);
                                      setPaymentFeedback(null);
                                    }}
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-semibold text-slate-900"
                                  >
                                    {PAYMENT_METHOD_OPTIONS.map((m) => (
                                      <option key={m} value={m}>
                                        {m}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                {/* Upload Bukti jika Transfer Manual */}
                                {paymentMethodChoice === 'Transfer Manual' && (
                                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2.5 space-y-2">
                                    <p className="text-[10px] font-semibold text-slate-700">
                                      Bank BPD Bali 010.02.99012-3 a.n. PT Bali Konstruksi
                                    </p>
                                    {manualProofDraft ? (
                                      <div className="flex items-center justify-between gap-2 text-[10px]">
                                        <span className="font-semibold text-emerald-700">
                                          Bukti transfer siap dikirim
                                        </span>
                                        <button
                                          type="button"
                                          onClick={() => setManualProofDraft('')}
                                          className="text-red-600 font-semibold cursor-pointer"
                                        >
                                          Hapus
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex gap-2">
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setManualProofDraft(
                                              '/src/assets/images/hero_bali_villa_construction_1797175535483.jpg'
                                            )
                                          }
                                          className="flex-1 rounded-lg border border-slate-300 bg-white py-1.5 text-[10px] font-semibold text-slate-800 cursor-pointer"
                                        >
                                          Lampirkan Struk Contoh
                                        </button>
                                        <label className="flex-1 rounded-lg border border-slate-300 bg-white py-1.5 text-center text-[10px] font-semibold text-slate-800 cursor-pointer">
                                          Pilih File
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                              const f = e.target.files?.[0];
                                              if (f) setManualProofDraft(URL.createObjectURL(f));
                                            }}
                                          />
                                        </label>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {paymentFeedback && (
                                  <p className="rounded-lg bg-amber-50 px-2.5 py-2 text-[10px] font-semibold text-slate-900 border border-amber-200">
                                    {paymentFeedback}
                                  </p>
                                )}

                                {/* Installment Cards */}
                                <div className="space-y-2">
                                  {trackedOrder.installments.map((inst) => (
                                    <div
                                      key={inst.id}
                                      className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-[11px] space-y-2"
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div>
                                          <p className="font-bold text-slate-900">{inst.label}</p>
                                          <p className="font-mono text-[10px] text-slate-500">
                                            {inst.receiptNo ?? inst.invoiceNo}
                                            {inst.method ? ` · ${inst.method}` : ''}
                                          </p>
                                        </div>
                                        <span
                                          className={`text-[10px] font-bold whitespace-nowrap ${
                                            inst.status === 'paid'
                                              ? 'text-emerald-700'
                                              : inst.status === 'pending_verification'
                                                ? 'text-amber-700'
                                                : 'text-slate-600'
                                          }`}
                                        >
                                          {inst.status === 'paid'
                                            ? 'Lunas'
                                            : inst.status === 'pending_verification'
                                              ? 'Menunggu Admin'
                                              : 'Belum Bayar'}
                                        </span>
                                      </div>
                                      <p className="text-xs font-bold text-slate-900 tabular-nums">
                                        {formatIDR(inst.amountIdr)}
                                      </p>

                                      <div className="flex gap-1.5">
                                        {inst.status === 'unpaid' && (
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleCustomerPayInstallment(trackedOrder.id, inst.id)
                                            }
                                            className="flex-1 min-h-[34px] rounded-lg bg-amber-500 text-[11px] font-bold text-slate-900 hover:bg-amber-400 cursor-pointer"
                                          >
                                            Bayar Sekarang
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setInvoiceModalData({
                                              order: trackedOrder,
                                              installment: inst,
                                            })
                                          }
                                          className="flex-1 min-h-[34px] inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white text-[11px] font-semibold text-slate-900 cursor-pointer"
                                        >
                                          <FileText className="h-3 w-3" />
                                          <span>
                                            {inst.status === 'paid' ? 'Kwitansi' : 'Invoice'}
                                          </span>
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Serah Terima, Sertifikat Garansi Digital & Ulasan */}
                            {(trackedOrder.progressPercent >= 100 ||
                              trackedOrder.status === 'completed') && (
                              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-3">
                                {trackedOrder.warrantyCertificate ? (
                                  <div className="rounded-xl border-2 border-slate-900 bg-[#F6F3EC] p-3 space-y-1.5 text-[11px]">
                                    <div className="flex items-center gap-1.5 text-amber-800 font-bold">
                                      <Award className="h-4 w-4" />
                                      <span>SERTIFIKAT GARANSI DIGITAL RESMI</span>
                                    </div>
                                    <p className="font-mono font-bold text-slate-900">
                                      {trackedOrder.warrantyCertificate.certificateNo}
                                    </p>
                                    <p className="font-semibold text-emerald-700">
                                      Garansi Aktif {trackedOrder.warrantyCertificate.coverageDays}{' '}
                                      Hari ({trackedOrder.warrantyCertificate.issuedAt} –{' '}
                                      {trackedOrder.warrantyCertificate.validUntil})
                                    </p>
                                    <p className="text-slate-600">
                                      {trackedOrder.warrantyCertificate.coverageScope}
                                    </p>
                                    {trackedOrder.ratingGiven && (
                                      <p className="pt-1 font-semibold text-slate-900">
                                        Rating Anda: {trackedOrder.ratingGiven}/5 ★ — &ldquo;
                                        {trackedOrder.reviewComment}&rdquo;
                                      </p>
                                    )}
                                  </div>
                                ) : (
                                  <div className="space-y-2.5">
                                    <p className="text-xs font-bold text-slate-900">
                                      Serah Terima (QC) &amp; Penerbitan Garansi
                                    </p>
                                    <div className="grid grid-cols-3 gap-1.5">
                                      {([30, 60, 90] as const).map((d) => (
                                        <button
                                          key={d}
                                          type="button"
                                          onClick={() => setWarrantyDaysDraft(d)}
                                          className={`rounded-lg border py-1.5 text-[11px] font-bold cursor-pointer ${
                                            warrantyDaysDraft === d
                                              ? 'border-slate-900 bg-slate-900 text-amber-400'
                                              : 'border-slate-200 bg-slate-50 text-slate-700'
                                          }`}
                                        >
                                          Garansi {d} Hr
                                        </button>
                                      ))}
                                    </div>
                                    <div>
                                      <p className="text-[11px] font-semibold text-slate-700 mb-1">
                                        Rating Pekerjaan:
                                      </p>
                                      <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((s) => (
                                          <button
                                            key={s}
                                            type="button"
                                            onClick={() => setHandoverRatingDraft(s)}
                                            className="p-0.5 cursor-pointer"
                                          >
                                            <Star
                                              className={`h-4 w-4 ${
                                                s <= handoverRatingDraft
                                                  ? 'fill-amber-400 text-amber-500'
                                                  : 'text-slate-300'
                                              }`}
                                            />
                                          </button>
                                        ))}
                                      </div>
                                    </div>
                                    <textarea
                                      rows={2}
                                      placeholder="Tulis ulasan hasil pekerjaan..."
                                      value={handoverReviewDraft}
                                      onChange={(e) => setHandoverReviewDraft(e.target.value)}
                                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setConfirmFeedback(null);
                                        setConfirmDialog({
                                          kind: 'confirm_handover',
                                          orderId: trackedOrder.id,
                                        });
                                      }}
                                      className="w-full min-h-[40px] rounded-xl bg-amber-500 text-xs font-bold text-slate-900 hover:bg-amber-400 cursor-pointer"
                                    >
                                      Konfirmasi Pekerjaan Selesai
                                    </button>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Aksi Pembatalan (Dengan Modal Konfirmasi) bila belum bayar */}
                            {canCancelThisOrder && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCancelReasonDraft('');
                                  setConfirmFeedback(null);
                                  setConfirmDialog({
                                    kind: 'cancel_order',
                                    orderId: trackedOrder.id,
                                  });
                                }}
                                className="w-full min-h-[38px] rounded-xl border border-red-200 bg-red-50 text-[11px] font-bold text-red-700 hover:bg-red-100 cursor-pointer"
                              >
                                Batalkan Pesanan
                              </button>
                            )}
                              </>
                            )}

                            {/* Pintasan Diskusi, Klaim Garansi & Contact Person WA Admin */}
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setChatOrderId(trackedOrder.id);
                                  setCustomerTab('chat');
                                }}
                                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white text-[11px] font-bold text-slate-900 cursor-pointer"
                              >
                                <MessageSquare className="h-3.5 w-3.5 text-amber-600" />
                                <span>Chat Proyek</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setClaimOrderId(trackedOrder.id);
                                  setCustomerTab('warranty');
                                }}
                                className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-amber-300 bg-[#F6F3EC] text-[11px] font-bold text-slate-900 cursor-pointer"
                              >
                                <ShieldAlert className="h-3.5 w-3.5 text-amber-700" />
                                <span>Klaim Garansi</span>
                              </button>
                            </div>
                            <a
                              href={buildAdminWhatsAppUrl(
                                `Om Swastiastu Admin Bali Konstruksi (${ADMIN_WA_DISPLAY}), saya ${activeProfile.name} ingin menanyakan progres proyek ${trackedOrder.orderCode}.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-[11px] font-bold text-white hover:bg-emerald-700"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>Hubungi Admin WA ({ADMIN_WA_DISPLAY})</span>
                            </a>
                          </div>
                        );
                      }

                      const filteredCustomerOrders = orders.filter((ord) => {
                        if (customerOrderFilter === 'active') {
                          return ord.status !== 'completed' && ord.status !== 'cancelled';
                        }
                        if (customerOrderFilter === 'completed') {
                          return ord.status === 'completed';
                        }
                        if (customerOrderFilter === 'cancelled') {
                          return ord.status === 'cancelled';
                        }
                        return true;
                      });

                      return (
                        <div className="p-4 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-slate-900">
                              Pesanan &amp; Pelacakan Proyek
                            </h3>
                            <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                              {filteredCustomerOrders.length} proyek
                            </span>
                          </div>

                          <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
                            {(
                              [
                                ['all', 'Semua'],
                                ['active', 'Aktif'],
                                ['completed', 'Selesai'],
                                ['cancelled', 'Batal'],
                              ] as const
                            ).map(([fkey, flabel]) => (
                              <button
                                key={fkey}
                                type="button"
                                onClick={() => setCustomerOrderFilter(fkey)}
                                className={`rounded-lg py-1.5 text-[10px] font-bold cursor-pointer ${
                                  customerOrderFilter === fkey
                                    ? 'bg-slate-900 text-white'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {flabel}
                              </button>
                            ))}
                          </div>

                          {filteredCustomerOrders.length === 0 ? (
                            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-2.5">
                              <Inbox className="mx-auto h-7 w-7 text-slate-400" />
                              <p className="text-xs font-bold text-slate-900">
                                Tidak Ada Pesanan di Filter Ini
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Belum ada proyek dengan kategori status yang dipilih.
                              </p>
                              <button
                                type="button"
                                onClick={() => setCustomerOrderFilter('all')}
                                className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-slate-900 px-3 text-[11px] font-bold text-white cursor-pointer"
                              >
                                <RotateCcw className="h-3 w-3" />
                                <span>Tampilkan Semua</span>
                              </button>
                            </div>
                          ) : (
                            filteredCustomerOrders.map((ord) => {
                            const meta = ORDER_STATUS_INFO[ord.status];
                            const rabTotal = ord.rabItems.reduce(
                              (sum, item) => sum + item.quantity * item.unitPrice,
                              0
                            );
                            const assignedTukang = tukangPartners.find(
                              (t) => t.id === ord.assignedTukangId
                            );
                            return (
                              <div
                                key={ord.id}
                                onClick={() => setSelectedOrderId(ord.id)}
                                className={`rounded-2xl border p-3.5 transition-colors cursor-pointer space-y-2 ${
                                  ord.id === selectedOrderId
                                    ? 'border-slate-900 bg-slate-50'
                                    : 'border-slate-200 bg-white'
                                }`}
                              >
                                <div className="flex items-center justify-between text-[11px] text-slate-500">
                                  <span className="font-mono font-semibold text-slate-900">
                                    {ord.orderCode}
                                  </span>
                                  <span>
                                    {ord.district}, {ord.regency}
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-slate-900">
                                  {ord.serviceName}
                                </p>
                                <p
                                  className={`text-[11px] font-semibold ${
                                    ord.status === 'cancelled'
                                      ? 'text-red-700'
                                      : 'text-amber-700'
                                  }`}
                                >
                                  {ord.status === 'cancelled'
                                    ? meta.label
                                    : `Tahap ${meta.step}/6 · ${meta.label}`}
                                </p>

                                {ord.rabItems.length > 0 && (
                                  <div className="flex justify-between border-t border-slate-200 pt-2 text-[11px] text-slate-600">
                                    <span>Total RAB ({ord.rabItems.length} item)</span>
                                    <span className="font-bold text-slate-900 tabular-nums">
                                      {formatIDR(rabTotal)}
                                    </span>
                                  </div>
                                )}

                                {assignedTukang && (
                                  <div className="border-t border-slate-200 pt-2 text-[11px] text-slate-700 space-y-1">
                                    <div className="flex items-center justify-between">
                                      <span>
                                        Mandor:{' '}
                                        <span className="font-semibold">{assignedTukang.name}</span>
                                      </span>
                                      <span className="font-bold text-amber-700 tabular-nums">
                                        {ord.progressPercent}%
                                      </span>
                                    </div>
                                    {ord.progressReports[0] && (
                                      <p className="text-[10px] text-slate-500 truncate">
                                        Foto &amp; laporan terbaru: {ord.progressReports[0].note}
                                      </p>
                                    )}
                                  </div>
                                )}

                                {ord.warrantyCertificate && (
                                  <p className="text-[11px] font-semibold text-emerald-700">
                                    Garansi Aktif: {ord.warrantyCertificate.certificateNo}
                                  </p>
                                )}

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedOrderId(ord.id);
                                    setTrackingOrderId(ord.id);
                                    setPaymentFeedback(null);
                                  }}
                                  className="w-full min-h-[38px] rounded-xl bg-slate-900 text-[11px] font-bold text-white hover:bg-slate-800 cursor-pointer"
                                >
                                  Buka Live Tracking, Pembayaran &amp; Garansi
                                </button>
                              </div>
                            );
                          }))}
                        </div>
                      );
                    })()}

                    {/* Customer Menu Tambahan 1: Chat Proyek (3-Arah: Customer - Admin - Mandor) */}
                    {customerTab === 'chat' && (() => {
                      const activeChatOrder = orders.find((o) => o.id === chatOrderId) ?? orders[0];
                      const thread = chatMessages.filter((m) => m.orderId === activeChatOrder?.id);
                      const waDirectUrl = buildAdminWhatsAppUrl(
                        `Om Swastiastu Admin Bali Konstruksi (${ADMIN_WA_DISPLAY}), saya ${activeProfile.name} ingin berdiskusi mengenai proyek ${activeChatOrder?.orderCode ?? ''}.`
                      );
                      return (
                        <div className="flex flex-col h-full p-4 space-y-3">
                          <div className="rounded-2xl bg-slate-900 p-3.5 text-white space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <div>
                                <p className="text-[10px] font-semibold text-amber-400">
                                  Ruang Diskusi Proyek 3-Arah
                                </p>
                                <p className="text-xs font-bold">Customer · Admin · Mandor</p>
                              </div>
                              <a
                                href={waDirectUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-emerald-500"
                              >
                                <MessageCircle className="h-3 w-3" />
                                <span>WA Admin</span>
                              </a>
                            </div>
                            <select
                              value={chatOrderId}
                              onChange={(e) => setChatOrderId(e.target.value)}
                              className="w-full rounded-lg bg-slate-800 px-2.5 py-1.5 text-[11px] font-medium text-white border border-slate-700"
                            >
                              {orders.map((ord) => (
                                <option key={ord.id} value={ord.id}>
                                  {ord.orderCode} · {ord.serviceName}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="flex-1 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 min-h-[210px]">
                            {thread.length === 0 ? (
                              <p className="text-center text-[11px] text-slate-500 py-8">
                                Belum ada pesan pada proyek ini. Kirim pertanyaan untuk Admin atau Mandor.
                              </p>
                            ) : (
                              thread.map((msg) => {
                                const isCustomer = msg.senderRole === 'customer';
                                return (
                                  <div
                                    key={msg.id}
                                    className={`rounded-xl p-2.5 text-[11px] ${
                                      isCustomer
                                        ? 'ml-6 bg-slate-900 text-white'
                                        : msg.senderRole === 'admin'
                                          ? 'mr-6 border border-amber-200 bg-[#F6F3EC] text-slate-900'
                                          : 'mr-6 border border-slate-200 bg-white text-slate-900'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2 mb-0.5">
                                      <span
                                        className={`text-[10px] font-bold ${
                                          isCustomer ? 'text-amber-400' : 'text-amber-800'
                                        }`}
                                      >
                                        {msg.senderName}
                                      </span>
                                      <span className="text-[9px] opacity-70">{msg.createdAt}</span>
                                    </div>
                                    <p className="leading-relaxed">{msg.message}</p>
                                  </div>
                                );
                              })
                            )}
                          </div>

                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={chatDraft}
                              onChange={(e) => setChatDraft(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSendProjectChat('customer');
                              }}
                              placeholder="Tulis pesan untuk Admin / Mandor..."
                              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleSendProjectChat('customer')}
                              className="inline-flex min-h-[38px] items-center justify-center rounded-xl bg-amber-500 px-3 text-slate-900 font-bold hover:bg-amber-400 cursor-pointer"
                            >
                              <Send className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Customer Menu Tambahan 2: Notifikasi */}
                    {customerTab === 'notifications' && (
                      <div className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-sm font-bold text-slate-900">Pusat Notifikasi</h3>
                            <p className="text-[11px] text-slate-500">
                              Update RAB, dispatch tukang, termin &amp; garansi
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })))
                            }
                            className="text-[11px] font-semibold text-amber-700 hover:underline cursor-pointer"
                          >
                            Tandai Dibaca
                          </button>
                        </div>

                        <a
                          href={buildAdminWhatsAppUrl(
                            `Om Swastiastu Admin Bali Konstruksi (${ADMIN_WA_DISPLAY}), saya ingin menanyakan update proyek saya.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[11px] text-emerald-950 hover:bg-emerald-100"
                        >
                          <div>
                            <p className="font-bold">Contact Person WhatsApp Admin</p>
                            <p className="font-mono text-[10px]">{ADMIN_WA_DISPLAY}</p>
                          </div>
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-bold text-white">
                            <MessageCircle className="h-3 w-3" />
                            Chat WA
                          </span>
                        </a>

                        <div className="space-y-2">
                          {notifications.map((ntf) => (
                            <div
                              key={ntf.id}
                              onClick={() =>
                                setNotifications((prev) =>
                                  prev.map((item) =>
                                    item.id === ntf.id ? { ...item, isRead: true } : item
                                  )
                                )
                              }
                              className={`rounded-xl border p-3 text-[11px] cursor-pointer transition-colors ${
                                ntf.isRead
                                  ? 'border-slate-200 bg-white'
                                  : 'border-amber-300 bg-[#F6F3EC]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[10px] font-bold text-amber-800">
                                  {ntf.orderCode}
                                </span>
                                <span className="text-[10px] text-slate-400">{ntf.createdAt}</span>
                              </div>
                              <p className="mt-1 font-bold text-slate-900">{ntf.title}</p>
                              <p className="mt-0.5 text-slate-600 leading-relaxed">{ntf.body}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Customer Menu Tambahan 3: Klaim Garansi */}
                    {customerTab === 'warranty' && (() => {
                      const waWarrantyUrl = buildAdminWhatsAppUrl(
                        `Om Swastiastu Admin Bali Konstruksi (${ADMIN_WA_DISPLAY}), saya ingin mengajukan Klaim Garansi Pemeliharaan untuk proyek ${orders.find((o) => o.id === claimOrderId)?.orderCode ?? ''}.`
                      );
                      return (
                        <div className="p-4 space-y-3.5">
                          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                            <div>
                              <p className="text-[10px] font-semibold text-amber-700">
                                Perlindungan 30–90 Hari
                              </p>
                              <h3 className="text-sm font-bold text-slate-900">
                                Klaim Garansi Pemeliharaan
                              </h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => setCustomerTab('profile')}
                              className="text-[11px] font-semibold text-slate-600 cursor-pointer"
                            >
                              Tutup
                            </button>
                          </div>

                          <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5 text-xs">
                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                Pilih Proyek Bergaransi
                              </label>
                              <select
                                value={claimOrderId}
                                onChange={(e) => setClaimOrderId(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px]"
                              >
                                {orders.map((ord) => (
                                  <option key={ord.id} value={ord.id}>
                                    {ord.orderCode} · {ord.serviceName}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div>
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                Detail Keluhan / Titik Perbaikan
                              </label>
                              <textarea
                                rows={2}
                                value={claimSummaryDraft}
                                onChange={(e) => setClaimSummaryDraft(e.target.value)}
                                placeholder="Contoh: Ada rembesan halus di sudut talang barat..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                              />
                            </div>

                            {claimFeedback && (
                              <p className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-[11px] font-semibold text-emerald-800">
                                {claimFeedback}
                              </p>
                            )}

                            <button
                              type="button"
                              onClick={handleSubmitWarrantyClaim}
                              className="w-full min-h-[40px] rounded-xl bg-slate-900 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                            >
                              Kirim Klaim Garansi ke Admin
                            </button>

                            <a
                              href={waWarrantyUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                            >
                              <MessageCircle className="h-4 w-4" />
                              <span>Prioritas WA Admin ({ADMIN_WA_DISPLAY})</span>
                            </a>
                          </div>

                          <div className="space-y-2">
                            <p className="text-xs font-bold text-slate-900">
                              Riwayat Pengajuan Klaim ({warrantyClaims.length})
                            </p>
                            {warrantyClaims.map((clm) => (
                              <div
                                key={clm.id}
                                className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] space-y-1"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono font-bold text-slate-900">
                                    {clm.claimCode} · {clm.orderCode}
                                  </span>
                                  <span
                                    className={`font-bold ${
                                      clm.status === 'scheduled_repair'
                                        ? 'text-emerald-700'
                                        : 'text-amber-700'
                                    }`}
                                  >
                                    {clm.status === 'scheduled_repair'
                                      ? 'Perbaikan Dijadwalkan'
                                      : 'Menunggu Admin'}
                                  </span>
                                </div>
                                <p className="text-slate-700">{clm.issueSummary}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {customerTab === 'profile' && (
                      <div className="p-4 space-y-3">
                        <div className="rounded-2xl bg-slate-900 p-4 text-white">
                          <p className="text-[11px] text-amber-400 font-semibold">
                            Pelanggan Terverifikasi
                          </p>
                          <p className="mt-1 text-base font-bold">{activeProfile.name}</p>
                          <p className="text-xs text-slate-300 tabular-nums">
                            {activeProfile.phone}
                          </p>
                        </div>
                        <div className="rounded-2xl border border-slate-200 p-3.5 text-xs space-y-2">
                          <p className="text-slate-500">Alamat Utama di Bali</p>
                          <p className="font-semibold text-slate-900">
                            Kec. {activeProfile.district}, {activeProfile.regency}
                          </p>
                          <p className="text-slate-600">{activeProfile.address}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCustomerTab('warranty')}
                          className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl border border-amber-300 bg-[#F6F3EC] text-xs font-bold text-slate-900 cursor-pointer"
                        >
                          <ShieldAlert className="h-4 w-4 text-amber-700" />
                          <span>Ajukan Klaim Garansi Pemeliharaan</span>
                        </button>
                        <a
                          href={buildAdminWhatsAppUrl(
                            `Om Swastiastu Admin Bali Konstruksi (${ADMIN_WA_DISPLAY}), saya ${activeProfile.name} ingin berkonsultasi mengenai jasa konstruksi di Bali.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <MessageCircle className="h-4 w-4" />
                          <span>Contact Person WA Admin ({ADMIN_WA_DISPLAY})</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setPhoneMode('auth')}
                          className="w-full min-h-[42px] rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
                        >
                          Buka Layar Login / Registrasi
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Mobile Thumb-Zone Bottom Tab Bar (5 Menu Lengkap Customer) */}
                  <div className="grid grid-cols-5 border-t border-slate-200 bg-white py-1.5">
                    <button
                      type="button"
                      onClick={() => setCustomerTab('home')}
                      className={`flex min-h-[44px] flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
                        customerTab === 'home' ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      <Home className="h-4 w-4 mb-0.5" />
                      <span>Layanan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerTab('orders')}
                      className={`flex min-h-[44px] flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
                        customerTab === 'orders' ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      <ClipboardList className="h-4 w-4 mb-0.5" />
                      <span>Proyek</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerTab('chat')}
                      className={`flex min-h-[44px] flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
                        customerTab === 'chat' ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      <MessageSquare className="h-4 w-4 mb-0.5" />
                      <span>Chat</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerTab('notifications')}
                      className={`relative flex min-h-[44px] flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
                        customerTab === 'notifications' ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      <Bell className="h-4 w-4 mb-0.5" />
                      {notifications.some((n) => !n.isRead) && (
                        <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-amber-500" />
                      )}
                      <span>Notif</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomerTab('profile')}
                      className={`flex min-h-[44px] flex-col items-center justify-center text-[10px] font-semibold cursor-pointer ${
                        customerTab === 'profile' || customerTab === 'warranty'
                          ? 'text-slate-900'
                          : 'text-slate-400'
                      }`}
                    >
                      <User className="h-4 w-4 mb-0.5" />
                      <span>Profil</span>
                    </button>
                  </div>
                </>
              )}

              {/* ============ MODE 3: TUKANG / MANDOR APP ============ */}
              {phoneMode === 'tukang' && (() => {
                const assignedJobs = orders.filter(
                  (o) => o.assignedTukangId !== null && o.status !== 'cancelled'
                );
                const visibleJobs = assignedJobs.filter((o) =>
                  tukangTabFilter === 'active'
                    ? o.status !== 'completed' && o.status !== 'cancelled'
                    : o.status === 'completed'
                );
                const activeJob = tukangActiveJobId
                  ? orders.find((o) => o.id === tukangActiveJobId) ?? null
                  : null;
                const activePartner =
                  tukangPartners.find((t) => t.id === activeTukangPartnerId) ?? tukangPartners[0];
                const totalTransferredWage = tukangPayouts
                  .filter((p) => p.status === 'transferred')
                  .reduce((s, p) => s + p.amountIdr, 0);
                const totalPendingWage = tukangPayouts
                  .filter((p) => p.status === 'pending')
                  .reduce((s, p) => s + p.amountIdr, 0);

                return (
                  <>
                    {/* Tukang Sub-Navigation Bar */}
                    {!activeJob && (
                      <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 p-1">
                        {(
                          [
                            ['tasks', 'Tugas'],
                            ['earnings', 'Upah'],
                            ['profile', 'Profil Mitra'],
                          ] as const
                        ).map(([tabKey, label]) => (
                          <button
                            key={tabKey}
                            type="button"
                            onClick={() => setTukangSubTab(tabKey)}
                            className={`min-h-[34px] rounded-lg text-[11px] font-bold cursor-pointer ${
                              tukangSubTab === tabKey
                                ? 'bg-slate-900 text-amber-400'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex-1 flex flex-col overflow-y-auto">
                      {tukangSubTab === 'earnings' && !activeJob ? (
                        /* ---- TukangEarningsScreen ---- */
                        <div className="p-4 space-y-3.5">
                          <div className="rounded-2xl bg-slate-900 p-4 text-white space-y-2">
                            <div className="flex items-center justify-between">
                              <p className="text-[11px] font-semibold text-amber-400">
                                Pendapatan &amp; Upah Mitra
                              </p>
                              <Wallet className="h-4 w-4 text-amber-400" />
                            </div>
                            <p className="text-xl font-bold tabular-nums">
                              {formatIDR(totalTransferredWage)}
                            </p>
                            <p className="text-[11px] text-slate-300 tabular-nums">
                              Upah Cair · Menunggu Pencairan: {formatIDR(totalPendingWage)}
                            </p>
                          </div>

                          <a
                            href={buildAdminWhatsAppUrl(
                              `Om Swastiastu Admin Bali Konstruksi (${ADMIN_WA_DISPLAY}), saya ${activePartner?.name ?? 'Mandor'} ingin konfirmasi pencairan upah proyek.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>Konfirmasi Upah via WA Pemilik</span>
                          </a>

                          <div className="space-y-2">
                            <p className="text-xs font-bold text-slate-900">
                              Riwayat Transfer Upah ({tukangPayouts.length})
                            </p>
                            {tukangPayouts.map((pay) => (
                              <div
                                key={pay.id}
                                className="rounded-xl border border-slate-200 bg-white p-3 text-[11px] space-y-1"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-mono font-bold text-slate-900">
                                    {pay.orderCode} · {pay.payoutType}
                                  </span>
                                  <span
                                    className={`font-bold ${
                                      pay.status === 'transferred'
                                        ? 'text-emerald-700'
                                        : 'text-amber-700'
                                    }`}
                                  >
                                    {pay.status === 'transferred' ? 'Sudah Transfer' : 'Menunggu'}
                                  </span>
                                </div>
                                <p className="font-semibold text-slate-800">{pay.projectTitle}</p>
                                <div className="flex items-center justify-between pt-0.5">
                                  <span className="text-[10px] text-slate-500">{pay.paidAt}</span>
                                  <span className="font-bold text-slate-900 tabular-nums">
                                    {formatIDR(pay.amountIdr)}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : tukangSubTab === 'profile' && !activeJob && activePartner ? (
                        /* ---- TukangProfileScreen ---- */
                        <div className="p-4 space-y-3.5">
                          <div className="rounded-2xl bg-slate-900 p-4 text-white flex items-center gap-3">
                            <img
                              src={MANDOR_AVATAR_IMG}
                              alt={activePartner.name}
                              referrerPolicy="no-referrer"
                              className="h-12 w-12 rounded-xl object-cover bg-slate-700 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[10px] font-semibold text-amber-400">
                                KTP Terverifikasi · {activePartner.roleCategory}
                              </p>
                              <p className="truncate text-sm font-bold">{activePartner.name}</p>
                              <p className="text-[11px] text-slate-300">
                                Basis: {activePartner.regency} · ★ {activePartner.rating} ({activePartner.jobsDone} proyek)
                              </p>
                            </div>
                          </div>

                          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 text-xs">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-bold text-slate-900">Status Ketersediaan Mitra</p>
                                <p className="text-[11px] text-slate-500">
                                  Sinkron otomatis dengan antrean Dispatch Admin
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleToggleTukangAvailability(activePartner.id)}
                                className={`rounded-lg px-3 py-1.5 text-[11px] font-bold cursor-pointer ${
                                  activePartner.available
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-amber-500 text-slate-900'
                                }`}
                              >
                                {activePartner.available ? 'Available' : 'Sedang Libur'}
                              </button>
                            </div>
                            <div className="border-t border-slate-100 pt-2 space-y-1 text-[11px] text-slate-700">
                              <p>
                                Keahlian: <span className="font-semibold">{activePartner.specialty}</span>
                              </p>
                              <p className="tabular-nums">
                                Standar Harian:{' '}
                                <span className="font-bold text-slate-900">
                                  {formatIDR(activePartner.dailyRate)} / hari
                                </span>
                              </p>
                            </div>
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                              Pratinjau Akun Mitra Lain:
                            </label>
                            <select
                              value={activeTukangPartnerId}
                              onChange={(e) => setActiveTukangPartnerId(e.target.value)}
                              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
                            >
                              {tukangPartners.map((t) => (
                                <option key={t.id} value={t.id}>
                                  {t.name} ({t.roleCategory} · {t.regency})
                                </option>
                              ))}
                            </select>
                          </div>

                          <a
                            href={buildAdminWhatsAppUrl(
                              `Om Swastiastu Pemilik Bali Konstruksi (${ADMIN_WA_DISPLAY}), saya ${activePartner.name} (${activePartner.roleCategory}) ingin berkoordinasi mengenai jadwal tugas.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex w-full min-h-[42px] items-center justify-center gap-2 rounded-xl bg-emerald-600 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <MessageCircle className="h-4 w-4" />
                            <span>Hubungi Pemilik via WA ({ADMIN_WA_DISPLAY})</span>
                          </a>
                        </div>
                      ) : activeJob ? (
                      /* ---- TukangJobDetailScreen ---- */
                      <div className="p-4 space-y-4">
                        <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                          <button
                            type="button"
                            onClick={() => setTukangActiveJobId(null)}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 cursor-pointer"
                          >
                            <ArrowLeft className="h-4 w-4" />
                            <span>Daftar Tugas</span>
                          </button>
                          <span className="font-mono text-[11px] font-bold text-slate-500">
                            {activeJob.orderCode}
                          </span>
                        </div>

                        {/* Ringkasan Tugas (Tanpa Harga/Margin Pemilik) */}
                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                          <p className="text-[11px] font-semibold text-amber-700">
                            Mulai: {activeJob.startDate} · Target {activeJob.estimatedDurationDays} hari
                          </p>
                          <p className="text-sm font-bold text-slate-900">{activeJob.serviceName}</p>
                          <p className="text-[11px] text-slate-700">
                            {activeJob.addressDetail} ({activeJob.district}, {activeJob.regency})
                          </p>
                          <a
                            href={`https://www.google.com/maps/dir/?api=1&destination=${activeJob.latitude},${activeJob.longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 text-[11px] font-bold text-white hover:bg-slate-800"
                          >
                            <Navigation className="h-3.5 w-3.5 text-amber-400" />
                            <span>
                              Navigasi Google Maps ({activeJob.latitude.toFixed(4)},{' '}
                              {activeJob.longitude.toFixed(4)})
                            </span>
                          </a>
                        </div>

                        {/* Rincian Pekerjaan Teknis (Non-Financial) */}
                        <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                          <p className="text-[11px] font-bold text-slate-900">
                            Rincian Pekerjaan Lapangan ({activeJob.areaM2} m2)
                          </p>
                          {activeJob.workScopeChecklist.map((item, idx) => (
                            <p key={idx} className="text-[11px] text-slate-600 leading-relaxed">
                              {idx + 1}. {item}
                            </p>
                          ))}
                        </div>

                        {/* 4-Stage Status Controls */}
                        {activeJob.status !== 'completed' && (
                          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5">
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                1. Status Kerja Lapangan
                              </p>
                              <div className="mt-2 grid grid-cols-2 gap-1.5">
                                {(
                                  [
                                    'menuju_lokasi',
                                    'mulai_bekerja',
                                    'progres_harian',
                                    'pekerjaan_selesai',
                                  ] as TukangWorkStage[]
                                ).map((stageKey) => {
                                  const isSelected = tukangStageDraft === stageKey;
                                  return (
                                    <button
                                      key={stageKey}
                                      type="button"
                                      onClick={() => setTukangStageDraft(stageKey)}
                                      className={`min-h-[38px] rounded-xl border px-2 py-1.5 text-[11px] font-bold cursor-pointer ${
                                        isSelected
                                          ? 'border-slate-900 bg-slate-900 text-amber-400'
                                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                      }`}
                                    >
                                      {TUKANG_WORK_STAGE_META[stageKey].label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Wajib Upload Foto Hasil Kerja Harian */}
                            <div>
                              <p className="text-xs font-bold text-slate-900">
                                2. Foto Hasil Kerja Harian (Wajib)
                              </p>
                              {tukangPhotoDraft ? (
                                <div className="mt-2 overflow-hidden rounded-xl border border-slate-200">
                                  <img
                                    src={tukangPhotoDraft}
                                    alt="Preview foto hasil kerja harian"
                                    referrerPolicy="no-referrer"
                                    className="h-28 w-full object-cover bg-slate-100"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setTukangPhotoDraft('')}
                                    className="w-full bg-slate-100 py-1.5 text-[11px] font-semibold text-red-600 cursor-pointer"
                                  >
                                    Hapus &amp; Ganti Foto
                                  </button>
                                </div>
                              ) : (
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setTukangPhotoDraft(
                                        '/src/assets/images/portfolio_villa_after_renovation_1797175847318.jpg'
                                      )
                                    }
                                    className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
                                  >
                                    <Camera className="h-4 w-4 text-slate-700" />
                                    <span>Ambil Foto Lokasi</span>
                                  </button>
                                  <label className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-[11px] font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer">
                                    <ImageIcon className="h-4 w-4 text-slate-700" />
                                    <span>Unggah Galeri</span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      className="hidden"
                                      onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                          setTukangPhotoDraft(URL.createObjectURL(file));
                                        }
                                      }}
                                    />
                                  </label>
                                </div>
                              )}
                            </div>

                            {/* Catatan Progres, Kendala & Material */}
                            <div className="space-y-2">
                              <p className="text-xs font-bold text-slate-900">
                                3. Catatan Progres &amp; Kebutuhan Material
                              </p>
                              <textarea
                                rows={2}
                                placeholder="Contoh: Pemasangan batu paras sisi utara selesai 70%, butuh tambahan 5 sak semen."
                                value={tukangReportInput}
                                onChange={(e) => setTukangReportInput(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                              />
                              <input
                                type="text"
                                placeholder="Kebutuhan material / kendala cuaca (opsional)"
                                value={tukangMaterialDraft}
                                onChange={(e) => setTukangMaterialDraft(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                              />
                            </div>

                            {tukangFormError && (
                              <p className="rounded-lg bg-red-50 px-3 py-2 text-[11px] font-semibold text-red-700">
                                {tukangFormError}
                              </p>
                            )}

                            {tukangSubmitSuccess && (
                              <p className="rounded-lg bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">
                                {tukangSubmitSuccess}
                              </p>
                            )}

                            <button
                              type="button"
                              onClick={() => handleTukangSubmitDailyReport(activeJob)}
                              className="w-full min-h-[42px] rounded-xl bg-amber-500 text-xs font-bold text-slate-900 hover:bg-amber-400 cursor-pointer"
                            >
                              Kirim Status &amp; Foto Laporan ke Admin
                            </button>
                          </div>
                        )}

                        {/* Riwayat Laporan Harian */}
                        {activeJob.progressReports.length > 0 && (
                          <div className="space-y-2">
                            <p className="text-xs font-bold text-slate-900">
                              Riwayat Laporan Harian ({activeJob.progressReports.length})
                            </p>
                            {activeJob.progressReports.map((rep) => (
                              <div
                                key={rep.id}
                                className="flex gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 text-[11px]"
                              >
                                <img
                                  src={rep.photoUrl}
                                  alt={`Laporan ${rep.timestamp}`}
                                  referrerPolicy="no-referrer"
                                  className="h-14 w-16 shrink-0 rounded-lg object-cover"
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-900">
                                    {TUKANG_WORK_STAGE_META[rep.stage].label} ·{' '}
                                    <span className="tabular-nums">{rep.progressPercent}%</span>
                                  </p>
                                  <p className="text-slate-600">{rep.note}</p>
                                  <p className="text-[10px] text-slate-400">{rep.timestamp}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* ---- TukangHomeScreen ---- */
                      <div className="p-4 space-y-4">
                        <div className="rounded-2xl bg-slate-900 p-3.5 text-white space-y-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={MANDOR_AVATAR_IMG}
                              alt="Mandor Bali Konstruksi"
                              referrerPolicy="no-referrer"
                              className="h-11 w-11 rounded-xl object-cover bg-slate-700 shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold text-amber-400">
                                Mitra Mandor &amp; Tukang Bali
                              </p>
                              <p className="truncate text-sm font-bold">Daftar Tugas Lapangan</p>
                              <p className="text-[11px] text-slate-300">
                                Rincian kerja lapangan tanpa harga/margin pemilik
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-800 p-1">
                            <button
                              type="button"
                              onClick={() => setTukangTabFilter('active')}
                              className={`rounded-lg py-1.5 text-[11px] font-bold cursor-pointer ${
                                tukangTabFilter === 'active'
                                  ? 'bg-amber-500 text-slate-900'
                                  : 'text-slate-300'
                              }`}
                            >
                              Aktif ({assignedJobs.filter((j) => j.status !== 'completed' && j.status !== 'cancelled').length})
                            </button>
                            <button
                              type="button"
                              onClick={() => setTukangTabFilter('completed')}
                              className={`rounded-lg py-1.5 text-[11px] font-bold cursor-pointer ${
                                tukangTabFilter === 'completed'
                                  ? 'bg-amber-500 text-slate-900'
                                  : 'text-slate-300'
                              }`}
                            >
                              Selesai ({assignedJobs.filter((j) => j.status === 'completed').length})
                            </button>
                          </div>
                        </div>

                        {tukangNotifiedOrderIds.length > 0 && (
                          <div className="flex items-start justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-[11px] text-slate-900">
                            <div className="flex items-start gap-2">
                              <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                              <div>
                                <p className="font-bold">Penugasan Baru dari Admin Pusat</p>
                                <p className="text-slate-700">
                                  {tukangNotifiedOrderIds.length} proyek baru siap dikerjakan. Ketuk
                                  tugas untuk kirim foto progres.
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => setTukangNotifiedOrderIds([])}
                              className="text-slate-500 hover:text-slate-900 cursor-pointer"
                              aria-label="Tutup notifikasi tugas"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}

                        {visibleJobs.length === 0 ? (
                          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-2">
                            <Inbox className="mx-auto h-7 w-7 text-slate-400" />
                            <p className="text-xs font-bold text-slate-900">
                              Belum Ada Tugas pada Tab Ini
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Tugaskan Mandor dari Dashboard Admin di sebelah kanan (proyek berstatus
                              DP Lunas) atau periksa tab lain.
                            </p>
                          </div>
                        ) : (
                          visibleJobs.map((job) => {
                            const mandor = tukangPartners.find(
                              (t) => t.id === job.assignedTukangId
                            );
                            const teamMembers = tukangPartners.filter((t) =>
                              job.assignedMemberIds.includes(t.id)
                            );
                            return (
                              <div
                                key={job.id}
                                className="rounded-2xl border border-slate-200 bg-white p-3.5 space-y-2.5"
                              >
                                <div className="flex items-center justify-between text-[11px]">
                                  <span className="font-mono font-semibold text-slate-900">
                                    {job.orderCode}
                                  </span>
                                  <span className="font-semibold text-amber-700">
                                    {TUKANG_WORK_STAGE_META[job.workStage].label}
                                  </span>
                                </div>
                                <p className="text-xs font-bold text-slate-900">{job.serviceName}</p>
                                <div className="text-[11px] text-slate-600 space-y-0.5">
                                  <p>
                                    Jadwal Mulai:{' '}
                                    <span className="font-semibold text-slate-900">
                                      {job.startDate}
                                    </span>
                                  </p>
                                  <p>
                                    Mandor:{' '}
                                    <span className="font-semibold text-slate-900">
                                      {mandor?.name}
                                    </span>
                                    {teamMembers.length > 0
                                      ? ` + ${teamMembers.length} anggota`
                                      : ''}
                                  </p>
                                  <p>{job.addressDetail}</p>
                                  <p className="text-slate-500">
                                    • {job.workScopeChecklist[0]}
                                  </p>
                                </div>

                                <div>
                                  <div className="flex justify-between text-[11px] font-semibold text-slate-700 mb-1">
                                    <span>Progres Lapangan</span>
                                    <span className="tabular-nums">{job.progressPercent}%</span>
                                  </div>
                                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                                    <div
                                      className="h-full bg-amber-500 transition-all"
                                      style={{ width: `${job.progressPercent}%` }}
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2 pt-1">
                                  <a
                                    href={`https://www.google.com/maps/dir/?api=1&destination=${job.latitude},${job.longitude}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 text-[11px] font-semibold text-slate-900"
                                  >
                                    <Navigation className="h-3.5 w-3.5 text-amber-600" />
                                    <span>Google Maps</span>
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenTukangJob(job)}
                                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl bg-slate-900 text-[11px] font-semibold text-white cursor-pointer"
                                  >
                                    <Camera className="h-3.5 w-3.5 text-amber-400" />
                                    <span>Update &amp; Foto</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Admin Dispatch & RAB Control Panel (Pemilik Aplikasi) */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          {/* Admin Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-900 px-6 py-4 text-white">
            <div className="flex items-center gap-3">
              <img
                src={ADMIN_AVATAR_IMG}
                alt="Admin dan Arsitek Utama Bali Konstruksi"
                referrerPolicy="no-referrer"
                className="h-10 w-10 rounded-xl object-cover bg-slate-700 shrink-0"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold text-amber-400">
                    Dashboard Admin Pusat · Pemilik Aplikasi
                  </p>
                  <a
                    href={buildAdminWhatsAppUrl(
                      'Om Swastiastu Admin Bali Konstruksi, saya ingin menghubungi Contact Person resmi.'
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white hover:bg-emerald-500"
                  >
                    <Phone className="h-2.5 w-2.5" />
                    <span>CP: {ADMIN_WA_DISPLAY}</span>
                  </a>
                </div>
                <h3 className="text-base font-bold">
                  Verifikasi Order, Penyusunan RAB &amp; Distribusi Tukang
                </h3>
              </div>
            </div>

            {adminConsoleTab === 'dispatch' && (
              <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-800 p-1">
                {(
                  [
                    ['all', 'Semua'],
                    ['action_needed', 'Perlu Aksi'],
                    ['active', 'Berjalan'],
                    ['cancelled', 'Dibatalkan'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setAdminStatusFilter(key)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                      adminStatusFilter === key
                        ? 'bg-amber-500 text-slate-900 font-semibold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {simNetworkError && (
            <div className="flex items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-6 py-3 text-xs text-red-900">
              <span className="font-medium">{simNetworkError}</span>
              <button
                type="button"
                onClick={handleRetryNetwork}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-red-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Coba Lagi</span>
              </button>
            </div>
          )}

          {/* Admin Console 4-Tab Operational Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-100 px-6 py-2.5">
            {(
              [
                ['dispatch', 'Antrean & Dispatch', ClipboardList],
                ['tukang', `Manajemen Tukang (${tukangPartners.length})`, Users],
                ['finance', 'Keuangan & Margin', TrendingUp],
                ['catalog', `Katalog & Klaim (${warrantyClaims.length})`, Sliders],
              ] as const
            ).map(([tabId, label, IconComp]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setAdminConsoleTab(tabId)}
                className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold cursor-pointer transition-colors ${
                  adminConsoleTab === tabId
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <IconComp className="h-3.5 w-3.5 text-amber-500" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* Real-Time KPI Summary Strip */}
          <div className="grid grid-cols-2 gap-3 border-b border-slate-200 bg-slate-50/70 px-6 py-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3">
              <p className="text-[11px] font-medium text-slate-500">Pesanan Baru</p>
              <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                {adminKpiStats.pesananBaru}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3">
              <p className="text-[11px] font-medium text-slate-500">Sedang Survei / RAB</p>
              <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                {adminKpiStats.sedangSurvei}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3">
              <p className="text-[11px] font-medium text-slate-500">Sedang Dikerjakan</p>
              <p className="mt-1 text-xl font-bold text-slate-900 tabular-nums">
                {adminKpiStats.sedangDikerjakan}
              </p>
            </div>
            <div className="rounded-xl border border-[#E7E1D5] bg-[#F6F3EC] px-3.5 py-3">
              <p className="text-[11px] font-medium text-slate-700">Total Omzet</p>
              <p className="mt-1 text-base font-bold text-slate-900 tabular-nums truncate">
                {formatIDR(adminKpiStats.totalOmzet)}
              </p>
            </div>
          </div>

          {/* Instant Real-Time Incoming Order Notification Banner */}
          {realtimeOrderAlert && (
            <div className="flex items-center justify-between gap-3 border-b border-amber-200 bg-amber-50 px-6 py-3 text-xs text-slate-900">
              <div className="flex items-center gap-2.5 min-w-0">
                <BellRing className="h-4 w-4 shrink-0 text-amber-700" />
                <p className="truncate">
                  <span className="font-bold">Pesanan Masuk Baru:</span>{' '}
                  <span className="font-mono font-semibold">{realtimeOrderAlert.orderCode}</span> ·{' '}
                  {realtimeOrderAlert.customerName} ({realtimeOrderAlert.regency}) —{' '}
                  {realtimeOrderAlert.serviceName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRealtimeOrderAlert(null)}
                className="shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-amber-100 cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}

          {/* ADMIN TAB 2: MANAJEMEN TUKANG */}
          {adminConsoleTab === 'tukang' && (
            <div className="p-6 space-y-6">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <p className="text-sm font-bold text-slate-900">
                  Registrasi &amp; Verifikasi Mitra Tukang / Mandor Baru
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <input
                    type="text"
                    placeholder="Nama Lengkap Tukang / Mandor..."
                    value={newTukangName}
                    onChange={(e) => setNewTukangName(e.target.value)}
                    className="sm:col-span-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <select
                    value={newTukangRole}
                    onChange={(e) => setNewTukangRole(e.target.value as TukangRoleCategory)}
                    className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                  >
                    <option value="Mandor">Mandor</option>
                    <option value="Tukang Batu">Tukang Batu</option>
                    <option value="Tukang Kayu">Tukang Kayu</option>
                    <option value="Tukang Besi/Las">Tukang Besi/Las</option>
                    <option value="Tukang Listrik">Tukang Listrik</option>
                    <option value="Kenek">Kenek</option>
                  </select>
                  <select
                    value={newTukangRegency}
                    onChange={(e) => setNewTukangRegency(e.target.value as BaliRegency)}
                    className="sm:col-span-3 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                  >
                    {BALI_REGENCIES.map((r) => (
                      <option key={r.name} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Rate/hari"
                    value={newTukangRate}
                    onChange={(e) => setNewTukangRate(e.target.value)}
                    className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs tabular-nums"
                  />
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    placeholder="Keahlian spesifik (contoh: Ukiran Batu Paras & Kanopi)..."
                    value={newTukangSpecialty}
                    onChange={(e) => setNewTukangSpecialty(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAdminAddTukang}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 text-amber-400" />
                    <span>Verifikasi &amp; Tambah Mitra</span>
                  </button>
                </div>
                {adminTukangFeedback && (
                  <p className="text-xs font-semibold text-emerald-700">{adminTukangFeedback}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {tukangPartners.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{t.name}</p>
                      <p className="text-[11px] text-slate-600">
                        {t.roleCategory} · {t.regency} · ★ {t.rating}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">{t.specialty}</p>
                      <p className="mt-1 font-mono text-[11px] font-semibold text-slate-900 tabular-nums">
                        {formatIDR(t.dailyRate)} / hari · {t.jobsDone} proyek
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleTukangAvailability(t.id)}
                      className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                        t.available
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {t.available ? 'Available' : 'Sedang Proyek'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADMIN TAB 3: KEUANGAN & MARGIN KHUSUS PEMILIK */}
          {adminConsoleTab === 'finance' && (() => {
            const rabOrders = orders.filter((o) => o.rabItems.length > 0);
            const totalRevenue = rabOrders.reduce(
              (sum, o) => sum + o.rabItems.reduce((s, i) => s + i.quantity * i.unitPrice, 0),
              0
            );
            const totalInternalCost = rabOrders.reduce((sum, o) => sum + o.internalCostIdr, 0);
            const totalMargin = totalRevenue - totalInternalCost;
            const marginPct =
              totalRevenue > 0 ? ((totalMargin / totalRevenue) * 100).toFixed(1) : '0.0';

            return (
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] text-slate-500">Total Nilai RAB Customer</p>
                    <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                      {formatIDR(totalRevenue)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="text-[11px] text-slate-500">Modal Material + Upah Tukang</p>
                    <p className="mt-1 text-lg font-bold text-slate-700 tabular-nums">
                      {formatIDR(totalInternalCost)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-[11px] font-semibold text-emerald-800">
                      Estimasi Laba Bersih ({marginPct}%)
                    </p>
                    <p className="mt-1 text-lg font-bold text-emerald-900 tabular-nums">
                      {formatIDR(totalMargin)}
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2.5 font-medium">Proyek</th>
                        <th className="px-3 py-2.5 text-right font-medium">Harga RAB</th>
                        <th className="px-3 py-2.5 text-right font-medium">Modal Internal</th>
                        <th className="px-3 py-2.5 text-right font-medium">Laba Bersih</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rabOrders.map((ord) => {
                        const rev = ord.rabItems.reduce(
                          (s, i) => s + i.quantity * i.unitPrice,
                          0
                        );
                        const profit = rev - ord.internalCostIdr;
                        return (
                          <tr key={ord.id}>
                            <td className="px-3 py-2.5">
                              <p className="font-mono font-bold text-slate-900">{ord.orderCode}</p>
                              <p className="text-[11px] text-slate-600">{ord.serviceName}</p>
                            </td>
                            <td className="px-3 py-2.5 text-right tabular-nums font-semibold text-slate-900">
                              {formatIDR(rev)}
                            </td>
                            <td className="px-3 py-2.5 text-right tabular-nums text-slate-600">
                              {formatIDR(ord.internalCostIdr)}
                            </td>
                            <td className="px-3 py-2.5 text-right tabular-nums font-bold text-emerald-700">
                              {formatIDR(profit)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5">
                  <p className="text-xs font-bold text-slate-900">
                    Pencairan Upah Tukang / Mandor Mitra
                  </p>
                  {tukangPayouts.map((pay) => (
                    <div
                      key={pay.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-900">
                          {pay.tukangName} · {pay.orderCode}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {pay.projectTitle} ({pay.payoutType})
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-slate-900 tabular-nums">
                          {formatIDR(pay.amountIdr)}
                        </span>
                        {pay.status === 'pending' ? (
                          <button
                            type="button"
                            onClick={() => handleAdminMarkPayoutTransferred(pay.id)}
                            className="rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-slate-900 hover:bg-amber-400 cursor-pointer"
                          >
                            Transfer Sekarang
                          </button>
                        ) : (
                          <span className="text-[11px] font-bold text-emerald-700">
                            Sudah Cair
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* ADMIN TAB 4: KELOLA KATALOG & KLAIM GARANSI */}
          {adminConsoleTab === 'catalog' && (
            <div className="p-6 space-y-6">
              <div className="space-y-2.5">
                <p className="text-sm font-bold text-slate-900">
                  Antrean Klaim Garansi Pelanggan ({warrantyClaims.length})
                </p>
                {warrantyClaims.map((clm) => (
                  <div
                    key={clm.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-mono font-bold text-slate-900">
                        {clm.claimCode} · {clm.orderCode} ({clm.customerName})
                      </p>
                      <p className="mt-0.5 text-slate-700">{clm.issueSummary}</p>
                      <p className="text-[10px] text-slate-400">{clm.createdAt}</p>
                    </div>
                    {clm.status === 'pending_admin' ? (
                      <button
                        type="button"
                        onClick={() => handleAdminScheduleWarrantyRepair(clm.id)}
                        className="rounded-lg bg-slate-900 px-3 py-2 text-[11px] font-bold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        Jadwalkan Perbaikan Garansi Gratis
                      </button>
                    ) : (
                      <span className="text-[11px] font-bold text-emerald-700">
                        Teknisi Garansi Dijadwalkan
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 border-t border-slate-200 pt-5">
                <p className="text-sm font-bold text-slate-900">
                  Kelola Harga Referensi Katalog Layanan (Sync ke Aplikasi Customer)
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {servicesCatalog.slice(0, 6).map((srv) => (
                    <div
                      key={srv.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-2"
                    >
                      <p className="font-bold text-slate-900 truncate">{srv.name}</p>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">
                            Harga Min ({srv.unit})
                          </label>
                          <input
                            type="number"
                            value={srv.priceMin}
                            onChange={(e) =>
                              handleAdminUpdateServicePrice(
                                srv.id,
                                Number(e.target.value),
                                srv.priceMax
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs tabular-nums"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-0.5">
                            Harga Max ({srv.unit})
                          </label>
                          <input
                            type="number"
                            value={srv.priceMax}
                            onChange={(e) =>
                              handleAdminUpdateServicePrice(
                                srv.id,
                                srv.priceMin,
                                Number(e.target.value)
                              )
                            }
                            className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs tabular-nums"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ADMIN TAB 1: ANTREAN & DISPATCH */}
          {adminConsoleTab === 'dispatch' && (
          <>
          {/* Incoming Order Selector Table */}
          <div className="border-b border-slate-200 px-6 py-4">
            <p className="mb-2.5 text-xs font-semibold text-slate-500">
              Antrean Pesanan Masuk Real-Time ({filteredAdminOrders.length})
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3 font-medium">Kode</th>
                    <th className="py-2 pr-3 font-medium">Customer &amp; Layanan</th>
                    <th className="py-2 pr-3 font-medium">Wilayah Bali</th>
                    <th className="py-2 text-right font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAdminOrders.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 text-center">
                        <div className="inline-flex flex-col items-center gap-2 text-xs text-slate-500">
                          <Inbox className="h-6 w-6 text-slate-400" />
                          <p className="font-semibold text-slate-700">
                            Belum ada pesanan di filter &ldquo;{adminStatusFilter}&rdquo;.
                          </p>
                          <button
                            type="button"
                            onClick={() => setAdminStatusFilter('all')}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Tampilkan Semua Pesanan</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredAdminOrders.map((ord) => {
                      const isSelected = ord.id === selectedOrder?.id;
                      return (
                        <tr
                          key={ord.id}
                          onClick={() => setSelectedOrderId(ord.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? 'bg-[#F6F3EC]' : 'hover:bg-slate-50'
                          }`}
                        >
                          <td className="py-2.5 pr-3 font-mono font-semibold text-slate-900 whitespace-nowrap">
                            {ord.orderCode}
                          </td>
                          <td className="py-2.5 pr-3">
                            <span className="font-semibold text-slate-900">{ord.customerName}</span>
                            <span className="mx-1.5 text-slate-400">·</span>
                            <span className="text-slate-600">{ord.serviceName}</span>
                          </td>
                          <td className="py-2.5 pr-3 text-slate-700 whitespace-nowrap">
                            {ord.district}, {ord.regency}
                          </td>
                          <td
                            className={`py-2.5 text-right font-semibold whitespace-nowrap ${
                              ord.status === 'cancelled' ? 'text-red-700' : 'text-amber-700'
                            }`}
                          >
                            {ORDER_STATUS_INFO[ord.status].label}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Order Workbench */}
          {selectedOrder ? (
            <div className="p-6 space-y-6">
              {selectedOrder.status === 'cancelled' && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-900">
                  <span className="font-bold">Pesanan Dibatalkan:</span>{' '}
                  {selectedOrder.cancelledReason ?? 'Pesanan telah dibatalkan oleh Customer.'}
                </div>
              )}
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-900">
                      {selectedOrder.orderCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {selectedOrder.addressDetail} ({selectedOrder.district},{' '}
                      {selectedOrder.regency})
                    </span>
                  </div>
                  <h4 className="mt-1 text-lg font-bold text-slate-900">
                    {selectedOrder.serviceName} — {selectedOrder.areaM2} m2
                  </h4>
                  <p className="mt-1 text-xs text-slate-600">{selectedOrder.notes}</p>
                </div>

                {/* Action Button Based on Workflow Step */}
                {selectedOrder.status === 'pending_review' && (
                  <button
                    type="button"
                    onClick={() => handleAdminScheduleSurvey(selectedOrder.id)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-4 text-xs font-bold text-slate-900 hover:bg-amber-400 cursor-pointer shrink-0"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Verifikasi &amp; Jadwalkan Survei</span>
                  </button>
                )}
              </div>

              {/* Site Inspection Panel: Photos + Google Maps Coordinates + Customer WhatsApp */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 md:grid-cols-12">
                <div className="md:col-span-5">
                  <p className="mb-2 text-[11px] font-semibold text-slate-600">
                    Foto Kondisi Lapangan ({selectedOrder.photoUrls.length})
                  </p>
                  <div className="flex items-center gap-2 overflow-x-auto">
                    {selectedOrder.photoUrls.map((photo, idx) => (
                      <img
                        key={`${selectedOrder.id}-photo-${idx}`}
                        src={photo}
                        alt={`Foto kondisi lapangan ${selectedOrder.orderCode}`}
                        referrerPolicy="no-referrer"
                        className="h-20 w-28 shrink-0 rounded-lg border border-slate-200 object-cover bg-slate-200"
                      />
                    ))}
                  </div>
                </div>

                <div className="md:col-span-7 flex flex-col justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                    <div>
                      <p className="text-[11px] text-slate-500">Titik Koordinat Proyek</p>
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {selectedOrder.latitude.toFixed(5)}, {selectedOrder.longitude.toFixed(5)}
                      </p>
                    </div>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${selectedOrder.latitude},${selectedOrder.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-900 hover:bg-slate-100"
                    >
                      <Navigation className="h-3.5 w-3.5 text-amber-600" />
                      <span>Buka Navigasi Maps</span>
                      <ExternalLink className="h-3 w-3 text-slate-400" />
                    </a>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] text-slate-500">WhatsApp Customer</p>
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {selectedOrder.customerName} · {selectedOrder.customerPhone}
                      </p>
                    </div>
                    <a
                      href={`https://wa.me/${selectedOrder.customerPhone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                        `Om Swastiastu ${selectedOrder.customerName}, kami dari Admin Bali Konstruksi terkait pesanan ${selectedOrder.orderCode}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-amber-400" />
                      <span>Chat WA Customer</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* RAB Builder Section */}
              <div className="border-t border-slate-200 pt-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h5 className="text-sm font-bold text-slate-900">
                      Penawaran Harga Resmi &amp; RAB (order_rab)
                    </h5>
                    <p className="text-xs text-slate-500">
                      Input rincian jasa, material, dan durasi pengerjaan sebelum dikirim ke Customer.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
                      <span>Durasi:</span>
                      <input
                        type="number"
                        min={1}
                        max={365}
                        value={selectedOrder.estimatedDurationDays}
                        onChange={(e) =>
                          handleAdminUpdateDuration(selectedOrder.id, Number(e.target.value))
                        }
                        className="w-12 bg-transparent font-bold text-slate-900 tabular-nums focus:outline-none"
                      />
                      <span>hari</span>
                    </label>

                    {(selectedOrder.status === 'pending_review' ||
                      selectedOrder.status === 'survey_scheduled') &&
                      selectedOrder.rabItems.length === 0 && (
                        <button
                          type="button"
                          onClick={() => handleAdminAddPresetRab(selectedOrder.id)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                        >
                          Isi Template RAB Otomatis
                        </button>
                      )}
                  </div>
                </div>

                {selectedOrder.rabItems.length > 0 ? (
                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                        <tr>
                          <th className="px-3 py-2.5 font-medium">Item Pekerjaan / Material</th>
                          <th className="px-3 py-2.5 font-medium">Kategori</th>
                          <th className="px-3 py-2.5 text-right font-medium">Vol</th>
                          <th className="px-3 py-2.5 text-right font-medium">Harga Satuan</th>
                          <th className="px-3 py-2.5 text-right font-medium">Subtotal</th>
                          <th className="px-2 py-2.5 w-8"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {selectedOrder.rabItems.map((item) => (
                          <tr key={item.id}>
                            <td className="px-3 py-2.5 font-medium text-slate-900">
                              {item.itemName}
                            </td>
                            <td className="px-3 py-2.5 text-slate-600">{item.category}</td>
                            <td className="px-3 py-2.5 text-right tabular-nums text-slate-700">
                              {item.quantity} {item.unit}
                            </td>
                            <td className="px-3 py-2.5 text-right tabular-nums text-slate-700">
                              {formatIDR(item.unitPrice)}
                            </td>
                            <td className="px-3 py-2.5 text-right font-semibold tabular-nums text-slate-900">
                              {formatIDR(item.quantity * item.unitPrice)}
                            </td>
                            <td className="px-2 py-2.5 text-right">
                              {(selectedOrder.status === 'pending_review' ||
                                selectedOrder.status === 'survey_scheduled') && (
                                <button
                                  type="button"
                                  aria-label="Hapus item RAB"
                                  onClick={() =>
                                    handleAdminRemoveRabItem(selectedOrder.id, item.id)
                                  }
                                  className="text-slate-400 hover:text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="border-t border-slate-200 bg-[#F6F3EC]">
                        <tr>
                          <td colSpan={4} className="px-3 py-2.5 font-bold text-slate-900">
                            Total Estimasi RAB · Durasi {selectedOrder.estimatedDurationDays} Hari
                            (DP 30%: {formatIDR(selectedDpAmount)})
                          </td>
                          <td className="px-3 py-2.5 text-right font-bold tabular-nums text-slate-900">
                            {formatIDR(selectedRabTotal)}
                          </td>
                          <td />
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-xs text-slate-500">
                    Belum ada item RAB. Tambahkan item di bawah atau gunakan template RAB otomatis.
                  </div>
                )}

                {/* Add RAB Line Item Form */}
                {(selectedOrder.status === 'pending_review' ||
                  selectedOrder.status === 'survey_scheduled') && (
                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-12">
                    <input
                      type="text"
                      placeholder="Nama material / upah tukang..."
                      value={newRabName}
                      onChange={(e) => setNewRabName(e.target.value)}
                      className="sm:col-span-4 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    />
                    <select
                      value={newRabCat}
                      onChange={(e) => setNewRabCat(e.target.value as RabCategory)}
                      className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2 py-2 text-xs"
                    >
                      <option value="material">Material</option>
                      <option value="upah_tukang">Upah</option>
                      <option value="operasional">Operasional</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Vol"
                      value={newRabQty}
                      onChange={(e) => setNewRabQty(e.target.value)}
                      className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs tabular-nums"
                    />
                    <input
                      type="number"
                      placeholder="Harga"
                      value={newRabPrice}
                      onChange={(e) => setNewRabPrice(e.target.value)}
                      className="sm:col-span-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => handleAdminAddRabItem(selectedOrder.id)}
                      className="sm:col-span-2 inline-flex min-h-[36px] items-center justify-center gap-1 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Tambah</span>
                    </button>
                  </div>
                )}

                {/* Send RAB CTA */}
                {selectedOrder.status === 'survey_scheduled' &&
                  selectedOrder.rabItems.length > 0 && (
                    <div className="mt-4 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleAdminSendRab(selectedOrder.id)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-500 px-5 text-xs font-bold text-slate-900 hover:bg-amber-400 cursor-pointer"
                      >
                        <Send className="h-4 w-4" />
                        <span>Kirim Penawaran RAB ke Customer</span>
                      </button>
                    </div>
                  )}

                {selectedOrder.status === 'rab_sent' && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-slate-800">
                    RAB sudah dikirim ke Customer. Silakan buka tab{' '}
                    <span className="font-semibold">Aplikasi Customer → Proyek → Live Tracking</span>{' '}
                    untuk memilih skema Termin 30/40/30 atau Lunas 100% dan melakukan pembayaran.
                  </div>
                )}

                {/* Verifikasi Pembayaran Transfer Manual & Ringkasan Termin */}
                {selectedOrder.installments.length > 0 && (
                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                    <p className="text-xs font-bold text-slate-900">
                      Status Pembayaran Bertahap ({selectedOrder.installments.length} Tagihan)
                    </p>
                    <div className="space-y-2">
                      {selectedOrder.installments.map((inst) => (
                        <div
                          key={inst.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                        >
                          <div>
                            <p className="font-semibold text-slate-900">{inst.label}</p>
                            <p className="font-mono text-[11px] text-slate-500">
                              {inst.receiptNo ?? inst.invoiceNo}
                              {inst.method ? ` · ${inst.method}` : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <span className="font-bold text-slate-900 tabular-nums">
                              {formatIDR(inst.amountIdr)}
                            </span>
                            {inst.status === 'pending_verification' ? (
                              <button
                                type="button"
                                onClick={() =>
                                  handleAdminVerifyManualPayment(selectedOrder.id, inst.id)
                                }
                                className="rounded-lg bg-amber-500 px-3 py-1.5 text-[11px] font-bold text-slate-900 hover:bg-amber-400 cursor-pointer"
                              >
                                Verifikasi Bukti Transfer
                              </button>
                            ) : (
                              <span
                                className={`text-[11px] font-semibold ${
                                  inst.status === 'paid' ? 'text-emerald-700' : 'text-slate-500'
                                }`}
                              >
                                {inst.status === 'paid' ? 'Lunas' : 'Belum Bayar'}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Tukang Dispatch System Section */}
              {(selectedOrder.status === 'dp_paid' ||
                selectedOrder.status === 'in_progress' ||
                selectedOrder.status === 'completed') && (
                <div className="border-t border-slate-200 pt-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h5 className="text-sm font-bold text-slate-900">
                        Sistem Distribusi Tugas ke Tukang (Dispatch System)
                      </h5>
                      <p className="text-xs text-slate-500">
                        Pilih 1 Kepala Tukang/Mandor &amp; anggota tim untuk dikirim notifikasi tugas otomatis.
                      </p>
                    </div>
                  </div>

                  {selectedOrder.status === 'dp_paid' ? (
                    <div className="space-y-4">
                      {/* Specialty Filter Bar */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        {(
                          [
                            'Semua',
                            'Mandor',
                            'Tukang Batu',
                            'Tukang Kayu',
                            'Tukang Besi/Las',
                            'Tukang Listrik',
                            'Kenek',
                          ] as const
                        ).map((roleCat) => (
                          <button
                            key={roleCat}
                            type="button"
                            onClick={() => setDispatchFilter(roleCat)}
                            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer ${
                              dispatchFilter === roleCat
                                ? 'bg-slate-900 text-white'
                                : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {roleCat}
                          </button>
                        ))}
                      </div>

                      {/* Partner Database Roster: Select 1 Lead + Multi-select Team Members */}
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {filteredTukangPartners.map((t) => {
                          const isLead = selectedTukangToAssign === t.id;
                          const isMember = dispatchMemberIds.includes(t.id) && !isLead;
                          return (
                            <div
                              key={t.id}
                              className={`flex flex-col justify-between gap-2.5 rounded-xl border p-3 text-xs ${
                                isLead
                                  ? 'border-slate-900 bg-[#F6F3EC]'
                                  : isMember
                                    ? 'border-amber-400 bg-amber-50/40'
                                    : 'border-slate-200 bg-white'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <p className="font-bold text-slate-900">{t.name}</p>
                                  <p className="text-[11px] text-slate-600">
                                    {t.roleCategory} · {t.regency} · ★ {t.rating}
                                  </p>
                                </div>
                                <span
                                  className={`text-[11px] font-semibold whitespace-nowrap ${
                                    t.available ? 'text-emerald-700' : 'text-amber-700'
                                  }`}
                                >
                                  {t.available ? 'Available' : 'Sedang Proyek'}
                                </span>
                              </div>

                              <div className="flex items-center gap-2 pt-1">
                                <button
                                  type="button"
                                  disabled={!t.available}
                                  onClick={() => {
                                    setSelectedTukangToAssign(t.id);
                                    setDispatchMemberIds((prev) =>
                                      prev.filter((id) => id !== t.id)
                                    );
                                  }}
                                  className={`flex-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                    isLead
                                      ? 'bg-slate-900 text-white'
                                      : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                                  }`}
                                >
                                  {isLead ? 'Kepala Mandor Terpilih' : 'Jadikan Mandor'}
                                </button>
                                <button
                                  type="button"
                                  disabled={!t.available || isLead}
                                  onClick={() => handleToggleDispatchMember(t.id)}
                                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                                    isMember
                                      ? 'bg-amber-500 text-slate-900'
                                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                  }`}
                                >
                                  {isMember && <Check className="h-3 w-3" />}
                                  <span>{isMember ? 'Anggota Tim' : '+ Anggota'}</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Dispatch Instruction & CTA */}
                      <div className="space-y-2.5">
                        <input
                          type="text"
                          value={dispatchInstruction}
                          onChange={(e) => setDispatchInstruction(e.target.value)}
                          placeholder="Instruksi khusus untuk Mandor & tim lapangan..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"
                        />
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <p className="text-xs text-slate-600">
                            Mandor:{' '}
                            <span className="font-semibold text-slate-900">
                              {
                                tukangPartners.find((t) => t.id === selectedTukangToAssign)
                                  ?.name
                              }
                            </span>{' '}
                            · Anggota:{' '}
                            <span className="font-semibold text-slate-900 tabular-nums">
                              {dispatchMemberIds.filter((id) => id !== selectedTukangToAssign).length}{' '}
                              orang
                            </span>
                          </p>
                          <button
                            type="button"
                            onClick={() => handleAdminAssignTukang(selectedOrder.id)}
                            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer shrink-0"
                          >
                            <HardHat className="h-4 w-4 text-amber-400" />
                            <span>Tugaskan Tim &amp; Kirim Notifikasi Tukang</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-xs space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-bold text-slate-900">
                            Kepala Mandor:{' '}
                            {
                              tukangPartners.find(
                                (t) => t.id === selectedOrder.assignedTukangId
                              )?.name
                            }
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-amber-700">
                              {TUKANG_WORK_STAGE_META[selectedOrder.workStage].label}
                            </span>
                            <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                              {selectedOrder.progressPercent}%
                            </span>
                          </div>
                        </div>
                        {selectedOrder.assignedMemberIds.length > 0 && (
                          <p className="text-slate-700">
                            Anggota Tim:{' '}
                            {tukangPartners.filter((t) =>
                              selectedOrder.assignedMemberIds.includes(t.id)
                            )
                              .map((m) => `${m.name} (${m.roleCategory})`)
                              .join(', ')}
                          </p>
                        )}
                        <p className="text-slate-600">{selectedOrder.dailyReportNote}</p>
                      </div>

                      {selectedOrder.progressReports.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5">
                          <p className="text-xs font-bold text-slate-900">
                            Laporan Progres Harian &amp; Foto Lapangan ({selectedOrder.progressReports.length})
                          </p>
                          <div className="space-y-2">
                            {selectedOrder.progressReports.map((rep) => (
                              <div
                                key={rep.id}
                                className="flex items-start gap-3 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs"
                              >
                                <img
                                  src={rep.photoUrl}
                                  alt={`Progres ${selectedOrder.orderCode}`}
                                  referrerPolicy="no-referrer"
                                  className="h-16 w-24 shrink-0 rounded-md object-cover bg-slate-200"
                                />
                                <div className="min-w-0 flex-1 space-y-0.5">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="font-bold text-slate-900">
                                      {TUKANG_WORK_STAGE_META[rep.stage].label} ·{' '}
                                      <span className="tabular-nums">{rep.progressPercent}%</span>
                                    </span>
                                    <span className="text-[11px] text-slate-500">
                                      {rep.timestamp}
                                    </span>
                                  </div>
                                  <p className="text-slate-700">{rep.note}</p>
                                  <p className="text-[11px] text-amber-800">
                                    Material/Kendala: {rep.materialRequest}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      {selectedOrder.warrantyCertificate && (
                        <div className="rounded-xl border border-slate-900 bg-[#F6F3EC] p-4 text-xs space-y-1">
                          <p className="font-bold text-amber-800">
                            Serah Terima Selesai · Sertifikat Garansi {selectedOrder.warrantyCertificate.certificateNo}
                          </p>
                          <p className="text-slate-700">
                            Masa Garansi: {selectedOrder.warrantyCertificate.coverageDays} Hari (
                            {selectedOrder.warrantyCertificate.issuedAt} –{' '}
                            {selectedOrder.warrantyCertificate.validUntil})
                          </p>
                          {selectedOrder.ratingGiven && (
                            <p className="font-semibold text-slate-900">
                              Ulasan Customer ({selectedOrder.ratingGiven}/5 ★): &ldquo;
                              {selectedOrder.reviewComment}&rdquo;
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : null}
          </>
          )}
        </div>
      </div>

      {/* Digital Invoice & Kwitansi Modal */}
      {invoiceModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <p className="text-[11px] font-bold text-amber-700">
                  {invoiceModalData.installment.status === 'paid'
                    ? 'KWITANSI PEMBAYARAN DIGITAL'
                    : 'INVOICE TAGIHAN RESMI'}
                </p>
                <p className="font-mono text-sm font-bold text-slate-900">
                  {invoiceModalData.installment.receiptNo ??
                    invoiceModalData.installment.invoiceNo}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceModalData(null)}
                className="text-slate-400 hover:text-slate-900 cursor-pointer"
                aria-label="Tutup invoice"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-1.5 text-xs text-slate-700">
              <p>
                <span className="text-slate-500">Kode Proyek:</span>{' '}
                <span className="font-mono font-semibold text-slate-900">
                  {invoiceModalData.order.orderCode}
                </span>
              </p>
              <p>
                <span className="text-slate-500">Pelanggan:</span>{' '}
                <span className="font-semibold text-slate-900">
                  {invoiceModalData.order.customerName}
                </span>
              </p>
              <p>
                <span className="text-slate-500">Pekerjaan:</span>{' '}
                {invoiceModalData.order.serviceName}
              </p>
            </div>

            <div className="rounded-xl border border-[#E7E1D5] bg-[#F6F3EC] p-4 space-y-1">
              <p className="text-xs font-bold text-slate-900">
                {invoiceModalData.installment.label}
              </p>
              <p className="text-xl font-bold text-slate-900 tabular-nums">
                {formatIDR(invoiceModalData.installment.amountIdr)}
              </p>
              <p className="text-[11px] font-semibold text-emerald-700">
                Status:{' '}
                {invoiceModalData.installment.status === 'paid'
                  ? `LUNAS (${invoiceModalData.installment.method})`
                  : invoiceModalData.installment.status === 'pending_verification'
                    ? 'Menunggu Verifikasi Admin'
                    : 'Belum Dibayar'}
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  handleDownloadInvoiceHtml(
                    invoiceModalData.order,
                    invoiceModalData.installment
                  )
                }
                className="flex-1 inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-slate-900 text-xs font-bold text-white hover:bg-slate-800 cursor-pointer"
              >
                <Download className="h-4 w-4 text-amber-400" />
                <span>Unduh Dokumen</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QA Audit: Modal Konfirmasi Sebelum Aksi Kritis (Setujui RAB, Batalkan Pesanan, Serah Terima) */}
      {confirmDialog && (() => {
        const targetOrd = orders.find((o) => o.id === confirmDialog.orderId);
        if (!targetOrd) return null;
        const targetRabTotal = targetOrd.rabItems.reduce(
          (sum, it) => sum + it.quantity * it.unitPrice,
          0
        );
        const isCancel = confirmDialog.kind === 'cancel_order';
        const isApproveRab = confirmDialog.kind === 'approve_rab';
        const isHandover = confirmDialog.kind === 'confirm_handover';

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold text-amber-700">
                    Konfirmasi Tindakan Penting · {targetOrd.orderCode}
                  </p>
                  <h4 className="mt-1 text-base font-bold text-slate-900">
                    {isApproveRab
                      ? 'Setujui Penawaran RAB Proyek?'
                      : isCancel
                        ? 'Batalkan Pesanan Ini?'
                        : 'Konfirmasi Pekerjaan Selesai & Terbitkan Garansi?'}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDialog(null);
                    setConfirmFeedback(null);
                  }}
                  className="text-slate-400 hover:text-slate-900 cursor-pointer"
                  aria-label="Tutup dialog konfirmasi"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-700 space-y-1">
                <p className="font-bold text-slate-900">{targetOrd.serviceName}</p>
                <p>
                  Lokasi: {targetOrd.district}, {targetOrd.regency}
                </p>
                {isApproveRab && (
                  <p className="font-bold text-slate-900 tabular-nums">
                    Total RAB: {formatIDR(targetRabTotal)} (DP 30%:{' '}
                    {formatIDR(Math.round(targetRabTotal * 0.3))})
                  </p>
                )}
                {isHandover && (
                  <p>
                    Masa Garansi Dipilih: <span className="font-bold">{warrantyDaysDraft} Hari</span> ·
                    Rating: <span className="font-bold">{handoverRatingDraft}/5 ★</span>
                  </p>
                )}
              </div>

              {isCancel && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alasan Pembatalan (Wajib, minimal 5 karakter)
                  </label>
                  <textarea
                    rows={2}
                    value={cancelReasonDraft}
                    onChange={(e) => {
                      setCancelReasonDraft(e.target.value);
                      setConfirmFeedback(null);
                    }}
                    placeholder="Contoh: Jadwal renovasi ditunda ke bulan depan."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
              )}

              {confirmFeedback && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {confirmFeedback}
                </p>
              )}

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setConfirmDialog(null);
                    setConfirmFeedback(null);
                  }}
                  className="flex-1 min-h-[42px] rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900 hover:bg-slate-50 cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isApproveRab) handleConfirmApproveRab(targetOrd.id);
                    else if (isCancel) handleConfirmCancelOrder(targetOrd.id);
                    else {
                      handleCustomerConfirmHandover(targetOrd.id);
                      setConfirmDialog(null);
                      setConfirmFeedback(null);
                    }
                  }}
                  className={`flex-1 min-h-[42px] rounded-xl text-xs font-bold cursor-pointer ${
                    isCancel
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-amber-500 text-slate-900 hover:bg-amber-400'
                  }`}
                >
                  {isApproveRab
                    ? 'Ya, Setujui RAB'
                    : isCancel
                      ? 'Ya, Batalkan Pesanan'
                      : 'Ya, Selesaikan & Terbitkan Garansi'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
