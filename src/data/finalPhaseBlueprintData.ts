export interface FinalPhaseCodeArtifact {
  id:
    | 'paymentAndWarrantyService'
    | 'liveOrderTrackingScreen'
    | 'paymentCheckoutScreen'
    | 'handoverWarrantyScreen';
  filename: string;
  path: string;
  language: 'ts' | 'tsx';
  summary: string;
  code: string;
}

export const FINAL_PHASE_ARTIFACTS: FinalPhaseCodeArtifact[] = [
  {
    id: 'paymentAndWarrantyService',
    filename: 'paymentAndWarrantyService.ts',
    path: 'src/services/paymentAndWarrantyService.ts',
    language: 'ts',
    summary:
      'Service lengkap tahap akhir: skema Termin (30% / 40% / 30%) vs Lunas 100%, integrasi Payment Gateway (Midtrans/Xendit VA BCA/Mandiri/BNI/BRI/BPD Bali, QRIS, E-Wallet) + Transfer Manual bukti bayar, generator PDF Invoice & Kwitansi Digital (expo-print), serta penerbitan Sertifikat Garansi 30–90 hari & Ulasan.',
    code: `import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as ImagePicker from 'expo-image-picker';
import { supabase } from './supabase';

export type PaymentPlanMode = 'termin_30_40_30' | 'lunas_100';

export type PaymentGatewayMethod =
  | 'va_bca'
  | 'va_mandiri'
  | 'va_bni'
  | 'va_bri'
  | 'va_bpd_bali'
  | 'qris'
  | 'ewallet_gopay'
  | 'ewallet_ovo'
  | 'manual_transfer';

export interface PaymentInstallmentRecord {
  id: string;
  stageKey: 'dp_30' | 'progres_40' | 'pelunasan_30' | 'lunas_100';
  label: string;
  percentage: number;
  amountIdr: number;
  status: 'unpaid' | 'pending_verification' | 'paid';
  method: PaymentGatewayMethod | null;
  vaNumberOrQrRef?: string;
  proofImageUrl?: string;
  invoiceNumber: string;
  receiptNumber?: string;
  paidAt?: string;
}

export interface WarrantyCertificate {
  certificateNo: string;
  orderCode: string;
  customerName: string;
  serviceName: string;
  locationBali: string;
  coverageDays: 30 | 60 | 90;
  coverageScope: string;
  issuedAt: string;
  validUntil: string;
}

export function buildInstallmentsFromRab(
  orderCode: string,
  totalRabIdr: number,
  plan: PaymentPlanMode
): PaymentInstallmentRecord[] {
  if (plan === 'lunas_100') {
    return [
      {
        id: \`pay-\${orderCode}-full\`,
        stageKey: 'lunas_100',
        label: 'Pembayaran Penuh (Lunas 100%)',
        percentage: 100,
        amountIdr: totalRabIdr,
        status: 'unpaid',
        method: null,
        invoiceNumber: \`INV-\${orderCode}-FULL\`,
      },
    ];
  }

  const dp = Math.round(totalRabIdr * 0.3);
  const mid = Math.round(totalRabIdr * 0.4);
  const finalPay = Math.max(0, totalRabIdr - dp - mid);

  return [
    {
      id: \`pay-\${orderCode}-t1\`,
      stageKey: 'dp_30',
      label: 'Termin 1 · Uang Muka (DP 30%)',
      percentage: 30,
      amountIdr: dp,
      status: 'unpaid',
      method: null,
      invoiceNumber: \`INV-\${orderCode}-T1\`,
    },
    {
      id: \`pay-\${orderCode}-t2\`,
      stageKey: 'progres_40',
      label: 'Termin 2 · Progres Lapangan >= 50% (40%)',
      percentage: 40,
      amountIdr: mid,
      status: 'unpaid',
      method: null,
      invoiceNumber: \`INV-\${orderCode}-T2\`,
    },
    {
      id: \`pay-\${orderCode}-t3\`,
      stageKey: 'pelunasan_30',
      label: 'Termin 3 · Pelunasan Serah Terima QC (30%)',
      percentage: 30,
      amountIdr: finalPay,
      status: 'unpaid',
      method: null,
      invoiceNumber: \`INV-\${orderCode}-T3\`,
    },
  ];
}

export async function createGatewayChargeViaEdgeFunction(params: {
  orderId: string;
  installmentId: string;
  amountIdr: number;
  method: Exclude<PaymentGatewayMethod, 'manual_transfer'>;
  provider: 'midtrans' | 'xendit';
}) {
  // Memanggil Supabase Edge Function agar Server Key Midtrans/Xendit aman di server
  const { data, error } = await supabase.functions.invoke('create-payment-charge', {
    body: params,
  });
  if (error) throw error;
  return data as {
    vaNumberOrQrRef: string;
    expiresAt: string;
    checkoutUrl?: string;
  };
}

export async function uploadManualTransferProof(params: {
  orderId: string;
  orderCode: string;
  installmentId: string;
  amountIdr: number;
}): Promise<string> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Izin galeri diperlukan untuk mengunggah bukti transfer.');
  }

  const picked = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
  });
  if (picked.canceled || !picked.assets?.[0]) {
    throw new Error('Pemilihan foto bukti transfer dibatalkan.');
  }

  const asset = picked.assets[0];
  const storagePath = \`\${params.orderCode}/proof-\${params.installmentId}-\${Date.now()}.jpg\`;
  const blob = await (await fetch(asset.uri)).blob();

  const { error: uploadErr } = await supabase.storage
    .from('payment-proofs')
    .upload(storagePath, blob, { contentType: 'image/jpeg', upsert: false });

  if (uploadErr) throw uploadErr;

  const { data } = supabase.storage.from('payment-proofs').getPublicUrl(storagePath);

  await supabase.from('payments').insert({
    order_id: params.orderId,
    installment_id: params.installmentId,
    amount_idr: params.amountIdr,
    payment_method: 'manual_transfer',
    proof_image_url: data.publicUrl,
    verification_status: 'pending_verification',
  });

  return data.publicUrl;
}

export async function verifyManualPaymentByAdmin(params: {
  orderId: string;
  paymentId: string;
  isDpStage: boolean;
}) {
  const receiptNumber = \`KWT-\${Date.now().toString().slice(-6)}\`;
  const { error } = await supabase
    .from('payments')
    .update({
      verification_status: 'paid',
      receipt_number: receiptNumber,
      paid_at: new Date().toISOString(),
    })
    .eq('id', params.paymentId);

  if (error) throw error;

  if (params.isDpStage) {
    await supabase
      .from('orders')
      .update({ status: 'dp_paid' })
      .eq('id', params.orderId);
  }
  return receiptNumber;
}

export async function exportDigitalInvoiceAndReceiptPdf(params: {
  orderCode: string;
  customerName: string;
  serviceName: string;
  locationBali: string;
  installment: PaymentInstallmentRecord;
}) {
  const isPaid = params.installment.status === 'paid';
  const docTitle = isPaid ? 'KWITANSI PEMBAYARAN DIGITAL' : 'INVOICE TAGIHAN KONSTRUKSI';
  const formattedAmt = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(params.installment.amountIdr);

  const html = \`
    <html>
      <body style="font-family: Helvetica, Arial, sans-serif; padding: 32px; color: #0F172A;">
        <div style="border-bottom: 3px solid #0F172A; padding-bottom: 16px; margin-bottom: 24px;">
          <h1 style="margin:0; font-size: 20px;">BALI KONSTRUKSI</h1>
          <p style="margin:4px 0 0; color:#B45309; font-weight:bold; font-size:12px;">\${docTitle}</p>
        </div>
        <table style="width:100%; font-size:13px; margin-bottom:20px;">
          <tr><td><strong>No. Dokumen:</strong> \${isPaid ? params.installment.receiptNumber : params.installment.invoiceNumber}</td><td style="text-align:right;"><strong>Kode Order:</strong> \${params.orderCode}</td></tr>
          <tr><td><strong>Pelanggan:</strong> \${params.customerName}</td><td style="text-align:right;"><strong>Lokasi:</strong> \${params.locationBali}</td></tr>
        </table>
        <div style="background:#F6F3EC; padding:16px; border-radius:8px; margin-bottom:20px;">
          <p style="margin:0; font-size:12px; color:#475569;">Pekerjaan: \${params.serviceName}</p>
          <p style="margin:6px 0 0; font-size:15px; font-weight:bold;">\${params.installment.label}</p>
          <p style="margin:8px 0 0; font-size:22px; font-weight:bold; color:#0F172A;">\${formattedAmt}</p>
          <p style="margin:6px 0 0; font-size:12px; color:#047857;">Status: \${isPaid ? 'LUNAS TERVERIFIKASI' : 'MENUNGGU PEMBAYARAN'}</p>
        </div>
        <p style="font-size:11px; color:#64748B;">Dokumen sah diterbitkan otomatis oleh sistem Bali Konstruksi · Provinsi Bali.</p>
      </body>
    </html>
  \`;

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
  }
  return uri;
}

export async function confirmHandoverAndIssueWarranty(params: {
  orderId: string;
  orderCode: string;
  customerId: string;
  customerName: string;
  serviceName: string;
  locationBali: string;
  coverageDays: 30 | 60 | 90;
  rating: number;
  reviewComment: string;
}): Promise<WarrantyCertificate> {
  const issuedDate = new Date();
  const validUntilDate = new Date(
    issuedDate.getTime() + params.coverageDays * 24 * 60 * 60 * 1000
  );
  const certificateNo = \`GAR-\${params.orderCode}-\${params.coverageDays}D\`;

  await supabase
    .from('orders')
    .update({
      status: 'completed',
      customer_confirmed_handover: true,
      warranty_certificate_no: certificateNo,
      warranty_days: params.coverageDays,
    })
    .eq('id', params.orderId);

  const { error: revErr } = await supabase.from('reviews').insert({
    order_id: params.orderId,
    customer_id: params.customerId,
    rating: params.rating,
    comment: params.reviewComment.trim(),
  });
  if (revErr) throw revErr;

  return {
    certificateNo,
    orderCode: params.orderCode,
    customerName: params.customerName,
    serviceName: params.serviceName,
    locationBali: params.locationBali,
    coverageDays: params.coverageDays,
    coverageScope:
      'Garansi pemeliharaan kebocoran atap, keretakan struktur non-bencana, dan fungsi instalasi hasil pekerjaan Bali Konstruksi.',
    issuedAt: issuedDate.toLocaleDateString('id-ID'),
    validUntil: validUntilDate.toLocaleDateString('id-ID'),
  };
}
`,
  },
  {
    id: 'liveOrderTrackingScreen',
    filename: 'LiveOrderTrackingScreen.tsx',
    path: 'src/screens/customer/LiveOrderTrackingScreen.tsx',
    language: 'tsx',
    summary:
      'Halaman Live Tracking Customer bergaya Gojek dengan 6 tahap visual real-time, galeri foto progres harian dari tukang di lapangan, akses cepat modul pembayaran termin/lunas, invoice PDF, dan serah terima garansi.',
    code: `import React, { useEffect, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../services/supabase';

const TRACKING_STEPS = [
  { step: 1, title: 'Pesanan Diterima Pemilik', desc: 'Order masuk ke Dashboard Admin Bali Konstruksi.' },
  { step: 2, title: 'Jadwal Survei & Pembuatan RAB', desc: 'Tim memeriksa kondisi lokasi & menyusun rincian biaya.' },
  { step: 3, title: 'Persetujuan RAB & Pembayaran DP', desc: 'Customer menyetujui RAB dan membayar DP / Lunas.' },
  { step: 4, title: 'Tim Tukang Ditugaskan & Menuju Lokasi', desc: 'Mandor & tukang pilihan bergerak ke alamat proyek.' },
  { step: 5, title: 'Pengerjaan Berlangsung', desc: 'Pantau galeri foto progres harian dari lapangan.' },
  { step: 6, title: 'Pengecekan Akhir (QC) & Selesai', desc: 'Serah terima kunci, garansi digital, dan ulasan.' },
];

export default function LiveOrderTrackingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const initialOrder = route.params.order;
  const [order, setOrder] = useState<any>(initialOrder);

  useEffect(() => {
    const channel = supabase
      .channel(\`order-live-\${initialOrder.id}\`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'orders', filter: \`id=eq.\${initialOrder.id}\` },
        (payload) => setOrder((prev: any) => ({ ...prev, ...payload.new }))
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [initialOrder.id]);

  const isCancelled = order.status === 'cancelled';

  const currentStep = (() => {
    if (isCancelled) return 0;
    if (order.status === 'pending_review') return 1;
    if (order.status === 'survey_scheduled') return 2;
    if (order.status === 'rab_sent' || order.status === 'dp_paid') return 3;
    if (order.status === 'in_progress' && order.progressPercent < 35) return 4;
    if (order.status === 'in_progress' && order.progressPercent < 100) return 5;
    return 6;
  })();

  const progressPhotos: any[] = order.progressReports ?? [];

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between border-b border-slate-200 px-4 py-3.5">
        <TouchableOpacity onPress={() => navigation.goBack()} className="flex-row items-center gap-1.5">
          <Ionicons name="arrow-back" size={20} color="#0F172A" />
          <Text className="text-sm font-bold text-slate-900">Live Tracking Proyek</Text>
        </TouchableOpacity>
        <Text className="font-mono text-xs font-bold text-slate-600">{order.orderCode}</Text>
      </View>

      <ScrollView className="flex-1 px-5 py-4">
        {/* Ringkasan Status Real-Time ala Gojek */}
        <View className={\`rounded-2xl p-4 \${isCancelled ? 'bg-red-900' : 'bg-slate-900'}\`}>
          <Text className="text-xs font-semibold text-amber-400">
            {isCancelled ? 'Pesanan Dibatalkan' : \`Tahap \${currentStep}/6\`} · {order.district}, {order.regency}
          </Text>
          <Text className="mt-1 text-lg font-bold text-white">{order.serviceName}</Text>
          <Text className="mt-1 text-xs text-slate-200">
            {isCancelled
              ? order.cancelledReason || 'Pesanan dibatalkan sebelum tahap pengerjaan dimulai.'
              : \`Progres Lapangan: \${order.progressPercent ?? 0}% · Target \${order.estimatedDurationDays} Hari\`}
          </Text>
          {!isCancelled && (
            <View className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <View
                className="h-full bg-amber-500"
                style={{ width: \`\${Math.max(12, order.progressPercent || currentStep * 15)}%\` }}
              />
            </View>
          )}
        </View>

        {/* Timeline 6 Tahap */}
        <View className="mt-6">
          <Text className="text-sm font-bold text-slate-900 mb-3">
            Linimasa Pengerjaan Proyek
          </Text>
          {TRACKING_STEPS.map((item, idx) => {
            const done = currentStep > item.step || (item.step === 6 && order.status === 'completed');
            const active = currentStep === item.step && !done;
            return (
              <View key={item.step} className="flex-row gap-3">
                <View className="items-center">
                  <View
                    className={\`h-7 w-7 items-center justify-center rounded-full border \${
                      done
                        ? 'border-emerald-600 bg-emerald-600'
                        : active
                          ? 'border-amber-500 bg-amber-500'
                          : 'border-slate-300 bg-white'
                    }\`}
                  >
                    <Text
                      className={\`text-xs font-bold \${
                        done ? 'text-white' : active ? 'text-slate-900' : 'text-slate-400'
                      }\`}
                    >
                      {done ? '✓' : item.step}
                    </Text>
                  </View>
                  {idx < TRACKING_STEPS.length - 1 && (
                    <View className={\`w-0.5 flex-1 my-1 \${done ? 'bg-emerald-500' : 'bg-slate-200'}\`} />
                  )}
                </View>

                <View className="flex-1 pb-4">
                  <Text className={\`text-xs font-bold \${done || active ? 'text-slate-900' : 'text-slate-400'}\`}>
                    {item.title}
                  </Text>
                  <Text className="mt-0.5 text-xs text-slate-500">{item.desc}</Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Galeri Foto Progres Harian dari Tukang */}
        <View className="mt-2">
          <Text className="text-sm font-bold text-slate-900">
            Galeri Foto Progres Harian ({progressPhotos.length})
          </Text>
          {progressPhotos.length === 0 ? (
            <View className="mt-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <Text className="text-xs text-slate-500">
                Foto progres harian akan muncul di sini setelah tim tukang mulai bekerja di lokasi.
              </Text>
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2.5">
              {progressPhotos.map((rep: any) => (
                <View key={rep.id} className="mr-3 w-52 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  <Image source={{ uri: rep.photoUrl }} className="h-28 w-full bg-slate-100" resizeMode="cover" />
                  <View className="p-2.5">
                    <Text className="text-xs font-bold text-slate-900">
                      {rep.progressPercent}% · {rep.timestamp}
                    </Text>
                    <Text className="mt-0.5 text-[11px] text-slate-600" numberOfLines={2}>
                      {rep.note}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Pintasan Aksi: Pembayaran Termin / Serah Terima & Garansi */}
        <View className="mt-6 mb-10 gap-2.5">
          <TouchableOpacity
            onPress={() => navigation.navigate('PaymentCheckout', { order })}
            className="items-center rounded-xl bg-slate-900 py-3.5"
          >
            <Text className="text-xs font-bold text-white">
              Pembayaran Bertahap (Termin 30/40/30) &amp; Invoice PDF
            </Text>
          </TouchableOpacity>

          {(order.progressPercent >= 100 || order.status === 'completed') && (
            <TouchableOpacity
              onPress={() => navigation.navigate('HandoverWarranty', { order })}
              className="items-center rounded-xl bg-amber-500 py-3.5"
            >
              <Text className="text-xs font-bold text-slate-900">
                Konfirmasi Pekerjaan Selesai &amp; Sertifikat Garansi
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'paymentCheckoutScreen',
    filename: 'PaymentCheckoutScreen.tsx',
    path: 'src/screens/customer/PaymentCheckoutScreen.tsx',
    language: 'tsx',
    summary:
      'Modul pembayaran fleksibel: Termin 30%/40%/30% atau Lunas 100%, pilihan Midtrans/Xendit (VA BCA, Mandiri, BNI, BRI, BPD Bali, QRIS, E-Wallet) serta Transfer Manual dengan upload bukti bayar & cetak Invoice/Kwitansi PDF.',
    code: `import React, { useState } from 'react';
import { Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import {
  buildInstallmentsFromRab,
  createGatewayChargeViaEdgeFunction,
  exportDigitalInvoiceAndReceiptPdf,
  uploadManualTransferProof,
  type PaymentGatewayMethod,
  type PaymentInstallmentRecord,
  type PaymentPlanMode,
} from '../../services/paymentAndWarrantyService';

const PAYMENT_METHODS: { id: PaymentGatewayMethod; label: string; group: string }[] = [
  { id: 'va_bca', label: 'BCA Virtual Account', group: 'Virtual Account (Midtrans/Xendit)' },
  { id: 'va_mandiri', label: 'Mandiri Virtual Account', group: 'Virtual Account (Midtrans/Xendit)' },
  { id: 'va_bni', label: 'BNI Virtual Account', group: 'Virtual Account (Midtrans/Xendit)' },
  { id: 'va_bri', label: 'BRI Virtual Account', group: 'Virtual Account (Midtrans/Xendit)' },
  { id: 'va_bpd_bali', label: 'BPD Bali Virtual Account', group: 'Virtual Account (Midtrans/Xendit)' },
  { id: 'qris', label: 'QRIS Nasional (Semua Bank/E-Wallet)', group: 'QRIS & E-Wallet' },
  { id: 'ewallet_gopay', label: 'GoPay / OVO / DANA', group: 'QRIS & E-Wallet' },
  { id: 'manual_transfer', label: 'Transfer Manual + Upload Bukti Bayar', group: 'Verifikasi Admin' },
];

export default function PaymentCheckoutScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const order = route.params.order;
  const totalRabIdr = Number(order.totalRabAmount ?? 24500000);

  const [planMode, setPlanMode] = useState<PaymentPlanMode>('termin_30_40_30');
  const [installments, setInstallments] = useState<PaymentInstallmentRecord[]>(() =>
    buildInstallmentsFromRab(order.orderCode, totalRabIdr, 'termin_30_40_30')
  );
  const [selectedMethod, setSelectedMethod] = useState<PaymentGatewayMethod>('va_bpd_bali');

  const switchPlan = (nextPlan: PaymentPlanMode) => {
    setPlanMode(nextPlan);
    setInstallments(buildInstallmentsFromRab(order.orderCode, totalRabIdr, nextPlan));
  };

  const handlePayInstallment = async (inst: PaymentInstallmentRecord) => {
    try {
      if (selectedMethod === 'manual_transfer') {
        const proofUrl = await uploadManualTransferProof({
          orderId: order.id,
          orderCode: order.orderCode,
          installmentId: inst.id,
          amountIdr: inst.amountIdr,
        });
        setInstallments((prev) =>
          prev.map((item) =>
            item.id === inst.id
              ? { ...item, status: 'pending_verification', method: selectedMethod, proofImageUrl: proofUrl }
              : item
          )
        );
        Alert.alert('Bukti Terkirim', 'Menunggu verifikasi dari Pemilik Aplikasi (Admin).');
        return;
      }

      const charge = await createGatewayChargeViaEdgeFunction({
        orderId: order.id,
        installmentId: inst.id,
        amountIdr: inst.amountIdr,
        method: selectedMethod,
        provider: selectedMethod === 'va_bpd_bali' ? 'xendit' : 'midtrans',
      });

      setInstallments((prev) =>
        prev.map((item) =>
          item.id === inst.id
            ? {
                ...item,
                status: 'paid',
                method: selectedMethod,
                vaNumberOrQrRef: charge.vaNumberOrQrRef,
                receiptNumber: \`KWT-\${Date.now().toString().slice(-6)}\`,
              }
            : item
        )
      );
      Alert.alert('Pembayaran Berhasil', \`Kwitansi digital diterbitkan untuk \${inst.label}.\`);
    } catch (err: any) {
      Alert.alert('Pembayaran', err?.message || 'Gagal memproses pembayaran.');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-5 py-4">
        <Text className="text-lg font-bold text-slate-900">
          Pembayaran Proyek &amp; Invoice Digital
        </Text>
        <Text className="mt-1 text-xs text-slate-600">
          Pilih skema Termin (30% / 40% / 30%) atau Lunas 100%.
        </Text>

        {/* Toggle Skema Termin vs Lunas */}
        <View className="mt-4 flex-row rounded-xl bg-slate-100 p-1">
          {[
            { id: 'termin_30_40_30', label: 'Termin 30/40/30' },
            { id: 'lunas_100', label: 'Lunas 100%' },
          ].map((opt) => (
            <TouchableOpacity
              key={opt.id}
              onPress={() => switchPlan(opt.id as PaymentPlanMode)}
              className={\`flex-1 items-center rounded-lg py-2.5 \${
                planMode === opt.id ? 'bg-slate-900' : 'bg-transparent'
              }\`}
            >
              <Text className={\`text-xs font-bold \${planMode === opt.id ? 'text-white' : 'text-slate-600'}\`}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Pilihan Metode Pembayaran */}
        <Text className="mt-5 text-xs font-bold text-slate-900">
          Metode Pembayaran (Midtrans / Xendit / Transfer Manual)
        </Text>
        <View className="mt-2 gap-2">
          {PAYMENT_METHODS.map((m) => (
            <TouchableOpacity
              key={m.id}
              onPress={() => setSelectedMethod(m.id)}
              className={\`rounded-xl border p-3 \${
                selectedMethod === m.id ? 'border-slate-900 bg-amber-50' : 'border-slate-200 bg-white'
              }\`}
            >
              <Text className="text-xs font-bold text-slate-900">{m.label}</Text>
              <Text className="text-[11px] text-slate-500">{m.group}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Daftar Tagihan Termin & Export PDF */}
        <Text className="mt-5 text-xs font-bold text-slate-900">Rincian Tagihan</Text>
        <View className="mt-2 gap-3 mb-10">
          {installments.map((inst) => (
            <View key={inst.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <View className="flex-row justify-between">
                <Text className="text-xs font-bold text-slate-900">{inst.label}</Text>
                <Text className="text-xs font-bold text-amber-700">{inst.status.toUpperCase()}</Text>
              </View>
              <Text className="mt-1 text-base font-bold text-slate-900">
                Rp {inst.amountIdr.toLocaleString('id-ID')}
              </Text>

              <View className="mt-3 flex-row gap-2">
                {inst.status === 'unpaid' && (
                  <TouchableOpacity
                    onPress={() => handlePayInstallment(inst)}
                    className="flex-1 items-center rounded-xl bg-amber-500 py-2.5"
                  >
                    <Text className="text-xs font-bold text-slate-900">Bayar Sekarang</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() =>
                    exportDigitalInvoiceAndReceiptPdf({
                      orderCode: order.orderCode,
                      customerName: order.customerName,
                      serviceName: order.serviceName,
                      locationBali: \`\${order.district}, \${order.regency}\`,
                      installment: inst,
                    })
                  }
                  className="flex-1 items-center rounded-xl border border-slate-300 bg-white py-2.5"
                >
                  <Text className="text-xs font-bold text-slate-900">
                    {inst.status === 'paid' ? 'Unduh Kwitansi PDF' : 'Cetak Invoice PDF'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
  {
    id: 'handoverWarrantyScreen',
    filename: 'HandoverWarrantyScreen.tsx',
    path: 'src/screens/customer/HandoverWarrantyScreen.tsx',
    language: 'tsx',
    summary:
      'Halaman Serah Terima & Garansi Digital: tombol Konfirmasi Pekerjaan Selesai oleh Customer, penerbitan Sertifikat Garansi Pemeliharaan 30–90 hari, serta form Rating Bintang 1–5 dan Ulasan terverifikasi.',
    code: `import React, { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import {
  confirmHandoverAndIssueWarranty,
  type WarrantyCertificate,
} from '../../services/paymentAndWarrantyService';
import { supabase } from '../../services/supabase';

export default function HandoverWarrantyScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const order = route.params.order;

  const [coverageDays, setCoverageDays] = useState<30 | 60 | 90>(90);
  const [rating, setRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState('');
  const [certificate, setCertificate] = useState<WarrantyCertificate | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleConfirmHandover = async () => {
    if (reviewComment.trim().length < 10) {
      Alert.alert('Ulasan Diperlukan', 'Tulis ulasan singkat minimal 10 karakter sebelum serah terima.');
      return;
    }
    try {
      setSubmitting(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Silakan login kembali.');

      const cert = await confirmHandoverAndIssueWarranty({
        orderId: order.id,
        orderCode: order.orderCode,
        customerId: user.id,
        customerName: order.customerName,
        serviceName: order.serviceName,
        locationBali: \`\${order.district}, \${order.regency}\`,
        coverageDays,
        rating,
        reviewComment,
      });
      setCertificate(cert);
    } catch (err: any) {
      Alert.alert('Gagal Serah Terima', err?.message || 'Terjadi kesalahan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-5 py-4">
        <Text className="text-lg font-bold text-slate-900">
          Serah Terima Proyek &amp; Garansi Pemeliharaan
        </Text>
        <Text className="mt-1 text-xs text-slate-600">
          Konfirmasi hasil akhir (QC) untuk menerbitkan Sertifikat Garansi Digital resmi Bali Konstruksi.
        </Text>

        {certificate ? (
          <View className="mt-5 rounded-2xl border-2 border-slate-900 bg-[#F6F3EC] p-5">
            <Text className="text-xs font-bold text-amber-700">
              SERTIFIKAT GARANSI PEMELIHARAAN DIGITAL
            </Text>
            <Text className="mt-1 font-mono text-sm font-bold text-slate-900">
              {certificate.certificateNo}
            </Text>
            <Text className="mt-2 text-base font-bold text-slate-900">
              {certificate.serviceName}
            </Text>
            <Text className="mt-1 text-xs text-slate-700">
              Pemilik Proyek: {certificate.customerName} · {certificate.locationBali}
            </Text>
            <Text className="mt-2 text-xs font-semibold text-emerald-700">
              Masa Garansi Aktif: {certificate.coverageDays} Hari ({certificate.issuedAt} – {certificate.validUntil})
            </Text>
            <Text className="mt-2 text-xs leading-relaxed text-slate-600">
              {certificate.coverageScope}
            </Text>

            <TouchableOpacity
              onPress={() => navigation.popToTop()}
              className="mt-5 items-center rounded-xl bg-slate-900 py-3.5"
            >
              <Text className="text-xs font-bold text-white">Kembali ke Beranda</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="mt-5 gap-4">
            <View>
              <Text className="text-xs font-bold text-slate-900 mb-2">
                Cakupan Garansi Pemeliharaan
              </Text>
              <View className="flex-row gap-2">
                {([30, 60, 90] as const).map((days) => (
                  <TouchableOpacity
                    key={days}
                    onPress={() => setCoverageDays(days)}
                    className={\`flex-1 items-center rounded-xl border py-2.5 \${
                      coverageDays === days
                        ? 'border-slate-900 bg-slate-900'
                        : 'border-slate-200 bg-slate-50'
                    }\`}
                  >
                    <Text className={\`text-xs font-bold \${coverageDays === days ? 'text-amber-400' : 'text-slate-700'}\`}>
                      {days} Hari
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View>
              <Text className="text-xs font-bold text-slate-900 mb-2">
                Beri Rating Hasil Kerja Tim Tukang
              </Text>
              <View className="flex-row gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity key={star} onPress={() => setRating(star)}>
                    <Ionicons
                      name={star <= rating ? 'star' : 'star-outline'}
                      size={28}
                      color="#F59E0B"
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View>
              <Text className="text-xs font-bold text-slate-900 mb-1.5">
                Ulasan Pelanggan
              </Text>
              <TextInput
                multiline
                numberOfLines={3}
                value={reviewComment}
                onChangeText={setReviewComment}
                placeholder="Bagikan pengalaman Anda bersama tim Bali Konstruksi..."
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-900"
              />
            </View>

            <TouchableOpacity
              disabled={submitting}
              onPress={handleConfirmHandover}
              className="items-center rounded-xl bg-amber-500 py-4"
            >
              <Text className="text-sm font-bold text-slate-900">
                Konfirmasi Pekerjaan Selesai &amp; Terbitkan Garansi
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
`,
  },
];
