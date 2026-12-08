"use client";

import { useEffect, useState, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import SwipeableNotificationItem from "../../../components/SwipeableNotificationItem";
import {
  DEMO_ADMIN_NOTIFS_KEY,
  initialDemoAdminNotifications,
  loadAdminDemoData,
  saveAdminDemoData,
} from "../../../data/adminDemo";
import {
  clearAllNotificationsApi,
  deleteNotificationApi,
  getNotifications,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  type ApiNotification,
} from "../../../lib/api";
import { sanitizeNextPath } from "../../../lib/auth";
import { replaceRawDeadlineCodesInText } from "../../../lib/deadlineLabel";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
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

function formatNotificationDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleString();
}

function notifyBadgesChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("mengistu:notifications-changed"));
  }
}

function AdminNotificationsContent() {
  const router = useRouter();
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;
  const clientCopy = extra.client;
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [actionErrorState, setActionErrorState] = useState<{
    error: unknown;
    context: "markNotification" | "deleteNotification" | "clearNotifications";
  } | null>(null);

  const [loadingMore, setLoadingMore] = useState(false);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${unreadOnly ? "unread" : "all"}:${reloadTick}`;
  const [state, setState] = useState<{
    key: string;
    items: ApiNotification[];
    unreadCount: number;
    totalCount: number;
    pageLoaded: number;
    rawError: unknown | null;
  }>({
    key: "",
    items: [],
    unreadCount: 0,
    totalCount: 0,
    pageLoaded: 1,
    rawError: null,
  });

  useEffect(() => {
    if (!confirmClearOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !clearingAll) {
        setConfirmClearOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [confirmClearOpen, clearingAll]);

  useEffect(() => {
    function handleRefreshEvent() {
      setReloadTick((n) => n + 1);
    }
    window.addEventListener(
      "mengistu:notifications-changed",
      handleRefreshEvent,
    );
    window.addEventListener("focus", handleRefreshEvent);
    return () => {
      window.removeEventListener(
        "mengistu:notifications-changed",
        handleRefreshEvent,
      );
      window.removeEventListener("focus", handleRefreshEvent);
    };
  }, []);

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
          totalCount: allDemo.length,
          pageLoaded: 1,
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    getNotifications({
      page: 1,
      limit: 200,
      unreadOnly,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: res.data,
          unreadCount: res.unreadCount ?? 0,
          totalCount: res.pagination?.total ?? res.data.length,
          pageLoaded: 1,
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: [],
          unreadCount: 0,
          totalCount: 0,
          pageLoaded: 1,
          rawError: err,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, unreadOnly, requestKey]);

  async function handleLoadMore() {
    if (isDemoMode || loadingMore) return;
    const nextPage = state.pageLoaded + 1;
    setLoadingMore(true);
    try {
      const res = await getNotifications({
        page: nextPage,
        limit: 200,
        unreadOnly,
      });
      setState((prev) => {
        const seen = new Set(prev.items.map((i) => i.id));
        const appended = res.data.filter((i) => !seen.has(i.id));
        return {
          ...prev,
          items: [...prev.items, ...appended],
          unreadCount: res.unreadCount ?? prev.unreadCount,
          totalCount: res.pagination?.total ?? prev.totalCount,
          pageLoaded: nextPage,
        };
      });
    } catch {
      // Keep already-loaded alerts intact on transient pagination error
    } finally {
      setLoadingMore(false);
    }
  }

  const loading = state.key !== requestKey;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadNotifications")
    : null;
  const actionError = actionErrorState
    ? getFriendlyErrorMessage(
        actionErrorState.error,
        language,
        actionErrorState.context,
      )
    : null;

  async function handleMarkRead(id: string) {
    setActionErrorState(null);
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
      notifyBadgesChanged();
      setReloadTick((n) => n + 1);
      setBusyId(null);
      return;
    }

    try {
      await markNotificationReadApi(id);
      notifyBadgesChanged();
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setActionErrorState({ error: err, context: "markNotification" });
    } finally {
      setBusyId(null);
    }
  }

  async function handleOpenAlert(
    event: MouseEvent<HTMLAnchorElement>,
    item: ApiNotification,
    safeHref: string,
  ) {
    const isModifiedClick =
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0;

    if (!isModifiedClick) {
      event.preventDefault();
    }

    if (openingId === item.id) return;

    if (!item.is_read) {
      setOpeningId(item.id);
      const nowIso = new Date().toISOString();

      setState((prev) => ({
        ...prev,
        items: unreadOnly
          ? prev.items.filter((n) => n.id !== item.id)
          : prev.items.map((n) =>
              n.id === item.id ? { ...n, is_read: true, read_at: nowIso } : n,
            ),
        unreadCount: Math.max(0, prev.unreadCount - 1),
      }));

      if (isDemoMode) {
        const allDemo = loadAdminDemoData(
          DEMO_ADMIN_NOTIFS_KEY,
          initialDemoAdminNotifications,
        );
        saveAdminDemoData(
          DEMO_ADMIN_NOTIFS_KEY,
          allDemo.map((n) =>
            n.id === item.id ? { ...n, is_read: true, read_at: nowIso } : n,
          ),
        );
        notifyBadgesChanged();
      } else {
        try {
          await markNotificationReadApi(item.id);
          notifyBadgesChanged();
        } catch {
          // Proceed to target even if mark-read encounters a transient error
        }
      }
      setOpeningId(null);
    }

    if (!isModifiedClick) {
      router.push(safeHref);
    }
  }

  async function handleMarkAllRead() {
    setActionErrorState(null);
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
      notifyBadgesChanged();
      setReloadTick((n) => n + 1);
      setMarkingAll(false);
      return;
    }

    try {
      await markAllNotificationsReadApi();
      notifyBadgesChanged();
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setActionErrorState({ error: err, context: "markNotification" });
    } finally {
      setMarkingAll(false);
    }
  }

  async function handleDeleteOne(id: string) {
    setActionErrorState(null);
    setDeletingId(id);

    if (isDemoMode) {
      const allDemo = loadAdminDemoData(
        DEMO_ADMIN_NOTIFS_KEY,
        initialDemoAdminNotifications,
      );
      saveAdminDemoData(
        DEMO_ADMIN_NOTIFS_KEY,
        allDemo.filter((n) => n.id !== id),
      );
      notifyBadgesChanged();
      setReloadTick((n) => n + 1);
      setDeletingId(null);
      return;
    }

    try {
      const res = await deleteNotificationApi(id);
      setState((prev) => {
        const deletedItem = prev.items.find((item) => item.id === id);
        const fallbackUnread =
          deletedItem && !deletedItem.is_read
            ? Math.max(0, prev.unreadCount - 1)
            : prev.unreadCount;
        return {
          ...prev,
          items: prev.items.filter((item) => item.id !== id),
          unreadCount: res.data?.unreadCount ?? fallbackUnread,
          totalCount: Math.max(0, prev.totalCount - 1),
        };
      });
      notifyBadgesChanged();
    } catch (err: unknown) {
      setActionErrorState({ error: err, context: "deleteNotification" });
    } finally {
      setDeletingId(null);
    }
  }

  async function handleConfirmClearAll() {
    setActionErrorState(null);
    setClearingAll(true);

    if (isDemoMode) {
      saveAdminDemoData(DEMO_ADMIN_NOTIFS_KEY, []);
      notifyBadgesChanged();
      setConfirmClearOpen(false);
      setClearingAll(false);
      setReloadTick((n) => n + 1);
      return;
    }

    try {
      await clearAllNotificationsApi();
      setState((prev) => ({
        ...prev,
        items: [],
        unreadCount: 0,
        totalCount: 0,
      }));
      notifyBadgesChanged();
      setConfirmClearOpen(false);
    } catch (err: unknown) {
      setActionErrorState({ error: err, context: "clearNotifications" });
      setConfirmClearOpen(false);
    } finally {
      setClearingAll(false);
    }
  }

  const canClearAll = !loading && (state.items.length > 0 || state.totalCount > 0);

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <AdminNavbar unreadCount={!loading ? state.unreadCount : undefined} />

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
                  disabled={markingAll || clearingAll}
                  onClick={handleMarkAllRead}
                  className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-black text-white transition hover:brightness-110 disabled:opacity-50"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {markingAll ? clientCopy.marking : clientCopy.markAllRead}
                </button>
              )}
              {canClearAll && (
                <button
                  type="button"
                  disabled={clearingAll}
                  onClick={() => setConfirmClearOpen(true)}
                  className="cursor-pointer rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-2.5 text-xs font-black text-red-100 transition hover:bg-red-500/30 disabled:opacity-50"
                >
                  {clearingAll ? clientCopy.clearing : clientCopy.clearAll}
                </button>
              )}
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setUnreadOnly(false)}
                className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-bold transition ${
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
                className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-bold transition ${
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
              className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-gray-200 hover:bg-white/15"
            >
              {t.common.refresh}
            </button>
          </div>

          {(loadError || actionError) && (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-500/15 p-5"
            >
              <p className="text-sm text-red-100">
                {loadError || actionError}
              </p>
              {loadError && (
                <button
                  type="button"
                  onClick={() => setReloadTick((n) => n + 1)}
                  className="cursor-pointer rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-black uppercase text-white"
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
                const isRequestAlert =
                  item.type === "wanted_request" || item.type === "request";
                const rawHref =
                  item.action_href === "/admin/schedule"
                    ? "/admin/meetings"
                    : isRequestAlert &&
                        (!item.action_href ||
                          item.action_href === "/admin" ||
                          item.action_href === "/admin/notifications")
                      ? "/admin/requests"
                      : item.action_href;
                const safeHref = rawHref
                  ? sanitizeNextPath(
                      rawHref,
                      isRequestAlert ? "/admin/requests" : "/admin",
                    )
                  : isRequestAlert
                    ? "/admin/requests"
                    : null;
                const isDeletingThis = deletingId === item.id;

                return (
                  <SwipeableNotificationItem
                    key={item.id}
                    id={item.id}
                    isRead={item.is_read}
                    deleting={isDeletingThis}
                    disabled={clearingAll}
                    deleteLabel={clientCopy.deleteNotificationLabel}
                    onSwipeDelete={handleDeleteOne}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {!item.is_read && (
                            <span
                              className="h-2 w-2 rounded-full bg-[#E22227]"
                              aria-label={clientCopy.unreadLabel}
                            />
                          )}
                          <h2 className="text-base font-black text-white">
                            {replaceRawDeadlineCodesInText(
                              item.title,
                              extra.wanted.deadlineOptions,
                            )}
                          </h2>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-black uppercase ${priorityTone(item.priority)}`}
                          >
                            {clientCopy.priorityLabels[item.priority] ??
                              item.priority}
                          </span>
                        </div>
                        <p className="text-sm leading-6 text-gray-200">
                          {replaceRawDeadlineCodesInText(
                            item.message,
                            extra.wanted.deadlineOptions,
                          )}
                        </p>
                        <p className="text-xs text-gray-400">
                          {formatNotificationDate(item.created_at)}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {safeHref && (
                          <Link
                            href={safeHref}
                            onClick={(event) =>
                              void handleOpenAlert(event, item, safeHref)
                            }
                            className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
                          >
                            {t.common.open} →
                          </Link>
                        )}
                        {!item.is_read && (
                          <button
                            type="button"
                            disabled={busyId === item.id || isDeletingThis}
                            onClick={() => handleMarkRead(item.id)}
                            className="cursor-pointer rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs font-black text-red-100 hover:bg-red-500/35 disabled:opacity-40"
                          >
                            {busyId === item.id
                              ? clientCopy.saving
                              : clientCopy.markRead}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={isDeletingThis || clearingAll}
                          onClick={() => handleDeleteOne(item.id)}
                          aria-label={clientCopy.deleteNotificationLabel}
                          title={clientCopy.deleteNotificationLabel}
                          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-gray-300 transition hover:border-red-400/50 hover:bg-red-500/20 hover:text-red-100 disabled:opacity-40"
                        >
                          {isDeletingThis ? (
                            <span className="text-[10px] font-black">…</span>
                          ) : (
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-4 w-4"
                              aria-hidden="true"
                            >
                              <path d="M3 6h18" />
                              <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                              <path d="M10 11v6" />
                              <path d="M14 11v6" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </SwipeableNotificationItem>
                );
              })}
            </ul>
          )}

          {!loading &&
            !isDemoMode &&
            state.items.length > 0 &&
            state.items.length < state.totalCount && (
              <div className="mt-6 flex justify-center">
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={handleLoadMore}
                  className="cursor-pointer rounded-xl border border-white/15 bg-white/10 px-5 py-2.5 text-xs font-black text-white transition hover:bg-white/20 disabled:opacity-50"
                >
                  {loadingMore ? clientCopy.saving : copy.loadMoreAlertsBtn}
                </button>
              </div>
            )}
        </div>
      </section>

      {confirmClearOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-clear-all-notifs-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => {
            if (!clearingAll) setConfirmClearOpen(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-red-400/35 bg-[#121318] p-6 text-white shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
            onClick={(event) => event.stopPropagation()}
          >
            <h2
              id="admin-clear-all-notifs-title"
              className="font-heading text-xl font-black text-white"
            >
              {clientCopy.clearAllConfirmTitle}
            </h2>
            <p className="mt-2.5 text-sm leading-6 text-gray-300">
              {clientCopy.clearAllConfirmBody}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                disabled={clearingAll}
                onClick={() => setConfirmClearOpen(false)}
                className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
              >
                {t.common.cancel}
              </button>
              <button
                type="button"
                disabled={clearingAll}
                onClick={handleConfirmClearAll}
                className="cursor-pointer rounded-xl px-4 py-2.5 text-xs font-black text-white shadow-[0_6px_20px_rgba(226,34,39,0.3)] transition hover:brightness-110 disabled:opacity-50"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                {clearingAll ? clientCopy.clearing : clientCopy.confirmClearAll}
              </button>
            </div>
          </div>
        </div>
      )}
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
