"use client";

import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useAuthSession } from "../lib/auth";
import { useExtraTranslations } from "../lib/i18nExtra";

const GUIDE_CHANGE_EVENT = "mengistu:client-guide-changed";
const CHAT_BUTTON_MOVED_EVENT = "mengistu:chat-button-moved";
const DEVICE_GUIDE_KEY = "mengistuClientGuideSeen:device";
const TOTAL_STEPS = 7;
const VIEWPORT_MARGIN = 10;
const TARGET_GAP = 10;
const HIGHLIGHT_PAD = 5;
const FALLBACK_CARD_WIDTH = 256;
const FALLBACK_CARD_HEIGHT = 108;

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

type MeasurementState = {
  key: string;
  box: HighlightBox | null;
  viewport: { width: number; height: number };
  card: { width: number; height: number };
};

function clamp(value: number, min: number, max: number): number {
  if (max <= min) return min;
  return Math.min(Math.max(value, min), max);
}

function getStorageKey(userId: string | null): string {
  return userId ? `mengistuClientGuideSeen:user:${userId}` : DEVICE_GUIDE_KEY;
}

function readSeenFlag(key: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    return (
      window.localStorage.getItem(key) === "1" ||
      window.localStorage.getItem(DEVICE_GUIDE_KEY) === "1"
    );
  } catch {
    return true;
  }
}

function markSeenFlag(userId: string | null): void {
  if (typeof window === "undefined") return;
  const activeKey = getStorageKey(userId);
  try {
    window.localStorage.setItem(DEVICE_GUIDE_KEY, "1");
    if (userId) {
      window.localStorage.setItem(activeKey, "1");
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
      const top = Math.max(4, rect.top - HIGHLIGHT_PAD);
      const left = Math.max(4, rect.left - HIGHLIGHT_PAD);
      const maxWidth = Math.max(8, vw - left - 4);
      const maxHeight = Math.max(8, vh - top - 4);
      return {
        top,
        left,
        width: Math.min(maxWidth, rect.width + HIGHLIGHT_PAD * 2),
        height: Math.min(maxHeight, rect.height + HIGHLIGHT_PAD * 2),
      };
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Computes tooltip coordinates that never overlap the highlighted target:
 * 1) ABOVE target (horizontally centered, clamped inside viewport)
 * 2) BESIDE RIGHT of target
 * 3) BESIDE LEFT of target
 * 4) BELOW target
 * Fallback: side with the most free space, clamped inside viewport.
 */
function computeTooltipAnchor(
  target: HighlightBox | null,
  cardWidth: number,
  cardHeight: number,
  viewportWidth: number,
  viewportHeight: number,
): { left: number; top: number } {
  const maxLeft = Math.max(
    VIEWPORT_MARGIN,
    viewportWidth - cardWidth - VIEWPORT_MARGIN,
  );
  const maxTop = Math.max(
    VIEWPORT_MARGIN,
    viewportHeight - cardHeight - VIEWPORT_MARGIN,
  );

  if (!target) {
    return {
      left: clamp(16, VIEWPORT_MARGIN, maxLeft),
      top: clamp(viewportHeight - cardHeight - 20, VIEWPORT_MARGIN, maxTop),
    };
  }

  const targetRight = target.left + target.width;
  const targetBottom = target.top + target.height;
  const targetCenterX = target.left + target.width / 2;
  const targetCenterY = target.top + target.height / 2;

  const centeredLeft = clamp(
    targetCenterX - cardWidth / 2,
    VIEWPORT_MARGIN,
    maxLeft,
  );
  const centeredTop = clamp(
    targetCenterY - cardHeight / 2,
    VIEWPORT_MARGIN,
    maxTop,
  );

  // 1. Above target
  const aboveTop = target.top - TARGET_GAP - cardHeight;
  if (aboveTop >= VIEWPORT_MARGIN) {
    return { left: centeredLeft, top: aboveTop };
  }

  // 2. Right of target
  const rightLeft = targetRight + TARGET_GAP;
  if (rightLeft + cardWidth <= viewportWidth - VIEWPORT_MARGIN) {
    return { left: rightLeft, top: centeredTop };
  }

  // 3. Left of target
  const leftPos = target.left - TARGET_GAP - cardWidth;
  if (leftPos >= VIEWPORT_MARGIN) {
    return { left: leftPos, top: centeredTop };
  }

  // 4. Below target
  const belowTop = targetBottom + TARGET_GAP;
  if (belowTop + cardHeight <= viewportHeight - VIEWPORT_MARGIN) {
    return { left: centeredLeft, top: belowTop };
  }

  // 5. Fallback: place on side with most available space
  const spaceAbove = target.top;
  const spaceBelow = viewportHeight - targetBottom;
  const spaceRight = viewportWidth - targetRight;
  const spaceLeft = target.left;
  const best = Math.max(spaceAbove, spaceBelow, spaceRight, spaceLeft);

  if (best === spaceBelow) {
    return {
      left: centeredLeft,
      top: clamp(belowTop, VIEWPORT_MARGIN, maxTop),
    };
  }
  if (best === spaceAbove) {
    return {
      left: centeredLeft,
      top: clamp(aboveTop, VIEWPORT_MARGIN, maxTop),
    };
  }
  if (best === spaceRight) {
    return {
      left: clamp(rightLeft, VIEWPORT_MARGIN, maxLeft),
      top: centeredTop,
    };
  }
  return {
    left: clamp(leftPos, VIEWPORT_MARGIN, maxLeft),
    top: centeredTop,
  };
}

