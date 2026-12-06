"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import ChatMessageBubble from "../../../components/ChatMessageBubble";
import {
  AdminOnlineToggle,
  OnlineStatusBadge,
} from "../../../components/ChatPresenceControls";
import ChatRichComposer from "../../../components/ChatRichComposer";
import {
  DEMO_ADMIN_CLIENTS_KEY,
  DEMO_ADMIN_CLIENT_NOTIFS_KEY,
  DEMO_CHAT_MESSAGES_KEY,
  initialDemoAdminClients,
  initialDemoChatMessages,
  initialDemoClientNotifications,
  loadAdminDemoData,
  saveAdminDemoData,
} from "../../../data/adminDemo";
import {
  getAdminChatConversationsApi,
  getAdminClientChatThreadApi,
  getAdminClientsApi,
  isApiConfigured,
  replyToClientChatApi,
  sendChatTypingApi,
  type ApiChatConversation,
  type ApiChatMessage,
  type ApiNotification,
  type ApiRichChatPayload,
} from "../../../lib/api";
import { DEMO_PREVIEW_USER } from "../../../lib/auth";
import {
  formatChatLocalTime,
  getChatMessagePreviewText,
} from "../../../lib/chatMedia";
import {
  getDemoClientIsOnline,
  getDemoIsTyping,
  PRESENCE_CHANGE_EVENT,
  setDemoTyping,
  TYPING_CHANGE_EVENT,
} from "../../../lib/chatPresence";
import { CHAT_CHANGE_EVENT } from "../../../lib/chatReadState";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
import { useTranslations, type Language } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
};

const NOTIFS_CHANGE_EVENT = "mengistu:notifications-changed";

type AdminChatClientSummary = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  is_online?: boolean;
  created_at?: string;
};

function buildDemoClientsList(): AdminChatClientSummary[] {
  const stored = loadAdminDemoData(
    DEMO_ADMIN_CLIENTS_KEY,
    initialDemoAdminClients,
  );
  const byId = new Map<string, AdminChatClientSummary>();
  for (const item of stored) {
    byId.set(item.id, {
      id: item.id,
      full_name: item.full_name,
      email: item.email,
      phone: item.phone ?? null,
      is_online: getDemoClientIsOnline(item.id),
      created_at: item.created_at,
    });
  }
  if (!byId.has(DEMO_PREVIEW_USER.id)) {
    byId.set(DEMO_PREVIEW_USER.id, {
      id: DEMO_PREVIEW_USER.id,
      full_name: DEMO_PREVIEW_USER.full_name,
      email: DEMO_PREVIEW_USER.email,
      phone: DEMO_PREVIEW_USER.phone ?? null,
      is_online: getDemoClientIsOnline(DEMO_PREVIEW_USER.id),
      created_at: DEMO_PREVIEW_USER.created_at,
    });
  }
  return Array.from(byId.values()).sort((a, b) => {
    const tA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const tB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return tB - tA;
  });
}

function buildDemoConversations(
  allMessages: ApiChatMessage[],
  clients: AdminChatClientSummary[],
): ApiChatConversation[] {
  const clientById = new Map(clients.map((cl) => [cl.id, cl]));
  const grouped = new Map<string, ApiChatMessage[]>();

  for (const msg of allMessages) {
    const list = grouped.get(msg.client_user_id) ?? [];
    list.push(msg);
    grouped.set(msg.client_user_id, list);
  }

  const conversations: ApiChatConversation[] = [];
  for (const [clientId, msgs] of grouped.entries()) {
    const sorted = [...msgs].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    const latest = sorted[sorted.length - 1];
    const clientInfo = clientById.get(clientId);
    const firstClientMsg = sorted.find((m) => m.sender_role === "client");
    const unreadCount = sorted.filter(
      (m) => m.sender_role === "client" && !m.is_read_by_admin,
    ).length;

    conversations.push({
      client_user_id: clientId,
      client: {
        id: clientId,
        full_name:
          clientInfo?.full_name || firstClientMsg?.sender_name || "Client",
        email: clientInfo?.email || "",
        phone: clientInfo?.phone ?? null,
        is_online: getDemoClientIsOnline(clientId),
      },
      messages: sorted,
      last_message_at: latest?.created_at ?? new Date().toISOString(),
      awaiting_reply: latest?.sender_role === "client",
      unread_count: unreadCount,
      client_typing: getDemoIsTyping(clientId, "client"),
    });
  }

  return conversations.sort(
    (a, b) =>
      new Date(b.last_message_at).getTime() -
      new Date(a.last_message_at).getTime(),
  );
}

