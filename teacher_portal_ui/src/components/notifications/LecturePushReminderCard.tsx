import React, { useState } from 'react';
import {
  BellRing,
  BellOff,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Loader2,
  X,
} from 'lucide-react';
import { useLecturePushReminders } from '../../hooks/useLecturePushReminders';

interface LecturePushReminderCardProps {
  variant?: 'settings' | 'banner';
}

const BANNER_DISMISS_KEY = 'mnx_teacher_lecture_push_banner_dismissed';

export const LecturePushReminderCard: React.FC<LecturePushReminderCardProps> = ({
  variant = 'settings',
}) => {
  const {
    isSupported,
    permission,
    serverConfigured,
    isSubscribed,
    activeDeviceCount,
    loading,
    busy,
    error,
    successMessage,
    enableReminders,
    disableReminders,
  } = useLecturePushReminders();

  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (variant !== 'banner' || typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(BANNER_DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(BANNER_DISMISS_KEY, '1');
    } catch {
      // Ignore storage failures
    }
  };

  // Compact non-intrusive opt-in banner for TimetablePage (only shown when actionable)
  if (variant === 'banner') {
    if (
      dismissed ||
      loading ||
      !isSupported ||
      !serverConfigured ||
      isSubscribed ||
      permission === 'denied'
    ) {
      return null;
    }

    return (
      <div
        role="region"
        aria-label="Lecture Phone Reminder Opt-In"
        className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl p-3.5 sm:p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden"
      >
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#0B3B2C] text-[#DFC076] flex items-center justify-center shrink-0">
            <BellRing className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-slate-900">
              15-Minute Lecture Phone Reminders
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
              Get an automatic phone alert 15 minutes before each scheduled lecture starts, even when the portal is closed.
            </p>
            {error && (
              <p className="text-[11px] font-semibold text-rose-700 mt-1 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            onClick={() => {
              void enableReminders();
            }}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B3B2C] hover:bg-[#07281D] disabled:opacity-50 text-white text-xs font-bold transition motion-reduce:transition-none cursor-pointer whitespace-nowrap"
          >
            {busy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
            ) : (
              <BellRing className="w-3.5 h-3.5" />
            )}
            <span>{busy ? 'Enabling...' : 'Enable Alerts'}</span>
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss lecture reminder banner"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/70 transition motion-reduce:transition-none cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Full Settings panel control
  const statusBadge = (() => {
    if (loading) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
          Checking...
        </span>
      );
    }
    if (!isSupported) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
          Unsupported Browser
        </span>
      );
    }
    if (!serverConfigured) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
          Pending Server Keys
        </span>
      );
    }
    if (permission === 'denied') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          Blocked in Browser
        </span>
      );
    }
    if (isSubscribed) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
          <CheckCircle2 className="w-3 h-3" />
          Active on This Device
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
        Off on This Device
      </span>
    );
  })();

  return (
    <div className="p-3.5 sm:p-4 rounded-xl border border-emerald-200/80 bg-emerald-50/40 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-[#0B3B2C] text-[#DFC076] flex items-center justify-center shrink-0 mt-0.5">
            <Smartphone className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-900 text-xs">
                15-Minute Lecture Phone Reminders
              </span>
              {statusBadge}
            </div>
            <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
              Automatically alerts your phone 15 minutes before each scheduled lecture starts, even when the screen is locked or app is closed.
            </p>
            {activeDeviceCount > 0 && !loading && (
              <p className="text-[10px] text-emerald-800 font-semibold mt-1">
                Active on {activeDeviceCount} device{activeDeviceCount === 1 ? '' : 's'} for your account.
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 flex sm:justify-end">
          {isSubscribed ? (
            <button
              type="button"
              onClick={() => {
                void disableReminders();
              }}
              disabled={busy || loading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 font-bold text-xs transition motion-reduce:transition-none cursor-pointer whitespace-nowrap"
            >
              {busy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
              ) : (
                <BellOff className="w-3.5 h-3.5 text-slate-500" />
              )}
              <span>{busy ? 'Disabling...' : 'Disable on Device'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                void enableReminders();
              }}
              disabled={busy || loading || !isSupported || !serverConfigured || permission === 'denied'}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B3B2C] hover:bg-[#07281D] disabled:opacity-50 text-white font-bold text-xs transition motion-reduce:transition-none cursor-pointer whitespace-nowrap"
            >
              {busy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
              ) : (
                <BellRing className="w-3.5 h-3.5" />
              )}
              <span>{busy ? 'Enabling...' : 'Enable Phone Alerts'}</span>
            </button>
          )}
        </div>
      </div>

      {!isSupported && !loading && (
        <div className="text-[11px] text-slate-600 bg-white/80 border border-slate-200 rounded-lg px-3 py-2">
          Browser push is unavailable here. On iPhone/iPad (iOS 16.4+), tap <strong>Share → Add to Home Screen</strong> and open the installed Teacher Portal app to enable phone notifications.
        </div>
      )}

      {permission === 'denied' && isSupported && !loading && (
        <div className="text-[11px] text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
          <span>
            Notifications are currently blocked for this site. Re-enable notifications in your browser or phone site settings, then refresh this page.
          </span>
        </div>
      )}

      {error && (
        <div className="text-[11px] font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2 flex items-start gap-2">
          <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="text-[11px] font-semibold text-emerald-900 bg-emerald-100/70 border border-emerald-300 rounded-lg px-3 py-2 flex items-start gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}
    </div>
  );
};

export default LecturePushReminderCard;
