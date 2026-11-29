import React, { useState } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';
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

  // If already running in standalone window, render nothing
  if (!canInstall && !installedSuccess) {
    return null;
  }

  const handleInstallClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (installing) return;
    setInstalling(true);
    try {
      const result = await promptInstall();
      if (result === 'accepted') {
        setInstalledSuccess(true);
        setTimeout(() => setInstalledSuccess(false), 4000);
      }
    } catch (err) {
      console.warn('[PwaInstallButton] Install error:', err);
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
      <button
        type="button"
        onClick={handleInstallClick}
        disabled={installing}
        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-[#FAF8F3] dark:bg-[#1C222D] text-[#0B3B2C] dark:text-[#DFC076] hover:bg-[#F2EDE1] dark:hover:bg-[#252C3A] border border-[#DFC076]/40 dark:border-[#DFC076]/20 shadow-2xs transition-all cursor-pointer ${className}`}
        title="Install MadrasaNexa as a standalone desktop or mobile application"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Download className="w-4 h-4 text-[#C5A059] shrink-0" />
          <span className="truncate">{installing ? 'Opening Install...' : 'Install Standalone App'}</span>
        </div>
        <span className="text-[10px] uppercase font-bold text-[#C5A059] px-1.5 py-0.5 rounded bg-white dark:bg-[#141820] border border-[#DFC076]/30">
          PWA
        </span>
      </button>
    );
  }

  if (variant === 'menu') {
    return (
      <button
        type="button"
        onClick={handleInstallClick}
        disabled={installing}
        className={`w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#0B3B2C] dark:text-[#DFC076] hover:bg-[#FAF8F3] dark:hover:bg-[#242936] rounded-lg transition text-left cursor-pointer ${className}`}
      >
        <Download className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
        <span>{installing ? 'Opening Install...' : 'Install App'}</span>
      </button>
    );
  }

  // Default: 'header' variant
  return (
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
  );
};
