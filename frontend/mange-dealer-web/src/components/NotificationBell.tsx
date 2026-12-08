"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  DEMO_ADMIN_NOTIFS_KEY,
  initialDemoAdminNotifications,
  loadAdminDemoData,
  readDemoNotificationsForClient,
} from "../data/adminDemo";
import { getNotifications, isApiConfigured } from "../lib/api";
import { useAuthSession } from "../lib/auth";
import { useTranslations, type Language } from "../lib/i18n";

const NOTIFS_CHANGE_EVENT = "mengistu:notifications-changed";

const SIGN_IN_BELL_LABELS: Record<Language, string> = {
  English: "Sign in to view notifications",
  "Afaan Oromo": "Beeksisoota ilaaluuf seenaa",
  አማርኛ: "ማሳወቂያዎችን ለማየት ይግቡ",
};

type NotificationBellProps = {
  unreadCount?: number;
  pill?: boolean;
};

export default function NotificationBell({
  unreadCount: unreadCountProp,
  pill = false,
}: NotificationBellProps) {
  const pathname = usePathname();
  const session = useAuthSession();
  const { language, t } = useTranslations();
  const [fetchedUnread, setFetchedUnread] = useState(0);
  const [pollTick, setPollTick] = useState(0);

  const userId = session.user?.id ?? "";
  const isAdmin = session.user?.role === "admin";
  const isAuthenticated = session.status === "authenticated" && Boolean(userId);
  const isDemoMode = session.isDemoMode;
  const hasExplicitCount = typeof unreadCountProp === "number";

  useEffect(() => {
    if (hasExplicitCount || !isAuthenticated) return;

    function triggerRefresh() {
      setPollTick((n) => n + 1);
    }

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        triggerRefresh();
      }
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        triggerRefresh();
      }
    }, 20000);

    window.addEventListener(NOTIFS_CHANGE_EVENT, triggerRefresh);
    window.addEventListener("storage", triggerRefresh);
    window.addEventListener("focus", triggerRefresh);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener(NOTIFS_CHANGE_EVENT, triggerRefresh);
      window.removeEventListener("storage", triggerRefresh);
      window.removeEventListener("focus", triggerRefresh);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [hasExplicitCount, isAuthenticated]);

  useEffect(() => {
    if (hasExplicitCount) return;

    if (!isAuthenticated) {
      Promise.resolve().then(() => setFetchedUnread(0));
      return;
    }

    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        if (isAdmin) {
          const items = loadAdminDemoData(
            DEMO_ADMIN_NOTIFS_KEY,
            initialDemoAdminNotifications,
          );
          setFetchedUnread(items.filter((n) => !n.is_read).length);
        } else {
          const items = readDemoNotificationsForClient(userId);
          setFetchedUnread(items.filter((n) => !n.is_read).length);
        }
      });
      return () => controller.abort();
    }

    if (!isApiConfigured()) {
      Promise.resolve().then(() => {
        if (!controller.signal.aborted) setFetchedUnread(0);
      });
      return () => controller.abort();
    }

    getNotifications({
      page: 1,
      limit: 1,
      unreadOnly: true,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setFetchedUnread(res.unreadCount ?? 0);
      })
      .catch(() => {
        // Ignore transient unread poll errors
      });

    return () => controller.abort();
  }, [
    hasExplicitCount,
    isAuthenticated,
    isAdmin,
    isDemoMode,
    userId,
    pathname,
    pollTick,
  ]);

  const effectiveUnread = hasExplicitCount ? unreadCountProp : fetchedUnread;
  const href = isAuthenticated
    ? isAdmin
      ? "/admin/notifications"
      : "/dashboard/notifications"
    : "/login";

  const baseLabel = isAuthenticated
    ? isAdmin
      ? t.adminNav.alerts
      : t.clientNav.notifications
    : SIGN_IN_BELL_LABELS[language];

  const ariaLabel =
    isAuthenticated && effectiveUnread > 0
      ? `${baseLabel} (${effectiveUnread})`
      : baseLabel;

  const isNotificationsActive =
    isAuthenticated &&
    (pathname === "/dashboard/notifications" ||
      pathname === "/admin/notifications");

  return (
    <Link
      href={href}
      data-testid="notification-bell"
      aria-label={ariaLabel}
      title={baseLabel}
      className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center border backdrop-blur transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 sm:h-10 sm:w-10 ${
        pill ? "rounded-full" : "rounded-xl"
      } ${
        isNotificationsActive
          ? "border-[#E22227]/70 bg-red-500/20 text-white"
          : "border-white/20 bg-white/10 text-white hover:border-red-400/60 hover:bg-white/15"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-4 w-4 shrink-0 sm:h-[18px] sm:w-[18px]"
      >
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>

      {isAuthenticated && effectiveUnread > 0 && (
        <span
          data-testid="notification-unread-badge"
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#0d0e13] bg-[#E22227] px-1 text-[10px] font-black leading-none text-white tabular-nums shadow-[0_2px_8px_rgba(226,34,39,0.55)]"
        >
          {effectiveUnread > 9 ? "9+" : effectiveUnread}
        </span>
      )}
    </Link>
  );
}
