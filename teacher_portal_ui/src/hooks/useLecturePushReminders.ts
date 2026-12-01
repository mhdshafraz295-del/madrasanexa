import { useState, useEffect, useCallback } from 'react';
import { authApi, pushNotificationsApi } from '../services/api';

export type PushPermissionState = NotificationPermission | 'unsupported';

export interface LecturePushState {
  isSupported: boolean;
  permission: PushPermissionState;
  serverConfigured: boolean;
  isSubscribed: boolean;
  activeDeviceCount: number;
  loading: boolean;
  busy: boolean;
  error: string | null;
  successMessage: string | null;
  enableReminders: () => Promise<boolean>;
  disableReminders: () => Promise<boolean>;
  refresh: () => Promise<void>;
}

const LECTURE_PUSH_SYNC_EVENT = 'teacher:lecture-push-updated';

/**
 * Returns a tenant + teacher scoped localStorage key for explicit manual opt-out
 * so logging out/in preserves alerts unless the teacher explicitly clicked "Turn Off".
 */
function getScopedOptOutKey(): string | null {
  const user = authApi.getStoredUser();
  if (!user?.id || !user?.madrasaId) return null;
  return `mnx_lecture_push_opt_out:${user.madrasaId}:${user.id}`;
}

function isExplicitlyOptedOut(): boolean {
  if (typeof window === 'undefined') return false;
  const key = getScopedOptOutKey();
  if (!key) return false;
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}

