import { useState, useEffect, useCallback } from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

export type PwaInstallResult = 'accepted' | 'dismissed' | 'manual_instructions';

// Shared global key, also written by the early inline capture script in index.html
// (runs before React mounts so the event is never missed).
const GLOBAL_PROMPT_KEY = '__mnxInstallPrompt';
const EARLY_CAPTURE_EVENT = 'mnx:installprompt';

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let isDismissedGlobal = false;
let justInstalledGlobal = false;
// Armed when the user clicks Install before the browser has emitted beforeinstallprompt.
let pendingAutoPrompt = false;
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

// Shows the native browser install dialog for a captured event.
const runPrompt = async (promptEvent: BeforeInstallPromptEvent): Promise<PwaInstallResult> => {
  // A BeforeInstallPromptEvent can only be prompted once.
  storePrompt(null);
  notifyListeners();
  try {
    await promptEvent.prompt();
    const choiceResult = await promptEvent.userChoice;
    return choiceResult && choiceResult.outcome === 'accepted' ? 'accepted' : 'dismissed';
  } catch (err) {
    console.warn('[PWA] Prompt installation error:', err);
    // Browser refused (e.g. no user gesture): keep the event so the next click can use it.
    if (err instanceof DOMException && err.name === 'NotAllowedError') {
      storePrompt(promptEvent);
      notifyListeners();
    }
    return 'manual_instructions';
  }
};

// Guards against the same event being handled twice (inline script + module listener).
let lastHandledEvent: BeforeInstallPromptEvent | null = null;

const handleCapturedPrompt = (evt: BeforeInstallPromptEvent) => {
  if (evt === lastHandledEvent) return;
  lastHandledEvent = evt;
  storePrompt(evt);
  notifyListeners();
  if (pendingAutoPrompt) {
    pendingAutoPrompt = false;
    void runPrompt(evt);
  }
};

if (typeof window !== 'undefined') {
  // Pick up an event captured by the inline script before this module loaded.
  const early = readGlobalPrompt();
  if (early) {
    deferredPrompt = early;
    lastHandledEvent = early;
  }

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
    // Check the shared global/module prompt first and prompt immediately (inside the click gesture).
    const promptEvent = getStoredPrompt();
    if (promptEvent) {
      pendingAutoPrompt = false;
      return runPrompt(promptEvent);
    }

    // Not emitted yet: arm a one-time auto-prompt for the moment the browser emits it,
    // and let the caller show the browser install guide right away.
    pendingAutoPrompt = true;
    return 'manual_instructions';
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
