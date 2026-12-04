"use client";

import Link from "next/link";
import {
  createContext,
  Suspense,
  useContext,
  useEffect,
  type ReactNode,
} from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { isApiConfigured, type ApiUser } from "../lib/api";
import { sanitizeNextPath, useAuthSession } from "../lib/auth";
import { useExtraTranslations } from "../lib/i18nExtra";

export type AdminAuthContextValue = {
  user: ApiUser;
  isDemoMode: boolean;
  signOut: () => Promise<void>;
  refreshSession: () => void;
};

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthGuard");
  }
  return ctx;
}

function AdminGuardInner({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useAuthSession();
  const apiConfigured = isApiConfigured();
  const { extra } = useExtraTranslations();
  const g = extra.guards;

  const queryString = searchParams.toString();
  const currentPath = sanitizeNextPath(
    queryString ? `${pathname}?${queryString}` : pathname,
    "/admin",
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

  // Loading or redirecting signed-out visitors — never render or fetch admin content
  if (
    session.status === "loading" ||
    session.status === "unauthenticated" ||
    !session.user
  ) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#08080a] px-6 text-center text-white">
        <div
          className="h-11 w-11 animate-spin rounded-full border-2 border-white/15 border-t-[#E22227]"
          role="status"
          aria-label={g.verifyingAdminAccess}
        />
        <p className="mt-5 text-sm font-bold uppercase tracking-[0.25em] text-gray-300">
          {session.status === "unauthenticated"
            ? g.redirectingSignIn
            : g.verifyingAdminAccess}
        </p>
        <p className="mt-2 max-w-sm text-xs text-gray-400">
          {g.adminRoleNote}
        </p>
      </div>
    );
  }

  // When a live API is configured, NEVER trust client-cached role without live GET /api/auth/me confirmation
  if (apiConfigured && !session.roleVerifiedByServer) {
    return (
      <main
        data-explicit-theme="true"
        className="flex min-h-screen items-center justify-center bg-[#08080a] px-6 text-white"
      >
        <div className="max-w-md rounded-2xl border border-red-400/35 bg-[#12141b] p-8 text-center shadow-2xl">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-[#E22227]">
            {g.verificationRequired}
          </p>
          <h1 className="font-heading mt-3 text-2xl font-black">
            {g.couldNotVerifyAdmin}
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-300">
            {session.error || g.adminVerifyFallbackError}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={session.refreshSession}
              className="rounded-xl bg-[#E22227] px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white hover:bg-[#C7080C]"
            >
              {g.retryVerification}
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-gray-200 hover:bg-white/15"
            >
              {g.signOut}
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Block signed-in non-admin users — never mount admin children or leak admin data
  if (session.user.role !== "admin") {
    return (
      <main
        data-explicit-theme="true"
        className="flex min-h-screen items-center justify-center bg-[#08080a] px-6 text-white"
      >
        <div className="max-w-lg rounded-2xl border border-red-400/35 bg-[#12141b] p-8 text-center shadow-2xl">
          <p className="text-xs font-black uppercase tracking-[0.28em] text-[#E22227]">
            {g.adminOnlyBadge}
          </p>
          <h1 className="font-heading mt-3 text-3xl font-black">
            {g.adminPrivilegesRequired}
          </h1>
          <p className="mt-3 text-sm leading-6 text-gray-300">
            {g.signedInAsPrefix}{" "}
            <span className="font-bold text-white">{session.user.email}</span>{" "}
            {g.withRoleMiddle}{" "}
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs uppercase text-gray-100">
              {session.user.role}
            </span>
            . {g.restrictedToAdminsSuffix}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/dashboard"
              className="rounded-xl bg-[#E22227] px-5 py-2.5 text-xs font-black uppercase tracking-wider text-white hover:bg-[#C7080C]"
            >
              {g.goToClientDashboard}
            </Link>
            <Link
              href="/explore"
              className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-bold text-gray-200 hover:bg-white/15"
            >
              {g.browsePublicListings}
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-xl border border-red-400/30 bg-red-500/15 px-5 py-2.5 text-xs font-bold text-red-100 hover:bg-red-500/25"
            >
              {g.signOut}
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <AdminAuthContext.Provider
      value={{
        user: session.user,
        isDemoMode: session.isDemoMode,
        signOut: handleSignOut,
        refreshSession: session.refreshSession,
      }}
    >
      {session.isDemoMode && (
        <div
          role="status"
          className="border-b border-amber-400/35 bg-amber-500/15 px-4 py-2.5 text-center text-xs text-amber-100 sm:px-6"
        >
          <span className="font-black uppercase tracking-wider text-amber-300">
            {g.adminDemoPreviewMode}
          </span>{" "}
          — {g.demoPreviewAdminNote}{" "}
          <button
            type="button"
            onClick={handleSignOut}
            className="ml-2 font-bold text-amber-200 underline underline-offset-4 hover:text-white"
          >
            {g.exitDemo}
          </button>
        </div>
      )}

      {children}
    </AdminAuthContext.Provider>
  );
}

function AdminGuardFallback() {
  const { extra } = useExtraTranslations();
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#08080a] text-sm font-bold text-gray-300">
      {extra.guards.loadingAdminPanel}
    </div>
  );
}

export default function AdminAuthGuard({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminGuardFallback />}>
      <AdminGuardInner>{children}</AdminGuardInner>
    </Suspense>
  );
}
