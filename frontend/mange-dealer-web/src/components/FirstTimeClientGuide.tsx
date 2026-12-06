"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { useAuthSession } from "../lib/auth";
import { useExtraTranslations } from "../lib/i18nExtra";

const GUIDE_CHANGE_EVENT = "mengistu:client-guide-changed";
const DEVICE_GUIDE_KEY = "mengistuClientGuideSeen:device";
const TOTAL_STEPS = 7;

const STEP_SELECTORS: readonly string[] = [
  // 1. Explore listings
  'a[href="/explore"]',
  // 2. Open a listing
  'a[href^="/listings/"]',
  // 3. Save a listing
  'a[href="/dashboard/saved"], button[aria-pressed]',
  // 4. Send a request
  'a[href="/dashboard/requests"], a[href^="/dashboard/requests?"]',
  // 5. Notifications
  'a[href="/dashboard/notifications"]',
  // 6. Chat
  '[data-testid="floating-help-chat-button"]',
  // 7. Language
  "#home-language-select, #nav-language-select, #client-language-select, #mobile-language-select, #client-mobile-language-select",
];

type HighlightBox = {
  top: number;
  left: number;
  width: number;
  height: number;
};

function getStorageKey(userId: string | null): string {
  return userId ? `mengistuClientGuideSeen:user:${userId}` : DEVICE_GUIDE_KEY;
}

function readSeenFlag(key: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return true;
  }
}

function markSeenFlag(userId: string | null): void {
  if (typeof window === "undefined") return;
  const activeKey = getStorageKey(userId);
  try {
    window.localStorage.setItem(activeKey, "1");
    if (userId) {
      window.localStorage.setItem(DEVICE_GUIDE_KEY, "1");
    }
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  window.dispatchEvent(new Event(GUIDE_CHANGE_EVENT));
}

function subscribeGuideStore(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(GUIDE_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(GUIDE_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function findVisibleControlRect(selector: string): HighlightBox | null {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return null;
  }
  try {
    const candidates = document.querySelectorAll<HTMLElement>(selector);
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    for (const el of candidates) {
      const style = window.getComputedStyle(el);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        Number(style.opacity) === 0
      ) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 8) continue;
      if (rect.bottom < 0 || rect.top > vh || rect.right < 0 || rect.left > vw) {
        continue;
      }
      const pad = 6;
      return {
        top: Math.max(4, rect.top - pad),
        left: Math.max(4, rect.left - pad),
        width: Math.min(vw - 8, rect.width + pad * 2),
        height: Math.min(vh - 8, rect.height + pad * 2),
      };
    }
  } catch {
    return null;
  }
  return null;
}

function StepIcon({ stepIndex }: { stepIndex: number }) {
  const iconClass = "h-5 w-5 text-[#E22227]";
  switch (stepIndex) {
    case 0: // Explore
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={iconClass}
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      );
    case 1: // Open listing + map
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={iconClass}
        >
          <path d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z" />
          <circle cx="12" cy="11" r="2.5" />
        </svg>
      );
    case 2: // Save listing
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="currentColor"
          className={iconClass}
        >
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      );
    case 3: // Send request
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={iconClass}
        >
          <path d="m22 2-7 20-4-9-9-4 20-7Z" />
          <path d="M22 2 11 13" />
        </svg>
      );
    case 4: // Notifications
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={iconClass}
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      );
    case 5: // Chat
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={iconClass}
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
        </svg>
      );
    default: // Language
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={iconClass}
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
  }
}