function setExplicitOptOut(optedOut: boolean): void {
  if (typeof window === 'undefined') return;
  const key = getScopedOptOutKey();
  if (!key) return;
  try {
    if (optedOut) {
      localStorage.setItem(key, '1');
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Converts a URL-safe base64 VAPID public key string into a Uint8Array backed by ArrayBuffer
 * for PushManager.subscribe({ applicationServerKey }).
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function checkPushSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  );
}

/**
 * Resolves the active Service Worker registration safely on page load/refresh/login
 * with a bounded timeout so the UI never hangs if SW registration is still settling.
 */
async function getActiveServiceWorkerRegistration(
  timeoutMs = 2500
): Promise<ServiceWorkerRegistration | undefined> {
  if (!checkPushSupport()) return undefined;

  try {
    const existing = await navigator.serviceWorker.getRegistration();
    if (existing) {
      return existing;
    }

    const readyOrTimeout = await Promise.race<ServiceWorkerRegistration | undefined>([
      navigator.serviceWorker.ready,
      new Promise<undefined>((resolve) => {
        window.setTimeout(() => resolve(undefined), timeoutMs);
      }),
    ]);

    return readyOrTimeout;
  } catch {
    return undefined;
  }
}

export function useLecturePushReminders(): LecturePushState {
  const [isSupported] = useState<boolean>(() => checkPushSupport());
  const [permission, setPermission] = useState<PushPermissionState>(() =>
    checkPushSupport() ? Notification.permission : 'unsupported'
  );
  const [serverConfigured, setServerConfigured] = useState<boolean>(false);
  const [vapidPublicKey, setVapidPublicKey] = useState<string | null>(null);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [activeDeviceCount, setActiveDeviceCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const supported = checkPushSupport();
      const livePermission: PushPermissionState = supported
        ? Notification.permission
        : 'unsupported';
      setPermission(livePermission);

      const vapidRes = await pushNotificationsApi.getVapidPublicKey();
      const isConfigured = Boolean(vapidRes?.configured && vapidRes?.publicKey);
      setServerConfigured(isConfigured);
      setVapidPublicKey(vapidRes?.publicKey || null);

      let existingSub: PushSubscription | null = null;
      if (supported) {
        try {
          const registration = await getActiveServiceWorkerRegistration();
          existingSub = (await registration?.pushManager?.getSubscription()) || null;
        } catch {
          // Non-blocking fallback if pushManager is temporarily unavailable
        }
      }

      const currentEndpoint = existingSub?.endpoint || undefined;
      const statusRes = await pushNotificationsApi.getStatus(currentEndpoint);
      const serverReady = Boolean(statusRes?.configured && vapidRes?.publicKey);
      setServerConfigured(serverReady);

      let deviceActive = Boolean(
        livePermission === 'granted' &&
          currentEndpoint &&
          statusRes?.currentDeviceSubscribed
      );
      let deviceCount = statusRes?.activeDeviceCount ?? 0;

      // Preserve active alerts across logout/login and page refreshes:
      // If browser already holds granted permission + active PushSubscription and this teacher
      // has not explicitly opted out, re-sync/bind the subscription to the currently authenticated
      // (madrasaId, ustadhId, userId) on the server without re-prompting "Enable Alerts".
      if (
        !deviceActive &&
        serverReady &&
        livePermission === 'granted' &&
        existingSub &&
        !isExplicitlyOptedOut()
      ) {
        const subJson = existingSub.toJSON();
        if (subJson.endpoint && subJson.keys?.p256dh && subJson.keys?.auth) {
          try {
            const syncRes = await pushNotificationsApi.subscribe({
              endpoint: subJson.endpoint,
              keys: {
                p256dh: subJson.keys.p256dh,
                auth: subJson.keys.auth,
              },
              userAgent: navigator.userAgent,
            });
            deviceActive = Boolean(syncRes?.currentDeviceSubscribed ?? true);
            deviceCount = syncRes?.activeDeviceCount ?? Math.max(deviceCount, 1);
          } catch {
            // Leave deviceActive false if sync fails so user can manually re-enable
          }
        }
      }

      setActiveDeviceCount(deviceCount);
      setIsSubscribed(deviceActive);
    } catch (err: any) {
      setError(err?.message || 'Unable to verify lecture push notification status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();

    const handleVisibilityOrFocus = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        void refresh();
      }
    };

    const handlePushSync = () => {
      void refresh();
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    window.addEventListener(LECTURE_PUSH_SYNC_EVENT, handlePushSync);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      window.removeEventListener(LECTURE_PUSH_SYNC_EVENT, handlePushSync);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [refresh]);

  const enableReminders = useCallback(async (): Promise<boolean> => {
    setError(null);
    setSuccessMessage(null);

    if (!checkPushSupport()) {
      setPermission('unsupported');
      setError(
        'Push notifications are not supported in this browser. On iPhone/iPad, add this portal to your Home Screen first.'
      );
      return false;
    }

    if (!serverConfigured || !vapidPublicKey) {
      setError('Phone push notifications are not configured on the server yet.');
      return false;
    }

    try {
      setBusy(true);

      let currentPermission = Notification.permission;
      if (currentPermission === 'default') {
        currentPermission = await Notification.requestPermission();
      }
      setPermission(currentPermission);

      if (currentPermission !== 'granted') {
        setError(
          'Notifications were blocked. Please allow notifications in your browser or phone settings and refresh.'
        );
        return false;
      }

      // Ensure service worker is registered and active
      let registration = await navigator.serviceWorker.getRegistration();
      if (!registration) {
        registration = await navigator.serviceWorker.register('/sw.js');
      }
      registration = await navigator.serviceWorker.ready;

      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
      }

      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
        throw new Error('Browser returned an incomplete push subscription.');
      }

      const res = await pushNotificationsApi.subscribe({
        endpoint: json.endpoint,
        keys: {
          p256dh: json.keys.p256dh,
          auth: json.keys.auth,
        },
        userAgent: navigator.userAgent,
      });

      setExplicitOptOut(false);
      setIsSubscribed(true);
      setActiveDeviceCount(res?.activeDeviceCount ?? 1);
      setSuccessMessage('15-minute lecture phone alerts are now active on this device.');
      window.dispatchEvent(new CustomEvent(LECTURE_PUSH_SYNC_EVENT));
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to enable phone lecture reminders.');
      return false;
    } finally {
      setBusy(false);
    }
  }, [serverConfigured, vapidPublicKey]);

  const disableReminders = useCallback(async (): Promise<boolean> => {
    setError(null);
    setSuccessMessage(null);

    try {
      setBusy(true);
      if (checkPushSupport()) {
        const registration = await getActiveServiceWorkerRegistration();
        const subscription = await registration?.pushManager?.getSubscription();

        if (subscription?.endpoint) {
          const res = await pushNotificationsApi.unsubscribe(subscription.endpoint);
          setActiveDeviceCount(res?.activeDeviceCount ?? 0);
          await subscription.unsubscribe().catch(() => {});
        }
      }

      setExplicitOptOut(true);
      setIsSubscribed(false);
      setSuccessMessage('15-minute lecture phone alerts turned off on this device.');
      window.dispatchEvent(new CustomEvent(LECTURE_PUSH_SYNC_EVENT));
      return true;
    } catch (err: any) {
      setError(err?.message || 'Failed to disable phone lecture reminders.');
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  return {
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
    refresh,
  };
}
