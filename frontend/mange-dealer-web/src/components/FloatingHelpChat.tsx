"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  DEMO_ADMIN_NOTIFS_KEY,
  DEMO_CHAT_MESSAGES_KEY,
  initialDemoAdminNotifications,
  initialDemoChatMessages,
  loadAdminDemoData,
  saveAdminDemoData,
} from "../data/adminDemo";
import {
  getClientChatMessagesApi,
  isApiConfigured,
  sendClientChatMessageApi,
  type ApiChatMessage,
  type ApiNotification,
} from "../lib/api";
import { useAuthSession } from "../lib/auth";
import { getFriendlyErrorMessage } from "../lib/friendlyError";
import { useTranslations, type Language } from "../lib/i18n";
import { useExtraTranslations } from "../lib/i18nExtra";

export const CHAT_CHANGE_EVENT = "mengistu:chat-changed";
const NOTIFS_CHANGE_EVENT = "mengistu:notifications-changed";

function buildDemoChatMessage(input: {
  clientUserId: string;
  senderUserId: string;
  senderRole: "client" | "admin";
  senderName: string;
  message: string;
  language: Language;
}): ApiChatMessage {
  const nowMs = Date.now();
  return {
    id: `demo-chat-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    client_user_id: input.clientUserId,
    sender_user_id: input.senderUserId,
    sender_role: input.senderRole,
    sender_name: input.senderName,
    message: input.message,
    language: input.language,
    is_read_by_admin: input.senderRole === "admin",
    created_at: new Date(nowMs).toISOString(),
  };
}

function buildDemoChatAdminNotif(input: {
  clientName: string;
  message: string;
}): ApiNotification {
  const nowMs = Date.now();
  return {
    id: `demo-anotif-chat-${nowMs}`,
    user_id: "demo-preview-admin",
    type: "chat_message",
    priority: "high",
    title: `New chat message from ${input.clientName}`,
    message:
      input.message.length > 140
        ? `${input.message.slice(0, 137)}...`
        : input.message,
    action_href: "/admin#chat-messages",
    is_read: false,
    read_at: null,
    created_at: new Date(nowMs).toISOString(),
  };
}

function formatMessageTime(iso: string): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) {
    return iso.slice(0, 10);
  }
  const month = dt.toLocaleString(undefined, { month: "short" });
  const day = dt.getDate();
  const hh = String(dt.getHours()).padStart(2, "0");
  const mm = String(dt.getMinutes()).padStart(2, "0");
  return `${month} ${day} · ${hh}:${mm}`;
}

export default function FloatingHelpChat() {
  const pathname = usePathname();
  const session = useAuthSession();
  const { language } = useTranslations();
  const { extra } = useExtraTranslations();
  const c = extra.chat;

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ApiChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadErrorRaw, setLoadErrorRaw] = useState<unknown | null>(null);
  const [sendErrorRaw, setSendErrorRaw] = useState<unknown | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const listEndRef = useRef<HTMLDivElement | null>(null);

  const userId = session.user?.id ?? "";
  const userName = session.user?.full_name ?? "Client";
  const userRole = session.user?.role ?? "client";
  const isAuthenticated = session.status === "authenticated" && Boolean(userId);
  const isDemoMode = session.isDemoMode;

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    function handleChatChanged() {
      setRefreshTick((n) => n + 1);
    }
    window.addEventListener(CHAT_CHANGE_EVENT, handleChatChanged);
    window.addEventListener("storage", handleChatChanged);
    return () => {
      window.removeEventListener(CHAT_CHANGE_EVENT, handleChatChanged);
      window.removeEventListener("storage", handleChatChanged);
    };
  }, []);

  useEffect(() => {
    if (!open || !isAuthenticated) return;
    const interval = window.setInterval(() => {
      setRefreshTick((n) => n + 1);
    }, 12000);
    return () => window.clearInterval(interval);
  }, [open, isAuthenticated]);

  useEffect(() => {
    if (!open || !isAuthenticated) {
      return;
    }

    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const all = loadAdminDemoData(
          DEMO_CHAT_MESSAGES_KEY,
          initialDemoChatMessages,
        );
        const mine = all
          .filter((item) => item.client_user_id === userId)
          .sort(
            (a, b) =>
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime(),
          );
        setMessages(mine);
        setLoadingMessages(false);
        setLoadErrorRaw(null);
      });
      return () => controller.abort();
    }

    if (!isApiConfigured()) {
      return;
    }

    Promise.resolve().then(() => {
      if (controller.signal.aborted) return;
      setLoadingMessages((prev) => (messages.length === 0 ? true : prev));
    });

    getClientChatMessagesApi({ signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setMessages(res.data ?? []);
        setLoadErrorRaw(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setLoadErrorRaw(err);
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setLoadingMessages(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isAuthenticated, isDemoMode, userId, refreshTick]);

  useEffect(() => {
    if (!open) return;
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [open, messages.length]);

  const latestMessage =
    messages.length > 0 ? messages[messages.length - 1] : null;
  const showWaitingBanner = latestMessage?.sender_role === "client";

  const loadErrorText = loadErrorRaw
    ? getFriendlyErrorMessage(loadErrorRaw, language, "loadChat")
    : null;
  const sendErrorText = sendErrorRaw
    ? getFriendlyErrorMessage(sendErrorRaw, language, "sendChat")
    : null;
  const displayError = validationError ?? sendErrorText ?? loadErrorText;

  const nextTarget = encodeURIComponent(pathname || "/");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isAuthenticated || sending) return;

    const trimmed = draft.trim();
    if (!trimmed) {
      setValidationError(c.validationEmpty);
      return;
    }
    if (trimmed.length > 2000) {
      setValidationError(c.validationTooLong);
      return;
    }

    setValidationError(null);
    setSendErrorRaw(null);
    setSending(true);

    if (isDemoMode) {
      const nextMsg = buildDemoChatMessage({
        clientUserId: userId,
        senderUserId: userId,
        senderRole: "client",
        senderName: userName,
        message: trimmed,
        language,
      });
      const existingAll = loadAdminDemoData(
        DEMO_CHAT_MESSAGES_KEY,
        initialDemoChatMessages,
      );
      saveAdminDemoData(DEMO_CHAT_MESSAGES_KEY, [...existingAll, nextMsg]);

      const existingNotifs = loadAdminDemoData(
        DEMO_ADMIN_NOTIFS_KEY,
        initialDemoAdminNotifications,
      );
      const adminNotif = buildDemoChatAdminNotif({
        clientName: userName,
        message: trimmed,
      });
      saveAdminDemoData(DEMO_ADMIN_NOTIFS_KEY, [adminNotif, ...existingNotifs]);

      setMessages((prev) => [...prev, nextMsg]);
      setDraft("");
      setSending(false);
      window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
      window.dispatchEvent(new Event(NOTIFS_CHANGE_EVENT));
      return;
    }

    try {
      const res = await sendClientChatMessageApi({
        message: trimmed,
        language,
      });
      setMessages((prev) => [...prev, res.data]);
      setDraft("");
      window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
    } catch (err: unknown) {
      setSendErrorRaw(err);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="pointer-events-none fixed right-4 bottom-4 z-40 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label={c.panelTitle}
          data-testid="floating-help-chat-panel"
          className="pointer-events-auto flex max-h-[75dvh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0e1015] text-white shadow-[0_20px_55px_rgba(0,0,0,0.8)]"
        >
          {/* Header */}
          <header className="flex items-start justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#180709] via-[#12141b] to-[#12141b] px-4 py-3.5">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 rounded-full bg-[#E22227]"
                />
                <h2 className="truncate text-sm font-black tracking-tight text-white">
                  {c.panelTitle}
                </h2>
              </div>
              <p className="mt-0.5 truncate text-xs text-gray-300">
                {c.panelSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={c.closeBtn}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-white/5 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
            >
              ✕
            </button>
          </header>

          {isAuthenticated && userRole === "admin" && (
            <div className="border-b border-white/10 bg-[#E22227]/10 px-4 py-2 text-xs">
              <Link
                href="/admin#chat-messages"
                onClick={() => setOpen(false)}
                className="font-bold text-red-200 underline decoration-red-400/60 underline-offset-2 hover:text-white"
              >
                {c.adminLinkLabel} →
              </Link>
            </div>
          )}

          {/* Body */}
          {session.status === "loading" ? (
            <div className="space-y-3 p-4">
              <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
              <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
            </div>
          ) : !isAuthenticated ? (
            <div className="p-5">
              <h3 className="text-base font-bold text-white">
                {c.signInPromptTitle}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-gray-300">
                {c.signInPromptBody}
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link
                  href={`/login?mode=login&next=${nextTarget}`}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-gradient-to-r from-[#E22227] to-[#C7080C] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110"
                >
                  {c.signInBtn}
                </Link>
                <Link
                  href={`/login?mode=signup&next=${nextTarget}`}
                  onClick={() => setOpen(false)}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-gray-100 transition hover:bg-white/15"
                >
                  {c.createAccountBtn}
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Scrollable Messages */}
              <div className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3.5">
                {loadingMessages ? (
                  <div className="space-y-2.5">
                    <div className="h-14 w-4/5 animate-pulse rounded-xl bg-white/[0.06]" />
                    <div className="ml-auto h-14 w-4/5 animate-pulse rounded-xl bg-white/[0.06]" />
                  </div>
                ) : messages.length === 0 ? (
                  <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-4 text-xs leading-relaxed text-gray-300">
                    {c.emptyState}
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isClientSender = msg.sender_role === "client";
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isClientSender ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                            isClientSender
                              ? "border border-[#E22227]/45 bg-[#E22227]/20 text-white"
                              : "border border-white/10 bg-white/[0.07] text-gray-100"
                          }`}
                        >
                          <p className="mb-1 text-[10px] font-bold tracking-wide text-gray-300 uppercase">
                            {isClientSender
                              ? c.youLabel
                              : msg.sender_name || c.dealerLabel}
                          </p>
                          <p className="break-words whitespace-pre-wrap">
                            {msg.message}
                          </p>
                        </div>
                        <span className="mt-1 px-1 text-[10px] text-gray-400 tabular-nums">
                          {formatMessageTime(msg.created_at)}
                        </span>
                      </div>
                    );
                  })
                )}

                {showWaitingBanner && (
                  <p
                    data-testid="chat-waiting-reply"
                    className="rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-center text-xs font-semibold text-red-200"
                  >
                    {c.weWillReplySoon}
                  </p>
                )}

                {displayError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-2 text-xs text-red-100"
                  >
                    {displayError}
                  </p>
                )}

                <div ref={listEndRef} />
              </div>

              {/* Input Form */}
              <form
                onSubmit={handleSubmit}
                className="border-t border-white/10 bg-black/40 p-3"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draft}
                    maxLength={2000}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder={c.inputPlaceholder}
                    aria-label={c.inputPlaceholder}
                    className="min-h-[42px] min-w-0 flex-1 rounded-xl border border-white/15 bg-[#161922] px-3 py-2 text-xs text-white placeholder-gray-400 focus:border-[#E22227] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sending}
                    className="min-h-[42px] shrink-0 cursor-pointer rounded-xl bg-gradient-to-r from-[#E22227] to-[#C7080C] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {sending ? c.sendingBtn : c.sendBtn}
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      )}

      {/* Floating Chat Button (bottom-right on every page, phone and PC) */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? c.closeBtn : c.fabLabel}
        aria-expanded={open}
        data-testid="floating-help-chat-button"
        title={c.fabLabel}
        className="pointer-events-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#E22227]/80 bg-[#0d0e13] text-white shadow-[0_10px_28px_rgba(0,0,0,0.75)] transition hover:scale-105 hover:border-[#E22227] hover:bg-[#1a090c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E22227] sm:h-13 sm:w-13"
      >
        {open ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-white"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-[#E22227]"
          >
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
          </svg>
        )}
      </button>
    </div>
  );
}