function buildDemoAdminReplyMessage(input: {
  clientId: string;
  adminId: string;
  adminName: string;
  payload: ApiRichChatPayload;
  language: Language;
}): ApiChatMessage {
  const nowIso = new Date().toISOString();
  const msgType = input.payload.messageType ?? "text";
  return {
    id: `demo-chat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    client_user_id: input.clientId,
    sender_user_id: input.adminId,
    sender_role: "admin",
    sender_name: input.adminName,
    message: input.payload.message?.trim() ?? "",
    message_type: msgType,
    media_url: input.payload.mediaUrl ?? null,
    media_mime_type: input.payload.mediaMimeType ?? null,
    media_duration_sec: input.payload.mediaDurationSec ?? null,
    location_lat: input.payload.locationLat ?? null,
    location_lng: input.payload.locationLng ?? null,
    location_label: input.payload.locationLabel ?? null,
    language: input.language,
    is_read_by_admin: true,
    is_read_by_client: false,
    delivered_at: nowIso,
    seen_at: null,
    created_at: nowIso,
  };
}

function buildDemoClientNotifFromAdmin(input: {
  clientId: string;
  preview: string;
  isNewThread: boolean;
}): ApiNotification {
  const nowMs = Date.now();
  const snippet =
    input.preview.length > 140
      ? `${input.preview.slice(0, 137)}...`
      : input.preview;
  return {
    id: `demo-cnotif-chat-${nowMs}`,
    user_id: input.clientId,
    type: "chat_reply",
    priority: "medium",
    title: input.isNewThread
      ? "New message from Mengistu"
      : "New reply from Mengistu",
    message: input.isNewThread
      ? `Mengistu sent you a message: "${snippet}"`
      : `Mengistu replied to your chat message: "${snippet}"`,
    action_href: "/dashboard/chat",
    is_read: false,
    read_at: null,
    created_at: new Date(nowMs).toISOString(),
  };
}

function AdminChatContent() {
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const c = extra.chat;

  const [leftTab, setLeftTab] = useState<"conversations" | "clients">(
    "conversations",
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [conversations, setConversations] = useState<ApiChatConversation[]>([]);
  const [clients, setClients] = useState<AdminChatClientSummary[]>([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [listErrorRaw, setListErrorRaw] = useState<unknown | null>(null);

  const [selectedClient, setSelectedClient] =
    useState<AdminChatClientSummary | null>(null);
  const [threadMessages, setThreadMessages] = useState<ApiChatMessage[]>([]);
  const [clientTyping, setClientTyping] = useState(false);
  const [loadingThread, setLoadingThread] = useState(false);
  const [threadErrorRaw, setThreadErrorRaw] = useState<unknown | null>(null);

  const [sendErrorRaw, setSendErrorRaw] = useState<unknown | null>(null);
  const [sending, setSending] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);
  const [threadTick, setThreadTick] = useState(0);
  const [mobileShowThread, setMobileShowThread] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const requestKey = `${isDemoMode ? "demo" : user.id}`;
  const loadingList = loadedKey !== requestKey;

  const previewLabels = {
    photoLabel: c.photoLabel,
    videoLabel: c.videoLabel,
    voiceLabel: c.voiceLabel,
    locationLabel: c.locationLabel,
    noPreview: c.noPreviewMessage,
  };

  // Support optional ?clientId=... deep link on first mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const paramClientId = params.get("clientId");
    if (paramClientId) {
      Promise.resolve().then(() => {
        setSelectedClient({
          id: paramClientId,
          full_name: params.get("clientName") || "Client",
          email: params.get("clientEmail") || "",
          phone: null,
        });
        setMobileShowThread(true);
      });
    }
  }, []);

  useEffect(() => {
    function handleChatChanged() {
      setReloadTick((n) => n + 1);
      setThreadTick((n) => n + 1);
    }
    window.addEventListener(CHAT_CHANGE_EVENT, handleChatChanged);
    window.addEventListener(PRESENCE_CHANGE_EVENT, handleChatChanged);
    window.addEventListener(TYPING_CHANGE_EVENT, handleChatChanged);
    window.addEventListener("storage", handleChatChanged);
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setReloadTick((n) => n + 1);
        setThreadTick((n) => n + 1);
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

  // Load conversations + clients list
  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const demoClients = buildDemoClientsList();
        const demoMsgs = loadAdminDemoData(
          DEMO_CHAT_MESSAGES_KEY,
          initialDemoChatMessages,
        );
        setClients(demoClients);
        setConversations(buildDemoConversations(demoMsgs, demoClients));
        setLoadedKey(requestKey);
        setListErrorRaw(null);
      });
      return () => controller.abort();
    }

    if (!isApiConfigured()) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        setConversations([]);
        setClients([]);
        setLoadedKey(requestKey);
        setListErrorRaw(null);
      });
      return () => controller.abort();
    }

    Promise.all([
      getAdminChatConversationsApi({ signal: controller.signal }),
      getAdminClientsApi({ signal: controller.signal }).catch(() => ({
        data: [],
      })),
    ])
      .then(([convRes, clientRes]) => {
        if (controller.signal.aborted) return;
        setConversations(convRes.data ?? []);
        setClients(
          (clientRes.data ?? []).map((cl) => ({
            id: cl.id,
            full_name: cl.full_name,
            email: cl.email,
            phone: cl.phone ?? null,
            is_online: Boolean(cl.is_online),
            created_at: cl.created_at,
          })),
        );
        setLoadedKey(requestKey);
        setListErrorRaw(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setLoadedKey(requestKey);
        setListErrorRaw(err);
      });

    return () => controller.abort();
  }, [isDemoMode, requestKey, reloadTick]);

  // Load selected client thread (and mark client messages as seen by admin!)
  const selectedClientId = selectedClient?.id ?? "";

  useEffect(() => {
    if (!selectedClientId) return;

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
        const updated = all.map((m) => {
          if (
            m.client_user_id === selectedClientId &&
            m.sender_role === "client" &&
            !m.is_read_by_admin
          ) {
            changed = true;
            return {
              ...m,
              is_read_by_admin: true,
              delivered_at: m.delivered_at ?? nowIso,
              seen_at: m.seen_at ?? nowIso,
            };
          }
          return m;
        });

        if (changed) {
          saveAdminDemoData(DEMO_CHAT_MESSAGES_KEY, updated);
          setConversations((prev) =>
            prev.map((conv) =>
              conv.client_user_id === selectedClientId
                ? { ...conv, unread_count: 0 }
                : conv,
            ),
          );
          window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
        }

        const thread = updated
          .filter((m) => m.client_user_id === selectedClientId)
          .sort(
            (a, b) =>
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime(),
          );
        setThreadMessages(thread);
        setClientTyping(getDemoIsTyping(selectedClientId, "client"));
        setSelectedClient((prev) =>
          prev && prev.id === selectedClientId
            ? { ...prev, is_online: getDemoClientIsOnline(selectedClientId) }
            : prev,
        );
        setLoadingThread(false);
        setThreadErrorRaw(null);
      });
      return () => controller.abort();
    }

    if (!isApiConfigured()) return;

    getAdminClientChatThreadApi(selectedClientId, {
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setThreadMessages(res.data?.messages ?? []);
        setClientTyping(Boolean(res.data?.clientTyping));
        if (res.data?.client) {
          setSelectedClient({
            id: res.data.client.id,
            full_name: res.data.client.full_name,
            email: res.data.client.email,
            phone: res.data.client.phone ?? null,
            is_online: Boolean(res.data.client.is_online),
          });
        }
        setConversations((prev) => {
          const target = prev.find(
            (conv) => conv.client_user_id === selectedClientId,
          );
          if (target && target.unread_count > 0) {
            window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
          }
          return prev.map((conv) =>
            conv.client_user_id === selectedClientId
              ? { ...conv, unread_count: 0 }
              : conv,
          );
        });
        setThreadErrorRaw(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setThreadErrorRaw(err);
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setLoadingThread(false);
      });

    return () => controller.abort();
  }, [selectedClientId, isDemoMode, threadTick]);

  useEffect(() => {
    if (!selectedClientId) return;
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedClientId, threadMessages.length, clientTyping]);

  const unreadByClientId = useMemo(() => {
    const map = new Map<string, number>();
    for (const conv of conversations) {
      map.set(conv.client_user_id, conv.unread_count ?? 0);
    }
    return map;
  }, [conversations]);

  const totalUnreadChat = useMemo(
    () => conversations.reduce((sum, conv) => sum + (conv.unread_count ?? 0), 0),
    [conversations],
  );

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((conv) => {
      const lastMsgText =
        conv.messages.length > 0
          ? conv.messages[conv.messages.length - 1].message
          : "";
      return (
        conv.client.full_name.toLowerCase().includes(q) ||
        conv.client.email.toLowerCase().includes(q) ||
        (conv.client.phone ?? "").toLowerCase().includes(q) ||
        lastMsgText.toLowerCase().includes(q)
      );
    });
  }, [conversations, searchQuery]);

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(
      (cl) =>
        cl.full_name.toLowerCase().includes(q) ||
        cl.email.toLowerCase().includes(q) ||
        (cl.phone ?? "").toLowerCase().includes(q),
    );
  }, [clients, searchQuery]);

  function handleSelectClient(client: AdminChatClientSummary) {
    setSelectedClient(client);
    setMobileShowThread(true);
    setSendErrorRaw(null);
    setThreadErrorRaw(null);
    const existingConv = conversations.find(
      (conv) => conv.client_user_id === client.id,
    );
    if (existingConv && existingConv.messages.length > 0) {
      setThreadMessages(existingConv.messages);
      setClientTyping(Boolean(existingConv.client_typing));
    } else {
      setThreadMessages([]);
      setClientTyping(false);
      setLoadingThread(true);
    }
    if (existingConv && existingConv.unread_count > 0) {
      setConversations((prev) =>
        prev.map((conv) =>
          conv.client_user_id === client.id
            ? { ...conv, unread_count: 0 }
            : conv,
        ),
      );
    }
    setThreadTick((n) => n + 1);
  }

  function handleTypingChange(isTyping: boolean) {
    if (!selectedClient) return;
    if (isDemoMode) {
      setDemoTyping(selectedClient.id, "admin", isTyping);
      return;
    }
    if (!isApiConfigured()) return;
    void sendChatTypingApi({
      isTyping,
      clientUserId: selectedClient.id,
    }).catch(() => {
      // Ignore transient typing indicator errors
    });
  }

  async function handleSendRichReply(payload: ApiRichChatPayload) {
    if (!selectedClient || sending) return;

    setSendErrorRaw(null);
    setSending(true);

    if (isDemoMode) {
      const existingAll = loadAdminDemoData(
        DEMO_CHAT_MESSAGES_KEY,
        initialDemoChatMessages,
      );
      const hadPrior = existingAll.some(
        (m) => m.client_user_id === selectedClient.id,
      );
      const nowIso = new Date().toISOString();
      const nextMsg = buildDemoAdminReplyMessage({
        clientId: selectedClient.id,
        adminId: user.id,
        adminName: user.full_name || c.dealerLabel,
        payload,
        language,
      });
      const nextAll = [
        ...existingAll.map((m) =>
          m.client_user_id === selectedClient.id && m.sender_role === "client"
            ? {
                ...m,
                is_read_by_admin: true,
                delivered_at: m.delivered_at ?? nowIso,
                seen_at: m.seen_at ?? nowIso,
              }
            : m,
        ),
        nextMsg,
      ];
      saveAdminDemoData(DEMO_CHAT_MESSAGES_KEY, nextAll);

      const preview = getChatMessagePreviewText(nextMsg, previewLabels);
      const existingClientNotifs = loadAdminDemoData(
        DEMO_ADMIN_CLIENT_NOTIFS_KEY,
        initialDemoClientNotifications,
      );
      saveAdminDemoData(DEMO_ADMIN_CLIENT_NOTIFS_KEY, [
        buildDemoClientNotifFromAdmin({
          clientId: selectedClient.id,
          preview,
          isNewThread: !hadPrior,
        }),
        ...existingClientNotifs,
      ]);

      setThreadMessages((prev) => [...prev, nextMsg]);
      setSending(false);
      setConversations(buildDemoConversations(nextAll, clients));
      window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
      window.dispatchEvent(new Event(NOTIFS_CHANGE_EVENT));
      return;
    }

    try {
      const res = await replyToClientChatApi(selectedClient.id, payload);
      const newMsg = res.data;
      setThreadMessages((prev) => [...prev, newMsg]);
      setConversations((prev) => {
        const existing = prev.find(
          (conv) => conv.client_user_id === selectedClient.id,
        );
        const updatedConv: ApiChatConversation = existing
          ? {
              ...existing,
              last_message_at: newMsg.created_at,
              unread_count: 0,
              awaiting_reply: false,
              messages: [...existing.messages, newMsg],
            }
          : {
              client_user_id: selectedClient.id,
              client: {
                id: selectedClient.id,
                full_name: selectedClient.full_name,
                email: selectedClient.email,
                phone: selectedClient.phone,
                is_online: selectedClient.is_online,
              },
              last_message_at: newMsg.created_at,
              unread_count: 0,
              awaiting_reply: false,
              messages: [newMsg],
            };
        const rest = prev.filter(
          (conv) => conv.client_user_id !== selectedClient.id,
        );
        return [updatedConv, ...rest];
      });
      window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
      window.dispatchEvent(new Event(NOTIFS_CHANGE_EVENT));
    } catch (err: unknown) {
      setSendErrorRaw(err);
      throw err;
    } finally {
      setSending(false);
    }
  }

  const listErrorText = listErrorRaw
    ? getFriendlyErrorMessage(listErrorRaw, language, "loadChat")
    : null;
  const threadErrorText = threadErrorRaw
    ? getFriendlyErrorMessage(threadErrorRaw, language, "loadChat")
    : null;
  const sendErrorText = sendErrorRaw
    ? getFriendlyErrorMessage(sendErrorRaw, language, "sendChat")
    : null;
  const activeThreadError = sendErrorText ?? threadErrorText;

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <AdminNavbar unreadChatCount={totalUnreadChat} />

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

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {c.adminPageEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {c.adminPageTitle}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-300 sm:text-base">
                {c.adminPageSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <AdminOnlineToggle compact />
              {totalUnreadChat > 0 && (
                <span className="rounded-xl border border-red-400/40 bg-red-500/20 px-4 py-2 text-xs font-black text-red-100 tabular-nums">
                  {totalUnreadChat} {c.unreadBadgeLabel}
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setReloadTick((n) => n + 1);
                  setThreadTick((n) => n + 1);
                }}
                className="cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
              >
                {t.common.refresh}
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-[350px_1fr]">
            {/* Left Pane: Conversations + All Clients */}
            <aside
              aria-label={c.conversationsHeading}
              className={`flex max-h-[76vh] min-h-[500px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111319]/90 backdrop-blur-xl ${
                mobileShowThread ? "hidden lg:flex" : "flex"
              }`}
            >
              {/* Tabs */}
              <div className="grid grid-cols-2 gap-1.5 border-b border-white/10 p-3">
                <button
                  type="button"
                  onClick={() => setLeftTab("conversations")}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition ${
                    leftTab === "conversations"
                      ? "bg-[#E22227]/25 text-white ring-1 ring-[#E22227]/60"
                      : "bg-white/[0.04] text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{c.adminTabConversations}</span>
                  <span className="rounded-md bg-black/40 px-1.5 py-0.5 text-[10px] tabular-nums">
                    {conversations.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setLeftTab("clients")}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition ${
                    leftTab === "clients"
                      ? "bg-[#E22227]/25 text-white ring-1 ring-[#E22227]/60"
                      : "bg-white/[0.04] text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{c.adminTabAllClients}</span>
                  <span className="rounded-md bg-black/40 px-1.5 py-0.5 text-[10px] tabular-nums">
                    {clients.length}
                  </span>
                </button>
              </div>

              {/* Search */}
              <div className="border-b border-white/10 p-3">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={c.adminSearchClientsPlaceholder}
                  aria-label={c.adminSearchClientsPlaceholder}
                  className="min-h-[40px] w-full rounded-xl border border-white/15 bg-[#161922] px-3.5 py-2 text-xs text-white placeholder-gray-400 focus:border-[#E22227] focus:outline-none"
                />
              </div>

              {/* List */}
              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {loadingList ? (
                  <div className="space-y-2.5">
                    <div className="h-18 animate-pulse rounded-xl bg-white/[0.06]" />
                    <div className="h-18 animate-pulse rounded-xl bg-white/[0.06]" />
                    <div className="h-18 animate-pulse rounded-xl bg-white/[0.06]" />
                  </div>
                ) : listErrorText ? (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-400/35 bg-red-500/15 p-3.5 text-xs text-red-100"
                  >
                    <p>{listErrorText}</p>
                    <button
                      type="button"
                      onClick={() => setReloadTick((n) => n + 1)}
                      className="mt-2.5 cursor-pointer rounded-lg border border-red-300/40 bg-red-500/20 px-3 py-1.5 text-[11px] font-black uppercase text-white"
                    >
                      {t.common.retry}
                    </button>
                  </div>
                ) : leftTab === "conversations" ? (
                  filteredConversations.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-8 text-center">
                      <p className="text-xs leading-5 text-gray-300">
                        {conversations.length === 0
                          ? c.adminEmpty
                          : c.adminNoClientsMatch}
                      </p>
                      {conversations.length === 0 && clients.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setLeftTab("clients")}
                          className="mt-3 cursor-pointer rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2 text-xs font-bold text-red-100 transition hover:bg-red-500/30"
                        >
                          {c.adminPickClientTitle} →
                        </button>
                      )}
                    </div>
                  ) : (
                    filteredConversations.map((conv) => {
                      const active = selectedClient?.id === conv.client_user_id;
                      const lastMsg =
                        conv.messages.length > 0
                          ? conv.messages[conv.messages.length - 1]
                          : null;
                      return (
                        <button
                          key={conv.client_user_id}
                          type="button"
                          onClick={() =>
                            handleSelectClient({
                              id: conv.client_user_id,
                              full_name: conv.client.full_name,
                              email: conv.client.email,
                              phone: conv.client.phone ?? null,
                              is_online: Boolean(conv.client.is_online),
                            })
                          }
                          className={`w-full cursor-pointer rounded-xl border p-3.5 text-left transition ${
                            active
                              ? "border-[#E22227]/70 bg-[#E22227]/15"
                              : conv.unread_count > 0
                                ? "border-red-400/40 bg-red-500/10 hover:bg-red-500/15"
                                : "border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.08]"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <p className="truncate text-sm font-black text-white">
                                  {conv.client.full_name}
                                </p>
                                <OnlineStatusBadge
                                  online={Boolean(conv.client.is_online)}
                                  compact
                                />
                              </div>
                              {conv.client.email && (
                                <p className="mt-0.5 truncate text-[11px] text-gray-400">
                                  {conv.client.email}
                                </p>
                              )}
                            </div>

                            <div className="flex shrink-0 flex-col items-end gap-1">
                              <span className="text-[10px] text-gray-400 tabular-nums">
                                {formatChatLocalTime(conv.last_message_at)}
                              </span>
                              {conv.unread_count > 0 && (
                                <span className="inline-flex min-w-5 items-center justify-center rounded-md bg-[#E22227] px-1.5 py-0.5 text-[10px] font-black leading-none text-white tabular-nums">
                                  {conv.unread_count > 99
                                    ? "99+"
                                    : conv.unread_count}
                                </span>
                              )}
                            </div>
                          </div>

                          <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-200">
                            {conv.client_typing ? (
                              <span className="font-semibold text-emerald-300">
                                {c.typingIndicator}
                              </span>
                            ) : (
                              getChatMessagePreviewText(lastMsg, previewLabels)
                            )}
                          </p>

                          <div className="mt-2 flex items-center justify-between gap-2 text-[10px]">
                            <span className="font-semibold text-gray-400 tabular-nums">
                              {conv.messages.length} {c.messagesCountLabel}
                            </span>
                            <span
                              className={`rounded-md border px-2 py-0.5 font-bold ${
                                conv.awaiting_reply
                                  ? "border-amber-400/35 bg-amber-500/15 text-amber-200"
                                  : "border-emerald-400/30 bg-emerald-500/15 text-emerald-200"
                              }`}
                            >
                              {conv.awaiting_reply
                                ? c.adminAwaitingReplyBadge
                                : c.adminRepliedBadge}
                            </span>
                          </div>
                        </button>
                      );
                    })
                  )
                ) : filteredClients.length === 0 ? (
                  <p className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-8 text-center text-xs text-gray-300">
                    {clients.length === 0
                      ? c.adminNoClientsYet
                      : c.adminNoClientsMatch}
                  </p>
                ) : (
                  filteredClients.map((cl) => {
                    const active = selectedClient?.id === cl.id;
                    const unread = unreadByClientId.get(cl.id) ?? 0;
                    return (
                      <button
                        key={cl.id}
                        type="button"
                        onClick={() => handleSelectClient(cl)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition ${
                          active
                            ? "border-[#E22227]/70 bg-[#E22227]/15"
                            : "border-white/10 bg-white/[0.04] hover:border-red-400/40 hover:bg-red-500/10"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-sm font-bold text-white">
                              {cl.full_name}
                            </p>
                            <OnlineStatusBadge
                              online={Boolean(cl.is_online)}
                              compact
                            />
                          </div>
                          <p className="mt-0.5 truncate text-[11px] text-gray-400">
                            {[cl.email, cl.phone]
                              .filter((v) => Boolean(v && v !== "—"))
                              .join(" · ")}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          {unread > 0 && (
                            <span className="inline-flex min-w-5 items-center justify-center rounded-md bg-[#E22227] px-1.5 py-0.5 text-[10px] font-black leading-none text-white tabular-nums">
                              {unread > 99 ? "99+" : unread}
                            </span>
                          )}
                          <span className="text-[11px] font-black text-red-300">
                            {c.adminOpenChatBtn} →
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </aside>

            {/* Right Pane: Full Thread + Rich Reply Composer */}
            <div
              className={`flex max-h-[76vh] min-h-[500px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111319]/90 shadow-[0_24px_70px_rgba(0,0,0,0.5)] backdrop-blur-xl ${
                mobileShowThread ? "flex" : "hidden lg:flex"
              }`}
            >
              {!selectedClient ? (
                <div className="m-auto max-w-md p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-red-400/35 bg-red-500/15 text-[#E22227]">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6"
                    >
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
                    </svg>
                  </div>
                  <h2 className="font-heading mt-4 text-xl font-black text-white">
                    {c.adminPageTitle}
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-gray-300">
                    {c.adminSelectConversationPrompt}
                  </p>
                </div>
              ) : (
                <>
                  {/* Thread Header */}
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
                            {selectedClient.full_name}
                          </h2>
                          <OnlineStatusBadge
                            online={Boolean(selectedClient.is_online)}
                            compact
                          />
                        </div>
                        <p className="mt-0.5 truncate text-xs text-gray-300">
                          {clientTyping ? (
                            <span className="font-semibold text-emerald-300">
                              {c.typingIndicator}
                            </span>
                          ) : (
                            [selectedClient.email, selectedClient.phone]
                              .filter((v) => Boolean(v && v !== "—"))
                              .join(" · ")
                          )}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/admin/clients/${encodeURIComponent(selectedClient.id)}`}
                      className="shrink-0 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                    >
                      {c.adminViewClientProfile} →
                    </Link>
                  </header>

                  {/* Messages */}
                  <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-5">
                    {loadingThread ? (
                      <div className="space-y-3">
                        <div className="h-16 w-3/4 animate-pulse rounded-2xl bg-white/[0.06]" />
                        <div className="ml-auto h-16 w-3/4 animate-pulse rounded-2xl bg-white/[0.06]" />
                      </div>
                    ) : threadMessages.length === 0 ? (
                      <div className="my-auto rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-8 text-center">
                        <p className="text-sm leading-6 text-gray-300">
                          {c.adminEmptyThreadForClient}
                        </p>
                      </div>
                    ) : (
                      threadMessages.map((msg) => {
                        const isAdminSender = msg.sender_role === "admin";
                        const senderHeading = isAdminSender
                          ? c.youLabel
                          : selectedClient.full_name ||
                            msg.sender_name ||
                            "Client";
                        return (
                          <ChatMessageBubble
                            key={msg.id}
                            message={msg}
                            isOwn={isAdminSender}
                            senderLabel={senderHeading}
                          />
                        );
                      })
                    )}

                    {clientTyping && (
                      <div className="flex justify-start">
                        <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-sm border border-emerald-400/25 bg-emerald-500/10 px-3.5 py-2 text-xs font-semibold text-emerald-200">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                          <span>
                            {selectedClient.full_name} · {c.typingIndicator}
                          </span>
                        </div>
                      </div>
                    )}

                    {activeThreadError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-2.5 text-xs text-red-100"
                      >
                        {activeThreadError}
                      </p>
                    )}

                    <div ref={listEndRef} />
                  </div>

                  {/* Rich Reply Composer */}
                  <div className="border-t border-white/10 bg-black/45 p-4">
                    <ChatRichComposer
                      onSendMessage={handleSendRichReply}
                      onTypingChange={handleTypingChange}
                      placeholder={c.adminReplyPlaceholder}
                      sendLabel={c.adminReplyBtn}
                      sendingLabel={c.adminSendingReplyBtn}
                      sending={sending}
                      isDemo={isDemoMode}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function AdminChatPage() {
  return (
    <AdminAuthGuard>
      <AdminChatContent />
    </AdminAuthGuard>
  );
}
