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
let isDismissedGlobal = false;
const listeners = new Set<() => void>();

const notifyListeners = () => {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {}
  });
};

const checkStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes('android-app://')
  );
};

if (typeof window !== 'undefined') {
  if ((window as any).__mnx_teacher_deferredPrompt) {
    deferredPrompt = (window as any).__mnx_teacher_deferredPrompt;
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    (window as any).__mnx_teacher_deferredPrompt = e;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    (window as any).__mnx_teacher_deferredPrompt = null;
    notifyListeners();
  });

  // Re-check standalone & installable status dynamically on tab focus & visibility change
  window.addEventListener('focus', () => {
    notifyListeners();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      notifyListeners();
    }
  });

  try {
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', () => {
        notifyListeners();
      });
    } else if ((mediaQuery as any).addListener) {
      (mediaQuery as any).addListener(() => {
        notifyListeners();
      });
    }
  } catch {}
}

export function usePwaInstall() {
  const [isStandalone, setIsStandalone] = useState<boolean>(checkStandalone());
  const [hasPrompt, setHasPrompt] = useState<boolean>(
    deferredPrompt !== null ||
      (typeof window !== 'undefined' && (window as any).__mnx_teacher_deferredPrompt != null)
  );
  const [isDismissed, setIsDismissed] = useState<boolean>(isDismissedGlobal);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      deferredPrompt = e as BeforeInstallPromptEvent;
      if (typeof window !== 'undefined') {
        (window as any).__mnx_teacher_deferredPrompt = e;
      }
      setHasPrompt(true);
      notifyListeners();
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    const updateState = () => {
      const standalone = checkStandalone();
      setIsStandalone(standalone);
      const currentPrompt =
        deferredPrompt ||
        (typeof window !== 'undefined' ? (window as any).__mnx_teacher_deferredPrompt : null);
      setHasPrompt(currentPrompt !== null);
      setIsDismissed(isDismissedGlobal);
    };

    listeners.add(updateState);
    updateState();

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      listeners.delete(updateState);
    };
  }, []);

  const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'manual_instructions'> => {
    // 1. Check immediate prompt reference
    let promptEvent =
      deferredPrompt ||
      (typeof window !== 'undefined' ? (window as any).__mnx_teacher_deferredPrompt : null);

    // 2. If not yet captured, listen briefly for beforeinstallprompt in case browser is still firing it
    if (!promptEvent && typeof window !== 'undefined') {
      promptEvent = await new Promise<BeforeInstallPromptEvent | null>((resolve) => {
        let timer: ReturnType<typeof setTimeout> | null = null;
        const handler = (e: Event) => {
          e.preventDefault();
          if (timer) clearTimeout(timer);
          window.removeEventListener('beforeinstallprompt', handler);
          resolve(e as BeforeInstallPromptEvent);
        };
        window.addEventListener('beforeinstallprompt', handler);
        timer = setTimeout(() => {
          window.removeEventListener('beforeinstallprompt', handler);
          resolve(
            deferredPrompt ||
              (typeof window !== 'undefined' ? (window as any).__mnx_teacher_deferredPrompt : null)
          );
        }, 750);
      });
    }

    if (promptEvent) {
      try {
        deferredPrompt = null;
        if (typeof window !== 'undefined') {
          (window as any).__mnx_teacher_deferredPrompt = null;
        }
        notifyListeners();

        await promptEvent.prompt();
        const choiceResult = await promptEvent.userChoice;
        if (choiceResult && choiceResult.outcome === 'accepted') {
          return 'accepted';
        }
        return 'dismissed';
      } catch (err) {
        console.warn('[PWA] Prompt installation error:', err);
        deferredPrompt = null;
        if (typeof window !== 'undefined') {
          (window as any).__mnx_teacher_deferredPrompt = null;
        }
        notifyListeners();
        return 'manual_instructions';
      }
    }

    return 'manual_instructions';
  };

  const dismissToast = useCallback(() => {
    isDismissedGlobal = true;
    setIsDismissed(true);
    notifyListeners();
  }, []);

  return {
    canInstall: !isStandalone,
    isStandalone,
    isInstalled: isStandalone,
    hasPrompt,
    isDismissed,
    dismissToast,
    promptInstall,
  };
}
