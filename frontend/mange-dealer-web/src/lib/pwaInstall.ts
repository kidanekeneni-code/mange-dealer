"use client";

import { useSyncExternalStore } from "react";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export type PwaPlatform = "ios" | "android" | "desktop";

type PwaInstallSnapshot = {
  isReady: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  platform: PwaPlatform;
};

const PWA_INSTALLED_STORAGE_KEY = "mengistuPwaInstalled";

const DISPLAY_MODE_QUERIES = [
  "(display-mode: standalone)",
  "(display-mode: fullscreen)",
  "(display-mode: minimal-ui)",
  "(display-mode: window-controls-overlay)",
] as const;

const SERVER_SNAPSHOT: PwaInstallSnapshot = {
  isReady: false,
  isInstallable: false,
  isInstalled: false,
  isIOS: false,
  platform: "desktop",
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let installedByEvent = false;
let initialized = false;
let currentSnapshot: PwaInstallSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function readPersistedInstalled(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PWA_INSTALLED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function writePersistedInstalled(installed: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (installed) {
      window.localStorage.setItem(PWA_INSTALLED_STORAGE_KEY, "1");
    } else {
      window.localStorage.removeItem(PWA_INSTALLED_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in private or restricted browsing contexts
  }
}

export function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  if (nav.standalone === true) {
    return true;
  }
  if (typeof window.matchMedia === "function") {
    for (const query of DISPLAY_MODE_QUERIES) {
      if (window.matchMedia(query).matches) {
        return true;
      }
    }
  }
  if (
    typeof document !== "undefined" &&
    typeof document.referrer === "string" &&
    document.referrer.startsWith("android-app://")
  ) {
    return true;
  }
  return false;
}

export function isPwaInstalled(): boolean {
  if (typeof window === "undefined") return false;
  if (detectStandalone()) return true;
  if (deferredPrompt !== null) return false;
  return installedByEvent || readPersistedInstalled();
}

function detectIOS(): boolean {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent || "";
  const isClassicIOS = /iPhone|iPad|iPod/i.test(ua);
  const isIPadOS =
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1;
  return isClassicIOS || isIPadOS;
}

function detectPlatform(isIOS: boolean): PwaPlatform {
  if (isIOS) return "ios";
  if (typeof window !== "undefined") {
    const ua = window.navigator.userAgent || "";
    if (/Android/i.test(ua)) return "android";
  }
  return "desktop";
}

function computeSnapshot(): PwaInstallSnapshot {
  const isIOS = detectIOS();
  const installed = isPwaInstalled();
  const next: PwaInstallSnapshot = {
    isReady: true,
    isInstallable: !installed && deferredPrompt !== null,
    isInstalled: installed,
    isIOS,
    platform: detectPlatform(isIOS),
  };

  if (
    next.isReady === currentSnapshot.isReady &&
    next.isInstallable === currentSnapshot.isInstallable &&
    next.isInstalled === currentSnapshot.isInstalled &&
    next.isIOS === currentSnapshot.isIOS &&
    next.platform === currentSnapshot.platform
  ) {
    return currentSnapshot;
  }

  currentSnapshot = next;
  return currentSnapshot;
}

function notify() {
  computeSnapshot();
  listeners.forEach((listener) => listener());
}

function ensureGlobalListeners() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  installedByEvent = readPersistedInstalled();
  computeSnapshot();

  window.addEventListener("beforeinstallprompt", (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    // Browser explicitly offered installation, so the app is not currently installed
    installedByEvent = false;
    writePersistedInstalled(false);
    notify();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    installedByEvent = true;
    writePersistedInstalled(true);
    notify();
  });

  if (typeof window.matchMedia === "function") {
    for (const query of DISPLAY_MODE_QUERIES) {
      const mql = window.matchMedia(query);
      if (typeof mql.addEventListener === "function") {
        mql.addEventListener("change", notify);
      } else if (typeof mql.addListener === "function") {
        mql.addListener(notify);
      }
    }
  }
}

function subscribe(listener: () => void): () => void {
  ensureGlobalListeners();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): PwaInstallSnapshot {
  ensureGlobalListeners();
  return computeSnapshot();
}

function getServerSnapshot(): PwaInstallSnapshot {
  return SERVER_SNAPSHOT;
}

export async function triggerPwaInstall(): Promise<boolean> {
  if (!deferredPrompt) return false;
  const promptEvent = deferredPrompt;
  try {
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === "accepted") {
      deferredPrompt = null;
      installedByEvent = true;
      writePersistedInstalled(true);
      notify();
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function usePWAInstall() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  return {
    ...snapshot,
    install: triggerPwaInstall,
  };
}
