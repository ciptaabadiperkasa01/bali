/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { ArrowRight, Building2 } from 'lucide-react';
import { TopBar } from './components/TopBar';
import { InteractiveSimulator } from './components/InteractiveSimulator';
import {
  CodeExplorerSection,
  type BlueprintSectionTab,
} from './components/CodeExplorerSection';
import {
  INITIAL_SIM_ORDERS,
  BALI_REGENCIES,
  ADMIN_WA_DISPLAY,
  buildAdminWhatsAppUrl,
  type SimOrder,
} from './data/simulatorData';
import { CODE_ARTIFACTS } from './data/blueprintData';

const HERO_IMAGE = '/src/assets/images/hero_bali_villa_construction_1797175535483.jpg';

export default function App() {
  const [orders, setOrders] = useState<SimOrder[]>(INITIAL_SIM_ORDERS);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(INITIAL_SIM_ORDERS[0].id);
  const [blueprintTab, setBlueprintTab] = useState<BlueprintSectionTab>('folders');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const handleDownloadFile = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const jumpToBlueprint = (tab: BlueprintSectionTab) => {
    setBlueprintTab(tab);
    const el = document.getElementById('struktur-folder');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="top" className="min-h-screen bg-white text-slate-900">
      <TopBar
        onDownloadSql={() =>
          handleDownloadFile(CODE_ARTIFACTS.sql.filename, CODE_ARTIFACTS.sql.code)
        }
        onNavigateBlueprint={jumpToBlueprint}
      />

      {/* HERO SECTION */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-amber-700">
                React Native (Expo) · NativeWind · Supabase PostgreSQL
              </p>
              <h1 className="mt-3 max-w-2xl text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl leading-[1.12]">
                Platform Konstruksi On-Demand untuk Seluruh Provinsi Bali
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600">
                Arsitektur aplikasi mobile lengkap dengan alur bisnis terkurasi: pesanan
                pelanggan masuk ke Dashboard Admin untuk verifikasi, penyusunan RAB transparan,
                hingga distribusi pekerjaan ke Mandor &amp; Tukang mitra di 9 Kabupaten/Kota Bali.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#simulasi"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-slate-900 px-6 text-sm font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Coba Simulasi Aplikasi</span>
                  <ArrowRight className="h-4 w-4 text-amber-400" />
                </a>
                <button
                  type="button"
                  onClick={() => jumpToBlueprint('auth')}
                  className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Lihat Kode Auth, SQL &amp; Navigasi
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#F6F3EC] lg:h-full lg:min-h-[360px]">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE}
                    alt="Pembangunan villa arsitektur Bali modern dengan dinding batu paras dan kayu jati"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                    <Building2 className="h-10 w-10 text-amber-600" />
                    <p className="mt-3 text-sm font-semibold text-slate-900">
                      Arsitektur Konstruksi Tropis Bali
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 text-white">
                  <p className="text-xs font-medium text-amber-300">
                    Cakupan Operasional Provinsi Bali
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    {BALI_REGENCIES.map((r) => r.name).join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Full-Width Summary Strip below Hero */}
          <div className="mt-10 grid grid-cols-1 gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2 lg:grid-cols-4">
            <button
              type="button"
              onClick={() => jumpToBlueprint('folders')}
              className="rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-slate-400 transition-colors cursor-pointer"
            >
              <p className="text-xs text-slate-500">Arsitektur Proyek</p>
              <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                6 Modul Terpisah
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                screens, components, services, types, constants, utils
              </p>
            </button>

            <button
              type="button"
              onClick={() => jumpToBlueprint('sql')}
              className="rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-slate-400 transition-colors cursor-pointer"
            >
              <p className="text-xs text-slate-500">Skema Database Supabase</p>
              <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                7 Tabel + RLS
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Trigger auto-RAB, Realtime &amp; enum 9 wilayah Bali
              </p>
            </button>

            <button
              type="button"
              onClick={() => jumpToBlueprint('auth')}
              className="rounded-xl border border-slate-200 bg-white p-4 text-left hover:border-slate-400 transition-colors cursor-pointer"
            >
              <p className="text-xs text-slate-500">Autentikasi &amp; RBAC</p>
              <p className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                WA OTP +62 &amp; Email
              </p>
              <p className="mt-0.5 text-xs text-slate-600">
                Splash, 3 slide Onboarding, Registrasi &amp; Auto-Routing Role
              </p>
            </button>

            <button
              type="button"
              onClick={() => jumpToBlueprint('theme')}
              className="rounded-xl border border-slate-200 bg-[#F6F3EC] p-4 text-left hover:border-amber-500 transition-colors cursor-pointer"
            >
              <p className="text-xs text-slate-600">Sistem Desain Terpadu</p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                Navy · Amber · Paras
              </p>
              <p className="mt-0.5 text-xs text-slate-700 font-mono">
                #0F172A · #F59E0B · #FFFFFF
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* INTERACTIVE MOBILE + ADMIN SIMULATOR */}
      <InteractiveSimulator
        orders={orders}
        setOrders={setOrders}
        selectedOrderId={selectedOrderId}
        setSelectedOrderId={setSelectedOrderId}
      />

      {/* ARCHITECTURAL CODE & SQL EXPLORER */}
      <CodeExplorerSection
        activeTab={blueprintTab}
        setActiveTab={setBlueprintTab}
        onDownloadFile={handleDownloadFile}
      />

      {/* QUIET FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>
            Bali Konstruksi · Cetak Biru Aplikasi Android React Native (Expo) &amp; Supabase
          </p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => jumpToBlueprint('folders')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Struktur Folder
            </button>
            <button
              type="button"
              onClick={() => jumpToBlueprint('sql')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Skema SQL
            </button>
            <button
              type="button"
              onClick={() => jumpToBlueprint('extendedModules')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Menu Tambahan
            </button>
            <button
              type="button"
              onClick={() => jumpToBlueprint('qaAudit')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Audit QA &amp; Tes
            </button>
            <a
              href={buildAdminWhatsAppUrl(
                'Om Swastiastu Admin Bali Konstruksi, saya ingin berkonsultasi mengenai layanan konstruksi.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-700 hover:text-emerald-800 tabular-nums"
            >
              WA Admin: {ADMIN_WA_DISPLAY}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
