"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../../components/AdminAuthGuard";
import AdminClientReplyModal, {
  type ReplySendResult,
} from "../../../../components/AdminClientReplyModal";
import AdminNavbar from "../../../../components/AdminNavbar";
import {
  CHAT_CHANGE_EVENT,
  OPEN_CHAT_EVENT,
} from "../../../../components/FloatingHelpChat";
import {
  DEMO_ADMIN_CLIENT_NOTIFS_KEY,
  DEMO_ADMIN_REQUESTS_KEY,
  DEMO_CHAT_MESSAGES_KEY,
  initialDemoAdminRequests,
  initialDemoChatMessages,
  initialDemoClientNotifications,
  loadAdminDemoData,
  saveAdminDemoData,
  type DemoEmailReplyRecord,
} from "../../../../data/adminDemo";
import {
  getAdminClientChatThreadApi,
  getRequestById,
  replyToClientChatApi,
  replyToRequestApi,
  updateRequestStatusApi,
  type ApiChatMessage,
  type ApiClientRequest,
  type ApiNotification,
  type ApiRequestStatus,
} from "../../../../lib/api";
import type {
  BuiltClientReply,
  ReplyDecision,
  ReplyMessageMode,
  ReplyReasonId,
  ReplyTargetContext,
} from "../../../../lib/clientReplyEmail";
import { replaceRawDeadlineCodesInText } from "../../../../lib/deadlineLabel";
import { getFriendlyErrorMessage } from "../../../../lib/friendlyError";
import { useTranslations } from "../../../../lib/i18n";
import { useExtraTranslations } from "../../../../lib/i18nExtra";
import type { Language } from "../../../../lib/language";
import {
  deliverClientReplyEmail,
  loadRecordedEmailReplies,
} from "../../../../lib/sendClientReply";

const colors = {
  brightRed: "#E22227",
};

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

function formatDateTime(iso: string): string {
  if (!iso) return "—";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) {
    return iso.slice(0, 16);
  }
  return dt.toLocaleString();
}

