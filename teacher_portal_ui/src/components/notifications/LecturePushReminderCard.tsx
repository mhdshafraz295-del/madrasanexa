import React from 'react';
import {
  BellRing,
  BellOff,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useLecturePushReminders } from '../../hooks/useLecturePushReminders';

interface LecturePushReminderCardProps {
  variant?: 'settings' | 'banner';
}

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

  const statusBadge = (() => {
    if (loading) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
          <Loader2 className="w-3 h-3 animate-spin motion-reduce:animate-none" />
          Checking...
        </span>
      );
    }
    if (!isSupported) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
          Add to Home Screen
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
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200">
        Not Enabled Yet
      </span>
    );
  })();

  // Persistent PWA Notification Message Box for TimetablePage (always visible across page refreshes)
  if (variant === 'banner') {
    return (
      <div
        role="region"
        aria-label="15-Minute Lecture PWA Notification Status"
        className={`rounded-2xl p-3.5 sm:p-4 shadow-2xs border flex flex-col gap-2.5 print:hidden ${
          isSubscribed
            ? 'bg-emerald-50/75 border-emerald-200/90'
            : permission === 'denied'
            ? 'bg-rose-50/60 border-rose-200/90'
            : 'bg-white border-amber-200/90'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                isSubscribed
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                  : 'bg-[#FDE08D] text-[#1C1917] border border-[#EBC258]'
              }`}
            >
              {isSubscribed ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <BellRing className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-900">
                  15-Minute Lecture Phone Reminders
                </span>
                {statusBadge}
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">
                {loading
                  ? 'Checking PWA phone notification status for this device...'
                  : isSubscribed
                  ? 'Active on this device. You will automatically receive a phone alert 15 minutes before each scheduled lecture starts, even when the app is closed.'
                  : !isSupported
                  ? 'Browser push is unavailable here. On iPhone/iPad (iOS 16.4+), tap Share → Add to Home Screen and open the installed Teacher Portal app.'
                  : !serverConfigured
                  ? 'Lecture phone push alerts are ready in the portal and awaiting server VAPID configuration.'
                  : permission === 'denied'
                  ? 'Notifications are blocked in your browser or phone settings. Allow notifications for this site and refresh to receive 15-minute lecture alerts.'
                  : 'Get an automatic phone alert 15 minutes before each scheduled lecture starts, even when the portal is closed.'}
              </p>
              {isSubscribed && activeDeviceCount > 1 && !loading && (
                <p className="text-[10px] text-emerald-800 font-semibold mt-0.5">
                  Enabled on {activeDeviceCount} devices for your faculty account.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-stretch sm:self-center">
            {!loading && isSubscribed && (
              <button
                type="button"
                onClick={() => {
                  void disableReminders();
                }}
                disabled={busy}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EBC258] bg-[#FDE08D] hover:bg-[#F8CC62] active:bg-[#F2BE46] disabled:opacity-55 text-[#1C1917] text-xs font-bold transition motion-reduce:transition-none cursor-pointer whitespace-nowrap"
              >
                {busy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
                ) : (
                  <BellOff className="w-3.5 h-3.5" />
                )}
                <span>{busy ? 'Turning Off...' : 'Turn Off Alerts'}</span>
              </button>
            )}

            {!loading && !isSubscribed && isSupported && serverConfigured && permission !== 'denied' && (
              <button
                type="button"
                onClick={() => {
                  void enableReminders();
                }}
                disabled={busy}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-[#EBC258] bg-[#FDE08D] hover:bg-[#F8CC62] active:bg-[#F2BE46] disabled:opacity-55 text-[#1C1917] text-xs font-bold shadow-xs transition motion-reduce:transition-none cursor-pointer whitespace-nowrap"
              >
                {busy ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
                ) : (
                  <BellRing className="w-3.5 h-3.5" />
                )}
                <span>{busy ? 'Enabling...' : 'Enable Alerts'}</span>
              </button>
            )}
          </div>
        </div>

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
  }

  // Full Settings panel control (persists cleanly across refreshes)
  return (
    <div className="p-3.5 sm:p-4 rounded-xl border border-emerald-200/80 bg-emerald-50/40 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
              isSubscribed
                ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                : 'bg-[#FDE08D] text-[#1C1917] border border-[#EBC258]'
            }`}
          >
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
              {isSubscribed
                ? 'Phone reminders are active on this device. You will receive an alert 15 minutes before each scheduled lecture starts, even when the screen is locked or app is closed.'
                : 'Automatically alerts your phone 15 minutes before each scheduled lecture starts, even when the screen is locked or app is closed.'}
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EBC258] bg-[#FDE08D] hover:bg-[#F8CC62] active:bg-[#F2BE46] disabled:opacity-55 text-[#1C1917] font-bold text-xs transition motion-reduce:transition-none cursor-pointer whitespace-nowrap"
            >
              {busy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
              ) : (
                <BellOff className="w-3.5 h-3.5" />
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
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EBC258] bg-[#FDE08D] hover:bg-[#F8CC62] active:bg-[#F2BE46] disabled:opacity-55 text-[#1C1917] font-bold text-xs shadow-xs transition motion-reduce:transition-none cursor-pointer whitespace-nowrap"
            >
              {busy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
              ) : (
                <BellRing className="w-3.5 h-3.5" />
              )}
              <span>{busy ? 'Enabling...' : 'Enable Alerts'}</span>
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