export default function FirstTimeClientGuide() {
  const pathname = usePathname() || "/";
  const session = useAuthSession();
  const { extra } = useExtraTranslations();
  const copy = extra.clientGuide;

  const [stepIndex, setStepIndex] = useState(0);
  const [highlight, setHighlight] = useState<{
    key: string;
    box: HighlightBox | null;
  }>({ key: "", box: null });

  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");
  const isLoginRoute =
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/forgot-password" ||
    pathname.startsWith("/forgot-password/") ||
    pathname === "/reset-password" ||
    pathname.startsWith("/reset-password/");
  const isAdminRole = session.user?.role === "admin";
  const isAuthLoading = session.status === "loading";

  const signedInClientId =
    session.status === "authenticated" &&
    session.user &&
    session.user.role === "client"
      ? session.user.id
      : null;

  const activeStorageKey = getStorageKey(signedInClientId);

  const alreadySeen = useSyncExternalStore(
    subscribeGuideStore,
    () => readSeenFlag(activeStorageKey),
    () => true,
  );

  const shouldShow =
    !isAdminRoute &&
    !isLoginRoute &&
    !isAuthLoading &&
    !isAdminRole &&
    !alreadySeen;

  const dismissGuide = useCallback(() => {
    markSeenFlag(signedInClientId);
  }, [signedInClientId]);

  // Allow Escape key to dismiss cleanly (ignore while landing intro video overlay is active)
  useEffect(() => {
    if (!shouldShow) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (document.querySelector('[aria-label="Intro video"]')) {
          return;
        }
        dismissGuide();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [shouldShow, dismissGuide]);

  const highlightKey = `${pathname}:${stepIndex}`;

  // Gently highlight the matching on-screen control if visible (never blocks clicks or breaks layout)
  useEffect(() => {
    if (!shouldShow) return;

    const selector = STEP_SELECTORS[stepIndex] ?? "";
    let rafId = 0;

    function measure() {
      cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const box = selector ? findVisibleControlRect(selector) : null;
        setHighlight({ key: highlightKey, box });
      });
    }

    measure();
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("scroll", measure, { passive: true, capture: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [shouldShow, stepIndex, highlightKey]);

  if (!shouldShow) {
    return null;
  }

  const totalSteps = Math.min(TOTAL_STEPS, copy.steps.length);
  const safeIndex = Math.min(Math.max(stepIndex, 0), totalSteps - 1);
  const currentStep = copy.steps[safeIndex];
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === totalSteps - 1;
  const stepCounterText = copy.stepOf
    .replace("{current}", String(safeIndex + 1))
    .replace("{total}", String(totalSteps));

  const visibleHighlight =
    highlight.key === highlightKey ? highlight.box : null;

  return (
    <>
      {visibleHighlight && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[69] rounded-2xl border-2 border-[#E22227] shadow-[0_0_0_4px_rgba(226,34,39,0.28),0_0_24px_rgba(226,34,39,0.45)] transition-all duration-300"
          style={{
            top: visibleHighlight.top,
            left: visibleHighlight.left,
            width: visibleHighlight.width,
            height: visibleHighlight.height,
          }}
        />
      )}

      <aside
        role="dialog"
        aria-modal="false"
        aria-label={copy.eyebrow}
        data-testid="first-time-client-guide"
        className="fixed bottom-5 left-4 z-[70] w-[min(calc(100vw-2rem),356px)] rounded-2xl border border-[#E22227]/45 bg-[#0d0e13]/95 p-4 text-white shadow-[0_24px_70px_rgba(0,0,0,0.82)] backdrop-blur-xl sm:bottom-6 sm:left-6 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#E22227]" />
            <span className="text-[11px] font-black uppercase tracking-[0.18em] text-red-400">
              {copy.eyebrow}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-md border border-white/15 bg-white/[0.06] px-2 py-0.5 text-[11px] font-bold text-gray-200 tabular-nums">
              {stepCounterText}
            </span>
            <button
              type="button"
              onClick={dismissGuide}
              aria-label={copy.closeAria}
              data-testid="client-guide-close"
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/[0.05] text-xs font-bold text-gray-300 transition hover:border-red-400/50 hover:bg-white/15 hover:text-white"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 7-step progress bar */}
        <div
          aria-hidden="true"
          className="mt-3 grid grid-cols-7 gap-1"
        >
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <span
              key={idx}
              className={`h-1 rounded-full transition-colors ${
                idx <= safeIndex ? "bg-[#E22227]" : "bg-white/15"
              }`}
            />
          ))}
        </div>

        <div className="mt-4 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E22227]/35 bg-[#E22227]/12">
            <StepIcon stepIndex={safeIndex} />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-heading text-base font-black leading-snug text-white">
              {currentStep.title}
            </h2>
            <p className="mt-1 text-xs leading-5 text-gray-200 sm:text-sm sm:leading-6">
              {currentStep.description}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/10 pt-3.5">
          <button
            type="button"
            onClick={dismissGuide}
            data-testid="client-guide-skip"
            className="cursor-pointer rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-bold text-gray-300 transition hover:bg-white/10 hover:text-white"
          >
            {copy.skipBtn}
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                data-testid="client-guide-back"
                className="cursor-pointer rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
              >
                {copy.backBtn}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  dismissGuide();
                } else {
                  setStepIndex((prev) => Math.min(totalSteps - 1, prev + 1));
                }
              }}
              data-testid="client-guide-next"
              className="cursor-pointer rounded-xl bg-gradient-to-r from-[#E22227] to-[#C7080C] px-4 py-2 text-xs font-black text-white shadow-[0_6px_18px_rgba(226,34,39,0.35)] transition hover:brightness-110"
            >
              {isLast ? copy.finishBtn : copy.nextBtn}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
