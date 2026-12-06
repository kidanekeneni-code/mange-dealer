"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import { OnlineStatusBadge } from "../../../components/ChatPresenceControls";
import {
  DEMO_ADMIN_CLIENTS_KEY,
  initialDemoAdminClients,
  loadAdminDemoData,
  type AdminClientRecord,
} from "../../../data/adminDemo";
import {
  getAdminClientsApi,
  getMeetings,
  getRequests,
  type ApiAdminClient,
  type ApiClientRequest,
  type ApiMeeting,
} from "../../../lib/api";
import {
  getDemoClientIsOnline,
  PRESENCE_CHANGE_EVENT,
} from "../../../lib/chatPresence";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
import { useTranslations } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
};

function openAdminChatForClient(client: AdminClientRecord) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("mengistu:open-chat", {
      detail: {
        clientId: client.id,
        clientName: client.full_name,
        clientEmail: client.email === "—" ? "" : client.email,
        clientPhone: client.phone === "—" ? null : client.phone,
      },
    }),
  );
}

function deriveLiveClients(
  registeredClients: ApiAdminClient[],
  requests: ApiClientRequest[],
  meetings: ApiMeeting[],
): AdminClientRecord[] {
  const byKey = new Map<string, AdminClientRecord>();
  const emailToKey = new Map<string, string>();
  const phoneToKey = new Map<string, string>();

  for (const userClient of registeredClients) {
    const key = userClient.id.toLowerCase();
    const record: AdminClientRecord = {
      id: userClient.id,
      full_name: userClient.full_name,
      email: userClient.email || "—",
      phone: userClient.phone || "—",
      status: userClient.is_active === false ? "inactive" : "active",
      is_online: Boolean(userClient.is_online),
      created_at: userClient.created_at || new Date().toISOString(),
    };
    byKey.set(key, record);
    if (userClient.email) {
      emailToKey.set(userClient.email.trim().toLowerCase(), key);
    }
    if (userClient.phone) {
      phoneToKey.set(userClient.phone.trim(), key);
    }
  }

  for (const req of requests) {
    const emailLower = req.email?.trim().toLowerCase();
    const key = (
      (req.user_id && byKey.has(req.user_id.toLowerCase())
        ? req.user_id.toLowerCase()
        : undefined) ||
      (emailLower ? emailToKey.get(emailLower) : undefined) ||
      req.user_id ||
      req.email ||
      req.phone ||
      req.client_name
    ).toLowerCase();
    const existing = byKey.get(key);
    const createdAt = req.created_at || new Date().toISOString();

    if (!existing) {
      byKey.set(key, {
        id: req.user_id || req.id,
        full_name: req.client_name,
        email: req.email || "—",
        phone: req.phone || "—",
        status: "active",
        created_at: createdAt,
      });
    } else if (
      new Date(createdAt).getTime() < new Date(existing.created_at).getTime()
    ) {
      existing.created_at = createdAt;
    }
  }

  for (const mtg of meetings) {
    const phoneKey = mtg.phone ? phoneToKey.get(mtg.phone.trim()) : undefined;
    const key = (
      (mtg.user_id && byKey.has(mtg.user_id.toLowerCase())
        ? mtg.user_id.toLowerCase()
        : undefined) ||
      phoneKey ||
      mtg.user_id ||
      mtg.phone ||
      mtg.client_name
    ).toLowerCase();
    if (!byKey.has(key)) {
      byKey.set(key, {
        id: mtg.user_id || mtg.id,
        full_name: mtg.client_name,
        email: "—",
        phone: mtg.phone || "—",
        status: "active",
        created_at: mtg.created_at || new Date().toISOString(),
      });
    }
  }

  return Array.from(byKey.values()).sort(
    (a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  );
}

function formatDateJoined(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function AdminClientsContent() {
  const router = useRouter();
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [reloadTick, setReloadTick] = useState(0);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${reloadTick}`;
  const [state, setState] = useState<{
    key: string;
    clients: AdminClientRecord[];
    rawError: unknown | null;
  }>({ key: "", clients: [], rawError: null });

  const [presenceTick, setPresenceTick] = useState(0);

  useEffect(() => {
    const handlePresence = () => setPresenceTick((n) => n + 1);
    window.addEventListener(PRESENCE_CHANGE_EVENT, handlePresence);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setReloadTick((n) => n + 1);
        setPresenceTick((n) => n + 1);
      }
    }, 30000);
    return () => {
      window.removeEventListener(PRESENCE_CHANGE_EVENT, handlePresence);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const demoClients = loadAdminDemoData(
          DEMO_ADMIN_CLIENTS_KEY,
          initialDemoAdminClients,
        ).map((cl) => ({
          ...cl,
          is_online: getDemoClientIsOnline(cl.id),
        }));
        setState({
          key: requestKey,
          clients: demoClients,
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    Promise.all([
      getAdminClientsApi({ signal: controller.signal }),
      getRequests({ page: 1, limit: 100, signal: controller.signal }),
      getMeetings({ page: 1, limit: 100, signal: controller.signal }),
    ])
      .then(([clientsRes, reqRes, mtgRes]) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          clients: deriveLiveClients(
            clientsRes.data,
            reqRes.data,
            mtgRes.data,
          ),
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          clients: [],
          rawError: err,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, requestKey, presenceTick]);

  const loading = state.key !== requestKey;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadClients")
    : null;

  const filteredClients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return state.clients.filter((client) => {
      if (statusFilter !== "all" && client.status !== statusFilter) {
        return false;
      }
      if (!query) return true;
      return (
        client.full_name.toLowerCase().includes(query) ||
        client.email.toLowerCase().includes(query) ||
        client.phone.toLowerCase().includes(query)
      );
    });
  }, [state.clients, searchQuery, statusFilter]);

  const hasFilters = searchQuery.trim().length > 0 || statusFilter !== "all";

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <AdminNavbar />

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

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-5">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
            >
              ← {copy.backToDashboard}
            </Link>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {copy.clientsEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.clientsHeading}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-300 sm:text-base">
                {copy.clientsSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              {t.common.refresh}
            </button>
          </div>

          <div className="mt-7 grid gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="clients-search"
                className="block text-[11px] font-bold uppercase tracking-wider text-gray-400"
              >
                {copy.clientsSearchLabel}
              </label>
              <input
                id="clients-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.clientsSearchPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white placeholder:text-gray-500 outline-none focus:border-red-400"
              />
            </div>

            <div>
              <label
                htmlFor="clients-status"
                className="block text-[11px] font-bold uppercase tracking-wider text-gray-400"
              >
                {copy.clientsStatusLabel}
              </label>
              <select
                id="clients-status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | "active" | "inactive")
                }
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
              >
                <option value="all" className="bg-[#171b22]">
                  {copy.clientsAllStatuses}
                </option>
                <option value="active" className="bg-[#171b22]">
                  {copy.clientsStatusActive}
                </option>
                <option value="inactive" className="bg-[#171b22]">
                  {copy.clientsStatusInactive}
                </option>
              </select>
            </div>

            <div className="flex items-end justify-between gap-2 sm:justify-end">
              <span className="text-xs font-bold text-gray-300 tabular-nums">
                {filteredClients.length} {copy.clientsTotalLabel}
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-gray-200 hover:bg-white/15"
                >
                  {copy.clearBtn}
                </button>
              )}
            </div>
          </div>

          {loadError && (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-500/15 p-5"
            >
              <p className="text-sm text-red-100">{loadError}</p>
              <button
                type="button"
                onClick={() => setReloadTick((n) => n + 1)}
                className="rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-black uppercase text-white"
              >
                {t.common.retry}
              </button>
            </div>
          )}

          {loading ? (
            <div className="mt-7 space-y-3">
              <div className="h-20 animate-pulse rounded-2xl bg-white/[0.05]" />
              <div className="h-20 animate-pulse rounded-2xl bg-white/[0.05]" />
              <div className="h-20 animate-pulse rounded-2xl bg-white/[0.05]" />
            </div>
          ) : state.clients.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center">
              <p className="font-heading text-xl font-black">
                {copy.clientsEmptyTitle}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-300">
                {copy.clientsEmptyBody}
              </p>
            </div>
          ) : filteredClients.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center">
              <p className="font-heading text-xl font-black">
                {copy.clientsNoMatchTitle}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setStatusFilter("all");
                }}
                className="mt-4 rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                {copy.clearBtn}
              </button>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="mt-7 hidden overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] backdrop-blur-xl md:block">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-black/35 text-[11px] font-black uppercase tracking-wider text-gray-400">
                        <th className="px-5 py-3.5">{copy.clientsColName}</th>
                        <th className="px-5 py-3.5">{copy.clientsColEmail}</th>
                        <th className="px-5 py-3.5">{copy.clientsColPhone}</th>
                        <th className="px-5 py-3.5">{copy.clientsColStatus}</th>
                        <th className="px-5 py-3.5">{copy.clientsColJoined}</th>
                        <th className="px-5 py-3.5 text-right">
                          {copy.chatClientBtn}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {filteredClients.map((client) => {
                        const isActive = client.status === "active";
                        const detailHref = `/admin/clients/${encodeURIComponent(client.id)}`;
                        return (
                          <tr
                            key={client.id}
                            role="link"
                            tabIndex={0}
                            aria-label={`${copy.viewClientDetailsLabel}: ${client.full_name}`}
                            onClick={() => router.push(detailHref)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                router.push(detailHref);
                              }
                            }}
                            className="group cursor-pointer transition hover:bg-red-500/[0.08] focus-visible:bg-red-500/[0.12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400/70"
                          >
                            <td className="px-5 py-4 font-bold text-white">
                              <Link
                                href={detailHref}
                                onClick={(e) => e.stopPropagation()}
                                className="inline-flex items-center gap-2 text-white transition group-hover:text-red-200 hover:underline"
                              >
                                <span>{client.full_name}</span>
                                <span
                                  aria-hidden="true"
                                  className="text-xs text-red-300 opacity-0 transition group-hover:opacity-100"
                                >
                                  →
                                </span>
                              </Link>
                            </td>
                            <td className="px-5 py-4 text-gray-300">
                              {client.email}
                            </td>
                            <td className="px-5 py-4 text-gray-300 tabular-nums">
                              {client.phone}
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap items-center gap-2">
                                <OnlineStatusBadge
                                  online={Boolean(client.is_online)}
                                  compact
                                />
                                <span
                                  className={`inline-flex rounded-md border px-2.5 py-0.5 text-[11px] font-black uppercase ${
                                    isActive
                                      ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                                      : "border-white/20 bg-white/10 text-gray-300"
                                  }`}
                                >
                                  {isActive
                                    ? copy.clientsStatusActive
                                    : copy.clientsStatusInactive}
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-xs text-gray-400 tabular-nums">
                              {formatDateJoined(client.created_at)}
                            </td>
                            <td className="px-5 py-4 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openAdminChatForClient(client);
                                }}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-500/20 px-3 py-1.5 text-xs font-black text-red-100 transition hover:bg-red-500/35"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                >
                                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                                </svg>
                                <span>{copy.chatClientBtn}</span>
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile cards */}
              <div className="mt-7 space-y-3 md:hidden">
                {filteredClients.map((client) => {
                  const isActive = client.status === "active";
                  const detailHref = `/admin/clients/${encodeURIComponent(client.id)}`;
                  return (
                    <article
                      key={client.id}
                      className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl transition hover:border-red-400/40"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <Link
                          href={detailHref}
                          className="text-base font-black text-white hover:text-red-200 hover:underline"
                        >
                          {client.full_name}
                        </Link>
                        <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                          <OnlineStatusBadge
                            online={Boolean(client.is_online)}
                            compact
                          />
                          <span
                            className={`shrink-0 rounded-md border px-2.5 py-0.5 text-[10px] font-black uppercase ${
                              isActive
                                ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                                : "border-white/20 bg-white/10 text-gray-300"
                            }`}
                          >
                            {isActive
                              ? copy.clientsStatusActive
                              : copy.clientsStatusInactive}
                          </span>
                        </div>
                      </div>

                      <dl className="mt-3 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="font-bold text-gray-400">
                            {copy.clientsColEmail}
                          </dt>
                          <dd className="truncate text-gray-200">
                            {client.email}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="font-bold text-gray-400">
                            {copy.clientsColPhone}
                          </dt>
                          <dd className="text-gray-200 tabular-nums">
                            {client.phone}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="font-bold text-gray-400">
                            {copy.clientsColJoined}
                          </dt>
                          <dd className="text-gray-300 tabular-nums">
                            {formatDateJoined(client.created_at)}
                          </dd>
                        </div>
                      </dl>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                        <Link
                          href={detailHref}
                          className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                        >
                          {copy.viewClientDetailsLabel} →
                        </Link>
                        <button
                          type="button"
                          onClick={() => openAdminChatForClient(client)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs font-black text-red-100 transition hover:bg-red-500/35"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          >
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                          </svg>
                          <span>{copy.chatClientBtn}</span>
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default function AdminClientsPage() {
  return (
    <AdminAuthGuard>
      <AdminClientsContent />
    </AdminAuthGuard>
  );
}
