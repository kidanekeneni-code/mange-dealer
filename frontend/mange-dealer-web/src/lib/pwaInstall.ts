"use client";

import { useSyncExternalStore } from "react";

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export type PwaPlatform = "ios" | "android" | "desktop";

type PwaInstallSnapshot = {
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  platform: PwaPlatform;
};

const SERVER_SNAPSHOT: PwaInstallSnapshot = {
  isInstallable: false,
  isInstalled: false,
  isIOS: false,
  platform: "desktop",
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let initialized = false;
let currentSnapshot: PwaInstallSnapshot = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function detectStandalone(): boolean {
  if (typeof window === "undefined") return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    nav.standalone === true
  );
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
  const next: PwaInstallSnapshot = {
    isInstallable: deferredPrompt !== null,
    isInstalled: detectStandalone(),
    isIOS,
    platform: detectPlatform(isIOS),
  };

  if (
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
  computeSnapshot();

  window.addEventListener("beforeinstallprompt", (event: Event) => {
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    notify();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    currentSnapshot = {
      ...computeSnapshot(),
      isInstallable: false,
      isInstalled: true,
    };
    listeners.forEach((listener) => listener());
  });

  const standaloneMql = window.matchMedia("(display-mode: standalone)");
  if (typeof standaloneMql.addEventListener === "function") {
    standaloneMql.addEventListener("change", notify);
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
      currentSnapshot = {
        ...computeSnapshot(),
        isInstallable: false,
        isInstalled: true,
      };
      listeners.forEach((listener) => listener());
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
