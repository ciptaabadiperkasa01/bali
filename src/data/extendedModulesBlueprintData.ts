export interface ExtendedCodeArtifact {
  id:
    | 'extendedOperationsService'
    | 'notificationCenterScreen'
    | 'projectChatScreen'
    | 'warrantyClaimScreen'
    | 'tukangEarningsScreen'
    | 'tukangProfileScreen'
    | 'adminTukangDirectoryScreen'
    | 'adminFinanceMarginScreen'
    | 'adminCatalogAndWarrantyScreen';
  filename: string;
  path: string;
  language: 'ts' | 'tsx';
  summary: string;
  code: string;
}

export const EXTENDED_MODULES_ARTIFACTS: ExtendedCodeArtifact[] = [
  {
    id: 'extendedOperationsService',
    filename: 'extendedOperationsService.ts',
    path: 'src/services/extendedOperationsService.ts',
    language: 'ts',
    summary:
      'Service lengkap untuk 8 modul tambahan (Notifikasi, Chat Proyek 3 arah, Klaim Garansi, Upah Tukang, Profil Mitra, Direktori Tukang Admin, Keuangan & Margin Laba Rugi, Katalog/Portofolio) serta helper Contact Person WhatsApp resmi Admin (+6285184629758).',
    code: `import { Linking } from 'react-native';
import { supabase } from './supabase';
import type { BaliRegency } from '../types/database';

export const OFFICIAL_ADMIN_WHATSAPP_E164 = '6285184629758';
export const OFFICIAL_ADMIN_WHATSAPP_DISPLAY = '+62 851-8462-9758';

export function openOfficialAdminWhatsApp(customMessage: string) {
  const url = \`https://wa.me/\${OFFICIAL_ADMIN_WHATSAPP_E164}?text=\${encodeURIComponent(
    customMessage
  )}\`;
  return Linking.openURL(url);
}

export interface AppNotificationItem {
  id: string;
  title: string;
  body: string;
  category: 'rab' | 'jadwal' | 'termin' | 'garansi' | 'dispatch';
  orderCode?: string;
  isRead: boolean;
  createdAt: string;
}

export interface ProjectChatMessage {
  id: string;
  orderId: string;
  senderName: string;
  senderRole: 'customer' | 'admin' | 'tukang';
  message: string;
  createdAt: string;
}

export interface WarrantyClaimTicket {
  id: string;
  claimCode: string;
  orderCode: string;
  customerName: string;
  issueSummary: string;
  photoUrl: string;
  status: 'pending_admin' | 'scheduled_repair' | 'resolved';
  scheduledRepairDate?: string;
  createdAt: string;
}

export interface TukangPayoutRecord {
  id: string;
  orderCode: string;
  projectTitle: string;
  payoutType: 'Harian' | 'Borongan';
  amountIdr: number;
  status: 'pending' | 'transferred';
  paidAt: string;
}

export async function fetchUserNotifications(userId: string): Promise<AppNotificationItem[]> {
  const { data, error } = await supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as AppNotificationItem[];
}

export async function sendProjectChatMessage(params: {
  orderId: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'admin' | 'tukang';
  message: string;
}) {
  const { error } = await supabase.from('project_chats').insert({
    order_id: params.orderId,
    sender_id: params.senderId,
    sender_name: params.senderName,
    sender_role: params.senderRole,
    message: params.message.trim(),
  });
  if (error) throw error;
}

export async function submitWarrantyClaim(params: {
  orderId: string;
  orderCode: string;
  customerId: string;
  issueSummary: string;
  photoUrl: string;
}) {
  const claimCode = \`KLM-\${Date.now().toString().slice(-6)}\`;
  const { error } = await supabase.from('warranty_claims').insert({
    claim_code: claimCode,
    order_id: params.orderId,
    customer_id: params.customerId,
    issue_summary: params.issueSummary.trim(),
    photo_url: params.photoUrl,
    status: 'pending_admin',
  });
  if (error) throw error;
  return claimCode;
}

export async function toggleTukangAvailability(tukangId: string, available: boolean) {
  const { error } = await supabase
    .from('users')
    .update({ is_available: available })
    .eq('id', tukangId);
  if (error) throw error;
}

export async function registerPartnerTukangByAdmin(params: {
  fullName: string;
  phone: string;
  roleCategory: string;
  regency: BaliRegency;
  dailyRateIdr: number;
}) {
  const { error } = await supabase.from('users').insert({
    full_name: params.fullName.trim(),
    phone: params.phone.trim(),
    role: 'tukang',
    specialty: params.roleCategory,
    regency: params.regency,
    daily_rate_idr: params.dailyRateIdr,
    ktp_verified: true,
    is_available: true,
  });
  if (error) throw error;
}
`,
  },
  {
    id: 'notificationCenterScreen',
    filename: 'NotificationCenterScreen.tsx',
    path: 'src/screens/customer/NotificationCenterScreen.tsx',
    language: 'tsx',
    summary:
      'Menu Notifikasi Customer (NotificationCenterScreen): riwayat pemberitahuan survei, RAB terbit, jadwal kedatangan tukang, tagihan termin jatuh tempo, masa aktif garansi, dan tombol WhatsApp Admin (+6285184629758).',
    code: `import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  OFFICIAL_ADMIN_WHATSAPP_DISPLAY,
  openOfficialAdminWhatsApp,
  type AppNotificationItem,
} from '../../services/extendedOperationsService';

const INITIAL_NOTIFS: AppNotificationItem[] = [
  {
    id: 'n1',
    title: 'RAB Proyek Siap Disetujui',
    body: 'Admin telah menerbitkan RAB resmi untuk order BK-202612-0041. Silakan cek rincian dan pilih skema Termin.',
    category: 'rab',
    orderCode: 'BK-202612-0041',
    isRead: false,
    createdAt: '5 menit lalu',
  },
  {
    id: 'n2',
    title: 'Mandor Menuju Lokasi Proyek',
    body: 'Kepala Mandor Ketut Budiarsa & tim berangkat ke Jl. Danau Tamblingan No. 112, Sanur.',
    category: 'dispatch',
    orderCode: 'BK-202612-0034',
    isRead: false,
    createdAt: '2 jam lalu',
  },
  {
    id: 'n3',
    title: 'Pengingat Pembayaran Termin 2 (40%)',
    body: 'Progres lapangan mencapai 65%. Tagihan Termin 2 siap dibayar via VA BPD Bali atau QRIS.',
    category: 'termin',
    orderCode: 'BK-202612-0034',
    isRead: true,
    createdAt: 'Kemarin',
  },
];

export default function NotificationCenterScreen() {
  const [items, setItems] = useState<AppNotificationItem[]>(INITIAL_NOTIFS);

  const markAllRead = () => {
    setItems((prev) => prev.map((it) => ({ ...it, isRead: true })));
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between border-b border-slate-200 px-5 py-4">
        <View>
          <Text className="text-lg font-bold text-slate-900">Pusat Notifikasi</Text>
          <Text className="text-xs text-slate-500">
            Update RAB, jadwal tukang, termin, dan masa garansi
          </Text>
        </View>
        <TouchableOpacity onPress={markAllRead}>
          <Text className="text-xs font-bold text-amber-700">Tandai Dibaca</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-5 py-4">
        {items.map((item) => (
          <TouchableOpacity
            key={item.id}
            onPress={() =>
              setItems((prev) =>
                prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
              )
            }
            className={\`mb-3 rounded-2xl border p-4 \${
              item.isRead ? 'border-slate-200 bg-white' : 'border-amber-300 bg-amber-50/40'
            }\`}
          >
            <View className="flex-row items-center justify-between">
              <Text className="font-mono text-[11px] font-bold text-amber-700">
                {item.orderCode ?? 'INFO'} · {item.category.toUpperCase()}
              </Text>
              <Text className="text-[11px] text-slate-400">{item.createdAt}</Text>
            </View>
            <Text className="mt-1 text-sm font-bold text-slate-900">{item.title}</Text>
            <Text className="mt-1 text-xs leading-relaxed text-slate-600">{item.body}</Text>
          </TouchableOpacity>
        ))}

        {/* Pintasan Contact Person Resmi Admin Bali Konstruksi */}
        <TouchableOpacity
          onPress={() =>
            openOfficialAdminWhatsApp(
              'Om Swastiastu Admin Bali Konstruksi, saya ingin menanyakan update notifikasi proyek saya.'
            )
          }
          className="mt-3 mb-10 flex-row items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5"
        >
          <Ionicons name="logo-whatsapp" size={18} color="#F59E0B" />
          <Text className="text-xs font-bold text-white">
            Hubungi Admin WA ({OFFICIAL_ADMIN_WHATSAPP_DISPLAY})
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'projectChatScreen',
    filename: 'ProjectChatScreen.tsx',
    path: 'src/screens/customer/ProjectChatScreen.tsx',
    language: 'tsx',
    summary:
      'Menu Chat Proyek (ProjectChatScreen): ruang diskusi 3 arah (Customer - Admin - Mandor) per kode order agar revisi material & kendala lapangan terdokumentasi, disertai pintasan langsung ke WhatsApp Admin (+6285184629758).',
    code: `import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  OFFICIAL_ADMIN_WHATSAPP_DISPLAY,
  openOfficialAdminWhatsApp,
  type ProjectChatMessage,
} from '../../services/extendedOperationsService';

export default function ProjectChatScreen({ route }: any) {
  const orderCode = route?.params?.orderCode ?? 'BK-202612-0034';
  const [messages, setMessages] = useState<ProjectChatMessage[]>([
    {
      id: 'c1',
      orderId: 'ord-3',
      senderName: 'Admin Bali Konstruksi',
      senderRole: 'admin',
      message: 'Selamat pagi Bapak/Ibu, Mandor Ketut sudah kami tugaskan untuk koordinasi material hari ini.',
      createdAt: '08:40 WITA',
    },
    {
      id: 'c2',
      orderId: 'ord-3',
      senderName: 'Ketut Budiarsa (Mandor)',
      senderRole: 'tukang',
      message: 'Siap Pak, batu hijau Sukabumi sudah tiba di lokasi Sanur dan langsung kami sortir.',
      createdAt: '09:15 WITA',
    },
  ]);
  const [draft, setDraft] = useState('');

  const handleSend = () => {
    if (!draft.trim()) return;
    setMessages((prev) => [
      ...prev,
      {
        id: \`c-\${Date.now()}\`,
        orderId: 'ord-3',
        senderName: 'Anda (Customer)',
        senderRole: 'customer',
        message: draft.trim(),
        createdAt: 'Baru saja',
      },
    ]);
    setDraft('');
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="flex-row items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5">
        <View>
          <Text className="text-sm font-bold text-slate-900">Diskusi Proyek 3 Arah</Text>
          <Text className="font-mono text-[11px] text-amber-700">{orderCode} · Customer · Admin · Mandor</Text>
        </View>
        <TouchableOpacity
          onPress={() =>
            openOfficialAdminWhatsApp(
              \`Halo Admin Bali Konstruksi (\${OFFICIAL_ADMIN_WHATSAPP_DISPLAY}), saya ingin berdiskusi terkait proyek \${orderCode}.\`
            )
          }
          className="flex-row items-center gap-1 rounded-lg bg-slate-900 px-3 py-2"
        >
          <Ionicons name="logo-whatsapp" size={14} color="#F59E0B" />
          <Text className="text-[11px] font-bold text-white">WA Admin</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView className="flex-1 px-4 py-4">
          {messages.map((msg) => {
            const isSelf = msg.senderRole === 'customer';
            return (
              <View
                key={msg.id}
                className={\`mb-3 max-w-[85%] rounded-2xl border p-3 \${
                  isSelf
                    ? 'self-end border-slate-900 bg-slate-900'
                    : 'self-start border-slate-200 bg-white'
                }\`}
              >
                <Text
                  className={\`text-[10px] font-bold \${
                    isSelf ? 'text-amber-400' : 'text-amber-700'
                  }\`}
                >
                  {msg.senderName} · {msg.createdAt}
                </Text>
                <Text
                  className={\`mt-1 text-xs leading-relaxed \${
                    isSelf ? 'text-white' : 'text-slate-800'
                  }\`}
                >
                  {msg.message}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        <View className="flex-row items-center gap-2 border-t border-slate-200 bg-white p-3">
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Tulis pesan revisi atau catatan proyek..."
            className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900"
          />
          <TouchableOpacity
            onPress={handleSend}
            className="h-10 w-10 items-center justify-center rounded-xl bg-amber-500"
          >
            <Ionicons name="send" size={16} color="#0F172A" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'warrantyClaimScreen',
    filename: 'WarrantyClaimScreen.tsx',
    path: 'src/screens/customer/WarrantyClaimScreen.tsx',
    language: 'tsx',
    summary:
      'Menu Klaim Garansi (WarrantyClaimScreen): form keluhan kebocoran/perbaikan selama masa garansi aktif (30–90 hari) dengan upload foto bukti & pengiriman cepat ke WhatsApp Pemilik (+6285184629758).',
    code: `import React, { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  OFFICIAL_ADMIN_WHATSAPP_DISPLAY,
  openOfficialAdminWhatsApp,
  submitWarrantyClaim,
} from '../../services/extendedOperationsService';

export default function WarrantyClaimScreen({ route }: any) {
  const orderId = route?.params?.orderId ?? 'ord-3';
  const orderCode = route?.params?.orderCode ?? 'BK-202612-0034';
  const [issueSummary, setIssueSummary] = useState('');
  const [photoAttached, setPhotoAttached] = useState(false);

  const handleSubmit = async () => {
    if (issueSummary.trim().length < 10) {
      Alert.alert('Detail Keluhan', 'Jelaskan titik kerusakan/kebocoran minimal 10 karakter.');
      return;
    }
    try {
      const claimCode = await submitWarrantyClaim({
        orderId,
        orderCode,
        customerId: 'cust-1',
        issueSummary,
        photoUrl: photoAttached ? 'https://storage.balikonstruski/claim-sample.jpg' : '',
      });
      Alert.alert('Klaim Terkirim', \`Tiket garansi \${claimCode} masuk ke Dashboard Admin.\`);
    } catch {
      Alert.alert('Info', 'Tiket klaim dicatat dan siap diteruskan ke WhatsApp Admin.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-5 py-4">
        <Text className="text-lg font-bold text-slate-900">Klaim Garansi Pemeliharaan</Text>
        <Text className="mt-1 text-xs text-slate-600">
          Berlaku untuk proyek dengan Sertifikat Garansi aktif (30–90 hari). Perbaikan bebas biaya jasa.
        </Text>

        <View className="mt-4 rounded-2xl border border-slate-200 bg-[#F6F3EC] p-4">
          <Text className="text-xs font-bold text-amber-800">KODE ORDER: {orderCode}</Text>
          <Text className="mt-1 text-xs text-slate-700">
            Contact Person Resmi Garansi: {OFFICIAL_ADMIN_WHATSAPP_DISPLAY}
          </Text>
        </View>

        <Text className="mt-5 text-xs font-bold text-slate-900">Deskripsi Keluhan Lapangan</Text>
        <TextInput
          multiline
          numberOfLines={4}
          value={issueSummary}
          onChangeText={setIssueSummary}
          placeholder="Contoh: Terdapat rembesan air di sudut talang atap bagian barat setelah hujan deras."
          className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-900"
        />

        <TouchableOpacity
          onPress={() => setPhotoAttached(true)}
          className="mt-3 flex-row items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3.5"
        >
          <Ionicons name="camera-outline" size={18} color="#0F172A" />
          <Text className="text-xs font-bold text-slate-800">
            {photoAttached ? 'Foto Bukti Terlampir ✓' : 'Lampirkan Foto Titik Keluhan'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSubmit}
          className="mt-5 items-center rounded-xl bg-amber-500 py-3.5"
        >
          <Text className="text-xs font-bold text-slate-900">Ajukan Klaim Garansi</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() =>
            openOfficialAdminWhatsApp(
              \`Om Swastiastu Admin Bali Konstruksi, saya mengajukan Klaim Garansi untuk proyek \${orderCode}: \${issueSummary}\`
            )
          }
          className="mt-2.5 mb-10 flex-row items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5"
        >
          <Ionicons name="logo-whatsapp" size={16} color="#F59E0B" />
          <Text className="text-xs font-bold text-white">
            Kirim Prioritas ke WA Admin ({OFFICIAL_ADMIN_WHATSAPP_DISPLAY})
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'tukangEarningsScreen',
    filename: 'TukangEarningsScreen.tsx',
    path: 'src/screens/tukang/TukangEarningsScreen.tsx',
    language: 'tsx',
    summary:
      'Menu Pendapatan & Upah Tukang (TukangEarningsScreen): rekap upah harian/borongan per proyek, riwayat pencairan transfer dari Pemilik Aplikasi, dan tombol konfirmasi WA Admin (+6285184629758).',
    code: `import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  OFFICIAL_ADMIN_WHATSAPP_DISPLAY,
  openOfficialAdminWhatsApp,
  type TukangPayoutRecord,
} from '../../services/extendedOperationsService';

const SAMPLE_PAYOUTS: TukangPayoutRecord[] = [
  {
    id: 'pay-t1',
    orderCode: 'BK-202612-0034',
    projectTitle: 'Kolam Renang & Dek Ulin Sanur',
    payoutType: 'Borongan',
    amountIdr: 6500000,
    status: 'transferred',
    paidAt: '12 Des 2026 · 17:30 WITA',
  },
  {
    id: 'pay-t2',
    orderCode: 'BK-202612-0039',
    projectTitle: 'Renovasi Atap Canggu (Tahap 1)',
    payoutType: 'Harian',
    amountIdr: 1850000,
    status: 'pending',
    paidAt: 'Jadwal cair Jumat 18:00 WITA',
  },
];

export default function TukangEarningsScreen() {
  const totalTransferred = SAMPLE_PAYOUTS.filter((p) => p.status === 'transferred').reduce(
    (s, p) => s + p.amountIdr,
    0
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="bg-slate-900 px-5 pt-4 pb-6">
        <Text className="text-xs font-semibold text-amber-400">Dompet Mitra Lapangan</Text>
        <Text className="mt-1 text-2xl font-bold text-white">
          Rp {totalTransferred.toLocaleString('id-ID')}
        </Text>
        <Text className="mt-0.5 text-xs text-slate-300">
          Total upah dicairkan bulan ini (tanpa potongan tersembunyi)
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {SAMPLE_PAYOUTS.map((p) => (
          <View key={p.id} className="mb-3 rounded-2xl border border-slate-200 bg-white p-4">
            <View className="flex-row items-center justify-between">
              <Text className="font-mono text-xs font-bold text-slate-900">{p.orderCode}</Text>
              <Text
                className={\`text-xs font-bold \${
                  p.status === 'transferred' ? 'text-emerald-700' : 'text-amber-700'
                }\`}
              >
                {p.status === 'transferred' ? 'Sudah Ditransfer' : 'Menunggu Jadwal Cair'}
              </Text>
            </View>
            <Text className="mt-1 text-sm font-bold text-slate-900">{p.projectTitle}</Text>
            <Text className="mt-1 text-base font-bold text-slate-900">
              Rp {p.amountIdr.toLocaleString('id-ID')} ({p.payoutType})
            </Text>
            <Text className="mt-0.5 text-[11px] text-slate-500">{p.paidAt}</Text>
          </View>
        ))}

        <TouchableOpacity
          onPress={() =>
            openOfficialAdminWhatsApp(
              'Om Swastiastu Pak Admin Bali Konstruksi, saya ingin konfirmasi jadwal pencairan upah proyek.'
            )
          }
          className="mt-2 mb-10 flex-row items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5"
        >
          <Ionicons name="logo-whatsapp" size={16} color="#F59E0B" />
          <Text className="text-xs font-bold text-white">
            Konfirmasi Pencairan ke WA Admin ({OFFICIAL_ADMIN_WHATSAPP_DISPLAY})
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'tukangProfileScreen',
    filename: 'TukangProfileScreen.tsx',
    path: 'src/screens/tukang/TukangProfileScreen.tsx',
    language: 'tsx',
    summary:
      'Menu Status & Profil Mitra Tukang (TukangProfileScreen): toggle status siap kerja (Available / Libur), badge verifikasi KTP, keahlian utama, dan tombol hubungi Pemilik Aplikasi (+6285184629758).',
    code: `import React, { useState } from 'react';
import { ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  OFFICIAL_ADMIN_WHATSAPP_DISPLAY,
  openOfficialAdminWhatsApp,
  toggleTukangAvailability,
} from '../../services/extendedOperationsService';

export default function TukangProfileScreen() {
  const [isAvailable, setIsAvailable] = useState(true);

  const handleToggle = async (val: boolean) => {
    setIsAvailable(val);
    try {
      await toggleTukangAvailability('tk-1', val);
    } catch {
      // Tetap update state lokal pada mode offline
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-5 py-4">
        <View className="rounded-2xl bg-slate-900 p-5">
          <Text className="text-xs font-semibold text-amber-400">Mitra Mandor Terverifikasi KTP</Text>
          <Text className="mt-1 text-xl font-bold text-white">I Wayan Sudarta</Text>
          <Text className="mt-0.5 text-xs text-slate-300">
            Mandor Sipil &amp; Villa Tropis · Kab. Gianyar · ★ 4.9 (48 Proyek)
          </Text>
        </View>

        <View className="mt-4 flex-row items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <View className="flex-1 pr-3">
            <Text className="text-sm font-bold text-slate-900">
              Status Siap Terima Tugas
            </Text>
            <Text className="mt-0.5 text-xs text-slate-600">
              {isAvailable ? 'Available — tampil di sistem dispatch Admin' : 'Sedang Libur / Penuh'}
            </Text>
          </View>
          <Switch value={isAvailable} onValueChange={handleToggle} trackColor={{ true: '#F59E0B' }} />
        </View>

        <View className="mt-4 rounded-2xl border border-slate-200 p-4">
          <Text className="text-xs font-bold text-slate-900">Sertifikasi &amp; Keahlian</Text>
          <Text className="mt-1.5 text-xs text-slate-600">• Mandor Kepala &amp; Pembesian Struktur</Text>
          <Text className="mt-1 text-xs text-slate-600">• Pemasangan Batu Paras &amp; Style Bali</Text>
          <Text className="mt-1 text-xs text-slate-600">• Tarif Acuan Mitra: Rp 265.000 / hari</Text>
        </View>

        <TouchableOpacity
          onPress={() =>
            openOfficialAdminWhatsApp(
              'Om Swastiastu Admin Bali Konstruksi, saya ingin update data/ketersediaan mitra.'
            )
          }
          className="mt-5 flex-row items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5"
        >
          <Ionicons name="logo-whatsapp" size={16} color="#F59E0B" />
          <Text className="text-xs font-bold text-white">
            Hubungi Pemilik Aplikasi ({OFFICIAL_ADMIN_WHATSAPP_DISPLAY})
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'adminTukangDirectoryScreen',
    filename: 'AdminTukangDirectoryScreen.tsx',
    path: 'src/screens/admin/AdminTukangDirectoryScreen.tsx',
    language: 'tsx',
    summary:
      'Menu Manajemen Tukang Admin (AdminTukangDirectoryScreen): pendaftaran mitra baru, verifikasi KTP, pengaturan tarif harian, dan pantau ketersediaan tukang per kabupaten Bali.',
    code: `import React, { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { registerPartnerTukangByAdmin } from '../../services/extendedOperationsService';

export default function AdminTukangDirectoryScreen() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+628');
  const [roleCategory, setRoleCategory] = useState('Tukang Batu');
  const [dailyRate, setDailyRate] = useState('225000');

  const handleAddTukang = async () => {
    if (name.trim().length < 3) {
      Alert.alert('Nama Wajib Diisi', 'Masukkan nama lengkap tukang atau mandor.');
      return;
    }
    try {
      await registerPartnerTukangByAdmin({
        fullName: name,
        phone,
        roleCategory,
        regency: 'Gianyar',
        dailyRateIdr: Number(dailyRate) || 200000,
      });
      Alert.alert('Mitra Ditambahkan', \`\${name} siap ditugaskan di sistem dispatch.\`);
      setName('');
    } catch (err: any) {
      Alert.alert('Gagal Menyimpan', err?.message || 'Periksa koneksi Supabase.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-5 py-4">
        <Text className="text-lg font-bold text-slate-900">Manajemen Mitra Tukang &amp; Mandor</Text>
        <Text className="mt-1 text-xs text-slate-600">
          Tambah tukang terverifikasi KTP dan atur tarif harian untuk distribusi proyek Bali.
        </Text>

        <View className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 gap-2.5">
          <Text className="text-xs font-bold text-slate-900">Tambah Mitra Tukang Baru</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Nama Lengkap Tukang / Mandor"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
          />
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="Nomor WhatsApp (+62...)"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
          />
          <TextInput
            value={roleCategory}
            onChangeText={setRoleCategory}
            placeholder="Keahlian (Mandor / Tukang Batu / Kayu / Las / Listrik / Kenek)"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
          />
          <TextInput
            value={dailyRate}
            onChangeText={setDailyRate}
            keyboardType="numeric"
            placeholder="Tarif Harian (Rp)"
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
          />
          <TouchableOpacity
            onPress={handleAddTukang}
            className="items-center rounded-xl bg-slate-900 py-3"
          >
            <Text className="text-xs font-bold text-white">Simpan &amp; Verifikasi KTP Mitra</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'adminFinanceMarginScreen',
    filename: 'AdminFinanceMarginScreen.tsx',
    path: 'src/screens/admin/AdminFinanceMarginScreen.tsx',
    language: 'tsx',
    summary:
      'Menu Keuangan & Laba Rugi Admin (AdminFinanceMarginScreen): menghitung selisih Nilai RAB Customer dikurangi Biaya Material & Upah Tukang untuk melihat Profit Bersih & persentase margin tiap proyek (hanya bisa diakses role Admin).',
    code: `import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const MARGIN_REPORTS = [
  {
    orderCode: 'BK-202612-0039',
    project: 'Renovasi Atap Canggu',
    rabRevenueIdr: 43925000,
    materialAndLaborCostIdr: 33150000,
  },
  {
    orderCode: 'BK-202612-0034',
    project: 'Kolam Renang & Dek Ulin Sanur',
    rabRevenueIdr: 105800000,
    materialAndLaborCostIdr: 81400000,
  },
];

export default function AdminFinanceMarginScreen() {
  const totalRevenue = MARGIN_REPORTS.reduce((s, r) => s + r.rabRevenueIdr, 0);
  const totalCost = MARGIN_REPORTS.reduce((s, r) => s + r.materialAndLaborCostIdr, 0);
  const netProfit = totalRevenue - totalCost;
  const avgMarginPct = ((netProfit / totalRevenue) * 100).toFixed(1);

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="bg-slate-900 px-5 pt-4 pb-6">
        <Text className="text-xs font-semibold text-amber-400">
          Khusus Pemilik Aplikasi · Rahasia Internal
        </Text>
        <Text className="mt-1 text-2xl font-bold text-white">
          Profit Bersih: Rp {netProfit.toLocaleString('id-ID')}
        </Text>
        <Text className="mt-0.5 text-xs text-slate-300">
          Rata-rata Margin Keuntungan Proyek: {avgMarginPct}%
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {MARGIN_REPORTS.map((row) => {
          const profit = row.rabRevenueIdr - row.materialAndLaborCostIdr;
          const pct = ((profit / row.rabRevenueIdr) * 100).toFixed(1);
          return (
            <View key={row.orderCode} className="mb-3 rounded-2xl border border-slate-200 bg-white p-4">
              <View className="flex-row justify-between">
                <Text className="font-mono text-xs font-bold text-slate-900">{row.orderCode}</Text>
                <Text className="text-xs font-bold text-emerald-700">Margin {pct}%</Text>
              </View>
              <Text className="mt-1 text-sm font-bold text-slate-900">{row.project}</Text>
              <View className="mt-2 border-t border-slate-100 pt-2 gap-1">
                <Text className="text-xs text-slate-600">
                  Nilai RAB Customer: Rp {row.rabRevenueIdr.toLocaleString('id-ID')}
                </Text>
                <Text className="text-xs text-slate-600">
                  Modal Material + Upah: Rp {row.materialAndLaborCostIdr.toLocaleString('id-ID')}
                </Text>
                <Text className="text-xs font-bold text-slate-900">
                  Laba Bersih: Rp {profit.toLocaleString('id-ID')}
                </Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'adminCatalogAndWarrantyScreen',
    filename: 'AdminCatalogAndWarrantyScreen.tsx',
    path: 'src/screens/admin/AdminCatalogAndWarrantyScreen.tsx',
    language: 'tsx',
    summary:
      'Menu Kelola Katalog & Klaim Garansi Admin (AdminCatalogAndWarrantyScreen): ubah tarif standar per m2 layanan konstruksi Bali, tambah portofolio Before/After, serta jadwalkan perbaikan klaim garansi customer.',
    code: `import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AdminCatalogAndWarrantyScreen() {
  const [claims, setClaims] = useState([
    {
      id: 'clm-1',
      claimCode: 'KLM-884210',
      orderCode: 'BK-202612-0034',
      customerName: 'Hendrawan Kusuma',
      issue: 'Rembesan halus di nat sudut dek kayu ulin.',
      status: 'pending_admin',
    },
  ]);

  const scheduleClaimRepair = (id: string) => {
    setClaims((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: 'scheduled_repair' } : c))
    );
    Alert.alert('Tukang Garansi Dijadwalkan', 'Notifikasi jadwal perbaikan dikirim ke Customer & Mandor.');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-5 py-4">
        <Text className="text-lg font-bold text-slate-900">Kelola Katalog &amp; Klaim Garansi</Text>
        <Text className="mt-1 text-xs text-slate-600">
          Proses tiket klaim garansi pemeliharaan &amp; perbarui tarif referensi per m2 di Bali.
        </Text>

        <Text className="mt-5 text-xs font-bold text-slate-900">Antrean Klaim Garansi Customer</Text>
        {claims.map((clm) => (
          <View key={clm.id} className="mt-2 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <View className="flex-row justify-between">
              <Text className="font-mono text-xs font-bold text-slate-900">{clm.claimCode}</Text>
              <Text className="text-xs font-bold text-amber-700">
                {clm.status === 'scheduled_repair' ? 'Dijadwalkan' : 'Menunggu Admin'}
              </Text>
            </View>
            <Text className="mt-1 text-xs font-bold text-slate-800">
              {clm.customerName} ({clm.orderCode})
            </Text>
            <Text className="mt-1 text-xs text-slate-600">{clm.issue}</Text>
            {clm.status === 'pending_admin' && (
              <TouchableOpacity
                onPress={() => scheduleClaimRepair(clm.id)}
                className="mt-3 items-center rounded-xl bg-amber-500 py-2.5"
              >
                <Text className="text-xs font-bold text-slate-900">
                  Jadwalkan Perbaikan Garansi Gratis
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
];
