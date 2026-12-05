"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import {
  ApiClientError,
  getCurrentUser,
  isApiConfigured,
  logoutUser,
  type ApiUser,
} from "./api";
import { getFriendlyErrorMessage } from "./friendlyError";
import { useLanguage } from "./language";

export const DEMO_SESSION_KEY = "mengistuDemoSession";
export const DEMO_ADMIN_SESSION_KEY = "mengistuDemoAdminSession";
export const DEMO_CUSTOM_CLIENT_KEY = "mengistuDemoCustomClient";
export const AUTH_CHANGE_EVENT = "mengistu-auth-change";

const LEGACY_STORAGE_KEYS = [
  "mengistuAuthToken",
  "mengistuAuthUser",
  "token",
] as const;

export const DEMO_PREVIEW_USER: ApiUser = {
  id: "demo-preview-client",
  full_name: "Demo Preview Client",
  email: "demo.client@mengistu.preview",
  phone: "+251 900 000 000",
  role: "client",
  created_at: "2026-01-01T00:00:00.000Z",
};

export const DEMO_PREVIEW_ADMIN: ApiUser = {
  id: "demo-preview-admin",
  full_name: "Mengistu (Demo Preview Admin)",
  email: "demo.admin@mengistu.preview",
  phone: "+251 900 000 001",
  role: "admin",
  created_at: "2026-01-01T00:00:00.000Z",
};

// In-memory auth session cache backed exclusively by the backend HttpOnly cookie.
// No JWT or auth token is ever stored in localStorage or sessionStorage.
let memoryUser: ApiUser | null = null;
let memoryVerified = false;
let sessionVersion = 0;
let inFlightAuthCheck: Promise<{
  user: ApiUser | null;
  hasError: boolean;
  rawError: unknown;
}> | null = null;

function purgeLegacyAuthStorage(): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    for (const key of LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

export function sanitizeNextPath(
  raw: string | null | undefined,
  fallback = "/dashboard",
): string {
  if (!raw) {
    return fallback;
  }

  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }

  if (trimmed === "/login" || trimmed.startsWith("/login?")) {
    return fallback;
  }

  return trimmed;
}

function dispatchAuthChange(): void {
  sessionVersion += 1;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}

export function isDemoSessionActive(): boolean {
  if (typeof window === "undefined" || isApiConfigured()) {
    return false;
  }
  try {
    return (
      window.localStorage.getItem(DEMO_SESSION_KEY) === "1" ||
      window.localStorage.getItem(DEMO_ADMIN_SESSION_KEY) === "1"
    );
  } catch {
    return false;
  }
}

