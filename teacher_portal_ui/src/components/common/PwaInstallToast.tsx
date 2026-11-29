import React, { useEffect, useState } from 'react';
import { Download, X, CheckCircle2, Info } from 'lucide-react';
import { usePwaInstall } from '../../hooks/usePwaInstall';

interface PwaInstallToastProps {
  appTitle?: string;
  appDescription?: string;
}

export const PwaInstallToast: React.FC<PwaInstallToastProps> = ({
  appTitle = 'Teacher & Ustadh Portal',
  appDescription = 'Install as a standalone app for fast, reliable faculty workspace access.',
}) => {
  const { canInstall, isDismissed, justInstalled, dismissToast, promptInstall } = usePwaInstall();
  const [installing, setInstalling] = useState(false);
  const [installedSuccess, setInstalledSuccess] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [helperStatus, setHelperStatus] = useState<string | null>(null);

  // If install completed via prompt or browser action, show success feedback
  useEffect(() => {
    if (!justInstalled || isDismissed) return;
    setShowGuide(false);
    setInstalledSuccess(true);
    const timer = setTimeout(() => setInstalledSuccess(false), 3500);
    return () => clearTimeout(timer);
  }, [justInstalled, isDismissed]);

  // Strictly render nothing if already running in standalone window or dismissed for this page view
  if (!canInstall || isDismissed) {
    if (!installedSuccess) return null;
  }

  const handleInstall = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (installing) return;

    setInstalling(true);
    setHelperStatus(null);
    setShowGuide(false);

    try {
      const result = await promptInstall();
      if (result === 'accepted') {
        setInstalledSuccess(true);
        setShowGuide(false);
        setTimeout(() => setInstalledSuccess(false), 3500);
      } else if (result === 'dismissed') {
        setHelperStatus('Installation cancelled.');
        setTimeout(() => setHelperStatus(null), 3000);
      } else {
        // Only if browser did not fire beforeinstallprompt: show non-blocking guide that auto-dismisses
        setShowGuide(true);
        setTimeout(() => setShowGuide(false), 6000);
      }
    } catch (err) {
      console.warn('[PwaInstallToast] Install error:', err);
    } finally {
      setInstalling(false);
    }
  };

  if (installedSuccess) {
    return (
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 max-w-sm w-[calc(100%-2rem)] sm:w-auto bg-white dark:bg-[#1C222D] rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-xl p-4 flex items-center gap-3 animate-in fade-in slide-in-from-bottom duration-300 print:hidden no-print">
        <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-200/80">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <div className="text-xs">
          <div className="font-bold text-[#0F172A] dark:text-white">Portal App Installed</div>
          <div className="text-slate-500 dark:text-slate-400">Ustadh portal is now ready on your device.</div>
        </div>
      </div>
    );
  }

  return (
    <aside
      aria-label="Install Teacher Portal App"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 max-w-sm sm:max-w-md w-[calc(100%-2rem)] sm:w-auto bg-white dark:bg-[#1C222D] rounded-2xl border border-[#E5E0D5] dark:border-[#242936] shadow-[0_12px_36px_rgba(0,0,0,0.16)] p-3.5 sm:p-4 animate-in fade-in slide-in-from-bottom duration-300 print:hidden no-print"
    >
      <div className="flex items-start gap-3">
        {/* Solid White App Icon Badge */}
        <div className="w-11 h-11 rounded-xl bg-white border border-[#E7E9EE] p-1 shadow-2xs shrink-0 flex items-center justify-center overflow-hidden">
          <img
            src="/icons/icon-192x192.png"
            alt="MadrasaNexa Ustadh Logo"
            className="w-full h-full object-contain"
          />
        </div>

        {/* Message Content */}
        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center justify-between gap-1 mb-0.5">
            <h4 className="text-xs sm:text-sm font-bold text-[#1C2826] dark:text-white truncate">
              {appTitle}
            </h4>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C5A059] bg-[#FAF8F3] dark:bg-[#141820] border border-[#DFC076]/30 px-1.5 py-0.5 rounded shrink-0">
              PWA
            </span>
          </div>

          <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-snug line-clamp-2 mb-3">
            {appDescription}
          </p>

          {/* Browser Address Bar / Menu Instructions Box (Non-blocking with close button) */}
          {showGuide && (
            <div className="mb-3 p-2.5 rounded-xl border border-[#DFC076]/50 bg-[#FAF8F3] dark:bg-[#141820] text-xs text-[#0B3B2C] dark:text-[#DFC076] relative animate-in fade-in">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 text-[#C5A059] mt-0.5" />
                  <div className="leading-snug">
                    <span className="font-bold block mb-0.5">Install via Browser:</span>
                    <span>Click the <strong>Install (⊕)</strong> icon in your address bar, or open menu <strong>(⋮) → &quot;Install App&quot;</strong>.</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Status Feedback */}
          {helperStatus && !showGuide && (
            <div className="mb-2 text-[11px] text-slate-500 dark:text-slate-400 font-medium">
              {helperStatus}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleInstall}
              disabled={installing}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-[#0B3B2C] hover:bg-[#07281D] active:scale-98 transition shadow-xs cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#DFC076]" />
              <span>{installing ? 'Opening Install...' : 'Install App'}</span>
            </button>

            <button
              type="button"
              onClick={dismissToast}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white px-2 py-1 rounded-lg transition cursor-pointer"
            >
              Not now
            </button>
          </div>
        </div>

        {/* Close button */}
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss install prompt"
          className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg transition shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
