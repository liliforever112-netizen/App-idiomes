import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{ variant?: 'primary' | 'subtle' }> = ({
  variant = 'subtle',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={
          variant === 'primary'
            ? 'inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-xl transition-colors whitespace-nowrap shrink-0'
            : 'inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#1A2233] border border-[#E4E8EE] dark:border-[#2A3448] hover:bg-[#F3F5F8] dark:hover:bg-[#222C42] rounded-xl transition-colors whitespace-nowrap shrink-0'
        }
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        Instal·la l’app
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#111827] dark:text-[#F1F5F9] bg-white dark:bg-[#1A2233] border border-[#E4E8EE] dark:border-[#2A3448] hover:bg-[#F3F5F8] dark:hover:bg-[#222C42] rounded-xl transition-colors whitespace-nowrap shrink-0"
        >
          <Share className="w-4 h-4" aria-hidden="true" />
          Instal·la a iOS
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#151B28] border border-[#E4E8EE] dark:border-[#242D40] p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-[#111827] dark:text-[#F1F5F9]">
                  Instal·la Glossa a iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Tanca"
                  className="p-1 text-[#5B6679] hover:text-[#111827] dark:text-[#94A3B8] dark:hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-2 text-sm text-[#5B6679] dark:text-[#CBD5E1] leading-relaxed list-decimal list-inside">
                <li>Prem el botó <strong>Comparteix</strong> a la barra de Safari.</li>
                <li>Baixa i selecciona <strong>Afegeix a la pantalla d’inici</strong>.</li>
                <li>Obre Glossa des del teu escriptori per estudiar també offline.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#1D4ED8] py-2.5 text-sm font-medium text-white hover:bg-[#1E40AF] transition-colors"
              >
                Entès
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
