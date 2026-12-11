"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  DEMO_CHAT_MESSAGES_KEY,
  initialDemoChatMessages,
  loadAdminDemoData,
  readDemoNotificationsForClient,
} from "../data/adminDemo";
import {
  getClientChatMessagesApi,
  getNotifications,
  isApiConfigured,
} from "../lib/api";
import {
  isDemoSessionActive,
  signOutSession,
  useAuthSession,
} from "../lib/auth";
import {
  CHAT_CHANGE_EVENT,
  getClientUnreadChatCount,
} from "../lib/chatReadState";
import { useTranslations } from "../lib/i18n";
import BrandLogo from "./BrandLogo";
import LanguageSwitcher from "./LanguageSwitcher";
import NotificationBell from "./NotificationBell";
import ThemePicker from "./ThemePicker";
import ThemeToggleButton from "./ThemeToggleButton";

type ClientNavbarProps = {
  unreadCount?: number;
  unreadChatCount?: number;
};

export default function ClientNavbar({
  unreadCount,
  unreadChatCount,
}: ClientNavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const session = useAuthSession();
  const [menuOpen, setMenuOpen] = useState(false);
  const [fetchedUnread, setFetchedUnread] = useState<number | undefined>(
    undefined,
  );
  const [fetchedUnreadChat, setFetchedUnreadChat] = useState<number>(0);
  const { t } = useTranslations();

  const demoUserId = session.user?.id ?? "demo-preview-client";

  useEffect(() => {
    if (typeof unreadCount === "number") return;

    let cancelled = false;
    const controller = new AbortController();

    async function loadUnread() {
      if (isDemoSessionActive()) {
        const demoItems = readDemoNotificationsForClient(demoUserId);
        if (!cancelled) {
          setFetchedUnread(demoItems.filter((n) => !n.is_read).length);
        }
        return;
      }

      if (!isApiConfigured()) return;

      try {
        const res = await getNotifications({
          page: 1,
          limit: 1,
          unreadOnly: true,
          signal: controller.signal,
        });
        if (!cancelled) {
          setFetchedUnread(res.unreadCount ?? 0);
        }
      } catch {
        // Ignore transient badge fetch errors
      }
    }

    void loadUnread();

    function handleNotificationsChanged() {
      void loadUnread();
    }

    function handleVisibility() {
      if (document.visibilityState === "visible") {
        void loadUnread();
      }
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void loadUnread();
      }
    }, 20000);

    window.addEventListener(
      "mengistu:notifications-changed",
      handleNotificationsChanged,
    );
    window.addEventListener("storage", handleNotificationsChanged);
    window.addEventListener("focus", handleNotificationsChanged);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearInterval(interval);
      window.removeEventListener(
        "mengistu:notifications-changed",
        handleNotificationsChanged,
      );
      window.removeEventListener("storage", handleNotificationsChanged);
      window.removeEventListener("focus", handleNotificationsChanged);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [unreadCount, pathname, demoUserId]);

  useEffect(() => {
    if (typeof unreadChatCount === "number") return;

    let cancelled = false;
    const controller = new AbortController();

    async function loadUnreadChat() {
      if (isDemoSessionActive()) {
        const all = loadAdminDemoData(
          DEMO_CHAT_MESSAGES_KEY,
          initialDemoChatMessages,
        );
        const thread = all.filter((m) => m.client_user_id === demoUserId);
        if (!cancelled) {
          setFetchedUnreadChat(getClientUnreadChatCount(demoUserId, thread));
        }
        return;
      }

      if (!isApiConfigured() || !session.user?.id) return;

      try {
        const res = await getClientChatMessagesApi({
          signal: controller.signal,
        });
        if (!cancelled) {
          setFetchedUnreadChat(
            getClientUnreadChatCount(session.user.id, res.data ?? []),
          );
        }
      } catch {
        // Ignore transient badge fetch errors
      }
    }

    void loadUnreadChat();

    function handleChatChanged() {
      void loadUnreadChat();
    }

    window.addEventListener(CHAT_CHANGE_EVENT, handleChatChanged);
    window.addEventListener("storage", handleChatChanged);

    return () => {
      cancelled = true;
      controller.abort();
      window.removeEventListener(CHAT_CHANGE_EVENT, handleChatChanged);
      window.removeEventListener("storage", handleChatChanged);
    };
  }, [unreadChatCount, pathname, demoUserId, session.user?.id]);

  const effectiveUnreadCount =
    typeof unreadCount === "number" ? unreadCount : fetchedUnread;
  const effectiveUnreadChatCount =
    typeof unreadChatCount === "number" ? unreadChatCount : fetchedUnreadChat;

  const navLinks = [
    { label: t.clientNav.overview, href: "/dashboard" },
    { label: t.clientNav.saved, href: "/dashboard/saved" },
    { label: t.clientNav.requests, href: "/dashboard/requests" },
    { label: t.clientNav.meetings, href: "/dashboard/meetings" },
    { label: t.clientNav.chat, href: "/dashboard/chat" },
    { label: t.clientNav.notifications, href: "/dashboard/notifications" },
    { label: t.clientNav.profile, href: "/dashboard/profile" },
  ];

  function isActive(href: string) {
    if (href === "/dashboard") {
      return pathname === "/dashboard";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleSignOut() {
    await signOutSession();
    try {
      sessionStorage.removeItem("mengistuIntroPlayed");
    } catch {
      // Ignore storage errors
    }
    setMenuOpen(false);
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#08080a]/90 px-4 py-3 text-white backdrop-blur-2xl sm:px-6 lg:px-8">
      <nav
        aria-label="Client dashboard navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-2.5"
      >
        <Link href="/dashboard" className="flex shrink-0 items-center gap-2.5">
          <div className="relative flex h-10 w-16 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] shadow-[0_0_24px_var(--theme-glow-soft)] sm:h-11 sm:w-18">
            <BrandLogo
              alt="Mengistu logo"
              priority
              sizes="72px"
              className="p-1 drop-shadow-[0_0_16px_rgba(226,34,39,0.85)]"
            />
          </div>

          <div className="hidden 2xl:block">
            <p className="font-heading text-sm font-black leading-none text-white">
              {t.clientNav.clientArea}
            </p>
            <p className="mt-1 text-[11px] text-gray-400">
              {t.clientNav.brandSub}
            </p>
          </div>
        </Link>

        <div className="hidden items-center gap-0.5 rounded-2xl border border-white/10 bg-white/[0.04] p-1 lg:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            const badgeCount =
              link.href === "/dashboard/notifications"
                ? effectiveUnreadCount
                : link.href === "/dashboard/chat"
                  ? effectiveUnreadChatCount
                  : undefined;
            const showUnread = typeof badgeCount === "number" && badgeCount > 0;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-bold transition xl:px-3 xl:text-sm ${
                  active
                    ? "bg-red-500/20 text-white shadow-inner"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span>{link.label}</span>
                {showUnread && (
                  <span
                    data-unread-badge="true"
                    className="inline-flex min-w-5 items-center justify-center rounded-md bg-[#E22227] px-1.5 py-0.5 text-[10px] font-black leading-none text-white tabular-nums"
                  >
                    {badgeCount > 99 ? "99+" : badgeCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
          <NotificationBell unreadCount={effectiveUnreadCount} />

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <ThemeToggleButton compact />
            <LanguageSwitcher id="client-language-select" compact />

            <Link
              href="/explore"
              className="whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
            >
              {t.clientNav.explore}
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className="theme-cta-gradient whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-black text-white shadow-[0_6px_18px_var(--theme-glow-soft)] transition hover:brightness-110"
            >
              {t.clientNav.signOut}
            </button>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <ThemeToggleButton compact />
            <LanguageSwitcher id="client-mobile-language-select" compact />

            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="client-mobile-nav"
              onClick={() => setMenuOpen((value) => !value)}
              className="min-h-[40px] rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-black text-white transition hover:bg-white/20 sm:px-3.5"
            >
              {menuOpen ? t.nav.close : t.nav.menu}
            </button>
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="client-mobile-nav"
          className="mx-auto mt-3 max-w-7xl rounded-2xl border border-white/10 bg-[#121318]/95 p-3 shadow-[0_20px_70px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:hidden"
        >
          <div className="grid gap-1.5">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              const badgeCount =
                link.href === "/dashboard/notifications"
                  ? effectiveUnreadCount
                  : link.href === "/dashboard/chat"
                    ? effectiveUnreadChatCount
                    : undefined;
              const showUnread =
                typeof badgeCount === "number" && badgeCount > 0;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 text-sm font-bold transition ${
                    active
                      ? "bg-red-500/20 text-white"
                      : "bg-white/[0.04] text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{link.label}</span>
                  {showUnread && (
                    <span
                      data-unread-badge="true"
                      className="rounded-md bg-[#E22227] px-2 py-0.5 text-xs font-black text-white tabular-nums"
                    >
                      {badgeCount > 99 ? "99+" : badgeCount}
                    </span>
                  )}
                </Link>
              );
            })}

            <Link
              href="/explore"
              onClick={() => setMenuOpen(false)}
              className="rounded-xl bg-white/[0.04] px-4 py-3 text-sm font-bold text-gray-300 transition hover:bg-white/10 hover:text-white"
            >
              {t.clientNav.explorePublic}
            </Link>

            <div
              className="mt-1.5 rounded-xl border p-2.5"
              style={{ borderColor: "var(--theme-border-subtle)" }}
            >
              <ThemePicker compact />
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              className="theme-cta-gradient mt-1.5 rounded-xl px-4 py-3 text-center text-sm font-black text-white"
            >
              {t.clientNav.signOut}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}