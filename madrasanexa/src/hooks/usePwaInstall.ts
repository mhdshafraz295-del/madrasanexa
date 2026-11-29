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
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent default mini-infobar on load so we manage non-intrusive triggers
    e.preventDefault();
    deferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    notifyListeners();
  });

  // Re-check standalone & installable status dynamically when tab regains focus or visibility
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
  const [hasPrompt, setHasPrompt] = useState<boolean>(deferredPrompt !== null);
  const [isDismissed, setIsDismissed] = useState<boolean>(isDismissedGlobal);

  useEffect(() => {
    const updateState = () => {
      const standalone = checkStandalone();
      setIsStandalone(standalone);
      setHasPrompt(deferredPrompt !== null);
      setIsDismissed(isDismissedGlobal);
    };

    listeners.add(updateState);
    updateState();

    return () => {
      listeners.delete(updateState);
    };
  }, []);

  const promptInstall = async (): Promise<'accepted' | 'dismissed' | 'manual_instructions'> => {
    if (deferredPrompt) {
      try {
        const promptEvent = deferredPrompt;
        deferredPrompt = null;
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
