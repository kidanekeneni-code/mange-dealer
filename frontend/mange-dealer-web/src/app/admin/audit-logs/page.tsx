"use client";

import { useEffect, useState } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import {
  DEMO_ADMIN_AUDIT_KEY,
  initialDemoAuditLogs,
  loadAdminDemoData,
} from "../../../data/adminDemo";
import {
  getAuditLogsApi,
  type ApiAuditLog,
} from "../../../lib/api";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
import { useTranslations } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
};

const SENSITIVE_KEY_PATTERN =
  /password|secret|token|authorization|cookie|jwt|api[-_]?key|private|credential|hash/i;

function sanitizeMetadataForDisplay(
  raw: Record<string, unknown> | null | undefined,
): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object") return null;
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      continue;
    }
    if (value && typeof value === "object" && !Array.isArray(value)) {
      clean[key] = sanitizeMetadataForDisplay(
        value as Record<string, unknown>,
      );
    } else {
      clean[key] = value;
    }
  }
  return Object.keys(clean).length > 0 ? clean : null;
}

const KNOWN_ACTIONS = [
  "",
  "user.registered",
  "listing.status_changed",
  "listing.new_published_notified",
  "request.status_changed",
  "request.replied",
  "meeting.created",
  "meeting.rescheduled",
  "meeting.status_changed",
  "meeting.replied",
  "wanted_request.created",
  "chat_message.sent",
  "chat_message.admin_started",
  "chat_message.admin_replied",
  "contact_settings.updated",
];

const KNOWN_ENTITIES = [
  "",
  "app_user",
  "listing",
  "client_request",
  "meeting",
  "wanted_request",
  "chat_message",
  "contact_settings",
];

function AdminAuditLogsContent() {
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState("");
  const [entityFilter, setEntityFilter] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${page}:${actionFilter}:${entityFilter}:${reloadTick}`;
  const [state, setState] = useState<{
    key: string;
    items: ApiAuditLog[];
    total: number;
    totalPages: number;
    rawError: unknown | null;
  }>({ key: "", items: [], total: 0, totalPages: 1, rawError: null });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        let demoLogs = loadAdminDemoData(
          DEMO_ADMIN_AUDIT_KEY,
          initialDemoAuditLogs,
        );
        if (actionFilter) {
          demoLogs = demoLogs.filter((l) => l.action === actionFilter);
        }
        if (entityFilter) {
          demoLogs = demoLogs.filter((l) => l.entity_type === entityFilter);
        }
        setState({
          key: requestKey,
          items: demoLogs,
          total: demoLogs.length,
          totalPages: 1,
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    getAuditLogsApi({
      page,
      limit: 20,
      action: actionFilter || undefined,
      entityType: entityFilter || undefined,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: res.data,
          total: res.pagination?.total ?? res.data.length,
          totalPages: Math.max(1, res.pagination?.totalPages ?? 1),
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: [],
          total: 0,
          totalPages: 1,
          rawError: err,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, page, actionFilter, entityFilter, requestKey]);

  const loading = state.key !== requestKey;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadAuditLogs")
    : null;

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
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {copy.auditEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.auditHeading}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-300 sm:text-base">
                {copy.auditSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              {t.common.refresh}
            </button>
          </div>

          <div className="mt-7 grid gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="audit-action"
                className="block text-[11px] font-bold uppercase tracking-wider text-gray-400"
              >
                {copy.filterByAction}
              </label>
              <select
                id="audit-action"
                value={actionFilter}
                onChange={(e) => {
                  setActionFilter(e.target.value);
                  setPage(1);
                }}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
              >
                {KNOWN_ACTIONS.map((a) => (
                  <option key={a || "all"} value={a} className="bg-[#171b22]">
                    {a || copy.allActions}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="audit-entity"
                className="block text-[11px] font-bold uppercase tracking-wider text-gray-400"
              >
                {copy.filterByEntity}
              </label>
              <select
                id="audit-entity"
                value={entityFilter}
                onChange={(e) => {
                  setEntityFilter(e.target.value);
                  setPage(1);
                }}
                className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/50 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
              >
                {KNOWN_ENTITIES.map((ent) => (
                  <option
                    key={ent || "all"}
                    value={ent}
                    className="bg-[#171b22]"
                  >
                    {ent || copy.allEntities}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end justify-between gap-2 sm:justify-end">
              <span className="text-xs font-bold text-gray-300 tabular-nums">
                {state.total} {copy.logEntriesLabel}
              </span>
              {(actionFilter || entityFilter) && (
                <button
                  type="button"
                  onClick={() => {
                    setActionFilter("");
                    setEntityFilter("");
                    setPage(1);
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
            </div>
          ) : state.items.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center">
              <p className="font-heading text-xl font-black">
                {copy.noAuditMatch}
              </p>
            </div>
          ) : (
            <div className="mt-7 space-y-3">
              {state.items.map((log) => {
                const actor = Array.isArray(log.app_users)
                  ? log.app_users[0]
                  : log.app_users;
                const safeMeta = sanitizeMetadataForDisplay(log.metadata);

                return (
                  <article
                    key={log.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md border border-red-400/35 bg-red-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-red-200">
                          {log.action}
                        </span>
                        <span className="rounded-md border border-white/15 bg-black/35 px-2.5 py-0.5 text-xs font-bold text-gray-200">
                          {log.entity_type}
                        </span>
                        {log.entity_id && (
                          <span className="font-mono text-[11px] text-gray-400">
                            ID: {log.entity_id}
                          </span>
                        )}
                      </div>
                      <time className="text-xs text-gray-400 tabular-nums">
                        {new Date(log.created_at).toLocaleString()}
                      </time>
                    </div>

                    <p className="mt-2.5 text-xs text-gray-300">
                      {copy.actorLabel}{" "}
                      <strong className="text-white">
                        {actor
                          ? `${actor.full_name} (${actor.email})`
                          : copy.systemLabel}
                      </strong>
                    </p>

                    {safeMeta && (
                      <pre className="mt-3 overflow-x-auto rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-[11px] text-gray-200">
                        {JSON.stringify(safeMeta, null, 2)}
                      </pre>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {state.totalPages > 1 && (
            <div className="mt-7 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
              >
                ← {t.common.previous}
              </button>
              <span className="text-xs font-bold text-gray-300 tabular-nums">
                {copy.pageOf} {page} {copy.ofWord} {state.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= state.totalPages}
                onClick={() => setPage((p) => Math.min(state.totalPages, p + 1))}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
              >
                {t.common.next} →
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function AdminAuditLogsPage() {
  return (
    <AdminAuthGuard>
      <AdminAuditLogsContent />
    </AdminAuthGuard>
  );
}
