"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ChatMessageBubble from "../../../components/ChatMessageBubble";
import { OnlineStatusBadge } from "../../../components/ChatPresenceControls";
import ChatRichComposer from "../../../components/ChatRichComposer";
import ClientAuthGuard, {
  useClientAuth,
} from "../../../components/ClientAuthGuard";
import ClientNavbar from "../../../components/ClientNavbar";
import {
  DEMO_ADMIN_NOTIFS_KEY,
  DEMO_CHAT_MESSAGES_KEY,
  initialDemoAdminNotifications,
  initialDemoChatMessages,
  loadAdminDemoData,
  saveAdminDemoData,
} from "../../../data/adminDemo";
import {
  getClientChatMessagesApi,
  isApiConfigured,
  sendChatTypingApi,
  sendClientChatMessageApi,
  type ApiChatMessage,
  type ApiNotification,
  type ApiRichChatPayload,
} from "../../../lib/api";
import {
  formatChatLocalTime,
  getChatMessagePreviewText,
} from "../../../lib/chatMedia";
import {
  getDemoAdminIsOnline,
  getDemoIsTyping,
  PRESENCE_CHANGE_EVENT,
  setDemoTyping,
  TYPING_CHANGE_EVENT,
} from "../../../lib/chatPresence";
import {
  CHAT_CHANGE_EVENT,
  markClientChatRead,
} from "../../../lib/chatReadState";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
import { useTranslations, type Language } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
};

const NOTIFS_CHANGE_EVENT = "mengistu:notifications-changed";

