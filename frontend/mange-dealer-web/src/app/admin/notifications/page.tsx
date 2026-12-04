"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import {
  DEMO_ADMIN_NOTIFS_KEY,
  initialDemoAdminNotifications,
  loadAdminDemoData,
  saveAdminDemoData,
} from "../../../data/adminDemo";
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

function AdminNotificationsContent() {
  const { user, isDemoMode } = useAdminAuth();
  const { t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;
  const clientCopy = extra.client;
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
        const allDemo = loadAdminDemoData(
          DEMO_ADMIN_NOTIFS_KEY,
          initialDemoAdminNotifications,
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
        setState({
          key: requestKey,
          items: [],
          unreadCount: 0,
          error:
            err instanceof ApiClientError
              ? err.status === 503
                ? "Database is temporarily unavailable (503). Could not load notifications."
                : err.message
              : "Could not load admin notifications.",
        });
      });

    return () => controller.abort();
  }, [isDemoMode, unreadOnly, requestKey]);

  const loading = state.key !== requestKey;

  async function handleMarkRead(id: string) {
    setActionError(null);
    setBusyId(id);

    if (isDemoMode) {
      const allDemo = loadAdminDemoData(
        DEMO_ADMIN_NOTIFS_KEY,
        initialDemoAdminNotifications,
      );
      saveAdminDemoData(
        DEMO_ADMIN_NOTIFS_KEY,
        allDemo.map((n) =>
          n.id === id
            ? { ...n, is_read: true, read_at: new Date().toISOString() }
            : n,
        ),
      );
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
      const allDemo = loadAdminDemoData(
        DEMO_ADMIN_NOTIFS_KEY,
        initialDemoAdminNotifications,
      );
      saveAdminDemoData(
        DEMO_ADMIN_NOTIFS_KEY,
        allDemo.map((n) => ({
          ...n,
          is_read: true,
          read_at: n.read_at ?? new Date().toISOString(),
        })),
      );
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
      <AdminNavbar unreadCount={state.unreadCount} />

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
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {copy.alertsEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.alertsHeading}
              </h1>
              <p className="mt-2 text-sm text-gray-300 sm:text-base">
                {copy.alertsSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-black tabular-nums">
                {clientCopy.unreadLabel} {loading ? "…" : state.unreadCount}
              </span>
              {state.unreadCount > 0 && (
                <button
                  type="button"
                  disabled={markingAll}
                  onClick={handleMarkAllRead}
                  className="rounded-xl px-4 py-2.5 text-xs font-black text-white disabled:opacity-50"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {markingAll ? clientCopy.marking : clientCopy.markAllRead}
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
                {copy.allAlerts}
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
                {clientCopy.unreadOnly}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-gray-200 hover:bg-white/15"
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
                  className="rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-black uppercase text-white"
                >
                  {t.common.retry}
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="mt-7 space-y-3">
              <div className="h-24 animate-pulse rounded-2xl bg-white/[0.05]" />
              <div className="h-24 animate-pulse rounded-2xl bg-white/[0.05]" />
            </div>
          ) : state.items.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center">
              <p className="font-heading text-xl font-black">
                {unreadOnly ? copy.noUnreadAlerts : copy.noAlertsYet}
              </p>
            </div>
          ) : (
            <ul className="mt-7 space-y-3.5">
              {state.items.map((item) => {
                const rawHref =
                  item.action_href === "/admin/schedule"
                    ? "/admin/meetings"
                    : item.action_href;
                const safeHref = rawHref
                  ? sanitizeNextPath(rawHref, "/admin")
                  : null;

                return (
                  <li
                    key={item.id}
                    className={`rounded-2xl border p-5 ${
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
                              aria-label={clientCopy.unreadLabel}
                            />
                          )}
                          <h2 className="text-base font-black text-white">
                            {item.title}
                          </h2>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-black uppercase ${priorityTone(item.priority)}`}
                          >
                            {clientCopy.priorityLabels[item.priority] ??
                              item.priority}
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
                            className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
                          >
                            {t.common.open} →
                          </Link>
                        )}
                        {!item.is_read && (
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleMarkRead(item.id)}
                            className="rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs font-black text-red-100 hover:bg-red-500/35 disabled:opacity-40"
                          >
                            {busyId === item.id
                              ? clientCopy.saving
                              : clientCopy.markRead}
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

export default function AdminNotificationsPage() {
  return (
    <AdminAuthGuard>
      <AdminNotificationsContent />
    </AdminAuthGuard>
  );
}
