import React, { useState } from 'react';
import { Download, CheckCircle2, Info, X } from 'lucide-react';
import { usePwaInstall } from '../../hooks/usePwaInstall';

interface PwaInstallButtonProps {
  className?: string;
  variant?: 'header' | 'sidebar' | 'menu';
}

export const PwaInstallButton: React.FC<PwaInstallButtonProps> = ({
  className = '',
  variant = 'header',
}) => {
  const { canInstall, promptInstall } = usePwaInstall();
  const [installing, setInstalling] = useState(false);
  const [installedSuccess, setInstalledSuccess] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  // If running in standalone window, don't show install buttons
  if (!canInstall && !installedSuccess) {
    return null;
  }

  const handleInstallClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (installing) return;
    setInstalling(true);
    setShowGuide(false);
    try {
      const result = await promptInstall();
      if (result === 'accepted') {
        setInstalledSuccess(true);
        setTimeout(() => setInstalledSuccess(false), 4000);
      } else if (result === 'manual_instructions') {
        // Prompt not emitted yet: auto-prompt is armed in the hook; keep the browser guide visible.
        setShowGuide(true);
      }
    } catch (err) {
      console.warn('[PwaInstallButton] Install error:', err);
      setShowGuide(true);
    } finally {
      setInstalling(false);
    }
  };

  if (installedSuccess) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 shadow-2xs">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        <span>Installed</span>
      </span>
    );
  }

  if (variant === 'sidebar') {
    return (
      <div className="relative w-full">
        <button
          type="button"
          onClick={handleInstallClick}
          disabled={installing}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#FAF8F3] dark:bg-[#1C222D] text-[#0B3B2C] dark:text-[#DFC076] hover:bg-[#F2EDE1] dark:hover:bg-[#252C3A] border border-[#DFC076]/40 dark:border-[#DFC076]/20 shadow-2xs transition-all cursor-pointer ${className}`}
          title="Install MadrasaNexa as a standalone desktop or mobile application"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Download className="w-4 h-4 text-[#C5A059] shrink-0" />
            <span className="truncate">Install Standalone App</span>
          </div>
          <span className="text-[10px] uppercase font-bold text-[#C5A059] px-1.5 py-0.5 rounded bg-white dark:bg-[#141820] border border-[#DFC076]/30">
            PWA
          </span>
        </button>
        {showGuide && (
          <div className="absolute left-0 right-0 bottom-full mb-2 p-2.5 bg-white dark:bg-[#1C222D] rounded-xl border border-[#DFC076]/50 shadow-lg text-[11px] text-slate-700 dark:text-slate-200 z-50 animate-in fade-in">
            <div className="flex items-start justify-between gap-1">
              <span className="flex items-center gap-1 font-semibold text-[#0B3B2C] dark:text-[#DFC076]">
                <Info className="w-3.5 h-3.5 shrink-0" /> Install Instructions:
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowGuide(false);
                }}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <p className="mt-1 text-[10px] text-slate-600 dark:text-slate-300">
              Click the Install icon (⊕) in your browser address bar or menu (⋮) → &quot;Install MadrasaNexa&quot;.
            </p>
          </div>
        )}
      </div>
    );
  }

  if (variant === 'menu') {
    return (
      <div className="relative w-full">
        <button
          type="button"
          onClick={handleInstallClick}
          disabled={installing}
          className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#0B3B2C] dark:text-[#DFC076] hover:bg-[#FAF8F3] dark:hover:bg-[#242936] rounded-lg transition text-left cursor-pointer ${className}`}
        >
          <Download className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
          <span>Install App</span>
        </button>
        {showGuide && (
          <div className="p-2 bg-[#FAF8F3] dark:bg-[#1C222D] rounded-lg border border-[#DFC076]/40 text-[10px] text-slate-600 dark:text-slate-300 mb-1">
            Click ⊕ in your address bar or menu (⋮) → &quot;Install App&quot;
          </div>
        )}
      </div>
    );
  }

  // Default: 'header' variant
  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleInstallClick}
        disabled={installing}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FAF8F3] dark:bg-[#1C222D] text-[#0B3B2C] dark:text-[#DFC076] hover:bg-[#F2EDE1] dark:hover:bg-[#252C3A] border border-[#DFC076]/40 dark:border-[#DFC076]/20 shadow-2xs hover:shadow-xs transition-all cursor-pointer ${className}`}
        title="Install MadrasaNexa as a standalone desktop or mobile application"
      >
        <Download className="w-3.5 h-3.5 text-[#C5A059]" />
        <span>{installing ? 'Opening Install...' : 'Install App'}</span>
      </button>

      {showGuide && (
        <div className="absolute right-0 top-full mt-2 w-64 p-2.5 bg-white dark:bg-[#1C222D] rounded-xl border border-[#DFC076]/50 shadow-xl text-[11px] text-slate-700 dark:text-slate-200 z-50 animate-in fade-in slide-in-from-top-1">
          <div className="flex items-start justify-between gap-1">
            <span className="flex items-center gap-1 font-semibold text-[#0B3B2C] dark:text-[#DFC076]">
              <Info className="w-3.5 h-3.5 shrink-0" /> Install App:
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowGuide(false);
              }}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <p className="mt-1 text-[10px] text-slate-600 dark:text-slate-300">
            Click the Install icon (⊕) in your browser address bar or menu (⋮) → &quot;Install MadrasaNexa&quot;.
          </p>
        </div>
      )}
    </div>
  );
};
