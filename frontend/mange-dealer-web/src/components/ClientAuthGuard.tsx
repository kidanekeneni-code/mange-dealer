"use client";

import {
  createContext,
  Suspense,
  useContext,
  useEffect,
  type ReactNode,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ApiUser } from "../lib/api";
import { sanitizeNextPath, useAuthSession } from "../lib/auth";
import { useTranslations } from "../lib/i18n";
import { useExtraTranslations } from "../lib/i18nExtra";

export type ClientAuthContextValue = {
  user: ApiUser;
  isDemoMode: boolean;
  sessionWarning: string | null;
  signOut: () => Promise<void>;
  refreshSession: () => void;
};

const ClientAuthContext = createContext<ClientAuthContextValue | null>(null);

export function useClientAuth(): ClientAuthContextValue {
  const ctx = useContext(ClientAuthContext);
  if (!ctx) {
    throw new Error("useClientAuth must be used inside ClientAuthGuard");
  }
  return ctx;
}

function GuardInner({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useAuthSession();
  const { t } = useTranslations();
  const { extra } = useExtraTranslations();
  const g = extra.guards;

  const queryString = searchParams.toString();
  const currentPath = sanitizeNextPath(
    queryString ? `${pathname}?${queryString}` : pathname,
    "/dashboard",
  );

  useEffect(() => {
    if (session.status === "unauthenticated") {
      router.replace(`/login?next=${encodeURIComponent(currentPath)}`);
    }
  }, [session.status, router, currentPath]);

  const handleSignOut = async () => {
    await session.signOut();
    router.replace("/login");
  };

  if (session.status === "loading" || session.status === "unauthenticated" || !session.user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#08080a] px-6 text-center text-white">
        <div
          className="h-11 w-11 animate-spin rounded-full border-2 border-white/15 border-t-[#E22227]"
          role="status"
          aria-label={g.verifyingClientSession}
        />
        <p className="mt-5 text-sm font-bold uppercase tracking-[0.25em] text-gray-300">
          {session.status === "unauthenticated"
            ? g.redirectingSignIn
            : g.verifyingClientSession}
        </p>
        <p className="mt-2 max-w-sm text-xs text-gray-400">
          {g.clientAreaRequiresAuth}
        </p>
      </div>
    );
  }

  return (
    <ClientAuthContext.Provider
      value={{
        user: session.user,
        isDemoMode: session.isDemoMode,
        sessionWarning: session.error,
        signOut: handleSignOut,
        refreshSession: session.refreshSession,
      }}
    >
      {session.isDemoMode && (
        <div
          role="status"
          className="border-b border-amber-400/30 bg-amber-500/15 px-4 py-2.5 text-center text-xs text-amber-100 sm:px-6"
        >
          <span className="font-black uppercase tracking-wider text-amber-300">
            {g.demoPreviewMode}
          </span>{" "}
          — {g.demoPreviewClientNote}{" "}
          <button
            type="button"
            onClick={handleSignOut}
            className="ml-2 font-bold text-amber-200 underline underline-offset-4 hover:text-white"
          >
            {g.exitDemo}
          </button>
        </div>
      )}

      {session.error && !session.isDemoMode && (
        <div
          role="alert"
          className="border-b border-red-400/30 bg-red-500/15 px-4 py-2.5 text-center text-xs text-red-100 sm:px-6"
        >
          {session.error}{" "}
          <button
            type="button"
            onClick={session.refreshSession}
            className="ml-2 font-bold underline underline-offset-4 hover:text-white"
          >
            {t.common.retry}
          </button>
        </div>
      )}

      {children}
    </ClientAuthContext.Provider>
  );
}

function ClientGuardFallback() {
  const { extra } = useExtraTranslations();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#08080a] text-sm font-bold text-gray-300">
      {extra.guards.loadingClientArea}
    </div>
  );
}

export default function ClientAuthGuard({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<ClientGuardFallback />}>
      <GuardInner>{children}</GuardInner>
    </Suspense>
  );
}