function AdminRequestDetailContent() {
  const params = useParams<{ id: string }>();
  const requestId =
    typeof params?.id === "string"
      ? params.id
      : Array.isArray(params?.id)
        ? (params.id[0] ?? "")
        : "";

  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;
  const replyCopy = extra.adminReply;
  const reqStatuses = extra.client.requestStatuses;
  const chatCopy = extra.chat;

  const [reloadTick, setReloadTick] = useState(0);
  const [chatRefreshTick, setChatRefreshTick] = useState(0);
  const [noteDraft, setNoteDraft] = useState<string | null>(null);
  const [busyStatus, setBusyStatus] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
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

  const loadKey = `${isDemoMode ? "demo" : user.id}:${requestId}:${reloadTick}`;
  const [state, setState] = useState<{
    key: string;
    reqItem: ApiClientRequest | null;
    rawError: unknown | null;
    notFound: boolean;
  }>({
    key: "",
    reqItem: null,
    rawError: null,
    notFound: false,
  });

  // Direct chat state for the linked client user
  const [chatState, setChatState] = useState<{
    key: string;
    messages: ApiChatMessage[];
    rawError: unknown | null;
  }>({ key: "", messages: [], rawError: null });
  const [chatSendErrorRaw, setChatSendErrorRaw] = useState<unknown | null>(null);
  const [chatDraft, setChatDraft] = useState("");
  const [chatValidationError, setChatValidationError] = useState<string | null>(
    null,
  );
  const [chatSending, setChatSending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    if (!requestId) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        setState({
          key: loadKey,
          reqItem: null,
          rawError: null,
          notFound: true,
        });
      });
      return () => controller.abort();
    }

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const allDemo = loadAdminDemoData(
          DEMO_ADMIN_REQUESTS_KEY,
          initialDemoAdminRequests,
        );
        const found = allDemo.find((r) => r.id === requestId) ?? null;
        setRecordedReplies(loadRecordedEmailReplies());
        setState({
          key: loadKey,
          reqItem: found,
          rawError: null,
          notFound: !found,
        });
      });
      return () => controller.abort();
    }

    getRequestById(requestId, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setState({
          key: loadKey,
          reqItem: res.data ?? null,
          rawError: null,
          notFound: !res.data,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const status =
          err && typeof err === "object" && "status" in err
            ? Number((err as { status?: unknown }).status)
            : 0;
        setState({
          key: loadKey,
          reqItem: null,
          rawError: status === 404 ? null : err,
          notFound: status === 404,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, loadKey, requestId]);

  // Listen to global chat updates so FloatingHelpChat and this inline panel stay synced
  useEffect(() => {
    function handleChatChanged() {
      setChatRefreshTick((n) => n + 1);
    }
    window.addEventListener(CHAT_CHANGE_EVENT, handleChatChanged);
    window.addEventListener("storage", handleChatChanged);
    return () => {
      window.removeEventListener(CHAT_CHANGE_EVENT, handleChatChanged);
      window.removeEventListener("storage", handleChatChanged);
    };
  }, []);

  const linkedClientId = state.reqItem?.user_id?.trim() || "";
  const chatKey = linkedClientId
    ? `${isDemoMode ? "demo" : user.id}:${linkedClientId}:${chatRefreshTick}`
    : "";

  useEffect(() => {
    if (!linkedClientId || !chatKey) {
      return;
    }

    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const allMessages = loadAdminDemoData<ApiChatMessage[]>(
          DEMO_CHAT_MESSAGES_KEY,
          initialDemoChatMessages,
        );
        const thread = allMessages
          .filter((m) => m.client_user_id === linkedClientId)
          .sort((a, b) => a.created_at.localeCompare(b.created_at));
        setChatState({ key: chatKey, messages: thread, rawError: null });
      });
      return () => controller.abort();
    }

    getAdminClientChatThreadApi(linkedClientId, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setChatState({
          key: chatKey,
          messages: res.data?.messages ?? [],
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setChatState({ key: chatKey, messages: [], rawError: err });
      });

    return () => controller.abort();
  }, [linkedClientId, chatKey, isDemoMode]);

  const loading = state.key !== loadKey;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadRequests")
    : null;
  const chatLoading = Boolean(linkedClientId) && chatState.key !== chatKey;
  const chatMessages = linkedClientId ? chatState.messages : [];
  const effectiveChatErrorRaw = chatSendErrorRaw ?? chatState.rawError;
  const chatError = effectiveChatErrorRaw
    ? getFriendlyErrorMessage(
        effectiveChatErrorRaw,
        language,
        chatSendErrorRaw ? "sendChat" : "loadChat",
      )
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

  const reqItem = state.reqItem;
  const listing = reqItem
    ? Array.isArray(reqItem.listings)
      ? reqItem.listings[0]
      : reqItem.listings
    : null;
  const reqTypeLabel = reqItem
    ? (extra.client.requestTypeOptions[reqItem.request_type]?.label ??
      reqItem.request_type)
    : "";
  const wantedSummaryTitle = reqItem
    ? [reqItem.category, reqItem.location].filter(Boolean).join(" — ")
    : "";
  const displayHeadline = reqItem
    ? listing?.title || wantedSummaryTitle || reqTypeLabel || copy.requestsEyebrow
    : "";

  const normalizedStatus = reqItem
    ? normalizeStatusValue(reqItem.status)
    : "pending";
  const allowedNext =
    ALLOWED_TRANSITIONS[normalizedStatus] ?? [
      "approved",
      "declined",
      "completed",
    ];
  const noteValue =
    noteDraft !== null ? noteDraft : (reqItem?.admin_notes ?? "");

  const latestReply = reqItem
    ? recordedReplies.find(
        (r) => r.targetKind === "request" && r.targetId === reqItem.id,
      )
    : undefined;

  async function handleStatusUpdate(nextStatus: ApiRequestStatus) {
    if (!reqItem) return;
    setFeedbackState(null);
    setBusyStatus(true);
    const noteText = noteValue.trim();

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
      setFeedbackState({ kind: "success", key: "requestStatusDemo" });
      setReloadTick((n) => n + 1);
      setBusyStatus(false);
      return;
    }

    try {
      const res = await updateRequestStatusApi(reqItem.id, {
        status: nextStatus,
        adminNotes: noteText || null,
      });
      setState((prev) => ({
        ...prev,
        reqItem: prev.reqItem
          ? {
              ...prev.reqItem,
              ...(res.data ?? {}),
              status: normalizeStatusValue(res.data?.status ?? nextStatus),
              admin_notes: res.data?.admin_notes ?? (noteText || null),
            }
          : prev.reqItem,
      }));
      setFeedbackState({ kind: "success", key: "requestStatusSuccess" });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setFeedbackState({ kind: "error", error: err });
    } finally {
      setBusyStatus(false);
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
    if (!reqItem) {
      throw new Error("Request not loaded.");
    }
    const nextStatus: ApiRequestStatus =
      payload.decision === "approve" ? "approved" : "declined";
    const summaryNote =
      noteValue.trim() ||
      `[${payload.language}] ${payload.built.notificationTitle} — ${payload.built.reasonLabel}`;

    let statusUpdated = false;
    let notificationCreated = isDemoMode;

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
        Boolean(replyResponse.statusUpdated) || confirmedStatus === nextStatus;
      notificationCreated = Boolean(replyResponse.notificationCreated);

      setState((prev) => ({
        ...prev,
        reqItem: prev.reqItem
          ? {
              ...prev.reqItem,
              ...(replyResponse.data ?? {}),
              status: confirmedStatus,
              admin_notes: replyResponse.data?.admin_notes ?? summaryNote,
            }
          : prev.reqItem,
      }));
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

  function handleOpenFloatingChat() {
    if (!reqItem || !linkedClientId || typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent(OPEN_CHAT_EVENT, {
        detail: {
          clientId: linkedClientId,
          clientName: reqItem.client_name,
          clientEmail: reqItem.email ?? "",
          clientPhone: reqItem.phone,
        },
      }),
    );
  }

  async function handleSendChatMessage(e: FormEvent) {
    e.preventDefault();
    if (!reqItem || !linkedClientId) return;

    setChatValidationError(null);
    setChatSendErrorRaw(null);

    const trimmed = chatDraft.trim();
    if (!trimmed) {
      setChatValidationError(chatCopy.validationEmpty);
      return;
    }
    if (trimmed.length > 2000) {
      setChatValidationError(chatCopy.validationTooLong);
      return;
    }

    setChatSending(true);

    if (isDemoMode) {
      const nowMs = Date.now();
      const nowIso = new Date(nowMs).toISOString();
      const allMessages = loadAdminDemoData<ApiChatMessage[]>(
        DEMO_CHAT_MESSAGES_KEY,
        initialDemoChatMessages,
      );
      const isNewThread = !allMessages.some(
        (m) => m.client_user_id === linkedClientId,
      );
      const newMsg: ApiChatMessage = {
        id: `demo-chat-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
        client_user_id: linkedClientId,
        sender_user_id: user.id,
        sender_role: "admin",
        sender_name: user.full_name || "Mengistu",
        message: trimmed,
        language,
        is_read_by_admin: true,
        created_at: nowIso,
      };
      const updatedMessages = [...allMessages, newMsg];
      saveAdminDemoData(DEMO_CHAT_MESSAGES_KEY, updatedMessages);

      const snippet =
        trimmed.length > 140 ? `${trimmed.slice(0, 137)}...` : trimmed;
      const clientNotif: ApiNotification = {
        id: `demo-cnotif-chat-${nowMs}`,
        user_id: linkedClientId,
        type: "chat_reply",
        priority: "medium",
        title: isNewThread
          ? "New message from Mengistu"
          : "New reply from Mengistu",
        message: isNewThread
          ? `Mengistu sent you a message: "${snippet}"`
          : `Mengistu replied to your chat message: "${snippet}"`,
        action_href: "/dashboard?openChat=1",
        is_read: false,
        read_at: null,
        created_at: nowIso,
      };
      const existingClientNotifs = loadAdminDemoData<ApiNotification[]>(
        DEMO_ADMIN_CLIENT_NOTIFS_KEY,
        initialDemoClientNotifications,
      );
      saveAdminDemoData(DEMO_ADMIN_CLIENT_NOTIFS_KEY, [
        clientNotif,
        ...existingClientNotifs,
      ]);

      setChatDraft("");
      setChatSending(false);
      setChatRefreshTick((n) => n + 1);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
        window.dispatchEvent(new Event("mengistu:notifications-changed"));
      }
      return;
    }

    try {
      const res = await replyToClientChatApi(linkedClientId, {
        message: trimmed,
      });
      setChatDraft("");
      if (res.data) {
        setChatState((prev) => ({
          key: chatKey,
          messages: [...prev.messages, res.data],
          rawError: null,
        }));
      }
      setChatRefreshTick((n) => n + 1);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
      }
    } catch (err: unknown) {
      setChatSendErrorRaw(err);
    } finally {
      setChatSending(false);
    }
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

        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/admin/requests"
              className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              ← {copy.backToRequests}
            </Link>
            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              {t.common.refresh}
            </button>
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
              <div className="h-44 animate-pulse rounded-2xl bg-white/[0.05]" />
              <div className="h-64 animate-pulse rounded-2xl bg-white/[0.05]" />
            </div>
          ) : state.notFound || !reqItem ? (
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center">
              <h1 className="font-heading text-2xl font-black text-white">
                {copy.requestNotFoundTitle}
              </h1>
              <p className="mt-2 text-sm text-gray-300">
                {copy.requestNotFoundBody}
              </p>
              <Link
                href="/admin/requests"
                className="mt-5 inline-flex rounded-xl bg-[#E22227] px-5 py-2.5 text-xs font-black text-white hover:bg-[#C7080C]"
              >
                {copy.backToRequests}
              </Link>
            </div>
          ) : (
            <div className="mt-7 space-y-6">
              {/* Main Request Detail Card */}
              <article className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p
                      className="text-xs font-black uppercase tracking-[0.26em]"
                      style={{ color: colors.brightRed }}
                    >
                      {copy.requestDetailEyebrow}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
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
                        {formatDateTime(reqItem.created_at)}
                      </span>
                    </div>

                    <h1 className="font-heading mt-3 text-2xl font-black text-white sm:text-3xl">
                      {reqItem.client_name} —{" "}
                      <span className="text-red-300">{displayHeadline}</span>
                    </h1>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setReplyOpen(true)}
                      className="cursor-pointer rounded-xl bg-[#E22227] px-4 py-2.5 text-xs font-black text-white shadow-[0_6px_18px_rgba(226,34,39,0.28)] transition hover:bg-[#C7080C]"
                    >
                      {replyCopy.replyButton}
                    </button>
                    {reqItem.listing_id && (
                      <Link
                        href={`/listings/${encodeURIComponent(reqItem.listing_id)}`}
                        className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 hover:bg-white/15"
                      >
                        {copy.viewListingBtn}
                      </Link>
                    )}
                    {reqItem.user_id && (
                      <Link
                        href={`/admin/clients/${encodeURIComponent(reqItem.user_id)}`}
                        className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 hover:bg-white/15"
                      >
                        {copy.viewClientDetailsLabel}
                      </Link>
                    )}
                    {normalizedStatus === "approved" && (
                      <Link
                        href={`/admin/meetings?requestId=${encodeURIComponent(reqItem.id)}`}
                        className="rounded-xl border border-red-400/40 bg-red-500/20 px-4 py-2.5 text-xs font-black text-red-100 hover:bg-red-500/35"
                      >
                        {copy.scheduleMeetingBtn} →
                      </Link>
                    )}
                  </div>
                </div>

                {/* Structured Request Fields */}
                <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {copy.clientNameLabel}
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {reqItem.client_name}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {copy.clientsColPhone}
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {reqItem.phone || "—"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {copy.clientsColEmail}
                    </p>
                    <p className="mt-1 break-all text-sm font-bold text-white">
                      {reqItem.email || "—"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                      {extra.client.contactMethodLabel}
                    </p>
                    <p className="mt-1 text-sm font-bold text-white">
                      {extra.client.contactMethods[
                        reqItem.preferred_contact_method
                      ] ?? reqItem.preferred_contact_method}
                    </p>
                  </div>

                  {reqItem.category && (
                    <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {copy.wantedSpecsLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold text-white">
                        {reqItem.category}
                      </p>
                    </div>
                  )}

                  {(reqItem.location || listing?.city) && (
                    <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {extra.client.locationLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold text-white">
                        {reqItem.location || listing?.city}
                      </p>
                    </div>
                  )}

                  {reqItem.budget && (
                    <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {extra.client.budgetLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold text-white">
                        {reqItem.budget}
                      </p>
                    </div>
                  )}

                  {reqItem.deadline && (
                    <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {extra.client.deadlineLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold text-white">
                        {reqItem.deadline}
                      </p>
                    </div>
                  )}

                  {reqItem.preferred_date && (
                    <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                        {extra.client.preferredDateLabel}
                      </p>
                      <p className="mt-1 text-sm font-bold text-white">
                        {reqItem.preferred_date}
                        {reqItem.preferred_time
                          ? ` · ${reqItem.preferred_time}`
                          : ""}
                      </p>
                    </div>
                  )}
                </div>

                {/* Full Message */}
                <div className="mt-5 rounded-xl border border-white/10 bg-black/35 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    {copy.requestMessageHeading}
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-6 text-gray-100">
                    {replaceRawDeadlineCodesInText(
                      reqItem.message,
                      extra.wanted.deadlineOptions,
                    )}
                  </p>
                </div>

                {/* Admin Notes + Quick Status Transitions */}
                <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-end">
                  <div className="flex-1">
                    <label
                      htmlFor="detail-admin-notes"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {copy.internalNotesLabel}
                    </label>
                    <input
                      id="detail-admin-notes"
                      type="text"
                      value={noteValue}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder={copy.internalNotesPlaceholder}
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-xs text-white outline-none focus:border-red-400"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {allowedNext.map((nextStatus) => (
                      <button
                        key={nextStatus}
                        type="button"
                        disabled={busyStatus}
                        onClick={() => handleStatusUpdate(nextStatus)}
                        className={`cursor-pointer rounded-xl px-4 py-2.5 text-xs font-black transition disabled:opacity-40 ${
                          nextStatus === "approved"
                            ? "bg-emerald-600 text-white hover:bg-emerald-500"
                            : nextStatus === "completed"
                              ? "bg-sky-600 text-white hover:bg-sky-500"
                              : nextStatus === "pending"
                                ? "border border-amber-400/40 bg-amber-500/20 text-amber-100 hover:bg-amber-500/35"
                                : "border border-red-400/40 bg-red-500/20 text-red-100 hover:bg-red-500/35"
                        }`}
                      >
                        {busyStatus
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
              </article>

              {/* Direct Chat with Client Section */}
              <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-heading text-xl font-black text-white">
                      {copy.directChatHeading}
                    </h2>
                    <p className="mt-1 text-xs text-gray-300">
                      {copy.directChatSubtitle}
                    </p>
                  </div>

                  {linkedClientId && (
                    <button
                      type="button"
                      onClick={handleOpenFloatingChat}
                      className="cursor-pointer rounded-xl border border-red-400/40 bg-red-500/20 px-4 py-2 text-xs font-black text-red-100 hover:bg-red-500/35"
                    >
                      {copy.openFloatingChatBtn}
                    </button>
                  )}
                </div>

                {!linkedClientId ? (
                  <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-4 text-sm text-gray-300">
                    {copy.noLinkedClientChat}
                  </div>
                ) : (
                  <div className="mt-5 space-y-4">
                    {chatError && (
                      <div
                        role="alert"
                        className="rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-xs text-red-100"
                      >
                        {chatError}
                      </div>
                    )}

                    <div className="max-h-80 space-y-2.5 overflow-y-auto rounded-xl border border-white/10 bg-black/35 p-4">
                      {chatLoading ? (
                        <div className="space-y-2">
                          <div className="h-12 animate-pulse rounded-xl bg-white/10" />
                          <div className="h-12 animate-pulse rounded-xl bg-white/10" />
                        </div>
                      ) : chatMessages.length === 0 ? (
                        <p className="py-4 text-center text-xs text-gray-400">
                          {copy.directChatEmpty}
                        </p>
                      ) : (
                        chatMessages.map((msg) => {
                          const fromAdmin = msg.sender_role === "admin";
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${fromAdmin ? "items-end" : "items-start"}`}
                            >
                              <div
                                className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-5 ${
                                  fromAdmin
                                    ? "bg-[#E22227] text-white"
                                    : "border border-white/10 bg-white/[0.08] text-gray-100"
                                }`}
                              >
                                <p className="whitespace-pre-line break-words">
                                  {msg.message}
                                </p>
                              </div>
                              <span className="mt-1 text-[10px] text-gray-400">
                                {fromAdmin
                                  ? chatCopy.dealerLabel
                                  : msg.sender_name || reqItem.client_name}{" "}
                                · {formatDateTime(msg.created_at)}
                              </span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <form onSubmit={handleSendChatMessage} className="space-y-2">
                      {chatValidationError && (
                        <p
                          role="alert"
                          className="text-xs font-bold text-red-300"
                        >
                          {chatValidationError}
                        </p>
                      )}
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                          type="text"
                          value={chatDraft}
                          onChange={(e) => {
                            setChatDraft(e.target.value);
                            setChatValidationError(null);
                          }}
                          placeholder={chatCopy.adminReplyPlaceholder}
                          disabled={chatSending}
                          className="flex-1 rounded-xl border border-white/15 bg-black/45 px-4 py-2.5 text-sm text-white outline-none focus:border-red-400 disabled:opacity-50"
                        />
                        <button
                          type="submit"
                          disabled={chatSending}
                          className="cursor-pointer rounded-xl bg-[#E22227] px-5 py-2.5 text-xs font-black text-white shadow-[0_6px_18px_rgba(226,34,39,0.28)] transition hover:bg-[#C7080C] disabled:opacity-40"
                        >
                          {chatSending
                            ? chatCopy.adminSendingReplyBtn
                            : chatCopy.adminReplyBtn}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </section>

      {replyOpen && reqItem && (
        <AdminClientReplyModal
          key={`request-detail:${reqItem.id}`}
          target={{
            kind: "request",
            id: reqItem.id,
            userId: reqItem.user_id ?? null,
            clientName: reqItem.client_name,
            clientEmail: reqItem.email ?? null,
            listingTitle: displayHeadline,
            preferredDate: reqItem.preferred_date ?? null,
            preferredTime: reqItem.preferred_time ?? null,
          }}
          onClose={() => setReplyOpen(false)}
          onSend={handleSendReply}
        />
      )}
    </main>
  );
}

export default function AdminRequestDetailPage() {
  return (
    <AdminAuthGuard>
      <AdminRequestDetailContent />
    </AdminAuthGuard>
  );
}
