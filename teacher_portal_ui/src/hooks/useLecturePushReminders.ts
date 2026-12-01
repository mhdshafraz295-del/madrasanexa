import { useState, useEffect, useCallback } from 'react';
import { pushNotificationsApi } from '../services/api';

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
      setPermission(supported ? Notification.permission : 'unsupported');

      const vapidRes = await pushNotificationsApi.getVapidPublicKey();
      setServerConfigured(Boolean(vapidRes?.configured && vapidRes?.publicKey));
      setVapidPublicKey(vapidRes?.publicKey || null);

      let currentEndpoint: string | undefined;
      if (supported) {
        try {
          const registration = await navigator.serviceWorker.getRegistration();
          const existingSub = await registration?.pushManager?.getSubscription();
          if (existingSub?.endpoint) {
            currentEndpoint = existingSub.endpoint;
          }
        } catch {
          // Non-blocking fallback when SW is not yet active
        }
      }

      const statusRes = await pushNotificationsApi.getStatus(currentEndpoint);
      setServerConfigured(Boolean(statusRes?.configured && vapidRes?.publicKey));
      setActiveDeviceCount(statusRes?.activeDeviceCount ?? 0);
      setIsSubscribed(Boolean(currentEndpoint && statusRes?.currentDeviceSubscribed));
    } catch (err: any) {
      setError(err?.message || 'Unable to verify lecture push notification status.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const enableReminders = useCallback(async (): Promise<boolean> => {
    setError(null);
    setSuccessMessage(null);

    if (!checkPushSupport()) {
      setPermission('unsupported');
      setError('Push notifications are not supported in this browser. On iPhone/iPad, add this portal to your Home Screen first.');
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
        setError('Notifications were blocked. Please allow notifications in your browser or phone settings and try again.');
        return false;
      }

      // Ensure service worker is registered and ready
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

      setIsSubscribed(true);
      setActiveDeviceCount(res?.activeDeviceCount ?? 1);
      setSuccessMessage('15-minute lecture phone alerts enabled on this device.');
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
        const registration = await navigator.serviceWorker.getRegistration();
        const subscription = await registration?.pushManager?.getSubscription();

        if (subscription?.endpoint) {
          const res = await pushNotificationsApi.unsubscribe(subscription.endpoint);
          setActiveDeviceCount(res?.activeDeviceCount ?? 0);
          await subscription.unsubscribe().catch(() => {});
        }
      }

      setIsSubscribed(false);
      setSuccessMessage('15-minute lecture phone alerts disabled on this device.');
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
