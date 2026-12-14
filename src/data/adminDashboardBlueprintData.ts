export interface AdminCodeArtifact {
  id:
    | 'adminDispatchService'
    | 'adminDashboardScreen'
    | 'adminDispatchScreen'
    | 'adminOrderDetailScreen'
    | 'assignTukangModal';
  filename: string;
  path: string;
  language: 'ts' | 'tsx';
  summary: string;
  code: string;
}

export const ADMIN_DASHBOARD_ARTIFACTS: AdminCodeArtifact[] = [
  {
    id: 'adminDispatchService',
    filename: 'adminDispatchService.ts',
    path: 'src/services/adminDispatchService.ts',
    language: 'ts',
    summary:
      'Layanan Supabase Realtime & Query untuk Dashboard Pemilik: listener pesanan baru instan, kalkulasi 4 KPI real-time, pengiriman RAB resmi + durasi pengerjaan, dan distribusi tim 1 Mandor + anggota ke tabel tukang_assignments.',
    code: `import { supabase } from './supabase';
import type { OrderRecord, RabCategory, UserProfile } from '../types/database';

export interface AdminDashboardStats {
  pesananBaru: number;
  sedangSurvei: number;
  sedangDikerjakan: number;
  totalOmzetIdr: number;
}

export function subscribeIncomingOrders(
  onNewOrder: (order: OrderRecord) => void,
  onOrderUpdated: (order: OrderRecord) => void
) {
  const channel = supabase
    .channel('admin-realtime-orders')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'orders' },
      (payload) => onNewOrder(payload.new as OrderRecord)
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'orders' },
      (payload) => onOrderUpdated(payload.new as OrderRecord)
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export async function fetchAdminDashboardOverview(): Promise<{
  stats: AdminDashboardStats;
  orders: any[];
}> {
  const { data: orders, error } = await supabase
    .from('orders')
    .select(
      \`
      *,
      customer:users!orders_customer_id_fkey(id, full_name, phone, email),
      service:services_catalog(id, name, category)
    \`
    )
    .order('created_at', { ascending: false });

  if (error) throw error;
  const rows = orders ?? [];

  const stats: AdminDashboardStats = {
    pesananBaru: rows.filter((o) => o.status === 'pending_review').length,
    sedangSurvei: rows.filter((o) => o.status === 'survey_scheduled').length,
    sedangDikerjakan: rows.filter((o) => o.status === 'in_progress').length,
    totalOmzetIdr: rows
      .filter((o) =>
        ['dp_paid', 'in_progress', 'completed'].includes(o.status)
      )
      .reduce((sum, o) => sum + Number(o.total_rab_amount ?? 0), 0),
  };

  return { stats, orders: rows };
}

export async function submitOfficialRabToCustomer(params: {
  orderId: string;
  adminId: string;
  estimatedDurationDays: number;
  items: {
    itemName: string;
    category: RabCategory;
    unit: string;
    quantity: number;
    unitPrice: number;
  }[];
}) {
  // 1. Bersihkan draft RAB sebelumnya jika admin merevisi penawaran
  await supabase.from('order_rab').delete().eq('order_id', params.orderId);

  // 2. Insert seluruh item RAB resmi (trigger PostgreSQL otomatis menghitung total_rab_amount)
  const { error: rabError } = await supabase.from('order_rab').insert(
    params.items.map((item) => ({
      order_id: params.orderId,
      item_name: item.itemName,
      category: item.category,
      unit: item.unit,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      admin_notes: \`Estimasi durasi: \${params.estimatedDurationDays} hari kerja\`,
      created_by_admin_id: params.adminId,
    }))
  );
  if (rabError) throw rabError;

  // 3. Ubah status order menjadi rab_sent dan catat verifikasi admin
  const { error: orderError } = await supabase
    .from('orders')
    .update({
      status: 'rab_sent',
      verified_by_admin_id: params.adminId,
      verified_at: new Date().toISOString(),
    })
    .eq('id', params.orderId);

  if (orderError) throw orderError;
}

export async function fetchTukangRoster(): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('role', 'tukang')
    .eq('is_verified', true)
    .order('is_available', { ascending: false });

  if (error) throw error;
  return (data ?? []) as UserProfile[];
}

export async function dispatchTeamToOrder(params: {
  orderId: string;
  adminId: string;
  mandorId: string;
  memberIds: string[];
  instruction: string;
}) {
  const assignments = [
    {
      order_id: params.orderId,
      tukang_id: params.mandorId,
      assigned_by_admin_id: params.adminId,
      role_on_site: 'Kepala Tukang / Mandor',
      status: 'assigned',
      admin_instruction: params.instruction,
    },
    ...params.memberIds
      .filter((id) => id !== params.mandorId)
      .map((memberId) => ({
        order_id: params.orderId,
        tukang_id: memberId,
        assigned_by_admin_id: params.adminId,
        role_on_site: 'Anggota Tim Tukang',
        status: 'assigned',
        admin_instruction: params.instruction,
      })),
  ];

  const { error: assignErr } = await supabase
    .from('tukang_assignments')
    .upsert(assignments, { onConflict: 'order_id,tukang_id' });
  if (assignErr) throw assignErr;

  // Tandai status tukang terpilih menjadi Sedang Proyek (is_available = false)
  const allAssignedIds = [params.mandorId, ...params.memberIds];
  await supabase
    .from('users')
    .update({ is_available: false })
    .in('id', allAssignedIds);

  // Update status order menjadi in_progress (memicu notifikasi realtime ke aplikasi Tukang & Customer)
  const { error: orderErr } = await supabase
    .from('orders')
    .update({ status: 'in_progress' })
    .eq('id', params.orderId);
  if (orderErr) throw orderErr;
}`,
  },
  {
    id: 'adminDashboardScreen',
    filename: 'AdminDashboardScreen.tsx',
    path: 'src/screens/admin/AdminDashboardScreen.tsx',
    language: 'tsx',
    summary:
      'Halaman Utama Pemilik Aplikasi (Admin): 4 kartu statistik real-time (Pesanan Baru, Sedang Survei, Sedang Dikerjakan, Total Omzet), banner notifikasi instan pesanan baru via Supabase Realtime, serta daftar antrean pesanan.',
    code: `import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BellRing, ChevronRight, MapPin } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  fetchAdminDashboardOverview,
  subscribeIncomingOrders,
  type AdminDashboardStats,
} from '../../services/adminDispatchService';
import { ORDER_STATUS_META } from '../../constants/theme';

function formatRupiah(amount: number) {
  return \`Rp \${amount.toLocaleString('id-ID')}\`;
}

export default function AdminDashboardScreen({
  navigation,
}: NativeStackScreenProps<any, 'AdminQueue'>) {
  const [stats, setStats] = useState<AdminDashboardStats>({
    pesananBaru: 0,
    sedangSurvei: 0,
    sedangDikerjakan: 0,
    totalOmzetIdr: 0,
  });
  const [orders, setOrders] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending_review' | 'in_progress'>('all');
  const [realtimeAlert, setRealtimeAlert] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetchAdminDashboardOverview();
      setStats(res.stats);
      setOrders(res.orders);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();

    const unsubscribe = subscribeIncomingOrders(
      (newOrder) => {
        setRealtimeAlert(
          \`Pesanan baru masuk: \${newOrder.order_code} (\${newOrder.district}, \${newOrder.regency})\`
        );
        loadOverview();
      },
      () => {
        loadOverview();
      }
    );

    return unsubscribe;
  }, [loadOverview]);

  const filteredOrders = orders.filter((o) =>
    filter === 'all' ? true : o.status === filter
  );

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#0F172A" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadOverview();
            }}
          />
        }
        contentContainerClassName="p-5 pb-12"
        ListHeaderComponent={
          <View>
            {/* Banner Notifikasi Realtime saat Customer Baru Memesan */}
            {realtimeAlert ? (
              <View className="mb-4 flex-row items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-3.5">
                <BellRing size={18} color="#B45309" />
                <Text className="flex-1 text-xs font-sans-semibold text-navy-900">
                  {realtimeAlert}
                </Text>
              </View>
            ) : null}

            {/* 4 Ringkasan Statistik Real-Time */}
            <View className="flex-row flex-wrap justify-between gap-y-3">
              <View className="w-[48.5%] rounded-2xl border border-slate-200 bg-white p-4">
                <Text className="text-xs font-sans text-slate-500">Pesanan Baru</Text>
                <Text className="mt-1 text-2xl font-sans-bold text-amber-600">
                  {stats.pesananBaru}
                </Text>
              </View>
              <View className="w-[48.5%] rounded-2xl border border-slate-200 bg-white p-4">
                <Text className="text-xs font-sans text-slate-500">Sedang Survei</Text>
                <Text className="mt-1 text-2xl font-sans-bold text-navy-900">
                  {stats.sedangSurvei}
                </Text>
              </View>
              <View className="w-[48.5%] rounded-2xl border border-slate-200 bg-white p-4">
                <Text className="text-xs font-sans text-slate-500">Sedang Dikerjakan</Text>
                <Text className="mt-1 text-2xl font-sans-bold text-navy-900">
                  {stats.sedangDikerjakan}
                </Text>
              </View>
              <View className="w-[48.5%] rounded-2xl bg-navy-900 p-4">
                <Text className="text-xs font-sans text-slate-300">Total Omzet</Text>
                <Text className="mt-1 text-base font-sans-bold text-amber-400">
                  {formatRupiah(stats.totalOmzetIdr)}
                </Text>
              </View>
            </View>

            {/* Filter Antrean */}
            <View className="mt-5 mb-4 flex-row rounded-xl bg-slate-200/70 p-1">
              {(
                [
                  ['all', 'Semua Order'],
                  ['pending_review', 'Order Baru'],
                  ['in_progress', 'Berjalan'],
                ] as const
              ).map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  onPress={() => setFilter(key)}
                  className={\`min-h-[40px] flex-1 items-center justify-center rounded-lg \${
                    filter === key ? 'bg-white' : ''
                  }\`}
                >
                  <Text className="text-xs font-sans-semibold text-navy-900">
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const statusMeta =
            ORDER_STATUS_META[item.status as keyof typeof ORDER_STATUS_META];
          return (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('AdminOrderDetail', { orderId: item.id })
              }
              className="mb-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <View className="flex-row items-center justify-between">
                <Text className="font-mono text-xs font-bold text-navy-900">
                  {item.order_code}
                </Text>
                <Text className="text-[11px] font-sans-semibold text-amber-700">
                  {statusMeta?.label ?? item.status}
                </Text>
              </View>

              <Text className="mt-1.5 text-sm font-sans-bold text-navy-900">
                {item.service?.name ?? 'Layanan Konstruksi'}
              </Text>
              <Text className="mt-0.5 text-xs font-sans text-slate-600">
                Pemesan: {item.customer?.full_name ?? '-'}
              </Text>

              <View className="mt-3 flex-row items-center justify-between border-t border-slate-100 pt-2.5">
                <View className="flex-row items-center gap-1">
                  <MapPin size={13} color="#64748B" />
                  <Text className="text-xs text-slate-600">
                    {item.district}, {item.regency}
                  </Text>
                </View>
                <ChevronRight size={16} color="#64748B" />
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}`,
  },
  {
    id: 'adminOrderDetailScreen',
    filename: 'AdminOrderDetailScreen.tsx',
    path: 'src/screens/admin/AdminOrderDetailScreen.tsx',
    language: 'tsx',
    summary:
      'Detail & Verifikasi Pesanan oleh Pemilik: galeri foto kondisi lapangan dari customer, titik koordinat Google Maps (navigasi 1-tap), kontak WhatsApp customer, Input RAB + durasi pengerjaan, dan tombol buka AssignTukangModal.',
    code: `import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Navigation,
  MessageCircle,
  Plus,
  Trash2,
  Send,
  HardHat,
} from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { supabase } from '../../services/supabase';
import { submitOfficialRabToCustomer } from '../../services/adminDispatchService';
import { AssignTukangModal } from '../../components/admin/AssignTukangModal';
import type { RabCategory } from '../../types/database';

interface DraftRabRow {
  itemName: string;
  category: RabCategory;
  unit: string;
  quantity: string;
  unitPrice: string;
}

export default function AdminOrderDetailScreen({
  route,
}: NativeStackScreenProps<any, 'AdminOrderDetail'>) {
  const { orderId } = route.params as { orderId: string };
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingRab, setSavingRab] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);

  const [durationDays, setDurationDays] = useState('14');
  const [rabRows, setRabRows] = useState<DraftRabRow[]>([
    {
      itemName: 'Material Utama Konstruksi',
      category: 'material',
      unit: 'paket',
      quantity: '1',
      unitPrice: '5500000',
    },
    {
      itemName: 'Upah Jasa Mandor & Tukang',
      category: 'upah_tukang',
      unit: 'paket',
      quantity: '1',
      unitPrice: '3800000',
    },
  ]);

  const loadOrderDetail = async () => {
    const { data } = await supabase
      .from('orders')
      .select(
        \`*, customer:users!orders_customer_id_fkey(id, full_name, phone), service:services_catalog(name)\`
      )
      .eq('id', orderId)
      .single();
    setOrder(data);
    setLoading(false);
  };

  useEffect(() => {
    loadOrderDetail();
  }, [orderId]);

  if (loading || !order) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#0F172A" />
      </View>
    );
  }

  const totalRab = rabRows.reduce(
    (sum, r) => sum + (Number(r.quantity) || 0) * (Number(r.unitPrice) || 0),
    0
  );

  const handleOpenGoogleMaps = () => {
    if (!order.latitude || !order.longitude) return;
    Linking.openURL(
      \`https://www.google.com/maps/dir/?api=1&destination=\${order.latitude},\${order.longitude}\`
    );
  };

  const handleOpenCustomerWa = () => {
    const phone = (order.customer?.phone ?? '').replace(/\\D/g, '');
    const msg = \`Halo \${order.customer?.full_name}, saya Admin Bali Konstruksi terkait pesanan \${order.order_code}.\`;
    Linking.openURL(\`https://wa.me/\${phone}?text=\${encodeURIComponent(msg)}\`);
  };

  const handleSendOfficialRab = async () => {
    setSavingRab(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      await submitOfficialRabToCustomer({
        orderId: order.id,
        adminId: auth.user?.id ?? '',
        estimatedDurationDays: Number(durationDays) || 7,
        items: rabRows.map((r) => ({
          itemName: r.itemName,
          category: r.category,
          unit: r.unit,
          quantity: Number(r.quantity) || 1,
          unitPrice: Number(r.unitPrice) || 0,
        })),
      });
      await loadOrderDetail();
    } finally {
      setSavingRab(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="p-5 pb-12">
        <Text className="font-mono text-xs font-bold text-amber-700">
          {order.order_code} · {order.status.toUpperCase()}
        </Text>
        <Text className="mt-1 text-xl font-sans-bold text-navy-900">
          {order.service?.name}
        </Text>
        <Text className="mt-1 text-xs text-slate-600">
          {order.address_detail} ({order.district}, {order.regency})
        </Text>

        {/* Aksi Cepat: Navigasi Maps & WhatsApp Customer */}
        <View className="mt-4 flex-row gap-2.5">
          <TouchableOpacity
            onPress={handleOpenGoogleMaps}
            className="flex-1 min-h-[46px] flex-row items-center justify-center gap-2 rounded-xl bg-navy-900 px-3"
          >
            <Navigation size={15} color="#F59E0B" />
            <Text className="text-xs font-sans-semibold text-white">
              Buka Google Maps
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleOpenCustomerWa}
            className="flex-1 min-h-[46px] flex-row items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3"
          >
            <MessageCircle size={15} color="#FFFFFF" />
            <Text className="text-xs font-sans-semibold text-white">
              WA Customer
            </Text>
          </TouchableOpacity>
        </View>

        {/* Foto Kondisi Lapangan dari Customer */}
        <Text className="mt-6 mb-2 text-xs font-sans-bold text-navy-900">
          Foto Kondisi Lapangan ({(order.photo_urls ?? []).length})
        </Text>
        <ScrollView horizontal className="flex-row">
          {(order.photo_urls ?? []).map((uri: string, idx: number) => (
            <Image
              key={idx}
              source={{ uri }}
              className="mr-2.5 h-28 w-36 rounded-xl border border-slate-200 bg-slate-100"
            />
          ))}
        </ScrollView>

        {/* Input RAB Resmi & Durasi Pengerjaan */}
        <View className="mt-6 rounded-2xl border border-slate-200 p-4">
          <Text className="text-sm font-sans-bold text-navy-900">
            Input RAB / Penawaran Harga Resmi
          </Text>

          <View className="mt-3 mb-4">
            <Text className="text-xs font-sans-semibold text-slate-700 mb-1">
              Estimasi Durasi Pengerjaan (Hari Kerja)
            </Text>
            <TextInput
              value={durationDays}
              onChangeText={setDurationDays}
              keyboardType="number-pad"
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-navy-900"
            />
          </View>

          {rabRows.map((row, idx) => (
            <View
              key={idx}
              className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2"
            >
              <View className="flex-row items-center justify-between">
                <Text className="text-[11px] font-sans-semibold text-slate-600">
                  Item #{idx + 1} ({row.category})
                </Text>
                <TouchableOpacity
                  onPress={() =>
                    setRabRows((prev) => prev.filter((_, i) => i !== idx))
                  }
                >
                  <Trash2 size={14} color="#DC2626" />
                </TouchableOpacity>
              </View>
              <TextInput
                value={row.itemName}
                onChangeText={(txt) =>
                  setRabRows((prev) =>
                    prev.map((r, i) => (i === idx ? { ...r, itemName: txt } : r))
                  )
                }
                placeholder="Nama item jasa / material"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
              />
              <View className="flex-row gap-2">
                <TextInput
                  value={row.quantity}
                  onChangeText={(txt) =>
                    setRabRows((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, quantity: txt } : r))
                    )
                  }
                  keyboardType="numeric"
                  placeholder="Vol"
                  className="w-20 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                />
                <TextInput
                  value={row.unitPrice}
                  onChangeText={(txt) =>
                    setRabRows((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, unitPrice: txt } : r))
                    )
                  }
                  keyboardType="numeric"
                  placeholder="Harga satuan"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs"
                />
              </View>
            </View>
          ))}

          <TouchableOpacity
            onPress={() =>
              setRabRows((prev) => [
                ...prev,
                {
                  itemName: 'Biaya Material Tambahan',
                  category: 'material',
                  unit: 'paket',
                  quantity: '1',
                  unitPrice: '500000',
                },
              ])
            }
            className="mb-4 min-h-[42px] flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-300"
          >
            <Plus size={14} color="#0F172A" />
            <Text className="text-xs font-sans-semibold text-navy-900">
              Tambah Baris RAB
            </Text>
          </TouchableOpacity>

          <View className="flex-row items-center justify-between border-t border-slate-200 pt-3 mb-4">
            <Text className="text-xs font-sans-semibold text-slate-600">
              Total Penawaran ({durationDays} Hari)
            </Text>
            <Text className="text-base font-sans-bold text-navy-900">
              Rp {totalRab.toLocaleString('id-ID')}
            </Text>
          </View>

          <TouchableOpacity
            disabled={savingRab}
            onPress={handleSendOfficialRab}
            className="min-h-[48px] flex-row items-center justify-center gap-2 rounded-xl bg-amber-500"
          >
            <Send size={16} color="#0F172A" />
            <Text className="text-xs font-sans-bold text-navy-900">
              {savingRab ? 'Mengirim...' : 'Kirim RAB Resmi ke Customer'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Tombol Distribusi Pekerjaan ke Tukang */}
        <TouchableOpacity
          onPress={() => setAssignModalOpen(true)}
          className="mt-5 min-h-[52px] flex-row items-center justify-center gap-2 rounded-xl bg-navy-900"
        >
          <HardHat size={18} color="#F59E0B" />
          <Text className="text-sm font-sans-semibold text-white">
            Tugaskan Kepala Tukang &amp; Anggota Tim
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <AssignTukangModal
        visible={assignModalOpen}
        orderId={order.id}
        orderCode={order.order_code}
        onClose={() => setAssignModalOpen(false)}
        onDispatched={() => {
          setAssignModalOpen(false);
          loadOrderDetail();
        }}
      />
    </SafeAreaView>
  );
}`,
  },
  {
    id: 'assignTukangModal',
    filename: 'AssignTukangModal.tsx',
    path: 'src/components/admin/AssignTukangModal.tsx',
    language: 'tsx',
    summary:
      'Modal Dispatch System: menampilkan database Tukang/Mandor (tukang batu, kayu, besi/las, listrik, kenek) beserta status Available / Sedang Proyek, memilih 1 Kepala Tukang + anggota tim, dan mengirim notifikasi tugas ke aplikasi Tukang.',
    code: `import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { Check, X, ShieldCheck, Users } from 'lucide-react-native';

import {
  dispatchTeamToOrder,
  fetchTukangRoster,
} from '../../services/adminDispatchService';
import { supabase } from '../../services/supabase';
import type { UserProfile } from '../../types/database';

interface AssignTukangModalProps {
  visible: boolean;
  orderId: string;
  orderCode: string;
  onClose: () => void;
  onDispatched: () => void;
}

export function AssignTukangModal({
  visible,
  orderId,
  orderCode,
  onClose,
  onDispatched,
}: AssignTukangModalProps) {
  const [roster, setRoster] = useState<UserProfile[]>([]);
  const [specialtyFilter, setSpecialtyFilter] = useState<string>('Semua');
  const [mandorId, setMandorId] = useState<string | null>(null);
  const [memberIds, setMemberIds] = useState<string[]>([]);
  const [instruction, setInstruction] = useState(
    'Bawa peralatan standar & lapor foto progres setiap pukul 17:00 WITA.'
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setLoading(true);
    fetchTukangRoster()
      .then((list) => setRoster(list))
      .finally(() => setLoading(false));
  }, [visible]);

  const toggleMember = (id: string) => {
    setMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirmDispatch = async () => {
    if (!mandorId) return;
    setSubmitting(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      await dispatchTeamToOrder({
        orderId,
        adminId: auth.user?.id ?? '',
        mandorId,
        memberIds,
        instruction,
      });
      onDispatched();
    } finally {
      setSubmitting(false);
    }
  };

  const filteredRoster = roster.filter((t) =>
    specialtyFilter === 'Semua'
      ? true
      : (t.specialty ?? '').toLowerCase().includes(specialtyFilter.toLowerCase())
  );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <View className="max-h-[88%] rounded-t-3xl bg-white px-5 pb-8 pt-4">
          <View className="flex-row items-center justify-between border-b border-slate-100 pb-3">
            <View>
              <Text className="text-xs font-sans-semibold text-amber-700">
                Dispatch System · {orderCode}
              </Text>
              <Text className="text-base font-sans-bold text-navy-900">
                Pilih 1 Mandor &amp; Anggota Tim
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              className="min-h-[44px] min-w-[44px] items-center justify-center"
            >
              <X size={20} color="#0F172A" />
            </TouchableOpacity>
          </View>

          {/* Filter Keahlian Tukang */}
          <View className="my-3 flex-row flex-wrap gap-1.5">
            {['Semua', 'Mandor', 'Batu', 'Kayu', 'Besi/Las', 'Listrik', 'Kenek'].map(
              (spec) => (
                <TouchableOpacity
                  key={spec}
                  onPress={() => setSpecialtyFilter(spec)}
                  className={\`rounded-lg border px-2.5 py-1.5 \${
                    specialtyFilter === spec
                      ? 'border-navy-900 bg-navy-900'
                      : 'border-slate-200 bg-slate-50'
                  }\`}
                >
                  <Text
                    className={\`text-[11px] font-sans-semibold \${
                      specialtyFilter === spec ? 'text-white' : 'text-slate-700'
                    }\`}
                  >
                    {spec}
                  </Text>
                </TouchableOpacity>
              )
            )}
          </View>

          {loading ? (
            <ActivityIndicator className="my-10" color="#0F172A" />
          ) : (
            <FlatList
              data={filteredRoster}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => {
                const isMandor = mandorId === item.id;
                const isMember = memberIds.includes(item.id);
                return (
                  <View className="mb-2.5 rounded-2xl border border-slate-200 p-3.5">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1 pr-2">
                        <Text className="text-sm font-sans-bold text-navy-900">
                          {item.full_name}
                        </Text>
                        <Text className="text-xs text-slate-600">
                          {item.specialty} · {item.regency}
                        </Text>
                      </View>
                      <Text
                        className={\`text-[11px] font-sans-bold \${
                          item.is_available ? 'text-emerald-700' : 'text-amber-700'
                        }\`}
                      >
                        {item.is_available ? 'Available' : 'Sedang Proyek'}
                      </Text>
                    </View>

                    <View className="mt-3 flex-row gap-2">
                      <TouchableOpacity
                        disabled={!item.is_available}
                        onPress={() => setMandorId(item.id)}
                        className={\`flex-1 min-h-[40px] flex-row items-center justify-center gap-1.5 rounded-xl border \${
                          isMandor
                            ? 'border-navy-900 bg-navy-900'
                            : 'border-slate-200 bg-slate-50'
                        }\`}
                      >
                        <ShieldCheck
                          size={14}
                          color={isMandor ? '#F59E0B' : '#64748B'}
                        />
                        <Text
                          className={\`text-[11px] font-sans-semibold \${
                            isMandor ? 'text-white' : 'text-navy-900'
                          }\`}
                        >
                          {isMandor ? 'Kepala Tukang' : 'Pilih Mandor'}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        disabled={!item.is_available || isMandor}
                        onPress={() => toggleMember(item.id)}
                        className={\`flex-1 min-h-[40px] flex-row items-center justify-center gap-1.5 rounded-xl border \${
                          isMember
                            ? 'border-amber-500 bg-amber-50'
                            : 'border-slate-200 bg-white'
                        }\`}
                      >
                        {isMember ? (
                          <Check size={14} color="#B45309" />
                        ) : (
                          <Users size={14} color="#64748B" />
                        )}
                        <Text className="text-[11px] font-sans-semibold text-navy-900">
                          {isMember ? 'Anggota Tim' : '+ Anggota'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              }}
            />
          )}

          <TextInput
            value={instruction}
            onChangeText={setInstruction}
            placeholder="Instruksi kerja untuk tim di lapangan..."
            className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs"
          />

          <TouchableOpacity
            disabled={!mandorId || submitting}
            onPress={handleConfirmDispatch}
            className={\`mt-3 min-h-[50px] items-center justify-center rounded-xl \${
              mandorId ? 'bg-amber-500' : 'bg-slate-200'
            }\`}
          >
            <Text className="text-sm font-sans-bold text-navy-900">
              {submitting
                ? 'Mengirim Notifikasi Tugas...'
                : 'Kirim Tugas ke Aplikasi Tukang'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}`,
  },
  {
    id: 'adminDispatchScreen',
    filename: 'AdminDispatchScreen.tsx',
    path: 'src/screens/admin/AdminDispatchScreen.tsx',
    language: 'tsx',
    summary:
      'Panel Pemilik Aplikasi (RAB & Distribusi Tukang) dengan transisi OrderStatus tervalidasi (Survei -> Terbit RAB -> Tugaskan Tukang -> Selesai/Batal), formatRupiah konsisten, StatusBadge Indonesia, konfirmasi Alert, dan rekomendasi tukang sesuai 9 Kabupaten/Kota Bali.',
    code: `import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBadge } from '../../components/common/StatusBadge';
import { BALI_THEME } from '../../constants/theme';
import { isSupabaseConfigured, supabase } from '../../services/supabaseClient';
import { formatRupiah } from '../../utils/formatters';
import type { BaliRegency, OrderRecord, OrderStatus } from '../../types/database.types';

interface TukangMitra {
  id: string;
  name: string;
  specialty: string;
  regencies: BaliRegency[];
}

const BALI_TUKANG_ROSTER: TukangMitra[] = [
  {
    id: 'tk-1',
    name: 'Ketut Sudiana (Mandor)',
    specialty: 'Struktur, Beton & Renovasi',
    regencies: ['Badung', 'Denpasar', 'Tabanan'],
  },
  {
    id: 'tk-2',
    name: 'Made Ardika',
    specialty: 'Keramik, Plafon & Cat',
    regencies: ['Denpasar', 'Gianyar', 'Klungkung'],
  },
  {
    id: 'tk-3',
    name: 'Komang Putra',
    specialty: 'Kanopi, Las, Pipa & Listrik',
    regencies: ['Badung', 'Tabanan', 'Jembrana'],
  },
  {
    id: 'tk-4',
    name: 'Wayan Suartana (Ukir Bali)',
    specialty: 'Batu Paras, Angkul-Angkul & Style Bali',
    regencies: ['Gianyar', 'Bangli', 'Karangasem'],
  },
  {
    id: 'tk-5',
    name: 'Nyoman Budiarsa',
    specialty: 'Mandor Sipil Bali Utara & Timur',
    regencies: ['Buleleng', 'Karangasem', 'Bangli'],
  },
];

export interface AdminDispatchScreenProps {
  orders: OrderRecord[];
  onUpdateOrder: (updated: OrderRecord) => void;
  onBackToHome: () => void;
}

export const AdminDispatchScreen: React.FC<AdminDispatchScreenProps> = ({
  orders,
  onUpdateOrder,
  onBackToHome,
}) => {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(orders[0]?.id ?? null);
  const [rabInput, setRabInput] = useState<string>('');
  const [selectedTukangName, setSelectedTukangName] = useState<string>(BALI_TUKANG_ROSTER[0].name);
  const [saving, setSaving] = useState<boolean>(false);

  const activeOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) ?? orders[0] ?? null,
    [orders, selectedOrderId]
  );

  // Sinkronkan state input setiap kali pesanan aktif berubah atau baru ditambahkan
  useEffect(() => {
    if (!activeOrder) return;
    if (selectedOrderId !== activeOrder.id) {
      setSelectedOrderId(activeOrder.id);
    }
    setRabInput(activeOrder.estimatedRab > 0 ? String(activeOrder.estimatedRab) : '');

    if (activeOrder.assignedTukangName) {
      setSelectedTukangName(activeOrder.assignedTukangName);
    } else {
      const areaMatch = BALI_TUKANG_ROSTER.find((t) =>
        t.regencies.includes(activeOrder.regency)
      );
      if (areaMatch) {
        setSelectedTukangName(areaMatch.name);
      }
    }
  }, [activeOrder?.id]);

  const numericRab = useMemo(() => {
    const parsed = Number(rabInput.replace(/\\D/g, ''));
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
    return activeOrder?.estimatedRab ?? 0;
  }, [rabInput, activeOrder?.estimatedRab]);

  const isOrderClosed =
    activeOrder?.status === 'SELESAI' || activeOrder?.status === 'DIBATALKAN';

  const persistOrderUpdate = async (updated: OrderRecord, successTitle: string, successBody: string) => {
    setSaving(true);
    try {
      if (isSupabaseConfigured) {
        await supabase
          .from('orders')
          .update({
            estimated_rab: updated.estimatedRab,
            assigned_tukang_name: updated.assignedTukangName ?? null,
            status: updated.status,
          })
          .eq('id', updated.id);
      }
    } catch {
      // Tetap lanjutkan sinkronisasi state lokal agar alur pengujian tidak terhenti
    } finally {
      setSaving(false);
    }

    onUpdateOrder(updated);
    Alert.alert(successTitle, successBody);
  };

  const handleScheduleSurvey = () => {
    if (!activeOrder || isOrderClosed) return;
    const updated: OrderRecord = {
      ...activeOrder,
      status: 'SURVEI_DIJADWALKAN',
    };
    persistOrderUpdate(
      updated,
      'Survei Dijadwalkan',
      \`Status pesanan \${activeOrder.id} diperbarui ke Survei Lokasi Dijadwalkan.\`
    );
  };

  const handleIssueRabToCustomer = () => {
    if (!activeOrder || isOrderClosed) return;
    if (numericRab <= 0) {
      Alert.alert('Nominal RAB Kosong', 'Masukkan nominal estimasi RAB yang valid dalam Rupiah.');
      return;
    }

    Alert.alert(
      'Terbitkan RAB ke Customer?',
      \`Total RAB \${formatRupiah(numericRab)} (DP 30%: \${formatRupiah(
        numericRab * 0.3
      )}) akan dikirim untuk persetujuan customer.\`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Terbitkan RAB',
          onPress: () => {
            const updated: OrderRecord = {
              ...activeOrder,
              estimatedRab: numericRab,
              status: 'MENUNGGU_PERSETUJUAN_RAB',
            };
            persistOrderUpdate(
              updated,
              'RAB Diterbitkan',
              \`RAB \${formatRupiah(numericRab)} berhasil dikirim ke customer.\`
            );
          },
        },
      ]
    );
  };

  const handleSaveRabAndDispatch = () => {
    if (!activeOrder || isOrderClosed) return;
    if (numericRab <= 0) {
      Alert.alert('RAB Kosong', 'Masukkan nominal estimasi RAB terlebih dahulu sebelum menugaskan tukang.');
      return;
    }

    const needsConfirmation =
      activeOrder.status === 'MENUNGGU_KONFIRMASI' ||
      activeOrder.status === 'MENUNGGU_PERSETUJUAN_RAB';

    const executeDispatch = () => {
      const updated: OrderRecord = {
        ...activeOrder,
        estimatedRab: numericRab,
        assignedTukangName: selectedTukangName,
        status: 'DALAM_PENGERJAAN',
      };
      persistOrderUpdate(
        updated,
        'Tugas Terdistribusi',
        \`RAB \${formatRupiah(numericRab)} ditetapkan dan tugas diberikan ke \${selectedTukangName}.\`
      );
    };

    if (needsConfirmation) {
      Alert.alert(
        'Konfirmasi Penugasan Langsung',
        \`Pesanan masih berstatus "\${activeOrder.status}". Lanjutkan langsung ke pengerjaan bersama \${selectedTukangName}?\`,
        [
          { text: 'Batal', style: 'cancel' },
          { text: 'Ya, Tugaskan', onPress: executeDispatch },
        ]
      );
      return;
    }

    executeDispatch();
  };

  const handleChangeTerminalStatus = (nextStatus: Extract<OrderStatus, 'SELESAI' | 'DIBATALKAN'>) => {
    if (!activeOrder || isOrderClosed) return;
    const isCancel = nextStatus === 'DIBATALKAN';

    Alert.alert(
      isCancel ? 'Batalkan Pesanan?' : 'Selesaikan Proyek?',
      isCancel
        ? \`Pesanan \${activeOrder.id} akan ditandai DIBATALKAN dan tidak dapat diubah kembali.\`
        : \`Pastikan pengecekan akhir (QC) di \${activeOrder.regency} sudah selesai sebelum menutup pesanan.\`,
      [
        { text: 'Tidak', style: 'cancel' },
        {
          text: isCancel ? 'Ya, Batalkan' : 'Ya, Selesai',
          style: isCancel ? 'destructive' : 'default',
          onPress: () => {
            persistOrderUpdate(
              { ...activeOrder, status: nextStatus },
              isCancel ? 'Pesanan Dibatalkan' : 'Proyek Selesai',
              isCancel
                ? \`Pesanan \${activeOrder.id} telah dibatalkan.\`
                : \`Proyek \${activeOrder.id} selesai dan masuk masa garansi pemeliharaan.\`
            );
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBackToHome}>
          <Text style={styles.backText}>← Mode Customer</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Panel Pemilik (RAB & Tukang)</Text>
        <Text style={styles.countText}>{orders.length} Order</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {orders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Belum ada pesanan masuk</Text>
            <Text style={styles.emptyDesc}>
              Buat pesanan dari menu customer terlebih dahulu untuk menguji jadwal survei,
              perhitungan RAB, dan distribusi ke tukang di 9 Kabupaten/Kota Bali.
            </Text>
          </View>
        ) : (
          <>
            <Text style={styles.sectionTitle}>Daftar Pesanan Masuk</Text>
            {orders.map((order) => {
              const isSelected = activeOrder?.id === order.id;
              return (
                <TouchableOpacity
                  key={order.id}
                  style={[styles.orderCard, isSelected && styles.orderCardActive]}
                  onPress={() => setSelectedOrderId(order.id)}
                >
                  <View style={styles.orderHeader}>
                    <Text style={styles.orderId}>{order.id}</Text>
                    <StatusBadge status={order.status} variant="short" size="sm" />
                  </View>
                  <Text style={styles.orderTitle}>
                    {order.serviceTitle} • {order.regency}, Bali
                  </Text>
                  <Text style={styles.orderAddress} numberOfLines={2}>
                    {order.addressNote}
                  </Text>
                  <Text style={styles.orderMeta}>
                    RAB: {formatRupiah(order.estimatedRab)} • Tukang:{' '}
                    {order.assignedTukangName || 'Belum ditugaskan'}
                  </Text>
                </TouchableOpacity>
              );
            })}

            {activeOrder ? (
              <View style={styles.panelBox}>
                <Text style={styles.panelHeading}>
                  Kelola Pesanan {activeOrder.id} ({activeOrder.serviceTitle})
                </Text>
                <StatusBadge status={activeOrder.status} variant="full" size="md" />

                {isOrderClosed ? (
                  <View style={styles.closedNotice}>
                    <Text style={styles.closedNoticeText}>
                      Pesanan ini sudah ditutup dan tidak dapat diubah lagi.
                    </Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.label}>Nominal RAB Resmi (Rp)</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Contoh: 15000000"
                      keyboardType="numeric"
                      value={rabInput}
                      onChangeText={setRabInput}
                    />
                    <Text style={styles.rabPreviewText}>
                      Preview: {formatRupiah(numericRab)} • Estimasi DP 30%:{' '}
                      {formatRupiah(numericRab * 0.3)}
                    </Text>

                    <Text style={styles.label}>
                      Distribusikan ke Tukang / Mandor (Area {activeOrder.regency})
                    </Text>
                    {BALI_TUKANG_ROSTER.map((tk) => {
                      const chosen = selectedTukangName === tk.name;
                      const matchesRegency = tk.regencies.includes(activeOrder.regency);
                      return (
                        <TouchableOpacity
                          key={tk.id}
                          style={[styles.tukangRow, chosen && styles.tukangRowActive]}
                          onPress={() => setSelectedTukangName(tk.name)}
                        >
                          <View style={styles.tukangTopRow}>
                            <Text style={styles.tukangName}>{tk.name}</Text>
                            {matchesRegency ? (
                              <Text style={styles.areaMatchBadge}>Area Cocok</Text>
                            ) : null}
                          </View>
                          <Text style={styles.tukangSpec}>
                            {tk.specialty} ({tk.regencies.join(', ')})
                          </Text>
                        </TouchableOpacity>
                      );
                    })}

                    <View style={styles.stepButtonRow}>
                      <TouchableOpacity
                        style={styles.secondaryActionBtn}
                        disabled={saving}
                        onPress={handleScheduleSurvey}
                      >
                        <Text style={styles.secondaryActionText}>1. Jadwalkan Survei</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.amberActionBtn}
                        disabled={saving}
                        onPress={handleIssueRabToCustomer}
                      >
                        <Text style={styles.amberActionText}>2. Terbitkan RAB</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                      style={[styles.saveBtn, saving && styles.disabledBtn]}
                      disabled={saving}
                      onPress={handleSaveRabAndDispatch}
                    >
                      <Text style={styles.saveBtnText}>
                        {saving ? 'Menyimpan...' : '3. Tugaskan Tukang & Mulai Pengerjaan'}
                      </Text>
                    </TouchableOpacity>

                    <View style={styles.terminalRow}>
                      <TouchableOpacity
                        style={styles.completeBtn}
                        disabled={saving}
                        onPress={() => handleChangeTerminalStatus('SELESAI')}
                      >
                        <Text style={styles.completeBtnText}>Tandai Selesai</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.cancelOrderBtn}
                        disabled={saving}
                        onPress={() => handleChangeTerminalStatus('DIBATALKAN')}
                      >
                        <Text style={styles.cancelOrderText}>Batalkan</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                )}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: BALI_THEME.colors.surface },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: BALI_THEME.colors.navy,
  },
  backText: { color: '#FCD34D', fontWeight: '700', fontSize: 12 },
  topTitle: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  countText: { color: '#CBD5E1', fontWeight: '700', fontSize: 12 },
  content: { padding: 16, paddingBottom: 36 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: BALI_THEME.colors.navy, marginBottom: 10 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: BALI_THEME.colors.navy },
  emptyDesc: { fontSize: 13, color: '#475569', marginTop: 6, lineHeight: 19 },
  orderCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginBottom: 10,
  },
  orderCardActive: { borderColor: '#1E3A8A', backgroundColor: '#EFF6FF' },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  orderId: { fontWeight: '800', fontSize: 12, color: '#1E3A8A' },
  orderTitle: { fontWeight: '800', fontSize: 14, color: BALI_THEME.colors.navy },
  orderAddress: { fontSize: 12, color: '#475569', marginTop: 3 },
  orderMeta: { fontSize: 11, fontWeight: '700', color: BALI_THEME.colors.navy, marginTop: 6 },
  panelBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 8,
  },
  panelHeading: { fontSize: 15, fontWeight: '800', color: BALI_THEME.colors.navy, marginBottom: 8 },
  closedNotice: {
    marginTop: 12,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
  },
  closedNoticeText: { fontSize: 12, color: '#475569', fontWeight: '600' },
  label: { fontSize: 12, fontWeight: '700', color: '#334155', marginTop: 12, marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: BALI_THEME.colors.navy,
  },
  rabPreviewText: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '700',
    color: '#B45309',
  },
  tukangRow: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
  },
  tukangRowActive: { borderColor: BALI_THEME.colors.navy, backgroundColor: '#FEF3C7' },
  tukangTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  tukangName: { fontWeight: '800', fontSize: 13, color: BALI_THEME.colors.navy },
  areaMatchBadge: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803D',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tukangSpec: { fontSize: 11, color: '#475569', marginTop: 2 },
  stepButtonRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  secondaryActionBtn: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  secondaryActionText: { fontSize: 12, fontWeight: '700', color: '#1D4ED8' },
  amberActionBtn: {
    flex: 1,
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  amberActionText: { fontSize: 12, fontWeight: '700', color: '#92400E' },
  saveBtn: {
    backgroundColor: BALI_THEME.colors.navy,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  terminalRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  completeBtn: {
    flex: 1,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  completeBtnText: { fontSize: 12, fontWeight: '700', color: '#15803D' },
  cancelOrderBtn: {
    flex: 1,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelOrderText: { fontSize: 12, fontWeight: '700', color: '#B91C1C' },
  disabledBtn: { opacity: 0.6 },
});`,
  },
];
