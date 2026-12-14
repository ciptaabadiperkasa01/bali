import { Download } from 'lucide-react';
import type { BlueprintSectionTab } from './CodeExplorerSection';

interface TopBarProps {
  onDownloadSql: () => void;
  onNavigateBlueprint: (tab: BlueprintSectionTab) => void;
}

export function TopBar({ onDownloadSql, onNavigateBlueprint }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="#top"
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Bali Konstruksi
        </a>

        {/* Zone 2: 4 single-line navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <a
            href="#simulasi"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            Simulasi Alur
          </a>
          <button
            type="button"
            onClick={() => onNavigateBlueprint('folders')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Struktur Folder
          </button>
          <button
            type="button"
            onClick={() => onNavigateBlueprint('sql')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Skema SQL
          </button>
          <button
            type="button"
            onClick={() => onNavigateBlueprint('auth')}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Auth &amp; Navigasi
          </button>
        </nav>

        {/* Zone 3: 1 primary action CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onDownloadSql}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-amber-400" />
            <span>Unduh Skema SQL</span>
          </button>
        </div>
      </div>
    </header>
  );
}
