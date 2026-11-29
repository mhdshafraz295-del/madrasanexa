import { useState, useEffect, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export type PwaInstallResult = 'accepted' | 'dismissed' | 'waiting' | 'unsupported';

// Shared global key captured early in index.html before React mounts
const GLOBAL_PROMPT_KEY = '__mnxInstallPrompt';
const EARLY_CAPTURE_EVENT = 'mnx:installprompt';

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let isDismissedGlobal = false;
let justInstalledGlobal = false;
let pendingAutoPrompt = false;
let lastHandledEvent: BeforeInstallPromptEvent | null = null;

const listeners = new Set<() => void>();

const notifyListeners = () => {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {}
  });
};

const readGlobalPrompt = (): BeforeInstallPromptEvent | null => {
  if (typeof window === 'undefined') return null;
  return ((window as any)[GLOBAL_PROMPT_KEY] as BeforeInstallPromptEvent | null) || null;
};

const getStoredPrompt = (): BeforeInstallPromptEvent | null => deferredPrompt || readGlobalPrompt();

const storePrompt = (evt: BeforeInstallPromptEvent | null) => {
  deferredPrompt = evt;
  if (typeof window !== 'undefined') {
    (window as any)[GLOBAL_PROMPT_KEY] = evt;
  }
};

const checkStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as any).standalone === true ||
    document.referrer.includes('android-app://')
  );
};

// Directly opens the native browser install dialog for a captured beforeinstallprompt event
const runPrompt = async (promptEvent: BeforeInstallPromptEvent): Promise<PwaInstallResult> => {
  try {
    await promptEvent.prompt();
    const choiceResult = await promptEvent.userChoice;
    storePrompt(null);
    notifyListeners();
    if (choiceResult && choiceResult.outcome === 'accepted') {
      justInstalledGlobal = true;
      notifyListeners();
      return 'accepted';
    }
    if (choiceResult && choiceResult.outcome === 'dismissed') {
      return 'dismissed';
    }
    return 'dismissed';
  } catch (err) {
    console.warn('[PWA] Prompt installation error:', err);
    storePrompt(null);
    notifyListeners();
    return 'unsupported';
  }
};

const handleCapturedPrompt = (evt: BeforeInstallPromptEvent) => {
  if (evt === lastHandledEvent) return;
  lastHandledEvent = evt;
  storePrompt(evt);
  notifyListeners();

  // If user previously clicked Install App while waiting for beforeinstallprompt, trigger immediately
  if (pendingAutoPrompt) {
    pendingAutoPrompt = false;
    void runPrompt(evt);
  }
};

if (typeof window !== 'undefined') {
  // 1. Pick up any event captured by index.html before this module was executed
  const early = readGlobalPrompt();
  if (early) {
    deferredPrompt = early;
    lastHandledEvent = early;
  }

  // 2. Global window listeners for beforeinstallprompt
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    handleCapturedPrompt(e as BeforeInstallPromptEvent);
  });

  window.addEventListener(EARLY_CAPTURE_EVENT, () => {
    const evt = readGlobalPrompt();
    if (evt) handleCapturedPrompt(evt);
  });

  window.addEventListener('appinstalled', () => {
    storePrompt(null);
    pendingAutoPrompt = false;
    justInstalledGlobal = true;
    notifyListeners();
  });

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
  const [hasPrompt, setHasPrompt] = useState<boolean>(getStoredPrompt() !== null);
  const [isDismissed, setIsDismissed] = useState<boolean>(isDismissedGlobal);
  const [justInstalled, setJustInstalled] = useState<boolean>(justInstalledGlobal);

  useEffect(() => {
    const updateState = () => {
      setIsStandalone(checkStandalone());
      setHasPrompt(getStoredPrompt() !== null);
      setIsDismissed(isDismissedGlobal);
      setJustInstalled(justInstalledGlobal);
    };

    listeners.add(updateState);
    updateState();

    return () => {
      listeners.delete(updateState);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<PwaInstallResult> => {
    // 1. If beforeinstallprompt is already stored, immediately trigger prompt()
    const promptEvent = getStoredPrompt();
    if (promptEvent) {
      pendingAutoPrompt = false;
      return runPrompt(promptEvent);
    }

    // 2. If not yet captured at click time, listen and trigger immediately the moment it arrives
    pendingAutoPrompt = true;

    return new Promise<PwaInstallResult>((resolve) => {
      let resolved = false;

      const trigger = async (evt: BeforeInstallPromptEvent) => {
        if (resolved) return;
        resolved = true;
        pendingAutoPrompt = false;
        const res = await runPrompt(evt);
        resolve(res);
      };

      const handler = (e: Event) => {
        e.preventDefault();
        window.removeEventListener('beforeinstallprompt', handler);
        void trigger(e as BeforeInstallPromptEvent);
      };

      window.addEventListener('beforeinstallprompt', handler, { once: true });

      // Check stored prompt in fast intervals in case another listener captured it
      const poll = setInterval(() => {
        const stored = getStoredPrompt();
        if (stored && !resolved) {
          clearInterval(poll);
          window.removeEventListener('beforeinstallprompt', handler);
          void trigger(stored);
        }
      }, 50);

      // Timeout after 2.5s if browser never emits event
      setTimeout(() => {
        if (!resolved) {
          resolved = true;
          pendingAutoPrompt = false;
          clearInterval(poll);
          window.removeEventListener('beforeinstallprompt', handler);
          resolve('waiting');
        }
      }, 2500);
    });
  }, []);

  const dismissToast = useCallback(() => {
    isDismissedGlobal = true;
    setIsDismissed(true);
    notifyListeners();
  }, []);

  return {
    canInstall: !isStandalone && !justInstalled,
    isStandalone,
    isInstalled: isStandalone || justInstalled,
    justInstalled,
    hasPrompt,
    isDismissed,
    dismissToast,
    promptInstall,
  };
}
