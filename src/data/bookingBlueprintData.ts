export interface BookingCodeArtifact {
  id:
    | 'bookingValidation'
    | 'storageService'
    | 'mapPinPicker'
    | 'createOrderScreen'
    | 'orderConfirmation';
  filename: string;
  path: string;
  language: 'ts' | 'tsx';
  summary: string;
  code: string;
}

export const BOOKING_BLUEPRINT_ARTIFACTS: BookingCodeArtifact[] = [
  {
    id: 'bookingValidation',
    filename: 'bookingValidation.ts',
    path: 'src/utils/bookingValidation.ts',
    language: 'ts',
    summary:
      'Skema validasi form pemesanan cerdas (panjang x lebar, batas koordinat Provinsi Bali, jadwal WITA, sistem kerja) serta generator tautan WhatsApp Admin otomatis dengan ID Pesanan.',
    code: `export type WorkSystemType =
  | 'survei_dulu'
  | 'borongan_jasa'
  | 'borongan_terima_beres';

export interface BookingFormValues {
  serviceId: string;
  serviceName: string;
  subServiceName: string;
  workSystem: WorkSystemType;
  lengthMeters: string;
  widthMeters: string;
  projectNotes: string;
  regency: string;
  district: string;
  addressDetail: string;
  landmarkNote: string;
  latitude: number | null;
  longitude: number | null;
  surveyDate: string; // YYYY-MM-DD
  surveyTimeSlot: string; // Misal: '09:00 WITA'
  mediaCount: number;
}

export interface BookingValidationErrors {
  subServiceName?: string;
  dimensions?: string;
  projectNotes?: string;
  locationPin?: string;
  addressDetail?: string;
  surveySchedule?: string;
}

const BALI_BOUNDS = {
  minLat: -8.88,
  maxLat: -8.04,
  minLng: 114.40,
  maxLng: 115.75,
};

export const WORK_SYSTEM_LABELS: Record<WorkSystemType, string> = {
  survei_dulu: 'Survei Lokasi Dulu (Verifikasi & Hitung RAB)',
  borongan_jasa: 'Borongan Jasa Saja (Material dari Customer)',
  borongan_terima_beres: 'Borongan Terima Beres (Jasa + Material)',
};

export function validateBookingForm(values: BookingFormValues): {
  isValid: boolean;
  errors: BookingValidationErrors;
  calculatedAreaM2: number;
} {
  const errors: BookingValidationErrors = {};

  if (!values.subServiceName.trim()) {
    errors.subServiceName = 'Pilih sub-layanan konstruksi terlebih dahulu.';
  }

  const p = Number(values.lengthMeters);
  const l = Number(values.widthMeters);
  const calculatedAreaM2 = Number.isFinite(p) && Number.isFinite(l) ? +(p * l).toFixed(2) : 0;

  if (!p || !l || p <= 0 || l <= 0) {
    errors.dimensions = 'Masukkan perkiraan panjang dan lebar yang valid (> 0 meter).';
  }

  if (values.projectNotes.trim().length < 12) {
    errors.projectNotes = 'Jelaskan kebutuhan proyek minimal 12 karakter agar Admin mudah menganalisis.';
  }

  if (
    values.latitude == null ||
    values.longitude == null ||
    values.latitude < BALI_BOUNDS.minLat ||
    values.latitude > BALI_BOUNDS.maxLat ||
    values.longitude < BALI_BOUNDS.minLng ||
    values.longitude > BALI_BOUNDS.maxLng
  ) {
    errors.locationPin = 'Geser pin peta tepat ke lokasi proyek Anda di Provinsi Bali.';
  }

  if (values.addressDetail.trim().length < 8) {
    errors.addressDetail = 'Alamat jalan dan catatan patokan gang wajib diisi.';
  }

  if (!values.surveyDate || !values.surveyTimeSlot) {
    errors.surveySchedule = 'Pilih tanggal dan jam kunjungan survei (WITA).';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    calculatedAreaM2,
  };
}

export function buildAdminWhatsAppUrl(params: {
  adminPhoneE164?: string; // Default nomor Admin Bali Konstruksi
  orderCode: string;
  customerName: string;
  serviceName: string;
  subServiceName: string;
  workSystem: WorkSystemType;
  areaM2: number;
  locationLabel: string;
  landmarkNote: string;
  surveySchedule: string;
  latitude: number;
  longitude: number;
}): string {
  const targetPhone = (params.adminPhoneE164 ?? '6285184629758').replace(/\\D/g, '');
  const mapsLink = \`https://maps.google.com/?q=\${params.latitude.toFixed(6)},\${params.longitude.toFixed(6)}\`;

  const message = [
    'Om Swastiastu Admin Bali Konstruksi,',
    \`Saya baru saja membuat pesanan baru dengan rincian:\`,
    '',
    \`• ID Pesanan: *\${params.orderCode}*\`,
    \`• Pemesan: \${params.customerName}\`,
    \`• Layanan: \${params.serviceName} (\${params.subServiceName})\`,
    \`• Sistem Kerja: \${WORK_SYSTEM_LABELS[params.workSystem]}\`,
    \`• Estimasi Luas: \${params.areaM2} m2\`,
    \`• Lokasi: \${params.locationLabel}\`,
    \`• Patokan: \${params.landmarkNote || '-'}\`,
    \`• Jadwal Survei: \${params.surveySchedule}\`,
    \`• Pin Peta: \${mapsLink}\`,
    '',
    'Mohon konfirmasi jadwal survei dan estimasi RAB. Suksma.',
  ].join('\\n');

  return \`https://wa.me/\${targetPhone}?text=\${encodeURIComponent(message)}\`;
}`,
  },
  {
    id: 'storageService',
    filename: 'storageUploadService.ts',
    path: 'src/services/storageUploadService.ts',
    language: 'ts',
    summary:
      'Integrasi Expo Image Picker (Kamera & Galeri untuk Foto maupun Video kondisi lapangan) lalu mengunggah file ke Supabase Storage bucket order-media.',
    code: `import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

export interface SelectedSiteMedia {
  uri: string;
  type: 'image' | 'video';
  fileName: string;
  mimeType: string;
}

export async function pickSiteMediaFromGallery(): Promise<SelectedSiteMedia[]> {
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    throw new Error('Izin akses galeri diperlukan untuk mengunggah foto/video kondisi proyek.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images', 'videos'],
    allowsMultipleSelection: true,
    selectionLimit: 5,
    quality: 0.75,
    videoMaxDuration: 30,
  });

  if (result.canceled) return [];

  return result.assets.map((asset, idx) => ({
    uri: asset.uri,
    type: asset.type === 'video' ? 'video' : 'image',
    fileName: asset.fileName ?? \`site-\${Date.now()}-\${idx}.\${asset.type === 'video' ? 'mp4' : 'jpg'}\`,
    mimeType: asset.mimeType ?? (asset.type === 'video' ? 'video/mp4' : 'image/jpeg'),
  }));
}

export async function captureSitePhotoWithCamera(): Promise<SelectedSiteMedia | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    throw new Error('Izin kamera diperlukan untuk memotret kondisi bangunan saat ini.');
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images', 'videos'],
    quality: 0.75,
    videoMaxDuration: 30,
  });

  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];

  return {
    uri: asset.uri,
    type: asset.type === 'video' ? 'video' : 'image',
    fileName: asset.fileName ?? \`cam-\${Date.now()}.\${asset.type === 'video' ? 'mp4' : 'jpg'}\`,
    mimeType: asset.mimeType ?? (asset.type === 'video' ? 'video/mp4' : 'image/jpeg'),
  };
}

export async function uploadOrderMediaToSupabase(
  userId: string,
  orderTempKey: string,
  mediaList: SelectedSiteMedia[]
): Promise<string[]> {
  const uploadedUrls: string[] = [];

  for (const media of mediaList) {
    const response = await fetch(media.uri);
    const arrayBuffer = await response.arrayBuffer();
    const storagePath = \`\${userId}/\${orderTempKey}/\${Date.now()}-\${media.fileName}\`;

    const { error } = await supabase.storage
      .from('order-media')
      .upload(storagePath, arrayBuffer, {
        contentType: media.mimeType,
        upsert: false,
      });

    if (error) {
      throw new Error(\`Gagal mengunggah \${media.fileName}: \${error.message}\`);
    }

    const { data: publicUrlData } = supabase.storage
      .from('order-media')
      .getPublicUrl(storagePath);

    uploadedUrls.push(publicUrlData.publicUrl);
  }

  return uploadedUrls;
}`,
  },
  {
    id: 'mapPinPicker',
    filename: 'BaliMapPinPicker.tsx',
    path: 'src/components/customer/BaliMapPinPicker.tsx',
    language: 'tsx',
    summary:
      'Komponen peta interaktif berbasis react-native-maps (Google Maps Provider) agar customer dapat menggeser pin tepat ke titik proyek di Bali serta mengisi patokan jalan/gang.',
    code: `import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, type Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { Crosshair, MapPin } from 'lucide-react-native';
import { BALI_THEME } from '../../constants/theme';

interface BaliMapPinPickerProps {
  latitude: number;
  longitude: number;
  onChangeCoordinates: (lat: number, lng: number) => void;
  error?: string;
}

export function BaliMapPinPicker({
  latitude,
  longitude,
  onChangeCoordinates,
  error,
}: BaliMapPinPickerProps) {
  const region: Region = {
    latitude,
    longitude,
    latitudeDelta: 0.012,
    longitudeDelta: 0.012,
  };

  const handleUseCurrentGps = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    onChangeCoordinates(pos.coords.latitude, pos.coords.longitude);
  };

  return (
    <View className="mb-4">
      <View className="mb-2 flex-row items-center justify-between">
        <Text className="text-xs font-sans-semibold text-navy-900">
          Pin Lokasi Proyek di Peta Bali
        </Text>
        <TouchableOpacity
          onPress={handleUseCurrentGps}
          className="flex-row items-center gap-1 min-h-[36px] px-2"
        >
          <Crosshair size={14} color={BALI_THEME.colors.amberHover} />
          <Text className="text-xs font-sans-semibold text-amber-700">
            Gunakan GPS Saat Ini
          </Text>
        </TouchableOpacity>
      </View>

      <View className="h-52 w-full overflow-hidden rounded-2xl border border-slate-200">
        <MapView
          provider={PROVIDER_GOOGLE}
          style={{ flex: 1 }}
          region={region}
          onPress={(e) => {
            const coord = e.nativeEvent.coordinate;
            onChangeCoordinates(coord.latitude, coord.longitude);
          }}
        >
          <Marker
            draggable
            coordinate={{ latitude, longitude }}
            onDragEnd={(e) => {
              const coord = e.nativeEvent.coordinate;
              onChangeCoordinates(coord.latitude, coord.longitude);
            }}
            title="Lokasi Proyek"
            description="Tahan dan geser pin ke titik bangunan Anda"
          />
        </MapView>
      </View>

      <View className="mt-2 flex-row items-center justify-between rounded-xl bg-slate-50 px-3 py-2 border border-slate-200">
        <View className="flex-row items-center gap-1.5">
          <MapPin size={14} color={BALI_THEME.colors.navyPrimary} />
          <Text className="text-[11px] font-sans text-slate-600">
            Tahan &amp; geser pin merah untuk presisi lokasi
          </Text>
        </View>
        <Text className="text-[11px] font-mono text-navy-900">
          {latitude.toFixed(5)}, {longitude.toFixed(5)}
        </Text>
      </View>

      {error ? <Text className="mt-1 text-xs text-red-600">{error}</Text> : null}
    </View>
  );
}`,
  },
  {
    id: 'createOrderScreen',
    filename: 'BookingFormScreen.tsx',
    path: 'src/screens/customer/BookingFormScreen.tsx',
    language: 'tsx',
    summary:
      'Form Pemesanan Proyek Bali Konstruksi: pilih sistem kerja, validasi nama & nomor WhatsApp (+62), 9 Kabupaten/Kota Bali, koordinat GPS, foto kamera/galeri + hapus foto, simpan ke Supabase dengan fallback lokal aman (tanpa duplikasi), serta kirim detail ke WhatsApp Admin (+6285184629758).',
    code: `import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import Constants from 'expo-constants';
import { BALI_REGENCIES, SERVICES_CATALOG } from '../../constants/servicesData';
import { isSupabaseConfigured, supabase, uploadLocalFileToStorage } from '../../services/supabaseClient';
import { normalizeIndonesianPhone } from '../../utils/formatters';
import type { BaliRegency, OrderRecord, ServiceItem } from '../../types/database.types';

type WorkMode = OrderRecord['workMode'];

export interface BookingFormScreenProps {
  service?: ServiceItem;
  initialRegency?: BaliRegency;
  onBack?: () => void;
  onOrderCreated?: (order: OrderRecord) => void;
  navigation?: {
    goBack: () => void;
    navigate: (screen: string, params?: Record<string, unknown>) => void;
  };
  route?: {
    params?: {
      service?: ServiceItem;
      initialRegency?: BaliRegency;
    };
  };
}

const WORK_MODES: { key: WorkMode; label: string; desc: string }[] = [
  {
    key: 'SURVEI_DULU',
    label: 'Survei Lokasi Dulu',
    desc: 'Cek lapangan & hitung RAB akurat sebelum eksekusi',
  },
  {
    key: 'BORONGAN_JASA',
    label: 'Borongan Jasa Saja',
    desc: 'Upah tukang & tim kerja, material disiapkan customer',
  },
  {
    key: 'TERIMA_BERES',
    label: 'Borongan Terima Beres',
    desc: 'Pekerjaan + material terukur sesuai RAB pemilik',
  },
];

const BALI_BOUNDS = {
  minLat: -8.88,
  maxLat: -8.04,
  minLng: 114.4,
  maxLng: 115.75,
};

export const BookingFormScreen: React.FC<BookingFormScreenProps> = ({
  service: serviceProp,
  initialRegency: regencyProp,
  onBack,
  onOrderCreated,
  navigation,
  route,
}) => {
  const service = serviceProp ?? route?.params?.service ?? SERVICES_CATALOG[0];
  const [selectedRegency, setSelectedRegency] = useState<BaliRegency>(
    regencyProp ?? route?.params?.initialRegency ?? 'Badung'
  );

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [workMode, setWorkMode] = useState<WorkMode>('SURVEI_DULU');
  const [areaSize, setAreaSize] = useState('');
  const [scheduleNote, setScheduleNote] = useState('Besok pagi (09.00 WITA)');
  const [addressNote, setAddressNote] = useState('');
  const [coordsText, setCoordsText] = useState('');
  const [description, setDescription] = useState('');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [locatingGps, setLocatingGps] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleGoBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    navigation?.goBack();
  };

  const handlePickPhoto = async (fromCamera: boolean) => {
    try {
      const permission = fromCamera
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Izin Diperlukan',
          'Izinkan akses kamera atau galeri untuk melampirkan foto kondisi lokasi.'
        );
        return;
      }

      const result = fromCamera
        ? await ImagePicker.launchCameraAsync({ quality: 0.65, allowsEditing: true })
        : await ImagePicker.launchImageLibraryAsync({ quality: 0.65, allowsEditing: true });

      if (!result.canceled && result.assets[0]?.uri) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Gagal', 'Tidak dapat membuka kamera atau galeri saat ini.');
    }
  };

  const handleUseCurrentGps = async () => {
    setLocatingGps(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin Lokasi Ditolak', 'Aktifkan izin lokasi untuk mengambil koordinat proyek.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const { latitude, longitude } = pos.coords;

      const isInsideBali =
        latitude >= BALI_BOUNDS.minLat &&
        latitude <= BALI_BOUNDS.maxLat &&
        longitude >= BALI_BOUNDS.minLng &&
        longitude <= BALI_BOUNDS.maxLng;

      setCoordsText(\`\${latitude.toFixed(6)}, \${longitude.toFixed(6)}\`);

      if (!isInsideBali) {
        Alert.alert(
          'Di Luar Wilayah Bali',
          'Koordinat GPS terdeteksi di luar Pulau Bali. Pastikan patokan alamat Bali diisi dengan jelas.'
        );
      }
    } catch {
      Alert.alert('Lokasi Gagal', 'Gagal mengambil koordinat GPS. Isi patokan alamat secara manual.');
    } finally {
      setLocatingGps(false);
    }
  };

  const buildOrderSummaryText = (orderId: string, normalizedWaDisplay: string) => {
    const modeLabel = WORK_MODES.find((m) => m.key === workMode)?.label ?? workMode;
    return [
      'Om Swastiastu Admin Bali Konstruksi, saya ingin memesan layanan:',
      \`• ID Pesanan: \${orderId}\`,
      \`• Layanan: \${service.title} (\${modeLabel})\`,
      \`• Nama: \${customerName.trim()} (\${normalizedWaDisplay})\`,
      \`• Wilayah: \${selectedRegency}, Bali\`,
      \`• Alamat/Patokan: \${addressNote.trim()}\`,
      coordsText ? \`• Koordinat GPS: \${coordsText}\` : '',
      areaSize.trim() ? \`• Perkiraan Luas/Volume: \${areaSize.trim()}\` : '',
      \`• Rencana Jadwal: \${scheduleNote.trim()}\`,
      \`• Catatan: \${description.trim() || '-'}\`,
    ]
      .filter(Boolean)
      .join('\\n');
  };

  const openWhatsAppWithOrder = async (orderId: string, normalizedWaDisplay: string) => {
    const rawPhone =
      (Constants.expoConfig?.extra?.adminWhatsApp as string | undefined) ||
      process.env.EXPO_PUBLIC_ADMIN_WHATSAPP ||
      process.env.EXPO_PUBLIC_ADMIN_WA_NUMBER ||
      '6285184629758';
    const cleanPhone = rawPhone.replace(/\\D/g, '') || '6285184629758';
    const url = \`https://wa.me/\${cleanPhone}?text=\${encodeURIComponent(
      buildOrderSummaryText(orderId, normalizedWaDisplay)
    )}\`;

    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        Alert.alert(
          'WhatsApp Tidak Tersedia',
          'Pesanan sudah tersimpan. Hubungi Admin Bali Konstruksi di +6285184629758.'
        );
        return;
      }
      await Linking.openURL(url);
    } catch {
      Alert.alert(
        'Gagal Membuka WhatsApp',
        'Pesanan tetap tersimpan. Anda dapat menghubungi Admin di +6285184629758.'
      );
    }
  };

  const handleSubmit = async (openWaAfter: boolean) => {
    if (!customerName.trim() || customerName.trim().length < 2) {
      Alert.alert('Nama Belum Diisi', 'Masukkan nama lengkap Anda minimal 2 karakter.');
      return;
    }

    const phoneResult = normalizeIndonesianPhone(customerPhone);
    if (!phoneResult.isValid) {
      Alert.alert(
        'Nomor WhatsApp Tidak Valid',
        phoneResult.error ?? 'Masukkan nomor WhatsApp Indonesia yang aktif (contoh: 081234567890).'
      );
      return;
    }

    if (!addressNote.trim() || addressNote.trim().length < 6) {
      Alert.alert(
        'Alamat Belum Lengkap',
        \`Tuliskan alamat lengkap atau patokan lokasi proyek di \${selectedRegency}, Bali.\`
      );
      return;
    }

    setSubmitting(true);
    const localId = \`BK-\${Date.now().toString().slice(-6)}\`;

    const newOrder: OrderRecord = {
      id: localId,
      customerId: 'guest-customer',
      serviceId: service.id,
      serviceTitle: service.title,
      regency: selectedRegency,
      addressNote: \`\${addressNote.trim()}\${coordsText ? \` (\${coordsText})\` : ''}\`,
      workMode,
      status: 'MENUNGGU_KONFIRMASI',
      estimatedRab: 0,
      createdAt: new Date().toISOString(),
    };

    let savedToCloud = false;

    try {
      if (isSupabaseConfigured) {
        let uploadedPhotoUrl: string | null = null;
        if (photoUri) {
          try {
            uploadedPhotoUrl = await uploadLocalFileToStorage({
              bucket: 'order-photos',
              folderPath: \`orders/\${localId}\`,
              fileUri: photoUri,
            });
          } catch {
            uploadedPhotoUrl = null;
          }
        }

        const { error } = await supabase.from('orders').insert({
          id: newOrder.id,
          service_id: newOrder.serviceId,
          service_title: newOrder.serviceTitle,
          customer_name: customerName.trim(),
          customer_phone: phoneResult.e164,
          regency: newOrder.regency,
          address_note: newOrder.addressNote,
          work_mode: newOrder.workMode,
          area_size: areaSize.trim() || null,
          schedule_note: scheduleNote.trim(),
          description: description.trim() || null,
          photo_url: uploadedPhotoUrl,
          status: newOrder.status,
          estimated_rab: 0,
        });

        if (error) {
          throw error;
        }
        savedToCloud = true;
      }
    } catch {
      savedToCloud = false;
    } finally {
      setSubmitting(false);
    }

    // Panggil callback sekali saja agar pesanan tidak pernah terduplikasi
    if (onOrderCreated) {
      onOrderCreated(newOrder);
    } else {
      navigation?.navigate('OrderTracking', { orderId: newOrder.id });
    }

    if (openWaAfter) {
      await openWhatsAppWithOrder(localId, phoneResult.display);
    } else if (savedToCloud || !isSupabaseConfigured) {
      Alert.alert(
        'Pesanan Terkirim',
        \`Pesanan \${localId} sudah masuk dan menunggu verifikasi serta perhitungan RAB dari Pemilik Aplikasi.\`
      );
    } else {
      Alert.alert(
        'Tersimpan Lokal',
        \`Koneksi database gagal, pesanan \${localId} tetap tercatat di sesi aplikasi saat ini.\`
      );
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backBtn}>
            <Text style={styles.backText}>← Kembali</Text>
          </TouchableOpacity>
          <Text style={styles.topTitle}>Form Pemesanan</Text>
          <View style={{ width: 64 }} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.serviceBanner}>
            <Text style={styles.serviceName}>{service.title}</Text>
            <Text style={styles.serviceMeta}>
              Area: {selectedRegency}, Bali • {service.estimatedPriceText}
            </Text>
          </View>

          <Text style={styles.label}>Kabupaten / Kota di Bali *</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.regencyRow}
          >
            {BALI_REGENCIES.map((reg) => {
              const active = selectedRegency === reg;
              return (
                <TouchableOpacity
                  key={reg}
                  onPress={() => setSelectedRegency(reg)}
                  style={[styles.regencyChip, active && styles.regencyChipActive]}
                >
                  <Text style={[styles.regencyChipText, active && styles.regencyChipTextActive]}>
                    {reg}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={styles.label}>Sistem Kerja</Text>
          {WORK_MODES.map((m) => {
            const active = workMode === m.key;
            return (
              <TouchableOpacity
                key={m.key}
                style={[styles.modeCard, active && styles.modeCardActive]}
                onPress={() => setWorkMode(m.key)}
              >
                <Text style={[styles.modeTitle, active && styles.modeTitleActive]}>{m.label}</Text>
                <Text style={styles.modeDesc}>{m.desc}</Text>
              </TouchableOpacity>
            );
          })}

          <Text style={styles.label}>Nama Lengkap *</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: Wayan Wijaya"
            value={customerName}
            onChangeText={setCustomerName}
          />

          <Text style={styles.label}>Nomor WhatsApp Aktif *</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 081234567890"
            keyboardType="phone-pad"
            value={customerPhone}
            onChangeText={setCustomerPhone}
          />

          <Text style={styles.label}>Alamat Lengkap & Patokan di {selectedRegency} *</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Contoh: Jl. Raya Kapal No. 12, dekat balai banjar..."
            multiline
            value={addressNote}
            onChangeText={setAddressNote}
          />

          <View style={styles.gpsRow}>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={handleUseCurrentGps}
              disabled={locatingGps}
            >
              {locatingGps ? (
                <ActivityIndicator size="small" color="#0F172A" />
              ) : (
                <Text style={styles.secondaryBtnText}>Ambil Koordinat GPS</Text>
              )}
            </TouchableOpacity>
            <Text style={styles.coordsText} numberOfLines={1}>
              {coordsText || 'Belum diambil'}
            </Text>
          </View>

          <Text style={styles.label}>Perkiraan Luas / Volume (Opsional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Contoh: 6m x 8m (48 m²) atau 2 titik bocor"
            value={areaSize}
            onChangeText={setAreaSize}
          />

          <Text style={styles.label}>Rencana Waktu Survei / Pengerjaan</Text>
          <TextInput
            style={styles.input}
            value={scheduleNote}
            onChangeText={setScheduleNote}
          />

          <Text style={styles.label}>Detail Kebutuhan / Keluhan</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Jelaskan bagian yang ingin dibangun, diperbaiki, atau direnovasi..."
            multiline
            value={description}
            onChangeText={setDescription}
          />

          <Text style={styles.label}>Foto Kondisi Lapangan (Opsional)</Text>
          <View style={styles.photoRow}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => handlePickPhoto(true)}>
              <Text style={styles.secondaryBtnText}>Kamera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => handlePickPhoto(false)}>
              <Text style={styles.secondaryBtnText}>Galeri</Text>
            </TouchableOpacity>
            {photoUri ? (
              <TouchableOpacity
                style={styles.removePhotoBtn}
                onPress={() => setPhotoUri(null)}
              >
                <Text style={styles.removePhotoText}>Hapus Foto</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {photoUri ? <Image source={{ uri: photoUri }} style={styles.previewImg} /> : null}

          <TouchableOpacity
            style={[styles.primaryBtn, submitting && styles.disabledBtn]}
            disabled={submitting}
            onPress={() => handleSubmit(false)}
          >
            <Text style={styles.primaryBtnText}>
              {submitting ? 'Mengirim Pesanan...' : 'Kirim Pesanan ke Pemilik'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.waSubmitBtn, submitting && styles.disabledBtn]}
            disabled={submitting}
            onPress={() => handleSubmit(true)}
          >
            <Text style={styles.waSubmitText}>Simpan & Kirim Detail via WhatsApp Admin</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F8FAFC' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  backBtn: { width: 64 },
  backText: { fontWeight: '700', color: '#1E3A8A', fontSize: 13 },
  topTitle: { fontWeight: '800', fontSize: 16, color: '#0F172A' },
  content: { padding: 16, paddingBottom: 36 },
  serviceBanner: {
    backgroundColor: '#0F172A',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
  },
  serviceName: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  serviceMeta: { color: '#FCD34D', fontSize: 12, fontWeight: '600', marginTop: 4 },
  label: { fontSize: 13, fontWeight: '700', color: '#0F172A', marginTop: 12, marginBottom: 6 },
  regencyRow: { gap: 8, paddingVertical: 2 },
  regencyChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  regencyChipActive: {
    backgroundColor: '#0F172A',
    borderColor: '#0F172A',
  },
  regencyChipText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  regencyChipTextActive: { color: '#FFFFFF' },
  modeCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  modeCardActive: { borderColor: '#0F172A', backgroundColor: '#FEF3C7' },
  modeTitle: { fontSize: 14, fontWeight: '800', color: '#0F172A' },
  modeTitleActive: { color: '#78350F' },
  modeDesc: { fontSize: 12, color: '#475569', marginTop: 2 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#0F172A',
  },
  multiline: { minHeight: 76, textAlignVertical: 'top' },
  gpsRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  coordsText: { flex: 1, fontSize: 12, color: '#475569' },
  photoRow: { flexDirection: 'row', gap: 10 },
  secondaryBtn: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  secondaryBtnText: { fontSize: 12, fontWeight: '700', color: '#0F172A' },
  removePhotoBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  removePhotoText: { fontSize: 12, fontWeight: '700', color: '#B91C1C' },
  previewImg: { width: '100%', height: 180, borderRadius: 12, marginTop: 10 },
  primaryBtn: {
    backgroundColor: '#0F172A',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  waSubmitBtn: {
    backgroundColor: '#15803D',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  waSubmitText: { color: '#FFFFFF', fontWeight: '800', fontSize: 13 },
  disabledBtn: { opacity: 0.6 },
});`,
  },
  {
    id: 'orderConfirmation',
    filename: 'OrderConfirmationScreen.tsx',
    path: 'src/screens/customer/OrderConfirmationScreen.tsx',
    language: 'tsx',
    summary:
      'Layar ringkasan pasca-pemesanan dengan status MENUNGGU_KONFIRMASI_ADMIN dan tombol pintasan Hubungi Admin via WhatsApp yang otomatis menyertakan ID Pesanan & ringkasan proyek.',
    code: `import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheckCircle2, MessageCircle, ArrowLeft } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  buildAdminWhatsAppUrl,
  WORK_SYSTEM_LABELS,
  type WorkSystemType,
} from '../../utils/bookingValidation';

export default function OrderConfirmationScreen({
  route,
  navigation,
}: NativeStackScreenProps<any, 'OrderConfirmation'>) {
  const params = route.params as {
    orderCode: string;
    statusLabel: string;
    serviceName: string;
    subServiceName: string;
    workSystem: WorkSystemType;
    areaM2: number;
    locationLabel: string;
    landmarkNote: string;
    surveySchedule: string;
    latitude: number;
    longitude: number;
  };

  const handleContactAdminWhatsApp = async () => {
    const waUrl = buildAdminWhatsAppUrl({
      orderCode: params.orderCode,
      customerName: 'Pelanggan Bali Konstruksi',
      serviceName: params.serviceName,
      subServiceName: params.subServiceName,
      workSystem: params.workSystem,
      areaM2: params.areaM2,
      locationLabel: params.locationLabel,
      landmarkNote: params.landmarkNote,
      surveySchedule: params.surveySchedule,
      latitude: params.latitude,
      longitude: params.longitude,
    });
    await Linking.openURL(waUrl);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="px-6 py-8">
        <View className="items-center rounded-2xl bg-navy-900 p-6">
          <CheckCircle2 size={44} color="#F59E0B" />
          <Text className="mt-3 text-xs font-sans-semibold text-amber-400">
            {params.statusLabel}
          </Text>
          <Text className="mt-1 text-xl font-sans-bold text-white">
            Pesanan Berhasil Dikirim
          </Text>
          <Text className="mt-1 font-mono text-sm font-bold text-amber-300">
            ID: {params.orderCode}
          </Text>
        </View>

        <View className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 space-y-2.5">
          <Text className="text-xs font-sans-bold text-navy-900">
            Ringkasan Proyek Anda
          </Text>
          <Text className="text-xs text-slate-700">
            Layanan: {params.serviceName} ({params.subServiceName})
          </Text>
          <Text className="text-xs text-slate-700">
            Sistem Kerja: {WORK_SYSTEM_LABELS[params.workSystem]}
          </Text>
          <Text className="text-xs text-slate-700">
            Perkiraan Luas: {params.areaM2} m2
          </Text>
          <Text className="text-xs text-slate-700">
            Lokasi: {params.locationLabel}
          </Text>
          <Text className="text-xs text-slate-700">
            Jadwal Survei: {params.surveySchedule}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleContactAdminWhatsApp}
          className="mt-6 min-h-[52px] flex-row items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5"
        >
          <MessageCircle size={18} color="#FFFFFF" />
          <Text className="text-sm font-sans-bold text-white">
            Hubungi Admin via WhatsApp
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('CustomerRoot')}
          className="mt-3 min-h-[48px] flex-row items-center justify-center gap-2 rounded-xl border border-slate-200"
        >
          <ArrowLeft size={16} color="#0F172A" />
          <Text className="text-xs font-sans-semibold text-navy-900">
            Kembali ke Beranda &amp; Pantau Status
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}`,
  },
];
