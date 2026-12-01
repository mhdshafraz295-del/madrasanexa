import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BellRing,
  BellOff,
  CheckCircle2,
  AlertCircle,
  Smartphone,
  Loader2,
  ShieldCheck,
  X,
  Settings,
} from 'lucide-react';
import { useLecturePushReminders } from '../../hooks/useLecturePushReminders';

interface LecturePushReminderCardProps {
  variant?: 'settings' | 'banner' | 'popup' | 'active-bar';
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

  // In-memory dismissal for current visit only (for 'popup' variant so it never traps the user
  // yet re-checks cleanly on page refresh if still not enabled)
  const [popupDismissed, setPopupDismissed] = useState(false);
  const [justActivatedPopup, setJustActivatedPopup] = useState(false);

  useEffect(() => {
    if (!justActivatedPopup) return;
    const timer = window.setTimeout(() => {
      setJustActivatedPopup(false);
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [justActivatedPopup]);

  const handlePopupEnable = async () => {
    const ok = await enableReminders();
    if (ok) {
      setJustActivatedPopup(true);
    }
  };

  // =========================================================================
  // 1. Floating Entry Pop-up Message Box (TeacherLayout)
  //    Shown ONLY when alerts are supported, server-configured, not denied,
  //    and NOT yet active. Never nags once enabled.
  // =========================================================================
  if (variant === 'popup') {
    if (justActivatedPopup) {
      return (
        <aside
          role="status"
          aria-live="polite"
          aria-label="Lecture Phone Alerts Enabled"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-40 sm:max-w-sm bg-white dark:bg-[#1C222D] rounded-2xl border border-emerald-200 dark:border-emerald-800/60 shadow-2xl p-4 flex items-center gap-3 print:hidden no-print"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-200 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1 text-xs">
            <div className="font-bold text-slate-900 dark:text-white">
              15-Minute Lecture Alerts Active
            </div>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
              This device will alert you 15 minutes before each scheduled lecture.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setJustActivatedPopup(false)}
            aria-label="Close confirmation"
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </aside>
      );
    }

    if (
      popupDismissed ||
      loading ||
      isSubscribed ||
      !isSupported ||
      !serverConfigured ||
      permission === 'denied'
    ) {
      return null;
    }

    return (
      <aside
        role="dialog"
        aria-label="Enable 15-Minute Lecture Phone Reminders"
        className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-40 sm:max-w-md bg-white dark:bg-[#1C222D] rounded-2xl border border-amber-200 dark:border-[#242936] shadow-[0_14px_38px_rgba(15,23,42,0.18)] p-4 print:hidden no-print"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FDE08D] text-[#1C1917] border border-[#EBC258] flex items-center justify-center shrink-0 shadow-2xs">
            <BellRing className="w-5 h-5" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2 mb-1">
              <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                15-Minute Lecture Phone Alerts
              </h4>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded shrink-0">
                PWA
              </span>
            </div>

            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
              Enable background phone push notifications to receive an automatic reminder 15 minutes before each scheduled lecture starts, even when the app is closed.
            </p>

            {error && (
              <div className="mb-2.5 text-[11px] font-semibold text-rose-800 bg-rose-50 border border-rose-200 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  void handlePopupEnable();
                }}
                disabled={busy}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#EBC258] bg-[#FDE08D] hover:bg-[#F8CC62] active:bg-[#F2BE46] disabled:opacity-55 text-[#1C1917] text-xs font-bold shadow-xs transition motion-reduce:transition-none cursor-pointer whitespace-nowrap"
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
                onClick={() => setPopupDismissed(true)}
                aria-label="Dismiss lecture reminder prompt for now"
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white px-2.5 py-1.5 rounded-lg transition motion-reduce:transition-none cursor-pointer"
              >
                Not now
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPopupDismissed(true)}
            aria-label="Close lecture reminder prompt"
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg transition motion-reduce:transition-none shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </aside>
    );
  }

  // =========================================================================
  // 2. Calm Persistent Active Status Bar (TeacherLayout on non-Timetable/Settings routes)
  //    Stays visible across every page refresh once enabled, with zero nagging.
  // =========================================================================
  if (variant === 'active-bar') {
    if (loading || !isSubscribed) {
      return null;
    }

    return (
      <div
        role="region"
        aria-label="Active 15-Minute Lecture Phone Reminders"
        className="mb-4 sm:mb-5 rounded-2xl px-3.5 py-3 sm:px-4 bg-emerald-50/80 border border-emerald-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 print:hidden no-print"
      >
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-900 border border-emerald-200 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-slate-900">
                15-Minute Lecture Phone Reminders
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" />
                Active on This Device
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
              Automatic phone push alerts are active 15 minutes before each scheduled lecture
              {activeDeviceCount > 1 ? ` (${activeDeviceCount} devices)` : ''}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-stretch sm:self-center">
          <Link
            to="/settings"
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EBC258] bg-[#FDE08D] hover:bg-[#F8CC62] text-[#1C1917] text-[11px] font-bold transition motion-reduce:transition-none whitespace-nowrap"
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Manage</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              void disableReminders();
            }}
            disabled={busy}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#EBC258] bg-[#FDE08D] hover:bg-[#F8CC62] active:bg-[#F2BE46] disabled:opacity-55 text-[#1C1917] text-[11px] font-bold transition motion-reduce:transition-none cursor-pointer whitespace-nowrap"
          >
            {busy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin motion-reduce:animate-none" />
            ) : (
              <BellOff className="w-3.5 h-3.5" />
            )}
            <span>{busy ? 'Turning Off...' : 'Turn Off'}</span>
          </button>
        </div>
      </div>
    );
  }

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

  // =========================================================================
  // 3. Persistent PWA Notification Message Box (TimetablePage)
  // =========================================================================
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

  // =========================================================================
  // 4. Full Settings Panel Control (SettingsPage)
  // =========================================================================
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
