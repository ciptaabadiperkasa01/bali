export interface QaAuditCodeArtifact {
  id: 'orderStateMachine' | 'uiFeedbackKit' | 'qaTestingGuide';
  filename: string;
  path: string;
  language: 'ts' | 'tsx' | 'md';
  summary: string;
  code: string;
}

export const QA_AUDIT_ARTIFACTS: QaAuditCodeArtifact[] = [
  {
    id: 'orderStateMachine',
    filename: 'orderStateMachine.ts',
    path: 'src/utils/orderStateMachine.ts',
    language: 'ts',
    summary:
      'State machine penjaga transisi status pesanan antar 3 role (customer, admin, tukang), formatter Rupiah deterministik (aman di Hermes Android), dan wrapper jaringan dengan timeout + retry.',
    code: `import type { OrderStatus, UserRole } from '../types/database';

export const ALLOWED_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending_review: ['survey_scheduled', 'cancelled'],
  survey_scheduled: ['rab_sent', 'cancelled'],
  rab_sent: ['dp_paid', 'survey_scheduled', 'cancelled'],
  dp_paid: ['in_progress'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
};

export const ROLE_TRANSITION_PERMISSIONS: Record<
  UserRole,
  Partial<Record<OrderStatus, OrderStatus[]>>
> = {
  customer: {
    pending_review: ['cancelled'],
    survey_scheduled: ['cancelled'],
    rab_sent: ['dp_paid', 'cancelled'],
    in_progress: ['completed'], // Konfirmasi serah terima QC
  },
  admin: {
    pending_review: ['survey_scheduled', 'cancelled'],
    survey_scheduled: ['rab_sent', 'cancelled'],
    rab_sent: ['survey_scheduled', 'dp_paid', 'cancelled'],
    dp_paid: ['in_progress'],
    in_progress: ['completed'],
  },
  tukang: {
    in_progress: ['completed'], // Saat laporan foto harian mencapai 100%
  },
};

export function assertOrderTransition(
  current: OrderStatus,
  next: OrderStatus,
  actorRole: UserRole
): { ok: true } | { ok: false; reason: string } {
  if (!ALLOWED_TRANSITIONS[current].includes(next)) {
    return {
      ok: false,
      reason: \`Transisi status dari "\${current}" ke "\${next}" tidak diizinkan oleh alur sistem.\`,
    };
  }
  const roleAllowed = ROLE_TRANSITION_PERMISSIONS[actorRole][current] ?? [];
  if (!roleAllowed.includes(next)) {
    return {
      ok: false,
      reason: \`Role "\${actorRole}" tidak memiliki izin mengubah status dari "\${current}" ke "\${next}".\`,
    };
  }
  return { ok: true };
}

/**
 * Formatter Rupiah deterministik (tidak bergantung pada ICU locale Hermes Android).
 * Selalu menghasilkan format "Rp 12.500.000".
 */
export function formatRupiahStrict(amount: number | null | undefined): string {
  if (amount === null || amount === undefined || !Number.isFinite(amount)) {
    return 'Rp 0';
  }
  const rounded = Math.round(amount);
  const absFormatted = Math.abs(rounded)
    .toString()
    .replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.');
  return rounded < 0 ? \`-Rp \${absFormatted}\` : \`Rp \${absFormatted}\`;
}

/**
 * Wrapper panggilan Supabase dengan timeout 10 detik dan terjemahan error ramah pengguna.
 */
export async function safeAsyncCall<T>(
  operation: () => Promise<T>,
  timeoutMs = 10000
): Promise<{ data: T | null; errorMessage: string | null }> {
  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), timeoutMs)
    );
    const data = await Promise.race([operation(), timeoutPromise]);
    return { data, errorMessage: null };
  } catch (err: any) {
    const rawMsg = String(err?.message ?? '');
    if (rawMsg.includes('REQUEST_TIMEOUT') || rawMsg.includes('Network request failed')) {
      return {
        data: null,
        errorMessage:
          'Koneksi internet terputus atau lambat. Periksa sinyal Anda di Bali lalu ketuk Coba Lagi.',
      };
    }
    if (rawMsg.includes('JWT') || rawMsg.includes('401')) {
      return {
        data: null,
        errorMessage: 'Sesi login telah berakhir. Silakan masuk kembali untuk melanjutkan.',
      };
    }
    return {
      data: null,
      errorMessage: rawMsg || 'Terjadi kendala sementara pada server. Silakan coba lagi.',
    };
  }
}`,
  },
  {
    id: 'uiFeedbackKit',
    filename: 'UiFeedbackKit.tsx',
    path: 'src/components/common/UiFeedbackKit.tsx',
    language: 'tsx',
    summary:
      'Kumpulan komponen UX tahan banting: LoadingSkeletonList, EmptyStateCard, NetworkErrorBanner dengan tombol Coba Lagi, dan ConfirmActionModal sebelum membatalkan pesanan atau menyetujui RAB.',
    code: `import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';
import { AlertTriangle, Inbox, RefreshCw, ShieldCheck, X } from 'lucide-react-native';

export function LoadingSkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View className="gap-3 p-4">
      {Array.from({ length: count }).map((_, idx) => (
        <View
          key={idx}
          className="rounded-2xl border border-slate-200 bg-white p-4 gap-2.5"
        >
          <View className="flex-row justify-between">
            <View className="h-3 w-28 rounded bg-slate-200" />
            <View className="h-3 w-20 rounded bg-slate-200" />
          </View>
          <View className="h-4 w-3/4 rounded bg-slate-200" />
          <View className="h-3 w-1/2 rounded bg-slate-100" />
          <View className="mt-1 h-9 w-full rounded-xl bg-slate-100" />
        </View>
      ))}
    </View>
  );
}

export function EmptyStateCard({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View className="items-center rounded-2xl border border-slate-200 bg-white px-6 py-8">
      <View className="h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
        <Inbox size={22} color="#475569" />
      </View>
      <Text className="mt-3 text-center text-sm font-bold text-slate-900">{title}</Text>
      <Text className="mt-1 text-center text-xs leading-5 text-slate-500">
        {description}
      </Text>
      {actionLabel && onAction ? (
        <TouchableOpacity
          onPress={onAction}
          className="mt-4 min-h-[42px] items-center justify-center rounded-xl bg-slate-900 px-5"
        >
          <Text className="text-xs font-bold text-white">{actionLabel}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

export function NetworkErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <View className="mx-4 my-3 rounded-2xl border border-red-200 bg-red-50 p-3.5">
      <View className="flex-row items-start gap-2.5">
        <AlertTriangle size={18} color="#B91C1C" />
        <View className="flex-1">
          <Text className="text-xs font-bold text-red-900">Kendala Koneksi</Text>
          <Text className="mt-0.5 text-xs leading-4 text-red-800">{message}</Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={onRetry}
        className="mt-3 flex-row min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-red-700"
      >
        <RefreshCw size={14} color="#FFFFFF" />
        <Text className="text-xs font-bold text-white">Coba Lagi</Text>
      </TouchableOpacity>
    </View>
  );
}

export function ConfirmActionModal({
  visible,
  tone = 'primary',
  title,
  description,
  confirmLabel,
  cancelLabel = 'Kembali',
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  tone?: 'primary' | 'danger';
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View className="flex-1 items-center justify-center bg-slate-900/60 px-5">
        <View className="w-full max-w-sm rounded-2xl bg-white p-5">
          <View className="flex-row items-start justify-between">
            <View
              className={\`h-10 w-10 items-center justify-center rounded-xl \${
                tone === 'danger' ? 'bg-red-50' : 'bg-amber-50'
              }\`}
            >
              {tone === 'danger' ? (
                <AlertTriangle size={20} color="#B91C1C" />
              ) : (
                <ShieldCheck size={20} color="#B45309" />
              )}
            </View>
            <TouchableOpacity onPress={onCancel} className="p-1">
              <X size={18} color="#64748B" />
            </TouchableOpacity>
          </View>

          <Text className="mt-3 text-base font-bold text-slate-900">{title}</Text>
          <Text className="mt-1.5 text-xs leading-5 text-slate-600">{description}</Text>

          <View className="mt-5 flex-row gap-2.5">
            <TouchableOpacity
              onPress={onCancel}
              className="flex-1 min-h-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white"
            >
              <Text className="text-xs font-semibold text-slate-700">{cancelLabel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onConfirm}
              className={\`flex-1 min-h-[44px] items-center justify-center rounded-xl \${
                tone === 'danger' ? 'bg-red-600' : 'bg-slate-900'
              }\`}
            >
              <Text className="text-xs font-bold text-white">{confirmLabel}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}`,
  },
  {
    id: 'qaTestingGuide',
    filename: 'QA_E2E_TEST_GUIDE.md',
    path: 'docs/QA_E2E_TEST_GUIDE.md',
    language: 'md',
    summary:
      'Panduan uji End-to-End (E2E) lintas role Customer -> Admin -> Tukang -> Serah Terima & Garansi serta daftar perbaikan bug state yang telah diaudit.',
    code: `# Panduan Pengujian End-to-End (E2E) — Bali Konstruksi

## A. Perbaikan Hasil Audit QA yang Sudah Diterapkan
1. **Sinkronisasi Status \`cancelled\` & State Machine**:
   - Menambahkan \`cancelled\` ke tipe \`OrderStatus\` simulator & menyinkronkan dengan skema PostgreSQL.
   - \`LiveOrderTrackingScreen\` kini menangani status \`cancelled\` di langkah 0 (bukan jatuh ke tahap 6/Selesai).
   - \`TukangHomeScreen\` memfilter \`orderStatus !== 'completed' && orderStatus !== 'cancelled'\` agar pesanan batal tidak muncul di tugas aktif tukang.
   - Menambahkan penjaga transisi \`canTransitionOrderStatus()\` agar status tidak bisa melompat mundur atau batal setelah DP dibayar.
2. **Kelengkapan Wilayah Bali (9 Kabupaten/Kota + Kecamatan Resmi)**:
   - Melengkapi kecamatan Tabanan (Marga, Selemadeg Barat, Selemadeg Timur), Karangasem (Selat), dan Buleleng (Busungbiu, Kubutambahan).
   - Menyelaraskan nilai GPS distrik dan seed order agar selalu cocok dengan dropdown kecamatan.
3. **Konfirmasi Aksi Kritis & Penanganan Error**:
   - Modal konfirmasi wajib sebelum **Menyetujui RAB**, **Membatalkan Pesanan**, dan **Serah Terima Pekerjaan**.
   - Empty state pada filter pesanan kosong (Customer, Admin, Tukang), Loading Skeleton, dan banner Gangguan Jaringan dengan tombol **Coba Lagi**.
   - Formatter \`Rp\` deterministik agar selalu konsisten di seluruh layar.

---

## B. Skenario Uji Lengkap (Dari Awal Sampai Akhir)

### 1. Uji Autentikasi & Wilayah Bali (Mode: Auth & Onboarding)
- Buka tab **Auth & Onboarding**, geser 3 slide, lalu buka **Registrasi**.
- Uji input nomor tidak valid (mis. \`12345\`) -> pastikan pesan error format \`+62 / 08xx\` muncul dan tombol daftar terkunci.
- Pilih Kabupaten di Bali (mis. **Tabanan** -> **Marga** atau **Karangasem** -> **Selat**), isi \`081234567890\`, klik Daftar -> otomatis masuk ke **Aplikasi Customer**.

### 2. Uji Pemesanan Cerdas & WA Admin (Mode: Aplikasi Customer -> Layanan)
- Klik **GPS Bali**, uji pencarian layanan (ketik \`bocor\` lalu coba kata acak untuk melihat Empty State + tombol Reset).
- Pilih layanan -> klik **Pesan Survei Lokasi** -> geser pin peta Bali, unggah lampiran, dan klik **Pesan Sekarang**.
- Pastikan pesanan berstatus \`MENUNGGU_KONFIRMASI_ADMIN\` dan tombol WA Admin mengarah ke \`https://wa.me/6285184629758\`.

### 3. Uji Verifikasi, Penyusunan RAB & Persetujuan Customer (Panel Admin + Customer)
- Di **Dashboard Admin** kanan, pilih pesanan baru -> klik **Verifikasi & Jadwalkan Survei**.
- Klik **Isi Template RAB Otomatis** lalu **Kirim Penawaran RAB ke Customer**.
- Kembali ke **Aplikasi Customer -> Proyek -> Live Tracking**:
  - Uji **Batalkan Pesanan** (pastikan muncul modal konfirmasi + input alasan; jika dibatalkan, tidak muncul di daftar Tukang).
  - Atau klik **Setujui RAB & Lanjut Pembayaran** -> konfirmasi di modal persetujuan -> bayar DP 30% via VA BPD Bali atau Transfer Manual (uji verifikasi Admin pada Transfer Manual).

### 4. Uji Distribusi Tim & Progres Lapangan (Admin + Tukang)
- Setelah status menjadi \`DP Lunas · Siap Distribusi Tukang\`, Admin memilih 1 Kepala Mandor + anggota tim -> klik **Tugaskan Tim**.
- Pindah ke mode **Aplikasi Tukang** -> cek tab **Tugas**, **Upah**, dan **Profil Mitra** (toggle \`Available / Sedang Libur\`).
- Buka detail tugas -> uji kirim laporan tanpa foto (pastikan error validasi muncul) -> unggah foto progres -> pilih \`Pekerjaan Selesai (100%)\` -> kirim.

### 5. Uji Serah Terima, Garansi, Klaim & Simulasi Error Jaringan
- Di **Aplikasi Customer -> Live Tracking**, klik **Konfirmasi Pekerjaan Selesai** -> setujui modal serah terima -> **Sertifikat Garansi Digital** terbit.
- Uji **Chat Proyek**, **Notifikasi**, dan **Klaim Garansi**, lalu cek sinkronisasinya di Admin tab **Katalog & Klaim** serta **Keuangan & Margin**.
- Klik tombol **Simulasi Jaringan** di kanan atas simulator untuk memverifikasi **Loading Skeleton** dan banner error + tombol **Coba Lagi**.
`,
  },
];