export function isDemoAdminSessionActive(): boolean {
  if (typeof window === "undefined" || isApiConfigured()) {
    return false;
  }
  try {
    return window.localStorage.getItem(DEMO_ADMIN_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * Records the server-authenticated user in memory right after login/register.
 * The session credential itself lives solely in the server-set HttpOnly cookie.
 */
export function setAuthSession(user: ApiUser): void {
  memoryUser = user;
  memoryVerified = true;
  inFlightAuthCheck = null;
  if (typeof window !== "undefined") {
    purgeLegacyAuthStorage();
    try {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
      window.localStorage.removeItem(DEMO_ADMIN_SESSION_KEY);
      window.localStorage.removeItem(DEMO_CUSTOM_CLIENT_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  dispatchAuthChange();
}

function readCustomDemoClient(): ApiUser | null {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(DEMO_CUSTOM_CLIENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ApiUser> | null;
    if (!parsed || typeof parsed.id !== "string" || typeof parsed.full_name !== "string") {
      return null;
    }
    return {
      id: parsed.id,
      full_name: parsed.full_name,
      email: typeof parsed.email === "string" ? parsed.email : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : null,
      role: "client",
      created_at:
        typeof parsed.created_at === "string"
          ? parsed.created_at
          : DEMO_PREVIEW_USER.created_at,
    };
  } catch {
    return null;
  }
}

export function enableDemoSession(customUser?: ApiUser): boolean {
  if (typeof window === "undefined" || isApiConfigured()) {
    return false;
  }
  memoryUser = null;
  memoryVerified = false;
  inFlightAuthCheck = null;
  purgeLegacyAuthStorage();
  try {
    window.localStorage.removeItem(DEMO_ADMIN_SESSION_KEY);
    if (customUser) {
      window.localStorage.setItem(
        DEMO_CUSTOM_CLIENT_KEY,
        JSON.stringify({
          id: customUser.id,
          full_name: customUser.full_name,
          email: customUser.email,
          phone: customUser.phone ?? null,
          role: "client",
          created_at: customUser.created_at ?? DEMO_PREVIEW_USER.created_at,
        }),
      );
    } else {
      window.localStorage.removeItem(DEMO_CUSTOM_CLIENT_KEY);
    }
    window.localStorage.setItem(DEMO_SESSION_KEY, "1");
  } catch {
    return false;
  }
  dispatchAuthChange();
  return true;
}

export function enableDemoAdminSession(): boolean {
  if (typeof window === "undefined" || isApiConfigured()) {
    return false;
  }
  memoryUser = null;
  memoryVerified = false;
  inFlightAuthCheck = null;
  purgeLegacyAuthStorage();
  try {
    window.localStorage.removeItem(DEMO_SESSION_KEY);
    window.localStorage.setItem(DEMO_ADMIN_SESSION_KEY, "1");
  } catch {
    return false;
  }
  dispatchAuthChange();
  return true;
}

export function clearAuthSession(): void {
  memoryUser = null;
  memoryVerified = false;
  inFlightAuthCheck = null;
  if (typeof window !== "undefined") {
    purgeLegacyAuthStorage();
    try {
      window.localStorage.removeItem(DEMO_SESSION_KEY);
      window.localStorage.removeItem(DEMO_ADMIN_SESSION_KEY);
      window.localStorage.removeItem(DEMO_CUSTOM_CLIENT_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  dispatchAuthChange();
}

/**
 * Signs out by clearing the HttpOnly session cookie on the backend (when API is
 * configured) and resetting local in-memory and demo session state.
 */
export async function signOutSession(): Promise<void> {
  if (isApiConfigured()) {
    try {
      await logoutUser();
    } catch {
      // Always complete local cleanup even if network/server is unreachable
    }
  }
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem("mengistuIntroPlayed");
    } catch {
      // Ignore storage errors
    }
  }
  clearAuthSession();
}

function subscribeAuthStore(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

function getAuthSnapshot(): string {
  if (typeof window === "undefined") {
    return "ssr";
  }
  if (isApiConfigured()) {
    return memoryUser
      ? `cookie:${memoryUser.id}:${memoryUser.role}:${memoryVerified ? "1" : "0"}:${sessionVersion}`
      : `cookie:check:${sessionVersion}`;
  }
  if (isDemoAdminSessionActive()) {
    return `demo:admin:${sessionVersion}`;
  }
  if (isDemoSessionActive()) {
    return `demo:client:${sessionVersion}`;
  }
  return `anon:${sessionVersion}`;
}

function getAuthServerSnapshot(): string {
  return "ssr";
}

function verifyCurrentUserShared(): Promise<{
  user: ApiUser | null;
  hasError: boolean;
  rawError: unknown;
}> {
  if (inFlightAuthCheck) {
    return inFlightAuthCheck;
  }

  const startVersion = sessionVersion;
  const promise = getCurrentUser()
    .then((res) => {
      if (sessionVersion === startVersion) {
        const changed = !memoryVerified || memoryUser?.id !== res.user.id;
        memoryUser = res.user;
        memoryVerified = true;
        if (changed) {
          dispatchAuthChange();
        }
      }
      return { user: res.user, hasError: false, rawError: null };
    })
    .catch((err: unknown) => {
      if (err instanceof ApiClientError && err.status === 401) {
        if (sessionVersion === startVersion) {
          const hadUser = memoryUser !== null || memoryVerified;
          memoryUser = null;
          memoryVerified = false;
          if (hadUser) {
            dispatchAuthChange();
          }
        }
        return { user: null, hasError: false, rawError: null };
      }
      return {
        user: memoryUser,
        hasError: true,
        rawError: err,
      };
    })
    .finally(() => {
      if (inFlightAuthCheck === promise) {
        inFlightAuthCheck = null;
      }
    });

  inFlightAuthCheck = promise;
  return promise;
}

type VerifiedRemoteState = {
  forVersion: number;
  user: ApiUser | null;
  verifiedByServer: boolean;
  hasError: boolean;
  rawError: unknown;
  done: boolean;
};

export type AuthSessionResult = {
  status: "loading" | "authenticated" | "unauthenticated";
  user: ApiUser | null;
  isDemoMode: boolean;
  /** True ONLY when the backend confirmed the HttpOnly cookie session (login/register or GET /api/auth/me). */
  roleVerifiedByServer: boolean;
  error: string | null;
  signOut: () => Promise<void>;
  refreshSession: () => void;
};

export function useAuthSession(): AuthSessionResult {
  const [language] = useLanguage();
  const snapshot = useSyncExternalStore(
    subscribeAuthStore,
    getAuthSnapshot,
    getAuthServerSnapshot,
  );

  const [refreshTick, setRefreshTick] = useState(0);
  const [remoteState, setRemoteState] = useState<VerifiedRemoteState>({
    forVersion: -1,
    user: null,
    verifiedByServer: false,
    hasError: false,
    rawError: null,
    done: false,
  });

  const apiConfigured = isApiConfigured();
  const activeDemoAdmin = !apiConfigured && snapshot.startsWith("demo:admin:");
  const activeDemoClient = !apiConfigured && snapshot.startsWith("demo:client:");

  // Purge any leftover legacy localStorage tokens on client mount
  useEffect(() => {
    purgeLegacyAuthStorage();
  }, []);

  useEffect(() => {
    if (!apiConfigured || snapshot === "ssr") {
      return;
    }

    // If login/register already verified the user in this session cycle and no manual refresh was requested, skip duplicate call
    if (memoryUser && memoryVerified && refreshTick === 0) {
      return;
    }

    let cancelled = false;

    verifyCurrentUserShared().then((result) => {
      if (cancelled) return;
      setRemoteState({
        forVersion: sessionVersion,
        user: result.user,
        verifiedByServer: Boolean(result.user) && !result.hasError,
        hasError: result.hasError,
        rawError: result.rawError,
        done: true,
      });
    });

    return () => {
      cancelled = true;
    };
  }, [apiConfigured, snapshot, refreshTick]);

  const signOut = useCallback(async () => {
    await signOutSession();
    setRemoteState({
      forVersion: sessionVersion,
      user: null,
      verifiedByServer: false,
      hasError: false,
      rawError: null,
      done: true,
    });
  }, []);

  const refreshSession = useCallback(() => {
    memoryVerified = false;
    inFlightAuthCheck = null;
    setRefreshTick((n) => n + 1);
  }, []);

  if (snapshot === "ssr") {
    return {
      status: "loading",
      user: null,
      isDemoMode: false,
      roleVerifiedByServer: false,
      error: null,
      signOut,
      refreshSession,
    };
  }

  if (activeDemoAdmin) {
    return {
      status: "authenticated",
      user: DEMO_PREVIEW_ADMIN,
      isDemoMode: true,
      roleVerifiedByServer: false,
      error: null,
      signOut,
      refreshSession,
    };
  }

  if (activeDemoClient) {
    return {
      status: "authenticated",
      user: readCustomDemoClient() ?? DEMO_PREVIEW_USER,
      isDemoMode: true,
      roleVerifiedByServer: false,
      error: null,
      signOut,
      refreshSession,
    };
  }

  if (apiConfigured) {
    if (memoryUser && memoryVerified && refreshTick === 0) {
      return {
        status: "authenticated",
        user: memoryUser,
        isDemoMode: false,
        roleVerifiedByServer: true,
        error: null,
        signOut,
        refreshSession,
      };
    }

    const matchesCurrentVersion =
      remoteState.forVersion === sessionVersion && remoteState.done;
    if (!matchesCurrentVersion) {
      return {
        status: "loading",
        user: null,
        isDemoMode: false,
        roleVerifiedByServer: false,
        error: null,
        signOut,
        refreshSession,
      };
    }

    const resolvedError = remoteState.hasError
      ? getFriendlyErrorMessage(remoteState.rawError, language, "session")
      : null;

    if (remoteState.user) {
      return {
        status: "authenticated",
        user: remoteState.user,
        isDemoMode: false,
        roleVerifiedByServer: remoteState.verifiedByServer,
        error: resolvedError,
        signOut,
        refreshSession,
      };
    }

    return {
      status: "unauthenticated",
      user: null,
      isDemoMode: false,
      roleVerifiedByServer: false,
      error: resolvedError,
      signOut,
      refreshSession,
    };
  }

  return {
    status: "unauthenticated",
    user: null,
    isDemoMode: false,
    roleVerifiedByServer: false,
    error: null,
    signOut,
    refreshSession,
  };
}
