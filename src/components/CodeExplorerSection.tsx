import { useState } from 'react';
import {
  Folder,
  FolderOpen,
  FileCode2,
  Copy,
  Check,
  Download,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import {
  FOLDER_STRUCTURE,
  CODE_ARTIFACTS,
  type FolderNode,
  type CodeTabId,
} from '../data/blueprintData';
import { AUTH_CODE_ARTIFACTS, type AuthCodeArtifact } from '../data/authBlueprintData';
import {
  CUSTOMER_HOME_ARTIFACTS,
  type CustomerCodeArtifact,
} from '../data/customerHomeBlueprintData';
import {
  BOOKING_BLUEPRINT_ARTIFACTS,
  type BookingCodeArtifact,
} from '../data/bookingBlueprintData';
import {
  ADMIN_DASHBOARD_ARTIFACTS,
  type AdminCodeArtifact,
} from '../data/adminDashboardBlueprintData';
import {
  TUKANG_BLUEPRINT_ARTIFACTS,
  type TukangCodeArtifact,
} from '../data/tukangBlueprintData';
import {
  FINAL_PHASE_ARTIFACTS,
  type FinalPhaseCodeArtifact,
} from '../data/finalPhaseBlueprintData';
import {
  EXTENDED_MODULES_ARTIFACTS,
  type ExtendedCodeArtifact,
} from '../data/extendedModulesBlueprintData';
import {
  QA_AUDIT_ARTIFACTS,
  type QaAuditCodeArtifact,
} from '../data/qaAuditBlueprintData';
import {
  EXPO_PROJECT_TREE_ARTIFACTS,
  type ExpoTreeCodeArtifact,
} from '../data/expoProjectTreeBlueprintData';

export type BlueprintSectionTab =
  | 'folders'
  | 'projectTree'
  | 'sql'
  | 'theme'
  | 'code'
  | 'auth'
  | 'customerHome'
  | 'bookingFlow'
  | 'adminDispatch'
  | 'tukangApp'
  | 'finalPhase'
  | 'extendedModules'
  | 'qaAudit';

interface CodeExplorerSectionProps {
  activeTab: BlueprintSectionTab;
  setActiveTab: (tab: BlueprintSectionTab) => void;
  onDownloadFile: (filename: string, content: string) => void;
}

const DESIGN_SWATCHES = [
  {
    name: 'Deep Navy Blue',
    hex: '#0F172A',
    usage: 'Header, tombol utama, struktur kepercayaan & tipografi utama',
    textDark: false,
  },
  {
    name: 'Construction Amber',
    hex: '#F59E0B',
    usage: 'Aksen aksi prioritas (Pesan Jasa, Kirim RAB, Indikator Aktif)',
    textDark: true,
  },
  {
    name: 'Clean White',
    hex: '#FFFFFF',
    usage: 'Kanvas utama 60% untuk keterbacaan maksimal di lapangan',
    textDark: true,
  },
  {
    name: 'Batu Paras Bali',
    hex: '#F6F3EC',
    usage: 'Sentuhan permukaan arsitektur Bali modern pada kartu sorotan',
    textDark: true,
  },
  {
    name: 'Ubud Terracotta',
    hex: '#B45309',
    usage: 'Aksen label terukur & penanda tahap konstruksi',
    textDark: false,
  },
];

function FolderTreeItem({
  node,
  depth = 0,
  onSelectFile,
}: {
  node: FolderNode;
  depth?: number;
  onSelectFile: (node: FolderNode) => void;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const isFolder = node.type === 'folder';

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          if (isFolder) setExpanded(!expanded);
          else onSelectFile(node);
        }}
        className="flex w-full items-start gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-slate-100 transition-colors cursor-pointer"
        style={{ paddingLeft: `${depth * 16 + 10}px` }}
      >
        {isFolder ? (
          <>
            {expanded ? (
              <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            ) : (
              <ChevronRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
            )}
            {expanded ? (
              <FolderOpen className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <Folder className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            )}
          </>
        ) : (
          <>
            <span className="w-3.5 shrink-0" />
            <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
          </>
        )}
        <div className="min-w-0 flex-1">
          <span className="font-mono font-semibold text-slate-900">{node.name}</span>
          {node.description ? (
            <span className="ml-2 font-sans text-slate-500">— {node.description}</span>
          ) : null}
        </div>
      </button>

      {isFolder && expanded && node.children ? (
        <div>
          {node.children.map((child) => (
            <FolderTreeItem
              key={child.name}
              node={child}
              depth={depth + 1}
              onSelectFile={onSelectFile}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function CodeExplorerSection({
  activeTab,
  setActiveTab,
  onDownloadFile,
}: CodeExplorerSectionProps) {
  const [selectedCodeKey, setSelectedCodeKey] = useState<CodeTabId>('app');
  const [selectedAuthId, setSelectedAuthId] = useState<AuthCodeArtifact['id']>('phoneValidator');
  const [selectedCustomerId, setSelectedCustomerId] =
    useState<CustomerCodeArtifact['id']>('homeScreen');
  const [selectedBookingId, setSelectedBookingId] =
    useState<BookingCodeArtifact['id']>('createOrderScreen');
  const [selectedAdminId, setSelectedAdminId] =
    useState<AdminCodeArtifact['id']>('adminDashboardScreen');
  const [selectedTukangId, setSelectedTukangId] =
    useState<TukangCodeArtifact['id']>('tukangHomeScreen');
  const [selectedFinalId, setSelectedFinalId] =
    useState<FinalPhaseCodeArtifact['id']>('liveOrderTrackingScreen');
  const [selectedExtendedId, setSelectedExtendedId] =
    useState<ExtendedCodeArtifact['id']>('extendedOperationsService');
  const [selectedQaId, setSelectedQaId] =
    useState<QaAuditCodeArtifact['id']>('orderStateMachine');
  const [selectedTreeId, setSelectedTreeId] =
    useState<ExpoTreeCodeArtifact['id']>('appConfig');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const activeCodeArtifact = CODE_ARTIFACTS[selectedCodeKey];
  const activeAuthArtifact =
    AUTH_CODE_ARTIFACTS.find((item) => item.id === selectedAuthId) ?? AUTH_CODE_ARTIFACTS[0];
  const activeCustomerArtifact =
    CUSTOMER_HOME_ARTIFACTS.find((item) => item.id === selectedCustomerId) ??
    CUSTOMER_HOME_ARTIFACTS[0];
  const activeBookingArtifact =
    BOOKING_BLUEPRINT_ARTIFACTS.find((item) => item.id === selectedBookingId) ??
    BOOKING_BLUEPRINT_ARTIFACTS[0];
  const activeAdminArtifact =
    ADMIN_DASHBOARD_ARTIFACTS.find((item) => item.id === selectedAdminId) ??
    ADMIN_DASHBOARD_ARTIFACTS[0];
  const activeTukangArtifact =
    TUKANG_BLUEPRINT_ARTIFACTS.find((item) => item.id === selectedTukangId) ??
    TUKANG_BLUEPRINT_ARTIFACTS[0];
  const activeFinalArtifact =
    FINAL_PHASE_ARTIFACTS.find((item) => item.id === selectedFinalId) ??
    FINAL_PHASE_ARTIFACTS[0];
  const activeExtendedArtifact =
    EXTENDED_MODULES_ARTIFACTS.find((item) => item.id === selectedExtendedId) ??
    EXTENDED_MODULES_ARTIFACTS[0];
  const activeQaArtifact =
    QA_AUDIT_ARTIFACTS.find((item) => item.id === selectedQaId) ?? QA_AUDIT_ARTIFACTS[0];
  const activeTreeArtifact =
    EXPO_PROJECT_TREE_ARTIFACTS.find((item) => item.id === selectedTreeId) ??
    EXPO_PROJECT_TREE_ARTIFACTS[0];

  const renderCodeBlock = (
    keyId: string,
    filename: string,
    path: string,
    summary: string,
    code: string
  ) => (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
        <div>
          <p className="font-mono text-xs font-semibold text-slate-900">{path}</p>
          <p className="mt-0.5 text-xs text-slate-600">{summary}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleCopy(keyId, code)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            {copiedKey === keyId ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Salin</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => onDownloadFile(filename, code)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-amber-400" />
            <span>Unduh</span>
          </button>
        </div>
      </div>
      <pre className="max-h-[540px] overflow-auto bg-[#0F172A] p-5 font-mono text-xs leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );

  return (
    <section id="struktur-folder" className="border-t border-slate-200 bg-slate-50/70 py-14">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-amber-700">
              Cetak Biru Teknis · React Native (Expo) + NativeWind + Supabase
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Arsitektur Kode, Skema SQL &amp; Modul Autentikasi Lengkap
            </h2>
          </div>

          {/* Segmented Section Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1 self-start">
            {(
              [
                ['folders', 'Struktur Folder (bali-konstruksi/)'],
                ['projectTree', 'File Inti, Utils & Komponen'],
                ['sql', 'Skema SQL Supabase'],
                ['theme', 'Design System'],
                ['code', 'App.tsx & Navigasi'],
                ['auth', 'Modul Auth & Profil'],
                ['customerHome', 'Home & Katalog Customer'],
                ['bookingFlow', 'Booking Flow & Validasi'],
                ['adminDispatch', 'Admin Dispatch & RAB'],
                ['tukangApp', 'Aplikasi Tukang & Mandor'],
                ['finalPhase', 'Live Tracking, Termin & Garansi'],
                ['extendedModules', 'Menu Tambahan & WA (+6285184629758)'],
                ['qaAudit', 'Audit QA & Panduan Tes'],
              ] as [BlueprintSectionTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: FOLDER STRUCTURE */}
        {activeTab === 'folders' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Struktur Folder Project Scalable (bali-konstruksi/)
                </h3>
                <p className="text-xs text-slate-600">
                  Pemisahan bersih screens, components, services, types, constants, utils, dan
                  navigation. Klik file apa saja di bawah untuk langsung membuka kodenya.
                </p>
              </div>
            </div>
            <div className="space-y-0.5">
              {FOLDER_STRUCTURE.map((node) => (
                <FolderTreeItem
                  key={node.name}
                  node={node}
                  onSelectFile={(clicked) => {
                    if (clicked.navTarget) {
                      const { tab, subId } = clicked.navTarget;
                      if (subId) {
                        if (tab === 'projectTree') {
                          setSelectedTreeId(subId as ExpoTreeCodeArtifact['id']);
                        } else if (tab === 'code') {
                          setSelectedCodeKey(subId as CodeTabId);
                        } else if (tab === 'auth') {
                          setSelectedAuthId(subId as AuthCodeArtifact['id']);
                        } else if (tab === 'customerHome') {
                          setSelectedCustomerId(subId as CustomerCodeArtifact['id']);
                        } else if (tab === 'bookingFlow') {
                          setSelectedBookingId(subId as BookingCodeArtifact['id']);
                        } else if (tab === 'adminDispatch') {
                          setSelectedAdminId(subId as AdminCodeArtifact['id']);
                        } else if (tab === 'tukangApp') {
                          setSelectedTukangId(subId as TukangCodeArtifact['id']);
                        } else if (tab === 'finalPhase') {
                          setSelectedFinalId(subId as FinalPhaseCodeArtifact['id']);
                        } else if (tab === 'qaAudit') {
                          setSelectedQaId(subId as QaAuditCodeArtifact['id']);
                        }
                      }
                      setActiveTab(tab);
                      return;
                    }
                    if (clicked.codeKey) {
                      if (clicked.codeKey === 'sql') setActiveTab('sql');
                      else if (clicked.codeKey === 'theme' || clicked.codeKey === 'tailwind') {
                        setActiveTab('theme');
                      } else {
                        setSelectedCodeKey(clicked.codeKey);
                        setActiveTab('code');
                      }
                    }
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* TAB 1B: FILE INTI EXPO, UTILS, SERVICES & KOMPONEN REUSABLE */}
        {activeTab === 'projectTree' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {EXPO_PROJECT_TREE_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedTreeId(item.id)}
                  className={`min-h-[38px] rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                    selectedTreeId === item.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.filename}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeTreeArtifact.id,
              activeTreeArtifact.filename,
              activeTreeArtifact.path,
              activeTreeArtifact.summary,
              activeTreeArtifact.code
            )}
          </div>
        )}

        {/* TAB 2: SUPABASE SQL */}
        {activeTab === 'sql' && (
          <div id="skema-sql" className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
              {[
                ['users', 'Role customer/admin/tukang'],
                ['services_catalog', 'Kategori konstruksi Bali'],
                ['orders', 'Tracking survei -> selesai'],
                ['order_rab', 'Rincian transparan'],
                ['tukang_assignments', 'Distribusi oleh admin'],
                ['payments', 'DP 30%, termin, lunas'],
                ['reviews', 'Rating & ulasan'],
              ].map(([tbl, desc]) => (
                <div
                  key={tbl}
                  className="rounded-xl border border-slate-200 bg-white px-3.5 py-3"
                >
                  <p className="font-mono text-xs font-bold text-slate-900">{tbl}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{desc}</p>
                </div>
              ))}
            </div>
            {renderCodeBlock(
              'sql',
              CODE_ARTIFACTS.sql.filename,
              CODE_ARTIFACTS.sql.path,
              CODE_ARTIFACTS.sql.summary,
              CODE_ARTIFACTS.sql.code
            )}
          </div>
        )}

        {/* TAB 3: DESIGN SYSTEM */}
        {activeTab === 'theme' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {DESIGN_SWATCHES.map((sw) => (
                <div
                  key={sw.hex}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  <div
                    className="h-24 w-full border-b border-slate-100 p-4 flex items-end"
                    style={{ backgroundColor: sw.hex }}
                  >
                    <span
                      className={`font-mono text-xs font-bold ${
                        sw.textDark ? 'text-slate-900' : 'text-white'
                      }`}
                    >
                      {sw.hex}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-bold text-slate-900">{sw.name}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{sw.usage}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {renderCodeBlock(
                'theme',
                CODE_ARTIFACTS.theme.filename,
                CODE_ARTIFACTS.theme.path,
                CODE_ARTIFACTS.theme.summary,
                CODE_ARTIFACTS.theme.code
              )}
              {renderCodeBlock(
                'tailwind',
                CODE_ARTIFACTS.tailwind.filename,
                CODE_ARTIFACTS.tailwind.path,
                CODE_ARTIFACTS.tailwind.summary,
                CODE_ARTIFACTS.tailwind.code
              )}
            </div>
          </div>
        )}

        {/* TAB 4: APP.TSX & REACT NAVIGATION */}
        {activeTab === 'code' && (
          <div id="auth-navigasi" className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['install', '1. Instalasi Library'],
                  ['app', '2. App.tsx'],
                  ['navigator', '3. RootNavigator.tsx'],
                  ['types', '4. types/database.types.ts'],
                  ['supabase', '5. services/supabaseClient.ts'],
                ] as [CodeTabId, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedCodeKey(id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-semibold cursor-pointer ${
                    selectedCodeKey === id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeCodeArtifact.id,
              activeCodeArtifact.filename,
              activeCodeArtifact.path,
              activeCodeArtifact.summary,
              activeCodeArtifact.code
            )}
          </div>
        )}

        {/* TAB 5: MODUL AUTH, SPLASH/ONBOARDING, VALIDATOR +62 & RBAC */}
        {activeTab === 'auth' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {AUTH_CODE_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedAuthId(item.id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-semibold cursor-pointer ${
                    selectedAuthId === item.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.filename}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeAuthArtifact.id,
              activeAuthArtifact.filename,
              activeAuthArtifact.path,
              activeAuthArtifact.summary,
              activeAuthArtifact.code
            )}
          </div>
        )}

        {/* TAB 6: CUSTOMER HOME & SERVICE DETAIL SCREENS */}
        {activeTab === 'customerHome' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {CUSTOMER_HOME_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedCustomerId(item.id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-semibold cursor-pointer ${
                    selectedCustomerId === item.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.filename}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeCustomerArtifact.id,
              activeCustomerArtifact.filename,
              activeCustomerArtifact.path,
              activeCustomerArtifact.summary,
              activeCustomerArtifact.code
            )}
          </div>
        )}

        {/* TAB 7: SMART BOOKING FLOW & VALIDATION */}
        {activeTab === 'bookingFlow' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {BOOKING_BLUEPRINT_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedBookingId(item.id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-semibold cursor-pointer ${
                    selectedBookingId === item.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.filename}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeBookingArtifact.id,
              activeBookingArtifact.filename,
              activeBookingArtifact.path,
              activeBookingArtifact.summary,
              activeBookingArtifact.code
            )}
          </div>
        )}

        {/* TAB 8: ADMIN DASHBOARD, ORDER DETAIL & TUKANG DISPATCH */}
        {activeTab === 'adminDispatch' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {ADMIN_DASHBOARD_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedAdminId(item.id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-semibold cursor-pointer ${
                    selectedAdminId === item.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.filename}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeAdminArtifact.id,
              activeAdminArtifact.filename,
              activeAdminArtifact.path,
              activeAdminArtifact.summary,
              activeAdminArtifact.code
            )}
          </div>
        )}

        {/* TAB 9: TUKANG / MANDOR HOME & JOB DETAIL */}
        {activeTab === 'tukangApp' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {TUKANG_BLUEPRINT_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedTukangId(item.id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-semibold cursor-pointer ${
                    selectedTukangId === item.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.filename}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeTukangArtifact.id,
              activeTukangArtifact.filename,
              activeTukangArtifact.path,
              activeTukangArtifact.summary,
              activeTukangArtifact.code
            )}
          </div>
        )}

        {/* TAB 10: LIVE TRACKING, TERMIN PAYMENT & WARRANTY */}
        {activeTab === 'finalPhase' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {FINAL_PHASE_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedFinalId(item.id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-semibold cursor-pointer ${
                    selectedFinalId === item.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.filename}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeFinalArtifact.id,
              activeFinalArtifact.filename,
              activeFinalArtifact.path,
              activeFinalArtifact.summary,
              activeFinalArtifact.code
            )}
          </div>
        )}

        {/* TAB 11: 8 MENU TAMBAHAN & INTEGRASI WA RESMI (+6285184629758) */}
        {activeTab === 'extendedModules' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {EXTENDED_MODULES_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedExtendedId(item.id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-semibold cursor-pointer ${
                    selectedExtendedId === item.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.filename}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeExtendedArtifact.id,
              activeExtendedArtifact.filename,
              activeExtendedArtifact.path,
              activeExtendedArtifact.summary,
              activeExtendedArtifact.code
            )}
          </div>
        )}

        {/* TAB 12: QA AUDIT HARDENING, ERROR HANDLING & E2E TEST GUIDE */}
        {activeTab === 'qaAudit' && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {QA_AUDIT_ARTIFACTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedQaId(item.id)}
                  className={`min-h-[40px] rounded-lg border px-3.5 text-xs font-semibold cursor-pointer ${
                    selectedQaId === item.id
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {item.filename}
                </button>
              ))}
            </div>

            {renderCodeBlock(
              activeQaArtifact.id,
              activeQaArtifact.filename,
              activeQaArtifact.path,
              activeQaArtifact.summary,
              activeQaArtifact.code
            )}
          </div>
        )}
      </div>
    </section>
  );
}
