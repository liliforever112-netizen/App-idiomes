import React from 'react';
import {
  CheckCircle2,
  CloudOff,
  Download,
  RefreshCw,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { LANGUAGES } from '../data/languages';
import { getOfflinePackInfo } from '../lib/storage';
import { PWAInstallButton } from './PWAInstallButton';
import type { LearnerState } from '../types/language';

interface OfflineViewProps {
  state: LearnerState;
  isBrowserOnline: boolean;
  isSignedIn: boolean;
  isSyncing: boolean;
  onDownloadPack: (languageId: string) => void;
  onRemovePack: (languageId: string) => void;
  onToggleSimulatedOffline: () => void;
  onSyncNow: () => void;
  onStartPracticeOffline: (languageId: string) => void;
}

export const OfflineView: React.FC<OfflineViewProps> = ({
  state,
  isBrowserOnline,
  isSignedIn,
  isSyncing,
  onDownloadPack,
  onRemovePack,
  onToggleSimulatedOffline,
  onSyncNow,
  onStartPracticeOffline,
}) => {
  const effectiveOnline = isBrowserOnline && !state.offlineModeSimulated;
  const cachedCount = LANGUAGES.filter((l) => getOfflinePackInfo(l.id).cached).length;
  const totalKb = LANGUAGES.reduce((sum, l) => sum + getOfflinePackInfo(l.id).sizeKb, 0);

  return (
    <section className="max-w-5xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E4E8EE] dark:border-[#242D40] pb-6">
        <div>
          <p className="text-xs text-[#5B6679] dark:text-[#94A3B8]">
            {cachedCount} paquets desats · {totalKb} KB locals · Sense connexió
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827] dark:text-[#F1F5F9] mt-1">
            Mode d’entrenament offline
          </h1>
        </div>
        <PWAInstallButton variant="primary" />
      </div>

      {/* Connection & Sync Control */}
      <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              effectiveOnline
                ? 'bg-[#ECFDF5] text-[#059669] dark:bg-[#059669]/20 dark:text-[#6EE7B7]'
                : 'bg-[#FEF3C7] text-[#B45309] dark:bg-[#D97706]/20 dark:text-[#FBBF24]'
            }`}
          >
            {effectiveOnline ? (
              <Wifi className="w-5 h-5" aria-hidden="true" />
            ) : (
              <WifiOff className="w-5 h-5" aria-hidden="true" />
            )}
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#111827] dark:text-[#F1F5F9]">
              {effectiveOnline
                ? 'Connectat · Sincronització activa'
                : state.offlineModeSimulated
                ? 'Mode avió d’estudi activat manualment'
                : 'Sense connexió a internet'}
            </h2>
            <p className="text-sm text-[#5B6679] dark:text-[#94A3B8] mt-1 leading-relaxed">
              {effectiveOnline
                ? isSignedIn
                  ? state.pendingSyncCount > 0
                    ? `Tens ${state.pendingSyncCount} canvis locals pendents de pujar al núvol.`
                    : 'Tot el teu progrés està actualitzat al núvol i al navegador.'
                  : 'El teu progrés es desa localment. Inicia sessió amb Google per sincronitzar entre dispositius.'
                : 'Pots continuar fent exercicis, repassant targetes i practicant pronunciació amb els paquets descarregats.'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleSimulatedOffline}
            className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-xl border transition-colors whitespace-nowrap ${
              state.offlineModeSimulated
                ? 'bg-[#111827] text-white border-[#111827] dark:bg-[#F1F5F9] dark:text-[#0D111A]'
                : 'bg-white dark:bg-[#1A2233] border-[#E4E8EE] dark:border-[#2A3448] text-[#111827] dark:text-[#F1F5F9] hover:bg-[#F3F5F8] dark:hover:bg-[#222C42]'
            }`}
          >
            <CloudOff className="w-4 h-4" aria-hidden="true" />
            {state.offlineModeSimulated ? 'Surt del mode offline' : 'Activa mode offline'}
          </button>

          {isSignedIn && effectiveOnline && (
            <button
              type="button"
              disabled={isSyncing}
              onClick={onSyncNow}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap"
            >
              <RefreshCw
                className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {isSyncing ? 'Sincronitzant...' : 'Sincronitza ara'}
            </button>
          )}
        </div>
      </div>

      {/* Downloadable Language Packs */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-[#111827] dark:text-[#F1F5F9]">
            Paquets d’idiomes per portar
          </h2>
          <p className="text-sm text-[#5B6679] dark:text-[#94A3B8] mt-1">
            Desa exercicis diaris, test de nivell, targetes i guies fonètiques IPA per estudiar al metro, en vol o sense dades mòbils.
          </p>
        </div>

        <div className="bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] rounded-2xl divide-y divide-[#E4E8EE] dark:divide-[#242D40]">
          {LANGUAGES.map((lang) => {
            const info = getOfflinePackInfo(lang.id);
            return (
              <div
                key={lang.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-lg font-semibold text-[#111827] dark:text-[#F1F5F9]">
                      {lang.nameCa}
                    </h3>
                    <span className="text-xs text-[#5B6679] dark:text-[#94A3B8]">
                      {lang.nativeName} · {lang.script}
                    </span>
                  </div>
                  <p className="text-xs text-[#5B6679] dark:text-[#94A3B8] mt-1 tabular-nums">
                    {info.cached
                      ? `Disponible offline · ${info.itemCount} recursos · ${info.sizeKb} KB`
                      : 'Encara no descarregat per a ús fora de línia'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {info.cached ? (
                    <>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#059669] dark:text-[#6EE7B7] mr-2">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        Desat
                      </span>
                      <button
                        type="button"
                        onClick={() => onStartPracticeOffline(lang.id)}
                        className="px-3.5 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors"
                      >
                        Estudia ara
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemovePack(lang.id)}
                        aria-label={`Elimina paquet offline de ${lang.nameCa}`}
                        className="p-2 text-[#5B6679] hover:text-[#DC2626] dark:text-[#94A3B8] dark:hover:text-[#FCA5A5] rounded-xl hover:bg-[#FEF2F2] dark:hover:bg-[#DC2626]/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onDownloadPack(lang.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#111827] dark:text-[#F1F5F9] bg-[#F3F5F8] dark:bg-[#1A2233] hover:bg-[#E4E8EE] dark:hover:bg-[#242D40] rounded-xl transition-colors"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                      Descarrega paquet
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
