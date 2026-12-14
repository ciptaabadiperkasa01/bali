export interface TukangCodeArtifact {
  id: 'tukangJobService' | 'tukangHomeScreen' | 'tukangJobDetailScreen';
  filename: string;
  path: string;
  language: 'ts' | 'tsx';
  summary: string;
  code: string;
}

export const TUKANG_BLUEPRINT_ARTIFACTS: TukangCodeArtifact[] = [
  {
    id: 'tukangJobService',
    filename: 'tukangJobService.ts',
    path: 'src/services/tukangJobService.ts',
    language: 'ts',
    summary:
      'Service Supabase khusus role Tukang/Mandor: mengambil daftar tugas aktif tanpa mengekspos margin/RAB pemilik, upload foto hasil kerja harian ke Supabase Storage, dan update 4 tahap status kerja beserta catatan kendala/kebutuhan material.',
    code: `import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';
import type { BaliRegency, OrderStatus } from '../types/database';

export type TukangWorkStage =
  | 'menuju_lokasi'
  | 'mulai_bekerja'
  | 'progres_harian'
  | 'pekerjaan_selesai';

export interface TukangProgressLog {
  id: string;
  stage: TukangWorkStage;
  progressPercent: number;
  photoUrl: string;
  note: string;
  materialRequest: string;
  createdAt: string;
  authorName: string;
}

export interface TukangAssignedJob {
  assignmentId: string;
  orderId: string;
  orderCode: string;
  serviceTitle: string;
  regency: BaliRegency;
  district: string;
  addressDetail: string;
  landmarkNote: string;
  latitude: number;
  longitude: number;
  areaM2: number;
  scheduledStartDate: string;
  estimatedDurationDays: number;
  workScopeChecklist: string[]; // Rincian teknis saja (tanpa margin keuntungan admin)
  teamRole: 'Mandor Utama' | 'Anggota Tim';
  teamMembersLabel: string;
  orderStatus: OrderStatus;
  workStage: TukangWorkStage;
  progressPercent: number;
  dailyLogs: TukangProgressLog[];
}

export const WORK_STAGE_META: Record<
  TukangWorkStage,
  { label: string; nextStage: TukangWorkStage | null; minProgress: number }
> = {
  menuju_lokasi: {
    label: 'Menuju Lokasi',
    nextStage: 'mulai_bekerja',
    minProgress: 20,
  },
  mulai_bekerja: {
    label: 'Mulai Bekerja',
    nextStage: 'progres_harian',
    minProgress: 35,
  },
  progres_harian: {
    label: 'Progres Harian',
    nextStage: 'pekerjaan_selesai',
    minProgress: 65,
  },
  pekerjaan_selesai: {
    label: 'Pekerjaan Selesai',
    nextStage: null,
    minProgress: 100,
  },
};

export async function fetchTukangAssignedJobs(
  tukangId: string
): Promise<TukangAssignedJob[]> {
  // Query khusus lapangan: sengaja tidak mengambil kolom total_rab_amount / margin admin
  const { data, error } = await supabase
    .from('tukang_assignments')
    .select(
      \`
      id,
      role_in_team,
      instruction_note,
      work_stage,
      scheduled_start_date,
      order:orders(
        id,
        order_code,
        regency,
        district,
        address_detail,
        landmark_note,
        latitude,
        longitude,
        area_m2,
        estimated_duration_days,
        status,
        progress_percent,
        notes,
        service:services_catalog(name, default_scope_items)
      )
    \`
    )
    .eq('tukang_id', tukangId)
    .order('assigned_at', { ascending: false });

  if (error) throw error;

  const jobs = (data ?? []).map((row: any): TukangAssignedJob => {
    const ord = row.order;
    const scopeItems: string[] = Array.isArray(ord?.service?.default_scope_items)
      ? ord.service.default_scope_items
      : [ord?.notes || 'Pelaksanaan pekerjaan sesuai arahan Mandor & standar SNI'];

    return {
      assignmentId: row.id,
      orderId: ord.id,
      orderCode: ord.order_code,
      serviceTitle: ord?.service?.name ?? 'Pekerjaan Konstruksi Bali',
      regency: ord.regency,
      district: ord.district,
      addressDetail: ord.address_detail,
      landmarkNote: ord.landmark_note ?? '-',
      latitude: Number(ord.latitude ?? -8.65),
      longitude: Number(ord.longitude ?? 115.2167),
      areaM2: Number(ord.area_m2 ?? 0),
      scheduledStartDate: row.scheduled_start_date ?? 'Segera',
      estimatedDurationDays: Number(ord.estimated_duration_days ?? 14),
      workScopeChecklist: row.instruction_note
        ? [row.instruction_note, ...scopeItems]
        : scopeItems,
      teamRole: row.role_in_team === 'mandor' ? 'Mandor Utama' : 'Anggota Tim',
      teamMembersLabel: 'Tim Terverifikasi Bali Konstruksi',
      orderStatus: ord.status,
      workStage: (row.work_stage ?? 'menuju_lokasi') as TukangWorkStage,
      progressPercent: Number(ord.progress_percent ?? 15),
      dailyLogs: [],
    };
  });

  return jobs;
}

export async function pickAndUploadProgressPhoto(
  orderCode: string,
  source: 'camera' | 'gallery'
): Promise<string> {
  const permission =
    source === 'camera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    throw new Error('Izin kamera/galeri diperlukan untuk mengunggah foto progres kerja.');
  }

  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync({ quality: 0.78, allowsEditing: true })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.78,
        });

  if (result.canceled || !result.assets?.[0]) {
    throw new Error('Pengambilan foto dibatalkan.');
  }

  const asset = result.assets[0];
  const fileExt = asset.uri.split('.').pop() || 'jpg';
  const storagePath = \`\${orderCode}/daily-\${Date.now()}.\${fileExt}\`;

  const response = await fetch(asset.uri);
  const blob = await response.blob();

  const { error: uploadError } = await supabase.storage
    .from('progress-photos')
    .upload(storagePath, blob, { contentType: 'image/jpeg', upsert: false });

  if (uploadError) throw uploadError;

  const { data: publicData } = supabase.storage
    .from('progress-photos')
    .getPublicUrl(storagePath);

  return publicData.publicUrl;
}

export async function submitTukangDailyReport(params: {
  assignmentId: string;
  orderId: string;
  tukangId: string;
  stage: TukangWorkStage;
  progressPercent: number;
  photoUrl: string;
  fieldNote: string;
  materialRequest?: string;
}) {
  if (!params.photoUrl.trim()) {
    throw new Error('Foto hasil kerja harian wajib diunggah sebelum mengirim laporan.');
  }
  if (params.fieldNote.trim().length < 8) {
    throw new Error('Isi catatan progres/kendala lapangan minimal 8 karakter.');
  }

  const isCompleted = params.stage === 'pekerjaan_selesai' || params.progressPercent >= 100;
  const finalPercent = isCompleted ? 100 : Math.min(99, Math.max(10, params.progressPercent));

  const { error: logErr } = await supabase.from('tukang_progress_logs').insert({
    order_id: params.orderId,
    tukang_id: params.tukangId,
    work_stage: params.stage,
    progress_percent: finalPercent,
    photo_url: params.photoUrl,
    field_note: params.fieldNote.trim(),
    material_request: params.materialRequest?.trim() || null,
  });

  if (logErr) throw logErr;

  await supabase
    .from('tukang_assignments')
    .update({ work_stage: params.stage })
    .eq('id', params.assignmentId);

  const { error: orderErr } = await supabase
    .from('orders')
    .update({
      progress_percent: finalPercent,
      status: isCompleted ? 'completed' : 'in_progress',
      latest_daily_note: params.fieldNote.trim(),
      latest_progress_photo_url: params.photoUrl,
    })
    .eq('id', params.orderId);

  if (orderErr) throw orderErr;
}
`,
  },
  {
    id: 'tukangHomeScreen',
    filename: 'TukangHomeScreen.tsx',
    path: 'src/screens/tukang/TukangHomeScreen.tsx',
    language: 'tsx',
    summary:
      'Halaman utama aplikasi versi Tukang/Mandor: menampilkan daftar tugas aktif dari Pemilik Aplikasi, jadwal mulai, rincian pekerjaan lapangan (tanpa margin keuntungan admin), serta tombol navigasi Google Maps langsung.',
    code: `import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  fetchTukangAssignedJobs,
  WORK_STAGE_META,
  type TukangAssignedJob,
} from '../../services/tukangJobService';
import { supabase } from '../../services/supabase';

export default function TukangHomeScreen() {
  const navigation = useNavigation<any>();
  const [jobs, setJobs] = useState<TukangAssignedJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'completed'>('active');

  const loadJobs = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const list = await fetchTukangAssignedJobs(user.id);
      setJobs(list);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();

    // Subscribe notifikasi tugas baru secara real-time saat Admin melakukan dispatch
    const channel = supabase
      .channel('tukang-task-feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tukang_assignments' },
        () => loadJobs()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadJobs]);

  const openGoogleMapsNavigation = (lat: number, lng: number) => {
    const url = \`https://www.google.com/maps/dir/?api=1&destination=\${lat},\${lng}&travelmode=driving\`;
    Linking.openURL(url);
  };

  const filteredJobs = jobs.filter((job) =>
    activeTab === 'active'
      ? job.orderStatus !== 'completed' && job.orderStatus !== 'cancelled'
      : job.orderStatus === 'completed'
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      {/* Header Navy Mitra Tukang/Mandor */}
      <View className="bg-slate-900 px-5 pt-4 pb-5">
        <Text className="text-xs font-semibold text-amber-400">
          Mitra Lapangan Bali Konstruksi
        </Text>
        <Text className="mt-1 text-xl font-bold text-white">
          Daftar Tugas Proyek Anda
        </Text>
        <Text className="mt-0.5 text-xs text-slate-300">
          Tugas didistribusikan langsung oleh Admin Pusat. Unggah foto progres setiap hari.
        </Text>

        {/* Segmented Filter Aktif / Selesai */}
        <View className="mt-4 flex-row rounded-xl bg-slate-800 p-1">
          {[
            {
              id: 'active',
              label: \`Tugas Aktif (\${jobs.filter((j) => j.orderStatus !== 'completed' && j.orderStatus !== 'cancelled').length})\`,
            },
            { id: 'completed', label: \`Selesai (\${jobs.filter((j) => j.orderStatus === 'completed').length})\` },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTab(tab.id as 'active' | 'completed')}
              className={\`flex-1 items-center rounded-lg py-2.5 \${
                activeTab === tab.id ? 'bg-amber-500' : 'bg-transparent'
              }\`}
            >
              <Text
                className={\`text-xs font-bold \${
                  activeTab === tab.id ? 'text-slate-900' : 'text-slate-300'
                }\`}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#0F172A" />
        </View>
      ) : (
        <ScrollView
          className="flex-1 px-4 pt-4"
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadJobs();
              }}
            />
          }
        >
          {filteredJobs.length === 0 ? (
            <View className="mt-10 items-center rounded-2xl border border-slate-200 bg-white p-8">
              <Ionicons name="construct-outline" size={32} color="#94A3B8" />
              <Text className="mt-3 text-sm font-bold text-slate-900">
                Belum Ada Tugas pada Tab Ini
              </Text>
              <Text className="mt-1 text-center text-xs text-slate-500">
                Anda akan menerima notifikasi otomatis begitu Admin menugaskan proyek baru di Bali.
              </Text>
            </View>
          ) : (
            filteredJobs.map((job) => {
              const stageInfo = WORK_STAGE_META[job.workStage];
              return (
                <View
                  key={job.assignmentId}
                  className="mb-4 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  {/* Kode Order & Jadwal Mulai */}
                  <View className="flex-row items-center justify-between">
                    <Text className="font-mono text-xs font-bold text-slate-900">
                      {job.orderCode} · {job.teamRole}
                    </Text>
                    <Text className="text-xs font-semibold text-amber-700">
                      {stageInfo.label}
                    </Text>
                  </View>

                  <Text className="mt-1.5 text-base font-bold text-slate-900">
                    {job.serviceTitle}
                  </Text>
                  <Text className="mt-0.5 text-xs text-slate-600">
                    Mulai: {job.scheduledStartDate} · Target {job.estimatedDurationDays} hari · Luas{' '}
                    {job.areaM2} m2
                  </Text>

                  {/* Alamat Proyek */}
                  <View className="mt-3 rounded-xl bg-slate-50 p-3">
                    <Text className="text-xs font-semibold text-slate-800">
                      {job.district}, {job.regency}
                    </Text>
                    <Text className="mt-0.5 text-xs text-slate-600">
                      {job.addressDetail} (Patokan: {job.landmarkNote})
                    </Text>
                  </View>

                  {/* Rincian Pekerjaan Teknis (Tanpa Margin Pemilik) */}
                  <View className="mt-3">
                    <Text className="text-[11px] font-semibold text-slate-500">
                      Rincian Pekerjaan Lapangan:
                    </Text>
                    {job.workScopeChecklist.slice(0, 2).map((scope, idx) => (
                      <Text key={idx} className="mt-1 text-xs text-slate-700">
                        • {scope}
                      </Text>
                    ))}
                  </View>

                  {/* Progress Bar */}
                  <View className="mt-3">
                    <View className="mb-1 flex-row justify-between">
                      <Text className="text-xs font-semibold text-slate-700">
                        Progres Pengerjaan
                      </Text>
                      <Text className="text-xs font-bold text-slate-900">
                        {job.progressPercent}%
                      </Text>
                    </View>
                    <View className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <View
                        className="h-full bg-amber-500"
                        style={{ width: \`\${job.progressPercent}%\` }}
                      />
                    </View>
                  </View>

                  {/* Action Buttons: Google Maps + Detail & Laporan Harian */}
                  <View className="mt-4 flex-row gap-2.5">
                    <TouchableOpacity
                      onPress={() =>
                        openGoogleMapsNavigation(job.latitude, job.longitude)
                      }
                      className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-3"
                    >
                      <Ionicons name="navigate-outline" size={16} color="#0F172A" />
                      <Text className="text-xs font-bold text-slate-900">
                        Google Maps
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate('TukangJobDetail', { job })
                      }
                      className="flex-[1.4] flex-row items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-3"
                    >
                      <Ionicons name="camera-outline" size={16} color="#F59E0B" />
                      <Text className="text-xs font-bold text-white">
                        Update &amp; Foto Harian
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'tukangJobDetailScreen',
    filename: 'TukangJobDetailScreen.tsx',
    path: 'src/screens/tukang/TukangJobDetailScreen.tsx',
    language: 'tsx',
    summary:
      'Halaman detail pekerjaan Tukang/Mandor: tombol status 4 tahap ("Menuju Lokasi" -> "Mulai Bekerja" -> "Progres Harian" -> "Pekerjaan Selesai"), wajib upload foto hasil kerja harian, serta catatan kendala/kebutuhan material yang tersinkron langsung ke Admin & Customer.',
    code: `import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  pickAndUploadProgressPhoto,
  submitTukangDailyReport,
  WORK_STAGE_META,
  type TukangAssignedJob,
  type TukangWorkStage,
} from '../../services/tukangJobService';
import { supabase } from '../../services/supabase';

const STAGE_SEQUENCE: { key: TukangWorkStage; label: string; targetPct: number }[] = [
  { key: 'menuju_lokasi', label: 'Menuju Lokasi', targetPct: 20 },
  { key: 'mulai_bekerja', label: 'Mulai Bekerja', targetPct: 35 },
  { key: 'progres_harian', label: 'Progres Harian', targetPct: 75 },
  { key: 'pekerjaan_selesai', label: 'Pekerjaan Selesai', targetPct: 100 },
];

export default function TukangJobDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const job: TukangAssignedJob = route.params.job;

  const [selectedStage, setSelectedStage] = useState<TukangWorkStage>(job.workStage);
  const [progressPercent, setProgressPercent] = useState<number>(
    Math.max(job.progressPercent, 20)
  );
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [fieldNote, setFieldNote] = useState('');
  const [materialRequest, setMaterialRequest] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSelectStage = (stage: TukangWorkStage, targetPct: number) => {
    setSelectedStage(stage);
    setProgressPercent((prev) =>
      stage === 'pekerjaan_selesai' ? 100 : Math.max(prev, targetPct)
    );
  };

  const handleUploadPhoto = async (source: 'camera' | 'gallery') => {
    try {
      setUploadingPhoto(true);
      const url = await pickAndUploadProgressPhoto(job.orderCode, source);
      setPhotoUrl(url);
    } catch (err: any) {
      Alert.alert('Upload Foto', err?.message || 'Gagal mengunggah foto progres.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmitReport = async () => {
    if (!photoUrl) {
      Alert.alert(
        'Foto Wajib Diisi',
        'Wajib unggah minimal 1 foto hasil kerja harian sebelum mengirim laporan.'
      );
      return;
    }
    if (fieldNote.trim().length < 8) {
      Alert.alert(
        'Catatan Kurang Lengkap',
        'Tuliskan ringkasan progres atau kendala/kebutuhan material di lapangan (min. 8 karakter).'
      );
      return;
    }

    try {
      setSubmitting(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Sesi tukang tidak ditemukan.');

      await submitTukangDailyReport({
        assignmentId: job.assignmentId,
        orderId: job.orderId,
        tukangId: user.id,
        stage: selectedStage,
        progressPercent,
        photoUrl,
        fieldNote,
        materialRequest,
      });

      Alert.alert(
        'Laporan Terkirim',
        \`Status "\${WORK_STAGE_META[selectedStage].label}" & foto progres berhasil dikirim ke Dashboard Admin dan Customer.\`,
        [{ text: 'Kembali', onPress: () => navigation.goBack() }]
      );
    } catch (err: any) {
      Alert.alert('Gagal Mengirim', err?.message || 'Terjadi kesalahan saat menyimpan laporan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Top Bar */}
      <View className="flex-row items-center justify-between border-b border-slate-200 px-4 py-3.5">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="flex-row items-center gap-1"
        >
          <Ionicons name="arrow-back" size={20} color="#0F172A" />
          <Text className="text-sm font-bold text-slate-900">Detail Tugas</Text>
        </TouchableOpacity>
        <Text className="font-mono text-xs font-bold text-slate-500">
          {job.orderCode}
        </Text>
      </View>

      <ScrollView className="flex-1 px-5 py-4">
        {/* Ringkasan Lokasi & Navigasi Google Maps (Tanpa Harga/Margin Pemilik) */}
        <View className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <Text className="text-xs font-semibold text-amber-700">
            Jadwal Mulai: {job.scheduledStartDate} · Target {job.estimatedDurationDays} Hari
          </Text>
          <Text className="mt-1 text-lg font-bold text-slate-900">
            {job.serviceTitle}
          </Text>
          <Text className="mt-1 text-xs text-slate-700">
            {job.addressDetail}, Kec. {job.district}, {job.regency}
          </Text>
          <Text className="mt-0.5 text-xs text-slate-500">
            Patokan: {job.landmarkNote}
          </Text>

          <TouchableOpacity
            onPress={() =>
              Linking.openURL(
                \`https://www.google.com/maps/dir/?api=1&destination=\${job.latitude},\${job.longitude}&travelmode=driving\`
              )
            }
            className="mt-3 flex-row items-center justify-center gap-2 rounded-xl bg-slate-900 py-3"
          >
            <Ionicons name="navigate" size={16} color="#F59E0B" />
            <Text className="text-xs font-bold text-white">
              Buka Navigasi Google Maps ({job.latitude.toFixed(4)}, {job.longitude.toFixed(4)})
            </Text>
          </TouchableOpacity>
        </View>

        {/* Rincian Pekerjaan Teknis */}
        <View className="mt-5">
          <Text className="text-sm font-bold text-slate-900">
            Rincian Pekerjaan &amp; Instruksi Mandor
          </Text>
          <View className="mt-2 rounded-2xl border border-slate-200 bg-white p-4">
            {job.workScopeChecklist.map((item, idx) => (
              <Text key={idx} className="mb-1.5 text-xs leading-relaxed text-slate-700">
                {idx + 1}. {item}
              </Text>
            ))}
          </View>
        </View>

        {/* 1. Tombol Status Kerja 4 Tahap */}
        <View className="mt-6">
          <Text className="text-sm font-bold text-slate-900">
            1. Pilih Status Kerja Saat Ini
          </Text>
          <View className="mt-2.5 flex-row flex-wrap gap-2">
            {STAGE_SEQUENCE.map((st) => {
              const active = selectedStage === st.key;
              return (
                <TouchableOpacity
                  key={st.key}
                  onPress={() => handleSelectStage(st.key, st.targetPct)}
                  className={\`rounded-xl border px-3.5 py-2.5 \${
                    active
                      ? 'border-slate-900 bg-slate-900'
                      : 'border-slate-200 bg-slate-50'
                  }\`}
                >
                  <Text
                    className={\`text-xs font-bold \${
                      active ? 'text-amber-400' : 'text-slate-700'
                    }\`}
                  >
                    {st.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 2. Wajib Upload Foto Hasil Kerja Harian */}
        <View className="mt-6">
          <Text className="text-sm font-bold text-slate-900">
            2. Foto Hasil Kerja Harian (Wajib)
          </Text>
          <Text className="mt-0.5 text-xs text-slate-500">
            Foto langsung terkirim ke Dashboard Pemilik Aplikasi dan halaman Customer.
          </Text>

          {photoUrl ? (
            <View className="mt-3 overflow-hidden rounded-2xl border border-slate-200">
              <Image
                source={{ uri: photoUrl }}
                className="h-44 w-full bg-slate-100"
                resizeMode="cover"
              />
              <TouchableOpacity
                onPress={() => setPhotoUrl('')}
                className="items-center bg-slate-100 py-2.5"
              >
                <Text className="text-xs font-semibold text-red-600">
                  Ganti Foto Progres
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View className="mt-3 flex-row gap-3">
              <TouchableOpacity
                disabled={uploadingPhoto}
                onPress={() => handleUploadPhoto('camera')}
                className="flex-1 items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 py-4"
              >
                {uploadingPhoto ? (
                  <ActivityIndicator color="#0F172A" />
                ) : (
                  <>
                    <Ionicons name="camera" size={22} color="#0F172A" />
                    <Text className="mt-1.5 text-xs font-bold text-slate-900">
                      Ambil Foto Kamera
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                disabled={uploadingPhoto}
                onPress={() => handleUploadPhoto('gallery')}
                className="flex-1 items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 py-4"
              >
                <Ionicons name="images" size={22} color="#0F172A" />
                <Text className="mt-1.5 text-xs font-bold text-slate-900">
                  Pilih dari Galeri
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* 3. Catatan Lapangan & Kebutuhan Material */}
        <View className="mt-6">
          <Text className="text-sm font-bold text-slate-900">
            3. Catatan Progres, Kendala &amp; Kebutuhan Material
          </Text>
          <TextInput
            multiline
            numberOfLines={3}
            value={fieldNote}
            onChangeText={setFieldNote}
            placeholder="Contoh: Pemasangan batu paras sisi utara selesai 70%. Cuaca mendung sore hari."
            className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-900"
          />
          <TextInput
            value={materialRequest}
            onChangeText={setMaterialRequest}
            placeholder="Kebutuhan material tambahan (opsional): mis. tambah 5 sak semen"
            className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-900"
          />
        </View>

        {/* Submit Laporan Harian */}
        <TouchableOpacity
          disabled={submitting}
          onPress={handleSubmitReport}
          className="mt-6 mb-10 items-center rounded-xl bg-amber-500 py-4"
        >
          {submitting ? (
            <ActivityIndicator color="#0F172A" />
          ) : (
            <Text className="text-sm font-bold text-slate-900">
              Kirim Status &amp; Foto Laporan ({progressPercent}%)
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
];
