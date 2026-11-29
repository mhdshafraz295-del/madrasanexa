import { useState, useEffect, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// Global cached reference to capture beforeinstallprompt regardless of mount timing
let deferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

const notifyListeners = () => {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {}
  });
};

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent default mini-infobar or automatic browser banners on page load
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notifyListeners();
  });
}

export function usePwaInstall() {
  const isRunningStandalone = useCallback(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://')
    );
  }, []);

  const [isInstalled, setIsInstalled] = useState<boolean>(isRunningStandalone());
  const [canInstall, setCanInstall] = useState<boolean>(!isRunningStandalone() && deferredPrompt !== null);
  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem('mnx_pwa_toast_dismissed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const updateState = () => {
      const standalone = isRunningStandalone();
      setIsInstalled(standalone);
      setCanInstall(!standalone && deferredPrompt !== null);
    };

    listeners.add(updateState);
    updateState();

    return () => {
      listeners.delete(updateState);
    };
  }, [isRunningStandalone]);

  const promptInstall = async (): Promise<boolean> => {
    if (!deferredPrompt) {
      return false;
    }

    try {
      await deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        deferredPrompt = null;
        setCanInstall(false);
        setIsInstalled(true);
        notifyListeners();
        return true;
      }
      return false;
    } catch (err) {
      console.warn('[PWA] Prompt installation error:', err);
      return false;
    }
  };

  const dismissToast = useCallback(() => {
    setIsDismissed(true);
    try {
      sessionStorage.setItem('mnx_pwa_toast_dismissed', 'true');
    } catch {}
  }, []);

  return {
    canInstall,
    isInstalled,
    isDismissed,
    dismissToast,
    promptInstall,
  };
}
