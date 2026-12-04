"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export const SUPPORTED_LANGUAGES = [
  "English",
  "Afaan Oromo",
  "አማርኛ",
] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

const STORAGE_KEY = "mengistuLanguage";
const CHANGE_EVENT = "mengistu-language-change";
const WINDOW_NAME_PREFIX = "__mengistuLang__=";

let memoryLanguage: Language | null = null;
const listeners = new Set<() => void>();

export function normalizeLanguage(
  value: string | null | undefined,
): Language | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (trimmed === "English" || trimmed.toLowerCase() === "en") return "English";
  if (
    trimmed === "Afaan Oromo" ||
    trimmed === "Afaan Oromoo" ||
    trimmed.toLowerCase() === "om"
  ) {
    return "Afaan Oromo";
  }
  if (
    trimmed === "አማርኛ" ||
    trimmed.toLowerCase() === "am" ||
    trimmed.toLowerCase() === "amharic"
  ) {
    return "አማርኛ";
  }
  return null;
}

function readCookieLanguage(): Language | null {
  if (typeof document === "undefined") return null;
  try {
    const pairs = document.cookie ? document.cookie.split(";") : [];
    for (const pair of pairs) {
      const idx = pair.indexOf("=");
      if (idx === -1) continue;
      const key = pair.slice(0, idx).trim();
      if (key === STORAGE_KEY) {
        const raw = decodeURIComponent(pair.slice(idx + 1).trim());
        const normalized = normalizeLanguage(raw);
        if (normalized) return normalized;
      }
    }
  } catch {
    // Ignore cookie read errors
  }
  return null;
}

function readWindowNameLanguage(): Language | null {
  if (typeof window === "undefined") return null;
  try {
    const rawName = window.name || "";
    const idx = rawName.indexOf(WINDOW_NAME_PREFIX);
    if (idx === -1) return null;
    const rest = rawName.slice(idx + WINDOW_NAME_PREFIX.length);
    const end = rest.indexOf(";");
    const encoded = end === -1 ? rest : rest.slice(0, end);
    return normalizeLanguage(decodeURIComponent(encoded));
  } catch {
    return null;
  }
}

function writeWindowNameLanguage(lang: Language): void {
  if (typeof window === "undefined") return;
  try {
    const rawName = window.name || "";
    const token = `${WINDOW_NAME_PREFIX}${encodeURIComponent(lang)}`;
    const idx = rawName.indexOf(WINDOW_NAME_PREFIX);
    if (idx === -1) {
      window.name = rawName ? `${rawName};${token}` : token;
    } else {
      const afterStart = idx + WINDOW_NAME_PREFIX.length;
      const semi = rawName.indexOf(";", afterStart);
      const before = rawName.slice(0, idx);
      const after = semi === -1 ? "" : rawName.slice(semi);
      window.name = `${before}${token}${after}`;
    }
  } catch {
    // Ignore window.name write errors
  }
}

function readStoredLanguage(): Language {
  if (memoryLanguage) {
    return memoryLanguage;
  }

  if (typeof window === "undefined") {
    return "English";
  }

  try {
    const fromLocal = normalizeLanguage(
      window.localStorage.getItem(STORAGE_KEY),
    );
    if (fromLocal) {
      memoryLanguage = fromLocal;
      return fromLocal;
    }
  } catch {
    // Ignore localStorage SecurityError / disabled storage
  }

  try {
    const fromSession = normalizeLanguage(
      window.sessionStorage.getItem(STORAGE_KEY),
    );
    if (fromSession) {
      memoryLanguage = fromSession;
      return fromSession;
    }
  } catch {
    // Ignore sessionStorage errors
  }

  const fromCookie = readCookieLanguage();
  if (fromCookie) {
    memoryLanguage = fromCookie;
    return fromCookie;
  }

  const fromWindowName = readWindowNameLanguage();
  if (fromWindowName) {
    memoryLanguage = fromWindowName;
    return fromWindowName;
  }

  return "English";
}

function getLanguageSnapshot(): Language {
  return readStoredLanguage();
}

function getLanguageServerSnapshot(): Language {
  return "English";
}

function notifyListeners(): void {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch {
      // Ignore individual subscriber errors
    }
  });
}

function subscribeLanguage(callback: () => void): () => void {
  listeners.add(callback);

  if (typeof window === "undefined") {
    return () => {
      listeners.delete(callback);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      const next = normalizeLanguage(event.newValue);
      if (next) {
        memoryLanguage = next;
      } else if (event.key === STORAGE_KEY && event.newValue === null) {
        memoryLanguage = null;
      }
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, callback);

  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export function setStoredLanguage(next: Language): void {
  const normalized = normalizeLanguage(next) ?? "English";
  memoryLanguage = normalized;

  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore localStorage errors in private browsing or sandboxed iframes
    }

    try {
      window.sessionStorage.setItem(STORAGE_KEY, normalized);
    } catch {
      // Ignore sessionStorage errors
    }

    try {
      const isHttps = window.location?.protocol === "https:";
      const sameSite = isHttps ? "SameSite=None; Secure" : "SameSite=Lax";
      document.cookie = `${STORAGE_KEY}=${encodeURIComponent(normalized)}; path=/; max-age=31536000; ${sameSite}`;
    } catch {
      // Ignore cookie write errors
    }

    writeWindowNameLanguage(normalized);

    try {
      document.documentElement.lang =
        normalized === "Afaan Oromo"
          ? "om"
          : normalized === "አማርኛ"
            ? "am"
            : "en";
    } catch {
      // Ignore DOM errors
    }

    notifyListeners();
    try {
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // Listeners already notified directly
    }
  } else {
    notifyListeners();
  }
}

type LanguageContextValue = {
  language: Language;
  setLanguage: (next: Language) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    subscribeLanguage,
    getLanguageSnapshot,
    getLanguageServerSnapshot,
  );

  const setLanguage = useCallback((next: Language) => {
    setStoredLanguage(next);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang =
        language === "Afaan Oromo"
          ? "om"
          : language === "አማርኛ"
            ? "am"
            : "en";
    }
  }, [language]);

  const value = useMemo(
    () => ({ language, setLanguage }),
    [language, setLanguage],
  );

  return createElement(LanguageContext.Provider, { value }, children);
}

export function useLanguage(): [Language, (next: Language) => void] {
  const ctx = useContext(LanguageContext);
  const storeLanguage = useSyncExternalStore(
    subscribeLanguage,
    getLanguageSnapshot,
    getLanguageServerSnapshot,
  );

  const fallbackSetLanguage = useCallback((next: Language) => {
    setStoredLanguage(next);
  }, []);

  if (ctx) {
    return [ctx.language, ctx.setLanguage];
  }

  return [storeLanguage, fallbackSetLanguage];
}