function buildDemoClientMessage(input: {
  userId: string;
  userName: string;
  payload: ApiRichChatPayload;
  language: Language;
}): ApiChatMessage {
  const nowIso = new Date().toISOString();
  const msgType = input.payload.messageType ?? "text";
  return {
    id: `demo-chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    client_user_id: input.userId,
    sender_user_id: input.userId,
    sender_role: "client",
    sender_name: input.userName,
    message: input.payload.message?.trim() ?? "",
    message_type: msgType,
    media_url: input.payload.mediaUrl ?? null,
    media_mime_type: input.payload.mediaMimeType ?? null,
    media_duration_sec: input.payload.mediaDurationSec ?? null,
    location_lat: input.payload.locationLat ?? null,
    location_lng: input.payload.locationLng ?? null,
    location_label: input.payload.locationLabel ?? null,
    language: input.language,
    is_read_by_admin: false,
    is_read_by_client: true,
    delivered_at: nowIso,
    seen_at: null,
    created_at: nowIso,
  };
}

function buildDemoAdminChatAlert(input: {
  clientName: string;
  preview: string;
}): ApiNotification {
  const nowMs = Date.now();
  return {
    id: `demo-anotif-chat-${nowMs}`,
    user_id: "demo-preview-admin",
    type: "chat_message",
    priority: "high",
    title: `New chat message from ${input.clientName}`,
    message:
      input.preview.length > 140
        ? `${input.preview.slice(0, 137)}...`
        : input.preview,
    action_href: "/admin/chat",
    is_read: false,
    read_at: null,
    created_at: new Date(nowMs).toISOString(),
  };
}

function ClientChatContent() {
  const { user, isDemoMode } = useClientAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const c = extra.chat;
  const clientCopy = extra.client;

  const [messages, setMessages] = useState<ApiChatMessage[]>([]);
  const [adminOnline, setAdminOnline] = useState(false);
  const [adminTyping, setAdminTyping] = useState(false);
  const [loadedKey, setLoadedKey] = useState("");
  const [loadErrorRaw, setLoadErrorRaw] = useState<unknown | null>(null);
  const [sendErrorRaw, setSendErrorRaw] = useState<unknown | null>(null);
  const [sending, setSending] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [mobileShowThread, setMobileShowThread] = useState(true);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const requestKey = `${isDemoMode ? "demo" : user.id}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    function handleChatChanged() {
      setReloadTick((n) => n + 1);
    }
    window.addEventListener(CHAT_CHANGE_EVENT, handleChatChanged);
    window.addEventListener(PRESENCE_CHANGE_EVENT, handleChatChanged);
    window.addEventListener(TYPING_CHANGE_EVENT, handleChatChanged);
    window.addEventListener("storage", handleChatChanged);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setReloadTick((n) => n + 1);
      }
    }, 4000);
    return () => {
      window.removeEventListener(CHAT_CHANGE_EVENT, handleChatChanged);
      window.removeEventListener(PRESENCE_CHANGE_EVENT, handleChatChanged);
      window.removeEventListener(TYPING_CHANGE_EVENT, handleChatChanged);
      window.removeEventListener("storage", handleChatChanged);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const all = loadAdminDemoData(
          DEMO_CHAT_MESSAGES_KEY,
          initialDemoChatMessages,
        );
        const nowIso = new Date().toISOString();
        let changed = false;
        const updatedAll = all.map((item) => {
          if (
            item.client_user_id === user.id &&
            item.sender_role === "admin" &&
            !item.is_read_by_client
          ) {
            changed = true;
            return {
              ...item,
              is_read_by_client: true,
              delivered_at: item.delivered_at ?? nowIso,
              seen_at: item.seen_at ?? nowIso,
            };
          }
          return item;
        });
        if (changed) {
          saveAdminDemoData(DEMO_CHAT_MESSAGES_KEY, updatedAll);
        }
        const thread = updatedAll
          .filter((item) => item.client_user_id === user.id)
          .sort(
            (a, b) =>
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime(),
          );
        setMessages(thread);
        setAdminOnline(getDemoAdminIsOnline());
        setAdminTyping(getDemoIsTyping(user.id, "admin"));
        setLoadedKey(requestKey);
        setLoadErrorRaw(null);
      });
      return () => controller.abort();
    }

    if (!isApiConfigured()) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        setMessages([]);
        setAdminOnline(false);
        setAdminTyping(false);
        setLoadedKey(requestKey);
        setLoadErrorRaw(null);
      });
      return () => controller.abort();
    }

    getClientChatMessagesApi({ signal: controller.signal, markSeen: true })
      .then((res) => {
        if (controller.signal.aborted) return;
        setMessages(res.data ?? []);
        setAdminOnline(Boolean(res.adminOnline));
        setAdminTyping(Boolean(res.adminTyping));
        setLoadedKey(requestKey);
        setLoadErrorRaw(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setLoadedKey(requestKey);
        setLoadErrorRaw(err);
      });

    return () => controller.abort();
  }, [isDemoMode, user.id, requestKey, reloadTick]);

  const latestMessage =
    messages.length > 0 ? messages[messages.length - 1] : null;
  const latestMessageIso = latestMessage?.created_at;

  // Mark thread read whenever the client views messages on the dedicated Chat page
  useEffect(() => {
    if (loading || !user.id) return;
    markClientChatRead(user.id, latestMessageIso);
  }, [loading, user.id, latestMessageIso, messages.length]);

  useEffect(() => {
    if (!mobileShowThread) return;
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, adminTyping, mobileShowThread]);

  const showWaitingBanner =
    !adminTyping && latestMessage?.sender_role === "client";

  const loadErrorText = loadErrorRaw
    ? getFriendlyErrorMessage(loadErrorRaw, language, "loadChat")
    : null;
  const sendErrorText = sendErrorRaw
    ? getFriendlyErrorMessage(sendErrorRaw, language, "sendChat")
    : null;
  const displayError = sendErrorText ?? loadErrorText;

  const previewLabels = {
    photoLabel: c.photoLabel,
    videoLabel: c.videoLabel,
    voiceLabel: c.voiceLabel,
    locationLabel: c.locationLabel,
    noPreview: c.noPreviewMessage,
  };

  function handleTypingChange(isTyping: boolean) {
    if (isDemoMode) {
      setDemoTyping(user.id, "client", isTyping);
      return;
    }
    if (!isApiConfigured()) return;
    void sendChatTypingApi({ isTyping }).catch(() => {
      // Ignore transient typing indicator errors
    });
  }

  async function handleSendRichMessage(payload: ApiRichChatPayload) {
    if (sending) return;
    setSendErrorRaw(null);
    setSending(true);

    if (isDemoMode) {
      const nextMsg = buildDemoClientMessage({
        userId: user.id,
        userName: user.full_name,
        payload,
        language,
      });
      const existingAll = loadAdminDemoData(
        DEMO_CHAT_MESSAGES_KEY,
        initialDemoChatMessages,
      );
      saveAdminDemoData(DEMO_CHAT_MESSAGES_KEY, [...existingAll, nextMsg]);

      const preview = getChatMessagePreviewText(nextMsg, previewLabels);
      const existingNotifs = loadAdminDemoData(
        DEMO_ADMIN_NOTIFS_KEY,
        initialDemoAdminNotifications,
      );
      saveAdminDemoData(DEMO_ADMIN_NOTIFS_KEY, [
        buildDemoAdminChatAlert({
          clientName: user.full_name,
          preview,
        }),
        ...existingNotifs,
      ]);

      setMessages((prev) => [...prev, nextMsg]);
      setSending(false);
      markClientChatRead(user.id, nextMsg.created_at);
      window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
      window.dispatchEvent(new Event(NOTIFS_CHANGE_EVENT));
      return;
    }

    try {
      const res = await sendClientChatMessageApi({
        ...payload,
        language,
      });
      setMessages((prev) => [...prev, res.data]);
      markClientChatRead(user.id, res.data.created_at);
      window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
    } catch (err: unknown) {
      setSendErrorRaw(err);
      throw err;
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar unreadChatCount={0} />

      <section className="relative overflow-hidden px-5 py-10 sm:px-8 md:px-10 md:py-14">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 16% 22%, rgba(226,34,39,0.2), transparent 30%),
              radial-gradient(circle at 88% 18%, rgba(199,8,12,0.16), transparent 28%),
              linear-gradient(135deg, #08080a 0%, #171b22 56%, #350203 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl">
          <Link
            href="/dashboard"
            className="mb-6 inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            ← {clientCopy.backToDashboard}
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {c.clientPageEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {c.clientPageTitle}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-300 sm:text-base">
                {c.clientPageSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
            >
              {t.common.refresh}
            </button>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[310px_1fr]">
            {/* Conversation List Pane */}
            <aside
              aria-label={c.conversationsHeading}
              className={`flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111319]/90 backdrop-blur-xl ${
                mobileShowThread ? "hidden lg:flex" : "flex"
              }`}
            >
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
                <h2 className="text-xs font-black uppercase tracking-[0.2em] text-gray-300">
                  {c.conversationsHeading}
                </h2>
                <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-bold text-gray-300 tabular-nums">
                  1
                </span>
              </div>

              <div className="p-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileShowThread(true);
                    markClientChatRead(user.id, latestMessageIso);
                  }}
                  className="w-full cursor-pointer rounded-xl border border-[#E22227]/45 bg-[#E22227]/15 p-3.5 text-left transition hover:bg-[#E22227]/20"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm font-black text-white">
                        {c.dealerLabel}
                      </span>
                      <OnlineStatusBadge online={adminOnline} compact />
                    </div>
                    {latestMessage && (
                      <span className="shrink-0 text-[11px] text-gray-300 tabular-nums">
                        {formatChatLocalTime(latestMessage.created_at)}
                      </span>
                    )}
                  </div>

                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-gray-200">
                    {adminTyping ? (
                      <span className="font-semibold text-emerald-300">
                        {c.typingIndicator}
                      </span>
                    ) : (
                      getChatMessagePreviewText(latestMessage, previewLabels)
                    )}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-gray-400 tabular-nums">
                      {messages.length} {c.messagesCountLabel}
                    </span>
                    {showWaitingBanner && (
                      <span className="rounded-md border border-amber-400/35 bg-amber-500/15 px-2 py-0.5 font-bold text-amber-200">
                        {c.adminAwaitingReplyBadge}
                      </span>
                    )}
                  </div>
                </button>
              </div>
            </aside>

            {/* Full Chat Thread Pane */}
            <div
              className={`flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111319]/90 shadow-[0_24px_70px_rgba(0,0,0,0.5)] backdrop-blur-xl ${
                mobileShowThread ? "flex" : "hidden lg:flex"
              }`}
            >
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-[#180709] via-[#12141b] to-[#12141b] px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMobileShowThread(false)}
                    className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold text-gray-200 transition hover:bg-white/15 lg:hidden"
                  >
                    ← {c.backToListBtn}
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-base font-black text-white">
                        {c.panelTitle}
                      </h2>
                      <OnlineStatusBadge online={adminOnline} compact />
                    </div>
                    <p className="mt-0.5 truncate text-xs text-gray-300">
                      {adminTyping ? (
                        <span className="font-semibold text-emerald-300">
                          {c.typingIndicator}
                        </span>
                      ) : (
                        c.panelSubtitle
                      )}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-bold text-gray-300 tabular-nums">
                  {messages.length} {c.messagesCountLabel}
                </span>
              </header>

              {/* Scrollable Messages */}
              <div className="flex h-[54vh] min-h-[340px] max-h-[620px] flex-col gap-3 overflow-y-auto px-5 py-5">
                {loading ? (
                  <div className="space-y-3">
                    <div className="h-16 w-3/4 animate-pulse rounded-2xl bg-white/[0.06]" />
                    <div className="ml-auto h-16 w-3/4 animate-pulse rounded-2xl bg-white/[0.06]" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="my-auto rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-8 text-center">
                    <p className="text-sm leading-6 text-gray-300">
                      {c.emptyState}
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isOwn = msg.sender_role === "client";
                    const senderHeading = isOwn
                      ? c.youLabel
                      : msg.sender_name || c.dealerLabel;
                    return (
                      <ChatMessageBubble
                        key={msg.id}
                        message={msg}
                        isOwn={isOwn}
                        senderLabel={senderHeading}
                      />
                    );
                  })
                )}

                {adminTyping && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-200">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                      <span>
                        {c.dealerLabel} · {c.typingIndicator}
                      </span>
                    </div>
                  </div>
                )}

                {showWaitingBanner && (
                  <p className="mt-1 rounded-xl border border-white/10 bg-black/45 px-4 py-2.5 text-center text-xs font-semibold text-red-200">
                    {c.weWillReplySoon}
                  </p>
                )}

                {displayError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-2.5 text-xs text-red-100"
                  >
                    {displayError}
                  </p>
                )}

                <div ref={listEndRef} />
              </div>

              {/* Rich Composer */}
              <div className="border-t border-white/10 bg-black/45 p-4">
                <ChatRichComposer
                  onSendMessage={handleSendRichMessage}
                  onTypingChange={handleTypingChange}
                  placeholder={c.inputPlaceholder}
                  sendLabel={c.sendBtn}
                  sendingLabel={c.sendingBtn}
                  sending={sending}
                  isDemo={isDemoMode}
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function ClientChatPage() {
  return (
    <ClientAuthGuard>
      <ClientChatContent />
    </ClientAuthGuard>
  );
}
