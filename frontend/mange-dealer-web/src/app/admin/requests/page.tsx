"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import AdminClientReplyModal, {
  type ReplySendResult,
} from "../../../components/AdminClientReplyModal";
import {
  DEMO_ADMIN_REQUESTS_KEY,
  initialDemoAdminRequests,
  loadAdminDemoData,
  saveAdminDemoData,
  type DemoEmailReplyRecord,
} from "../../../data/adminDemo";
import {
  getRequests,
  replyToRequestApi,
  updateRequestStatusApi,
  type ApiClientRequest,
  type ApiRequestStatus,
} from "../../../lib/api";
import type {
  BuiltClientReply,
  ReplyDecision,
  ReplyMessageMode,
  ReplyReasonId,
  ReplyTargetContext,
} from "../../../lib/clientReplyEmail";
import { replaceRawDeadlineCodesInText } from "../../../lib/deadlineLabel";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
import { useTranslations } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";
import type { Language } from "../../../lib/language";
import {
  deliverClientReplyEmail,
  loadRecordedEmailReplies,
} from "../../../lib/sendClientReply";

const colors = {
  brightRed: "#E22227",
};

const STATUS_FILTERS: { value: "all" | ApiRequestStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
  { value: "completed", label: "Completed" },
];

const ALLOWED_TRANSITIONS: Record<string, ApiRequestStatus[]> = {
  pending: ["approved", "declined", "completed"],
  approved: ["completed", "declined", "pending"],
  declined: ["approved", "completed", "pending"],
  completed: ["approved", "declined", "pending"],
  new: ["approved", "declined", "completed", "pending"],
  contacted: ["approved", "declined", "completed", "pending"],
  in_progress: ["approved", "declined", "completed", "pending"],
};

function normalizeStatusValue(rawStatus: unknown): ApiRequestStatus {
  const normalized =
    typeof rawStatus === "string" ? rawStatus.trim().toLowerCase() : "";
  if (
    normalized === "approved" ||
    normalized === "declined" ||
    normalized === "completed" ||
    normalized === "pending"
  ) {
    return normalized;
  }
  return "pending";
}

function statusTone(status: string): string {
  switch (normalizeStatusValue(status)) {
    case "approved":
      return "border-emerald-400/35 bg-emerald-500/15 text-emerald-200";
    case "completed":
      return "border-sky-400/35 bg-sky-500/15 text-sky-200";
    case "declined":
      return "border-red-400/35 bg-red-500/15 text-red-200";
    default:
      return "border-amber-400/35 bg-amber-500/15 text-amber-200";
  }
}

