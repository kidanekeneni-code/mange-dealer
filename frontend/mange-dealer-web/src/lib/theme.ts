"use client";

import { useCallback, useSyncExternalStore } from "react";

export const THEME_IDS = [
  "mengistu-red",
  "graphite",
  "midnight-slate",
  "charcoal-grey",
  "rouge-cognac",
  "slate-white",
  "moonlight-blue",
] as const;

export type ThemeId = (typeof THEME_IDS)[number];

export type ThemeDefinition = {
  id: ThemeId;
  name: string;
  isLight: boolean;
  isDefault?: boolean;
  themeColor: string;
  swatches: string[];
};

export const THEMES: readonly ThemeDefinition[] = [
  {
    id: "mengistu-red",
    name: "Mengistu Red",
    isLight: false,
    isDefault: true,
    themeColor: "#08080a",
    swatches: ["#08080A", "#E22227", "#C7080C", "#FFFFFF"],
  },
  {
    id: "graphite",
    name: "Graphite",
    isLight: false,
    themeColor: "#0E0E10",
    swatches: [
      "#0E0E10",
      "#232327",
      "#3E3E45",
      "#63636E",
      "#9A9AA6",
      "#C9C9D2",
      "#F2F2F5",
    ],
  },
  {
    id: "midnight-slate",
    name: "Midnight Slate",
    isLight: false,
    themeColor: "#111522",
    swatches: [
      "#111522",
      "#1E263B",
      "#303D59",
      "#536684",
      "#98A9C4",
      "#DCE3EF",
    ],
  },
  {
    id: "charcoal-grey",
    name: "Charcoal Grey",
    isLight: false,
    themeColor: "#2B2B2B",
    swatches: ["#2B2B2B", "#565656", "#848484", "#B3B3B3", "#E0E0E0"],
  },
  {
    id: "rouge-cognac",
    name: "Rouge & Cognac",
    isLight: false,
    themeColor: "#1B1B1F",
    swatches: ["#1B1B1F", "#5B0D18", "#083B3A", "#8A4E2A", "#E7E3DD"],
  },
  {
    id: "slate-white",
    name: "Slate Blue & White",
    isLight: true,
    themeColor: "#FFFFFF",
    swatches: ["#FFFFFF", "#6C7A89"],
  },
  {
    id: "moonlight-blue",
    name: "Moonlight Blue",
    isLight: false,
    themeColor: "#0A1024",
    swatches: [
      "#0A1024",
      "#1A2751",
      "#344879",
      "#7185A8",
      "#B7C4D9",
      "#F2F4F8",
    ],
  },
] as const;

export const DEFAULT_THEME: ThemeId = "mengistu-red";
export const THEME_STORAGE_KEY = "mange-dealer-theme";
const THEME_CHANGE_EVENT = "mange-dealer-theme-change";

export function normalizeThemeId(value: unknown): ThemeId {
  if (
    typeof value === "string" &&
    (THEME_IDS as readonly string[]).includes(value)
  ) {
    return value as ThemeId;
  }
  return DEFAULT_THEME;
}

export function getThemeDefinition(themeId: ThemeId): ThemeDefinition {
  return THEMES.find((item) => item.id === themeId) ?? THEMES[0];
}

export function getStoredTheme(): ThemeId {
  if (typeof window === "undefined") {
    return DEFAULT_THEME;
  }
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return normalizeThemeId(raw);
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyThemeToDocument(theme?: ThemeId): void {
  if (typeof document === "undefined") {
    return;
  }
  const active = normalizeThemeId(theme ?? getStoredTheme());
  const def = getThemeDefinition(active);
  const root = document.documentElement;
  root.dataset.theme = active;
  if (def.isLight) {
    root.classList.remove("dark");
    root.style.colorScheme = "light";
  } else {
    root.classList.add("dark");
    root.style.colorScheme = "dark";
  }

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute("content", def.themeColor);
  }
}

function getThemeSnapshot(): ThemeId {
  return getStoredTheme();
}

function getThemeServerSnapshot(): ThemeId {
  return DEFAULT_THEME;
}

function subscribeTheme(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === THEME_STORAGE_KEY) {
      applyThemeToDocument(getStoredTheme());
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
  };
}

export function setStoredTheme(next: ThemeId): void {
  const valid = normalizeThemeId(next);
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, valid);
  } catch {
    // Ignore storage errors in private browsing modes
  }
  applyThemeToDocument(valid);
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function useTheme(): [ThemeId, (next: ThemeId) => void] {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getThemeServerSnapshot,
  );

  const setTheme = useCallback((next: ThemeId) => {
    setStoredTheme(next);
  }, []);

  return [theme, setTheme];
}
