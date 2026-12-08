"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";

const LOCK_START_THRESHOLD_PX = 10;
const SWIPE_DELETE_THRESHOLD_PX = 60;
const HORIZONTAL_RATIO = 1.25;

type SwipeableNotificationItemProps = {
  id: string;
  isRead: boolean;
  deleting: boolean;
  disabled?: boolean;
  deleteLabel: string;
  onSwipeDelete: (id: string) => void | Promise<void>;
  children: ReactNode;
};

export default function SwipeableNotificationItem({
  id,
  isRead,
  deleting,
  disabled = false,
  deleteLabel,
  onSwipeDelete,
  children,
}: SwipeableNotificationItemProps) {
  const [offsetX, setOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [swipingOut, setSwipingOut] = useState(false);

  const prevDeletingRef = useRef(deleting);
  const suppressNextClickRef = useRef(false);
  const clearSuppressTimerRef = useRef<number | null>(null);
  const swipeStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastDx: number;
    lastDy: number;
    locked: "horizontal" | "vertical" | null;
    didSwipe: boolean;
  } | null>(null);

  useEffect(() => {
    if (prevDeletingRef.current && !deleting) {
      Promise.resolve().then(() => {
        setSwipingOut(false);
        setOffsetX(0);
      });
    }
    prevDeletingRef.current = deleting;
  }, [deleting]);

  useEffect(() => {
    return () => {
      if (clearSuppressTimerRef.current !== null) {
        window.clearTimeout(clearSuppressTimerRef.current);
      }
    };
  }, []);

  function armClickSuppression() {
    suppressNextClickRef.current = true;
    if (clearSuppressTimerRef.current !== null) {
      window.clearTimeout(clearSuppressTimerRef.current);
    }
    clearSuppressTimerRef.current = window.setTimeout(() => {
      suppressNextClickRef.current = false;
      clearSuppressTimerRef.current = null;
    }, 180);
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLLIElement>) {
    if (disabled || deleting || swipingOut) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    swipeStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastDx: 0,
      lastDy: 0,
      locked: null,
      didSwipe: false,
    };
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLLIElement>) {
    const state = swipeStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    state.lastDx = dx;
    state.lastDy = dy;

    if (state.locked === null) {
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);
      if (absDx < LOCK_START_THRESHOLD_PX && absDy < LOCK_START_THRESHOLD_PX) {
        return;
      }
      if (absDy >= absDx) {
        state.locked = "vertical";
        return;
      }
      if (absDx > absDy * 1.15) {
        state.locked = "horizontal";
        state.didSwipe = true;
        setIsDragging(true);
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore pointer capture errors on synthetic events
        }
      }
    }

    if (state.locked === "horizontal") {
      setOffsetX(dx);
    }
  }

  function finishSwipe(
    event: ReactPointerEvent<HTMLLIElement>,
    cancelled: boolean,
  ) {
    const state = swipeStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Ignore release errors
      }
    }

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    if (state.didSwipe || absDx > LOCK_START_THRESHOLD_PX) {
      armClickSuppression();
    }

    swipeStateRef.current = null;
    setIsDragging(false);

    if (
      !cancelled &&
      state.locked === "horizontal" &&
      absDx > SWIPE_DELETE_THRESHOLD_PX &&
      absDx > absDy * HORIZONTAL_RATIO
    ) {
      setSwipingOut(true);
      setOffsetX(dx > 0 ? 320 : -320);
      void onSwipeDelete(id);
      return;
    }

    setOffsetX(0);
  }

  function handleClickCapture(event: ReactMouseEvent<HTMLLIElement>) {
    if (suppressNextClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressNextClickRef.current = false;
    }
  }

  const swipeProgress = Math.min(Math.abs(offsetX) / 140, 1);
  const showBackdrop = Math.abs(offsetX) > 6 || swipingOut;

  return (
    <li
      data-testid={`notification-item-${id}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(e) => finishSwipe(e, false)}
      onPointerCancel={(e) => finishSwipe(e, true)}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={handleClickCapture}
      className={`relative overflow-hidden rounded-2xl touch-pan-y ${
        isDragging ? "select-none" : ""
      }`}
    >
      {showBackdrop && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-between rounded-2xl border border-red-500/40 bg-red-950/75 px-6 text-red-200"
        >
          <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
            </svg>
            {deleteLabel}
          </span>
          <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-wider">
            {deleteLabel}
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <path d="M3 6h18" />
              <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
            </svg>
          </span>
        </div>
      )}

      <div
        style={{
          transform: offsetX !== 0 ? `translateX(${offsetX}px)` : undefined,
          opacity: swipingOut
            ? 0.25
            : isDragging
              ? Math.max(0.6, 1 - swipeProgress * 0.3)
              : undefined,
        }}
        className={`relative rounded-2xl border p-5 ${
          isDragging ? "" : "transition-[transform,opacity] duration-200 ease-out"
        } ${
          isRead
            ? "border-white/10 bg-[#121318]"
            : "border-red-400/40 bg-[#1f0d10]"
        }`}
      >
        {children}
      </div>
    </li>
  );
}
