"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ClientAuthGuard, {
  useClientAuth,
} from "../../../components/ClientAuthGuard";
import ClientNavbar from "../../../components/ClientNavbar";
import {
  DEMO_NOTIFICATIONS_STORAGE_KEY,
  initialDemoNotifications,
  loadDemoItems,
  saveDemoItems,
} from "../../../data/clientDemo";
import {
  ApiClientError,
  getNotifications,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  type ApiNotification,
} from "../../../lib/api";
import { sanitizeNextPath } from "../../../lib/auth";
import { useTranslations } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

function priorityTone(priority: ApiNotification["priority"]): string {
  switch (priority) {
    case "high":
      return "border-red-400/40 bg-red-500/20 text-red-200";
    case "medium":
      return "border-amber-400/35 bg-amber-500/15 text-amber-200";
    default:
      return "border-white/15 bg-white/10 text-gray-300";
  }
}

function NotificationsContent() {
  const { user, isDemoMode } = useClientAuth();
  const { t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.client;
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${unreadOnly ? "unread" : "all"}:${reloadTick}`;
  const [state, setState] = useState<{
    key: string;
    items: ApiNotification[];
    unreadCount: number;
    error: string | null;
  }>({ key: "", items: [], unreadCount: 0, error: null });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const allDemo = loadDemoItems(
          DEMO_NOTIFICATIONS_STORAGE_KEY,
          initialDemoNotifications,
        );
        const unread = allDemo.filter((n) => !n.is_read).length;
        setState({
          key: requestKey,
          items: unreadOnly ? allDemo.filter((n) => !n.is_read) : allDemo,
          unreadCount: unread,
          error: null,
        });
      });
      return () => controller.abort();
    }

    getNotifications({
      page: 1,
      limit: 50,
      unreadOnly,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: res.data,
          unreadCount: res.unreadCount ?? 0,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof ApiClientError
            ? err.status === 503
              ? "Database is temporarily unavailable (503). Could not load notifications."
              : err.message
            : "Could not load your notifications. Please try again.";
        setState({
          key: requestKey,
          items: [],
          unreadCount: 0,
          error: message,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, unreadOnly, requestKey]);

  const loading = state.key !== requestKey;

  async function handleMarkRead(id: string) {
    setActionError(null);
    setBusyId(id);

    if (isDemoMode) {
      const allDemo = loadDemoItems(
        DEMO_NOTIFICATIONS_STORAGE_KEY,
        initialDemoNotifications,
      );
      const updated = allDemo.map((n) =>
        n.id === id
          ? { ...n, is_read: true, read_at: new Date().toISOString() }
          : n,
      );
      saveDemoItems(DEMO_NOTIFICATIONS_STORAGE_KEY, updated);
      setReloadTick((n) => n + 1);
      setBusyId(null);
      return;
    }

    try {
      await markNotificationReadApi(id);
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Could not mark notification as read.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleMarkAllRead() {
    setActionError(null);
    setMarkingAll(true);

    if (isDemoMode) {
      const allDemo = loadDemoItems(
        DEMO_NOTIFICATIONS_STORAGE_KEY,
        initialDemoNotifications,
      );
      const updated = allDemo.map((n) => ({
        ...n,
        is_read: true,
        read_at: n.read_at ?? new Date().toISOString(),
      }));
      saveDemoItems(DEMO_NOTIFICATIONS_STORAGE_KEY, updated);
      setReloadTick((n) => n + 1);
      setMarkingAll(false);
      return;
    }

    try {
      await markAllNotificationsReadApi();
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Could not mark all notifications as read.",
      );
    } finally {
      setMarkingAll(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar unreadCount={state.unreadCount} />

      <section className="relative overflow-hidden px-5 py-10 sm:px-8 md:px-10 md:py-14">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 16% 22%, rgba(226,34,39,0.2), transparent 30%),
              radial-gradient(circle at 88% 18%, rgba(199,8,12,0.16), transparent 28%),
              linear-gradient(135deg, #08080a 0%, #171b22 56%, #350203 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-5xl">
          <Link
            href="/dashboard"
            className="mb-6 inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            ← {copy.backToDashboard}
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {copy.notificationsEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.notificationsHeading}
              </h1>
              <p className="mt-3 text-sm leading-6 text-gray-300 sm:text-base">
                {copy.notificationsSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black text-white tabular-nums">
                {copy.unreadLabel}: {loading ? "…" : state.unreadCount}
              </span>
              {state.unreadCount > 0 && (
                <button
                  type="button"
                  disabled={markingAll}
                  onClick={handleMarkAllRead}
                  className="rounded-xl px-4 py-2.5 text-xs font-black text-white shadow-[0_0_24px_rgba(226,34,39,0.28)] transition hover:brightness-110 disabled:opacity-50"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {markingAll ? copy.marking : copy.markAllRead}
                </button>
              )}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUnreadOnly(false)}
                className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                  !unreadOnly
                    ? "border-red-400 bg-red-500/20 text-white"
                    : "border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/10"
                }`}
              >
                {copy.allNotifications}
              </button>
              <button
                type="button"
                onClick={() => setUnreadOnly(true)}
                className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                  unreadOnly
                    ? "border-red-400 bg-red-500/20 text-white"
                    : "border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/10"
                }`}
              >
                {copy.unreadOnly}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
            >
              {t.common.refresh}
            </button>
          </div>

          {(state.error || actionError) && (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-500/15 p-5"
            >
              <p className="text-sm text-red-100">
                {state.error || actionError}
              </p>
              {state.error && (
                <button
                  type="button"
                  onClick={() => setReloadTick((n) => n + 1)}
                  className="rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-black uppercase tracking-wider text-white hover:bg-red-500/35"
                >
                  {t.common.retry}
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="mt-8 space-y-3">
              <div className="h-24 animate-pulse rounded-2xl border border-white/10 bg-white/[0.05]" />
              <div className="h-24 animate-pulse rounded-2xl border border-white/10 bg-white/[0.05]" />
            </div>
          ) : state.items.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center backdrop-blur-xl">
              <h2 className="font-heading text-2xl font-black">
                {unreadOnly
                  ? copy.noUnreadNotifications
                  : copy.noNotificationsYet}
              </h2>
              <p className="mx-auto mt-3 max-w-md text-sm text-gray-300">
                {copy.notificationsEmptyHint}
              </p>
            </div>
          ) : (
            <ul className="mt-8 space-y-3.5">
              {state.items.map((item) => {
                const safeHref = item.action_href
                  ? sanitizeNextPath(item.action_href, "/dashboard")
                  : null;

                return (
                  <li
                    key={item.id}
                    className={`rounded-2xl border p-5 transition ${
                      item.is_read
                        ? "border-white/10 bg-white/[0.04]"
                        : "border-red-400/40 bg-red-500/10"
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {!item.is_read && (
                            <span
                              className="h-2 w-2 rounded-full bg-[#E22227]"
                              aria-label={copy.unreadLabel}
                            />
                          )}
                          <h2 className="text-base font-black text-white">
                            {item.title}
                          </h2>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-black uppercase ${priorityTone(item.priority)}`}
                          >
                            {copy.priorityLabels[item.priority] ?? item.priority}
                          </span>
                        </div>
                        <p className="text-sm leading-6 text-gray-200">
                          {item.message}
                        </p>
                        <p className="text-xs text-gray-400">
                          {new Date(item.created_at).toLocaleString()}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {safeHref && (
                          <Link
                            href={safeHref}
                            className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                          >
                            {t.common.open} →
                          </Link>
                        )}
                        {!item.is_read && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleMarkRead(item.id)}
                            className="rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs font-black text-red-100 transition hover:bg-red-500/35 disabled:opacity-50"
                          >
                            {busyId === item.id ? copy.saving : copy.markRead}
                          </button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}

export default function NotificationsPage() {
  return (
    <ClientAuthGuard>
      <NotificationsContent />
    </ClientAuthGuard>
  );
}