function StepIcon({ stepIndex }: { stepIndex: number }) {
  const iconClass = "h-3.5 w-3.5 shrink-0 text-[#E22227]";
  switch (stepIndex) {
    case 0: // Explore
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={iconClass}
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.35-4.35" />
        </svg>
      );
    case 1: // Open listing
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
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
    case 3: // Request
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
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
          strokeWidth={2.2}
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
          strokeWidth={2.2}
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
          strokeWidth={2.2}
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
  const [measurement, setMeasurement] = useState<MeasurementState>({
    key: "",
    box: null,
    viewport: { width: 1024, height: 768 },
    card: { width: FALLBACK_CARD_WIDTH, height: FALLBACK_CARD_HEIGHT },
  });
  // Manual drag offset is scoped to the active step key, so changing steps automatically re-anchors
  const [dragOffset, setDragOffset] = useState<{
    key: string;
    dx: number;
    dy: number;
  }>({ key: "", dx: 0, dy: 0 });
  const [dragging, setDragging] = useState(false);

  const cardRef = useRef<HTMLElement | null>(null);
  const dragSessionRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    baseDx: number;
    baseDy: number;
  } | null>(null);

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

  // Escape key dismisses cleanly (ignore while landing intro video overlay is active)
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

  const stepKey = `${pathname}:${stepIndex}`;

  // Measure target rect, card dimensions, and viewport on step change, resize, scroll, and chat button moves
  useEffect(() => {
    if (!shouldShow) return;

    const selector = STEP_SELECTORS[stepIndex] ?? "";
    let rafId = 0;

    function measure() {
      cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const box = selector ? findVisibleControlRect(selector) : null;
        const cardRect = cardRef.current?.getBoundingClientRect();
        setMeasurement({
          key: stepKey,
          box,
          viewport: {
            width: window.innerWidth,
            height: window.innerHeight,
          },
          card: {
            width:
              cardRect && cardRect.width > 0
                ? cardRect.width
                : Math.min(window.innerWidth - 32, FALLBACK_CARD_WIDTH),
            height:
              cardRect && cardRect.height > 0
                ? cardRect.height
                : FALLBACK_CARD_HEIGHT,
          },
        });
      });
    }

    measure();
    // Second pass after paint so newly rendered card height is exact
    const settleTimer = window.setTimeout(measure, 60);

    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("scroll", measure, { passive: true, capture: true });
    window.addEventListener(CHAT_BUTTON_MOVED_EVENT, measure);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
      window.removeEventListener(CHAT_BUTTON_MOVED_EVENT, measure);
    };
  }, [shouldShow, stepIndex, stepKey]);

  const activeOffset =
    dragOffset.key === stepKey ? { dx: dragOffset.dx, dy: dragOffset.dy } : { dx: 0, dy: 0 };

  function handleHeaderPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    // Ignore button presses inside the header (e.g. close X)
    if ((event.target as HTMLElement).closest("button")) {
      return;
    }
    if (event.button !== 0 && event.pointerType === "mouse") {
      return;
    }

    event.currentTarget.setPointerCapture(event.pointerId);
    dragSessionRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      baseDx: activeOffset.dx,
      baseDy: activeOffset.dy,
    };
    setDragging(true);
  }

  function handleHeaderPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const active = dragSessionRef.current;
    if (!active || active.pointerId !== event.pointerId) return;

    const dx = active.baseDx + (event.clientX - active.startX);
    const dy = active.baseDy + (event.clientY - active.startY);
    setDragOffset({ key: stepKey, dx, dy });
  }

  function handleHeaderPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const active = dragSessionRef.current;
    if (!active || active.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragSessionRef.current = null;
    setDragging(false);
  }

  if (!shouldShow) {
    return null;
  }

  const totalSteps = Math.min(TOTAL_STEPS, copy.steps.length);
  const safeIndex = Math.min(Math.max(stepIndex, 0), totalSteps - 1);
  const currentStepText = copy.steps[safeIndex] ?? "";
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === totalSteps - 1;
  const stepCounterText = copy.stepOf
    .replace("{current}", String(safeIndex + 1))
    .replace("{total}", String(totalSteps));

  const visibleHighlight =
    measurement.key === stepKey ? measurement.box : null;

  const anchor = computeTooltipAnchor(
    visibleHighlight,
    measurement.card.width,
    measurement.card.height,
    measurement.viewport.width,
    measurement.viewport.height,
  );

  const maxLeft = Math.max(
    VIEWPORT_MARGIN,
    measurement.viewport.width - measurement.card.width - VIEWPORT_MARGIN,
  );
  const maxTop = Math.max(
    VIEWPORT_MARGIN,
    measurement.viewport.height - measurement.card.height - VIEWPORT_MARGIN,
  );

  const finalLeft = clamp(anchor.left + activeOffset.dx, VIEWPORT_MARGIN, maxLeft);
  const finalTop = clamp(anchor.top + activeOffset.dy, VIEWPORT_MARGIN, maxTop);

  return (
    <>
      {visibleHighlight && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-[69] rounded-xl border-2 transition-all duration-200"
          style={{
            top: visibleHighlight.top,
            left: visibleHighlight.left,
            width: visibleHighlight.width,
            height: visibleHighlight.height,
            borderColor: "var(--theme-accent)",
            boxShadow:
              "0 0 0 3px var(--theme-glow-soft), 0 0 20px var(--theme-glow-strong)",
          }}
        />
      )}

      <aside
        ref={cardRef}
        role="dialog"
        aria-modal="false"
        aria-label={copy.eyebrow}
        data-testid="first-time-client-guide"
        className={`pointer-events-auto fixed z-[70] w-[min(calc(100vw-2rem),260px)] rounded-xl p-3 text-slate-100 shadow-[0_14px_38px_rgba(0,0,0,0.45)] ${
          dragging ? "" : "transition-[left,top] duration-200 ease-out"
        }`}
        style={{
          left: finalLeft,
          top: finalTop,
          backgroundColor: "var(--theme-guide-bg)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          border: "1px solid var(--theme-guide-border)",
        }}
      >
        {/* Draggable header / grip area */}
        <div
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={handleHeaderPointerUp}
          onPointerCancel={handleHeaderPointerUp}
          className="flex touch-none select-none items-center justify-between gap-2 pb-1.5 cursor-grab active:cursor-grabbing"
        >
          <div className="flex items-center gap-1.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 12 12"
              fill="currentColor"
              className="h-3 w-3 text-white/45"
            >
              <circle cx="3" cy="2.5" r="1" />
              <circle cx="9" cy="2.5" r="1" />
              <circle cx="3" cy="6" r="1" />
              <circle cx="9" cy="6" r="1" />
              <circle cx="3" cy="9.5" r="1" />
              <circle cx="9" cy="9.5" r="1" />
            </svg>
            <span className="text-[11px] font-black tracking-wide text-[#E22227] tabular-nums">
              {stepCounterText}
            </span>
          </div>

          <button
            type="button"
            onClick={dismissGuide}
            aria-label={copy.closeAria}
            data-testid="client-guide-close"
            className="flex h-5 w-5 cursor-pointer items-center justify-center rounded-md border border-white/15 bg-white/[0.06] text-[10px] font-bold text-slate-200 transition hover:border-[#E22227]/60 hover:bg-white/15 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Single short step line */}
        <div className="flex items-center gap-2 py-1">
          <StepIcon stepIndex={safeIndex} />
          <p className="min-w-0 flex-1 text-xs font-medium leading-snug text-slate-100">
            {currentStepText}
          </p>
        </div>

        {/* Compact controls */}
        <div className="mt-2 flex items-center justify-between gap-1.5 border-t border-white/10 pt-2">
          <button
            type="button"
            onClick={dismissGuide}
            data-testid="client-guide-skip"
            className="cursor-pointer rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            {copy.skipBtn}
          </button>

          <div className="flex items-center gap-1.5">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                data-testid="client-guide-back"
                className="cursor-pointer rounded-lg border border-white/15 bg-white/[0.08] px-2.5 py-1 text-[11px] font-bold text-slate-100 transition hover:bg-white/15"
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
              className="theme-cta-gradient cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-black text-white shadow-[0_4px_12px_var(--theme-glow-soft)] transition hover:brightness-110"
            >
              {isLast ? copy.finishBtn : copy.nextBtn}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