function AdminRequestsContent() {
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;
  const replyCopy = extra.adminReply;
  const reqStatuses = extra.client.requestStatuses;
  const [statusFilter, setStatusFilter] = useState<"all" | ApiRequestStatus>("all");
  const [page, setPage] = useState(1);
  const [reloadTick, setReloadTick] = useState(0);

  const [notesById, setNotesById] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [replyTarget, setReplyTarget] = useState<{
    req: ApiClientRequest;
    ctx: ReplyTargetContext;
  } | null>(null);
  const [recordedReplies, setRecordedReplies] = useState<
    DemoEmailReplyRecord[]
  >([]);
  const [feedbackState, setFeedbackState] = useState<
    | {
        kind: "success";
        key: "requestStatusDemo" | "requestStatusSuccess";
      }
    | {
        kind: "error";
        error: unknown;
      }
    | null
  >(null);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${statusFilter}:${page}:${reloadTick}`;
  const [state, setState] = useState<{
    key: string;
    items: ApiClientRequest[];
    totalPages: number;
    totalRequests: number;
    rawError: unknown | null;
  }>({ key: "", items: [], totalPages: 1, totalRequests: 0, rawError: null });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const allDemo = loadAdminDemoData(
          DEMO_ADMIN_REQUESTS_KEY,
          initialDemoAdminRequests,
        );
        const filtered =
          statusFilter === "all"
            ? allDemo
            : allDemo.filter(
                (r) => normalizeStatusValue(r.status) === statusFilter,
              );
        setRecordedReplies(loadRecordedEmailReplies());
        setState({
          key: requestKey,
          items: filtered,
          totalPages: 1,
          totalRequests: filtered.length,
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    getRequests({
      page,
      limit: 20,
      status: statusFilter === "all" ? undefined : statusFilter,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: res.data,
          totalPages: Math.max(1, res.pagination?.totalPages ?? 1),
          totalRequests: res.pagination?.totalRequests ?? res.data.length,
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: [],
          totalPages: 1,
          totalRequests: 0,
          rawError: err,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, statusFilter, page, requestKey]);

  const loading = state.key !== requestKey;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadRequests")
    : null;
  const feedback = feedbackState
    ? feedbackState.kind === "success"
      ? { kind: "success" as const, text: extra.messages[feedbackState.key] }
      : {
          kind: "error" as const,
          text: getFriendlyErrorMessage(
            feedbackState.error,
            language,
            "updateStatus",
          ),
        }
    : null;

  async function handleStatusUpdate(
    reqItem: ApiClientRequest,
    nextStatus: ApiRequestStatus,
  ) {
    setFeedbackState(null);
    setBusyId(reqItem.id);
    const noteText =
      notesById[reqItem.id] !== undefined
        ? notesById[reqItem.id].trim()
        : (reqItem.admin_notes ?? "");

    if (isDemoMode) {
      const allDemo = loadAdminDemoData(
        DEMO_ADMIN_REQUESTS_KEY,
        initialDemoAdminRequests,
      );
      const updated = allDemo.map((item) =>
        item.id === reqItem.id
          ? { ...item, status: nextStatus, admin_notes: noteText || null }
          : item,
      );
      saveAdminDemoData(DEMO_ADMIN_REQUESTS_KEY, updated);
      setFeedbackState({
        kind: "success",
        key: "requestStatusDemo",
      });
      setReloadTick((n) => n + 1);
      setBusyId(null);
      return;
    }

    try {
      await updateRequestStatusApi(reqItem.id, {
        status: nextStatus,
        adminNotes: noteText || null,
      });
      setFeedbackState({
        kind: "success",
        key: "requestStatusSuccess",
      });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setFeedbackState({
        kind: "error",
        error: err,
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleSendReply(payload: {
    target: ReplyTargetContext;
    decision: ReplyDecision;
    reasonId: ReplyReasonId;
    optionalNote: string;
    language: Language;
    messageMode: ReplyMessageMode;
    customMessage: string;
    built: BuiltClientReply;
  }): Promise<ReplySendResult> {
    const reqItem = replyTarget?.req;
    const nextStatus: ApiRequestStatus =
      payload.decision === "approve" ? "approved" : "declined";

    const noteText =
      reqItem && notesById[reqItem.id] !== undefined
        ? notesById[reqItem.id].trim()
        : (reqItem?.admin_notes ?? "");
    const summaryNote =
      noteText ||
      `[${payload.language}] ${payload.built.notificationTitle} — ${payload.built.reasonLabel}`;

    let statusUpdated = false;
    let notificationCreated = isDemoMode;

    if (reqItem) {
      if (isDemoMode) {
        const allDemo = loadAdminDemoData(
          DEMO_ADMIN_REQUESTS_KEY,
          initialDemoAdminRequests,
        );
        const updated = allDemo.map((item) =>
          item.id === reqItem.id
            ? { ...item, status: nextStatus, admin_notes: summaryNote }
            : item,
        );
        saveAdminDemoData(DEMO_ADMIN_REQUESTS_KEY, updated);
        statusUpdated = true;
      } else {
        const replyResponse = await replyToRequestApi(reqItem.id, {
          decision: payload.decision,
          language: payload.language,
          reason: payload.built.reasonLabel,
          listingTitle: payload.target.listingTitle,
          notificationTitle: payload.built.notificationTitle,
          notificationMessage: payload.built.notificationMessage,
          adminNotes: summaryNote,
        });
        const confirmedStatus = normalizeStatusValue(
          replyResponse.data?.status ?? nextStatus,
        );
        statusUpdated =
          Boolean(replyResponse.statusUpdated) ||
          confirmedStatus === nextStatus;
        notificationCreated = Boolean(replyResponse.notificationCreated);

        // Immediately reflect the updated status in visible state before reload completes
        setState((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === reqItem.id
              ? {
                  ...item,
                  ...(replyResponse.data ?? {}),
                  status: confirmedStatus,
                  admin_notes:
                    replyResponse.data?.admin_notes ?? summaryNote,
                }
              : item,
          ),
        }));
      }
    }

    const delivery = await deliverClientReplyEmail({
      target: payload.target,
      decision: payload.decision,
      language: payload.language,
      built: payload.built,
      isDemoMode,
      statusUpdated,
      notificationCreated,
    });

    setReloadTick((n) => n + 1);
    return { ...delivery, statusUpdated, notificationCreated };
  }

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
                {copy.requestsEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.requestsHeading}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-300 sm:text-base">
                {copy.requestsSubtitle}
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

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(f.value);
                    setPage(1);
                  }}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    statusFilter === f.value
                      ? "border-red-400 bg-red-500/20 text-white"
                      : "border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {reqStatuses[f.value] ?? f.label}
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-gray-400 tabular-nums">
              {copy.showingPrefix} {state.items.length} {copy.ofWord}{" "}
              {state.totalRequests}
            </span>
          </div>

          {feedback && (
            <div
              role={feedback.kind === "error" ? "alert" : "status"}
              className={`mt-6 rounded-2xl border px-5 py-3.5 text-sm ${
                feedback.kind === "error"
                  ? "border-red-400/40 bg-red-500/15 text-red-100"
                  : "border-emerald-400/35 bg-emerald-500/15 text-emerald-100"
              }`}
            >
              {feedback.text}
            </div>
          )}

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
            <div className="mt-7 space-y-4">
              <div className="h-36 animate-pulse rounded-2xl bg-white/[0.05]" />
              <div className="h-36 animate-pulse rounded-2xl bg-white/[0.05]" />
            </div>
          ) : state.items.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center">
              <p className="font-heading text-xl font-black">
                {extra.client.noRequestsFilter}
              </p>
            </div>
          ) : (
            <div className="mt-7 space-y-4">
              {state.items.map((reqItem) => {
                const listing = Array.isArray(reqItem.listings)
                  ? reqItem.listings[0]
                  : reqItem.listings;
                const normalizedStatus = normalizeStatusValue(reqItem.status);
                const allowedNext =
                  ALLOWED_TRANSITIONS[normalizedStatus] ?? [
                    "approved",
                    "declined",
                    "completed",
                  ];
                const noteValue =
                  notesById[reqItem.id] !== undefined
                    ? notesById[reqItem.id]
                    : (reqItem.admin_notes ?? "");

                const latestReply = recordedReplies.find(
                  (r) => r.targetKind === "request" && r.targetId === reqItem.id,
                );

                const reqTypeLabel =
                  extra.client.requestTypeOptions[reqItem.request_type]?.label ??
                  reqItem.request_type;
                const wantedSummaryTitle = [
                  reqItem.category,
                  reqItem.location,
                ]
                  .filter(Boolean)
                  .join(" — ");
                const displayHeadline =
                  listing?.title ||
                  wantedSummaryTitle ||
                  reqTypeLabel ||
                  copy.requestsEyebrow;

                return (
                  <article
                    key={reqItem.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md border px-2.5 py-0.5 text-[11px] font-black uppercase ${statusTone(normalizedStatus)}`}
                          >
                            {reqStatuses[normalizedStatus] ?? reqItem.status}
                          </span>
                          <span className="rounded-md border border-white/15 bg-black/35 px-2.5 py-0.5 text-[11px] font-bold uppercase text-gray-200">
                            {reqTypeLabel}
                          </span>
                          {latestReply && (
                            <span
                              className={`rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${
                                latestReply.mode === "live"
                                  ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                                  : "border-amber-400/35 bg-amber-500/15 text-amber-200"
                              }`}
                            >
                              {latestReply.mode === "live"
                                ? replyCopy.repliedBadge
                                : replyCopy.previewRecordedBadge}
                            </span>
                          )}
                          <span className="text-xs text-gray-400">
                            {new Date(reqItem.created_at).toLocaleString()}
                          </span>
                        </div>

                        <h2 className="font-heading mt-2 text-xl font-black text-white">
                          {reqItem.client_name} —{" "}
                          <span className="text-red-300">
                            {displayHeadline}
                          </span>
                        </h2>

                        <p className="mt-1 text-xs text-gray-300">
                          {copy.phonePrefix}{" "}
                          <strong className="text-white">{reqItem.phone}</strong>
                          {reqItem.email
                            ? ` • ${copy.emailPrefix} ${reqItem.email}`
                            : ""}{" "}
                          • {copy.preferredPrefix}{" "}
                          {extra.client.contactMethods[
                            reqItem.preferred_contact_method
                          ] ?? reqItem.preferred_contact_method}
                          {reqItem.preferred_date
                            ? ` • ${copy.requestedDatePrefix} ${reqItem.preferred_date}${
                                reqItem.preferred_time
                                  ? ` ${reqItem.preferred_time}`
                                  : ""
                              }`
                            : ""}
                        </p>

                        {(reqItem.category ||
                          reqItem.location ||
                          reqItem.budget ||
                          reqItem.deadline) && (
                          <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] font-bold text-gray-200">
                            {reqItem.category && (
                              <span className="rounded-lg border border-white/10 bg-black/35 px-2.5 py-1">
                                {reqItem.category}
                              </span>
                            )}
                            {reqItem.location && (
                              <span className="rounded-lg border border-white/10 bg-black/35 px-2.5 py-1">
                                {extra.client.locationLabel}: {reqItem.location}
                              </span>
                            )}
                            {reqItem.budget && (
                              <span className="rounded-lg border border-white/10 bg-black/35 px-2.5 py-1">
                                {extra.client.budgetLabel}: {reqItem.budget}
                              </span>
                            )}
                            {reqItem.deadline && (
                              <span className="rounded-lg border border-red-400/30 bg-red-500/10 px-2.5 py-1 text-red-100">
                                {extra.client.deadlineLabel}: {reqItem.deadline}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/admin/requests/${encodeURIComponent(reqItem.id)}`}
                          className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-black text-white transition hover:bg-white/20"
                        >
                          {copy.openDetailsBtn} →
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            setReplyTarget({
                              req: reqItem,
                              ctx: {
                                kind: "request",
                                id: reqItem.id,
                                userId: reqItem.user_id ?? null,
                                clientName: reqItem.client_name,
                                clientEmail: reqItem.email ?? null,
                                listingTitle: displayHeadline,
                                preferredDate: reqItem.preferred_date ?? null,
                                preferredTime: reqItem.preferred_time ?? null,
                              },
                            })
                          }
                          className="cursor-pointer rounded-xl bg-[#E22227] px-3.5 py-2 text-xs font-black text-white shadow-[0_6px_18px_rgba(226,34,39,0.28)] transition hover:bg-[#C7080C]"
                        >
                          {replyCopy.replyButton}
                        </button>
                        {reqItem.listing_id && (
                          <Link
                            href={`/listings/${reqItem.listing_id}`}
                            className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-gray-200 hover:bg-white/15"
                          >
                            {copy.viewListingBtn}
                          </Link>
                        )}
                        {normalizedStatus === "approved" && (
                          <Link
                            href={`/admin/meetings?requestId=${encodeURIComponent(reqItem.id)}`}
                            className="rounded-xl border border-red-400/40 bg-red-500/20 px-3.5 py-2 text-xs font-black text-red-100 hover:bg-red-500/35"
                          >
                            {copy.scheduleMeetingBtn} →
                          </Link>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 whitespace-pre-line rounded-xl border border-white/10 bg-black/30 p-4 text-sm leading-6 text-gray-200">
                      {replaceRawDeadlineCodesInText(
                        reqItem.message,
                        extra.wanted.deadlineOptions,
                      )}
                    </div>

                    {allowedNext.length > 0 ? (
                      <div className="mt-4 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-end">
                        <div className="flex-1">
                          <label
                            htmlFor={`notes-${reqItem.id}`}
                            className="block text-xs font-bold text-gray-300"
                          >
                            {copy.internalNotesLabel}
                          </label>
                          <input
                            id={`notes-${reqItem.id}`}
                            type="text"
                            value={noteValue}
                            onChange={(e) =>
                              setNotesById((prev) => ({
                                ...prev,
                                [reqItem.id]: e.target.value,
                              }))
                            }
                            placeholder={copy.internalNotesPlaceholder}
                            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-xs text-white outline-none focus:border-red-400"
                          />
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {allowedNext.map((nextStatus) => (
                            <button
                              key={nextStatus}
                              type="button"
                              disabled={busyId === reqItem.id}
                              onClick={() =>
                                handleStatusUpdate(reqItem, nextStatus)
                              }
                              className={`rounded-xl px-4 py-2.5 text-xs font-black transition disabled:opacity-40 ${
                                nextStatus === "approved"
                                  ? "bg-emerald-600 text-white hover:bg-emerald-500"
                                  : nextStatus === "completed"
                                    ? "bg-sky-600 text-white hover:bg-sky-500"
                                    : nextStatus === "pending"
                                      ? "border border-amber-400/40 bg-amber-500/20 text-amber-100 hover:bg-amber-500/35"
                                      : "border border-red-400/40 bg-red-500/20 text-red-100 hover:bg-red-500/35"
                              }`}
                            >
                              {busyId === reqItem.id
                                ? copy.updatingBtn
                                : nextStatus === "approved"
                                  ? copy.approveBtn
                                  : nextStatus === "declined"
                                    ? copy.declineBtn
                                    : nextStatus === "pending"
                                      ? reqStatuses.pending
                                      : copy.markCompletedBtn}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      reqItem.admin_notes && (
                        <p className="mt-3 text-xs text-gray-400">
                          <strong className="text-gray-300">
                            {copy.adminNotePrefix}
                          </strong>{" "}
                          {reqItem.admin_notes}
                        </p>
                      )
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

      {replyTarget && (
        <AdminClientReplyModal
          key={`request:${replyTarget.ctx.id}`}
          target={replyTarget.ctx}
          onClose={() => setReplyTarget(null)}
          onSend={handleSendReply}
        />
      )}
    </main>
  );
}

export default function AdminRequestsPage() {
  return (
    <AdminAuthGuard>
      <AdminRequestsContent />
    </AdminAuthGuard>
  );
}