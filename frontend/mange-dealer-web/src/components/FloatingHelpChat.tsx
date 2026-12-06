"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  DEMO_ADMIN_CLIENTS_KEY,
  DEMO_ADMIN_CLIENT_NOTIFS_KEY,
  DEMO_ADMIN_NOTIFS_KEY,
  DEMO_CHAT_MESSAGES_KEY,
  initialDemoAdminClients,
  initialDemoAdminNotifications,
  initialDemoChatMessages,
  initialDemoClientNotifications,
  loadAdminDemoData,
  saveAdminDemoData,
} from "../data/adminDemo";
import {
  getAdminClientChatThreadApi,
  getAdminClientsApi,
  getClientChatMessagesApi,
  isApiConfigured,
  replyToClientChatApi,
  sendClientChatMessageApi,
  type ApiChatMessage,
  type ApiNotification,
} from "../lib/api";
import { DEMO_PREVIEW_USER, useAuthSession } from "../lib/auth";
import { getFriendlyErrorMessage } from "../lib/friendlyError";
import { useTranslations, type Language } from "../lib/i18n";
import { useExtraTranslations } from "../lib/i18nExtra";

export const CHAT_CHANGE_EVENT = "mengistu:chat-changed";
export const OPEN_CHAT_EVENT = "mengistu:open-chat";
const CHAT_BUTTON_MOVED_EVENT = "mengistu:chat-button-moved";
const NOTIFS_CHANGE_EVENT = "mengistu:notifications-changed";
const CHAT_BUTTON_POS_STORAGE_KEY = "mengistuChatButtonPos:device";
const CHAT_BUTTON_VIEWPORT_MARGIN = 8;
const CHAT_BUTTON_DEFAULT_SIZE = 52;
const DRAG_MOVE_THRESHOLD_PX = 8;
const TAP_MAX_DURATION_MS = 300;

type SavedChatButtonFractions = {
  fx: number;
  fy: number;
};

function clampNumber(value: number, min: number, max: number): number {
  if (max <= min) return min;
  return Math.min(Math.max(value, min), max);
}

function readSavedChatButtonFractions(): SavedChatButtonFractions | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CHAT_BUTTON_POS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedChatButtonFractions>;
    if (
      typeof parsed.fx === "number" &&
      Number.isFinite(parsed.fx) &&
      typeof parsed.fy === "number" &&
      Number.isFinite(parsed.fy)
    ) {
      return {
        fx: clampNumber(parsed.fx, 0, 1),
        fy: clampNumber(parsed.fy, 0, 1),
      };
    }
  } catch {
    return null;
  }
  return null;
}

function saveChatButtonFractions(fractions: SavedChatButtonFractions): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      CHAT_BUTTON_POS_STORAGE_KEY,
      JSON.stringify({
        fx: clampNumber(fractions.fx, 0, 1),
        fy: clampNumber(fractions.fy, 0, 1),
      }),
    );
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

function fractionsToPixels(
  fractions: SavedChatButtonFractions,
  btnWidth: number,
  btnHeight: number,
): { left: number; top: number } {
  const minLeft = CHAT_BUTTON_VIEWPORT_MARGIN;
  const maxLeft = Math.max(
    minLeft,
    window.innerWidth - btnWidth - CHAT_BUTTON_VIEWPORT_MARGIN,
  );
  const minTop = CHAT_BUTTON_VIEWPORT_MARGIN;
  const maxTop = Math.max(
    minTop,
    window.innerHeight - btnHeight - CHAT_BUTTON_VIEWPORT_MARGIN,
  );
  return {
    left: minLeft + clampNumber(fractions.fx, 0, 1) * (maxLeft - minLeft),
    top: minTop + clampNumber(fractions.fy, 0, 1) * (maxTop - minTop),
  };
}

function pixelsToFractions(
  left: number,
  top: number,
  btnWidth: number,
  btnHeight: number,
): SavedChatButtonFractions {
  const minLeft = CHAT_BUTTON_VIEWPORT_MARGIN;
  const maxLeft = Math.max(
    minLeft,
    window.innerWidth - btnWidth - CHAT_BUTTON_VIEWPORT_MARGIN,
  );
  const minTop = CHAT_BUTTON_VIEWPORT_MARGIN;
  const maxTop = Math.max(
    minTop,
    window.innerHeight - btnHeight - CHAT_BUTTON_VIEWPORT_MARGIN,
  );
  const spanX = maxLeft - minLeft;
  const spanY = maxTop - minTop;
  return {
    fx: spanX > 0 ? clampNumber((left - minLeft) / spanX, 0, 1) : 1,
    fy: spanY > 0 ? clampNumber((top - minTop) / spanY, 0, 1) : 1,
  };
}

export type OpenChatEventDetail = {
  clientId?: string;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string | null;
};

type AdminChatTargetClient = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  created_at?: string;
};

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

function buildDemoClientNotifFromAdmin(input: {
  clientId: string;
  message: string;
  isNewThread: boolean;
}): ApiNotification {
  const nowMs = Date.now();
  const snippet =
    input.message.length > 140
      ? `${input.message.slice(0, 137)}...`
      : input.message;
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
    action_href: "/dashboard?openChat=1",
    is_read: false,
    read_at: null,
    created_at: new Date(nowMs).toISOString(),
  };
}

function buildDemoClientsList(): AdminChatTargetClient[] {
  const stored = loadAdminDemoData(
    DEMO_ADMIN_CLIENTS_KEY,
    initialDemoAdminClients,
  );
  const byId = new Map<string, AdminChatTargetClient>();
  for (const item of stored) {
    byId.set(item.id, {
      id: item.id,
      full_name: item.full_name,
      email: item.email,
      phone: item.phone,
      created_at: item.created_at,
    });
  }
  if (!byId.has(DEMO_PREVIEW_USER.id)) {
    byId.set(DEMO_PREVIEW_USER.id, {
      id: DEMO_PREVIEW_USER.id,
      full_name: DEMO_PREVIEW_USER.full_name,
      email: DEMO_PREVIEW_USER.email,
      phone: DEMO_PREVIEW_USER.phone ?? null,
      created_at: DEMO_PREVIEW_USER.created_at,
    });
  }
  return Array.from(byId.values()).sort((a, b) => {
    const tA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const tB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return tB - tA;
  });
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

  // Admin mode: client directory & chosen thread
  const [adminClients, setAdminClients] = useState<AdminChatTargetClient[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [clientSearch, setClientSearch] = useState("");
  const [selectedClient, setSelectedClient] =
    useState<AdminChatTargetClient | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [buttonPos, setButtonPos] = useState<{ left: number; top: number } | null>(
    null,
  );
  const [isDraggingButton, setIsDraggingButton] = useState(false);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    startTime: number;
    originLeft: number;
    originTop: number;
    btnWidth: number;
    btnHeight: number;
    didDrag: boolean;
    lastLeft: number;
    lastTop: number;
  } | null>(null);
  const suppressNextClickRef = useRef(false);

  // Restore saved floating button position from localStorage and clamp on viewport resize
  useEffect(() => {
    let rafId = 0;

    function syncSavedPosition() {
      cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        const saved = readSavedChatButtonFractions();
        if (!saved) return;
        const rect = buttonRef.current?.getBoundingClientRect();
        const btnWidth =
          rect && rect.width > 0 ? rect.width : CHAT_BUTTON_DEFAULT_SIZE;
        const btnHeight =
          rect && rect.height > 0 ? rect.height : CHAT_BUTTON_DEFAULT_SIZE;
        setButtonPos(fractionsToPixels(saved, btnWidth, btnHeight));
        window.dispatchEvent(new Event(CHAT_BUTTON_MOVED_EVENT));
      });
    }

    syncSavedPosition();
    window.addEventListener("resize", syncSavedPosition, { passive: true });
    window.addEventListener("storage", syncSavedPosition);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncSavedPosition);
      window.removeEventListener("storage", syncSavedPosition);
    };
  }, []);

  function handleButtonPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 && event.pointerType === "mouse") {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: Date.now(),
      originLeft: rect.left,
      originTop: rect.top,
      btnWidth: rect.width || CHAT_BUTTON_DEFAULT_SIZE,
      btnHeight: rect.height || CHAT_BUTTON_DEFAULT_SIZE,
      didDrag: false,
      lastLeft: rect.left,
      lastTop: rect.top,
    };
  }

  function handleButtonPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    const distance = Math.hypot(dx, dy);

    if (!state.didDrag && distance >= DRAG_MOVE_THRESHOLD_PX) {
      state.didDrag = true;
      setIsDraggingButton(true);
    }

    if (!state.didDrag) return;

    const maxLeft = Math.max(
      CHAT_BUTTON_VIEWPORT_MARGIN,
      window.innerWidth - state.btnWidth - CHAT_BUTTON_VIEWPORT_MARGIN,
    );
    const maxTop = Math.max(
      CHAT_BUTTON_VIEWPORT_MARGIN,
      window.innerHeight - state.btnHeight - CHAT_BUTTON_VIEWPORT_MARGIN,
    );
    const nextLeft = clampNumber(
      state.originLeft + dx,
      CHAT_BUTTON_VIEWPORT_MARGIN,
      maxLeft,
    );
    const nextTop = clampNumber(
      state.originTop + dy,
      CHAT_BUTTON_VIEWPORT_MARGIN,
      maxTop,
    );
    state.lastLeft = nextLeft;
    state.lastTop = nextTop;
    setButtonPos({ left: nextLeft, top: nextTop });
    window.dispatchEvent(new Event(CHAT_BUTTON_MOVED_EVENT));
  }

  function finishButtonDrag(
    event: ReactPointerEvent<HTMLButtonElement>,
    cancelled: boolean,
  ) {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const elapsed = Date.now() - state.startTime;
    const movedDistance = Math.hypot(
      event.clientX - state.startX,
      event.clientY - state.startY,
    );

    if (state.didDrag) {
      saveChatButtonFractions(
        pixelsToFractions(
          state.lastLeft,
          state.lastTop,
          state.btnWidth,
          state.btnHeight,
        ),
      );
      window.dispatchEvent(new Event(CHAT_BUTTON_MOVED_EVENT));
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 80);
    } else if (
      cancelled ||
      elapsed >= TAP_MAX_DURATION_MS ||
      movedDistance >= DRAG_MOVE_THRESHOLD_PX
    ) {
      suppressNextClickRef.current = true;
      window.setTimeout(() => {
        suppressNextClickRef.current = false;
      }, 80);
    }

    dragStateRef.current = null;
    setIsDraggingButton(false);
  }

  function handleButtonClick() {
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    setOpen((prev) => !prev);
  }

  const userId = session.user?.id ?? "";
  const userName = session.user?.full_name ?? "Client";
  const userRole = session.user?.role ?? "client";
  const isAdmin = userRole === "admin";
  const isAuthenticated = session.status === "authenticated" && Boolean(userId);
  const isDemoMode = session.isDemoMode;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("openChat") === "1") {
      Promise.resolve().then(() => setOpen(true));
    }
  }, [pathname]);

  useEffect(() => {
    function onOpenChatEvent(event: Event) {
      const detail = (event as CustomEvent<OpenChatEventDetail | undefined>)
        .detail;
      setValidationError(null);
      setSendErrorRaw(null);
      setLoadErrorRaw(null);
      setOpen(true);

      if (detail?.clientId) {
        setSelectedClient({
          id: detail.clientId,
          full_name: detail.clientName || "Client",
          email: detail.clientEmail || "",
          phone: detail.clientPhone ?? null,
        });
        setMessages([]);
        setRefreshTick((n) => n + 1);
      }
    }

    window.addEventListener(OPEN_CHAT_EVENT, onOpenChatEvent);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, onOpenChatEvent);
  }, []);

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

  // Load all clients when admin opens the floating chat panel without a chosen client
  useEffect(() => {
    if (!open || !isAuthenticated || !isAdmin || selectedClient) {
      return;
    }

    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        setAdminClients(buildDemoClientsList());
        setLoadingClients(false);
        setLoadErrorRaw(null);
      });
      return () => controller.abort();
    }

    if (!isApiConfigured()) {
      return;
    }

    Promise.resolve().then(() => {
      if (controller.signal.aborted) return;
      setLoadingClients((prev) => (adminClients.length === 0 ? true : prev));
    });

    getAdminClientsApi({ signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setAdminClients(
          (res.data ?? []).map((client) => ({
            id: client.id,
            full_name: client.full_name,
            email: client.email,
            phone: client.phone ?? null,
            created_at: client.created_at,
          })),
        );
        setLoadErrorRaw(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setLoadErrorRaw(err);
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        setLoadingClients(false);
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isAuthenticated, isAdmin, selectedClient, isDemoMode, refreshTick]);

  // Load messages for client OR for admin's selectedClient
  const activeThreadClientId = isAdmin ? (selectedClient?.id ?? "") : userId;

  useEffect(() => {
    if (!open || !isAuthenticated || !activeThreadClientId) {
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
        const thread = all
          .filter((item) => item.client_user_id === activeThreadClientId)
          .sort(
            (a, b) =>
              new Date(a.created_at).getTime() -
              new Date(b.created_at).getTime(),
          );
        setMessages(thread);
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

    if (isAdmin) {
      getAdminClientChatThreadApi(activeThreadClientId, {
        signal: controller.signal,
      })
        .then((res) => {
          if (controller.signal.aborted) return;
          setMessages(res.data?.messages ?? []);
          if (res.data?.client) {
            setSelectedClient({
              id: res.data.client.id,
              full_name: res.data.client.full_name,
              email: res.data.client.email,
              phone: res.data.client.phone ?? null,
            });
          }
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
    } else {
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
    }

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isAuthenticated, isAdmin, isDemoMode, activeThreadClientId, refreshTick]);

  useEffect(() => {
    if (!open || (isAdmin && !selectedClient)) return;
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [open, isAdmin, selectedClient, messages.length]);

  const filteredAdminClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    if (!q) return adminClients;
    return adminClients.filter(
      (client) =>
        client.full_name.toLowerCase().includes(q) ||
        client.email.toLowerCase().includes(q) ||
        (client.phone ?? "").toLowerCase().includes(q),
    );
  }, [adminClients, clientSearch]);

  const latestMessage =
    messages.length > 0 ? messages[messages.length - 1] : null;
  const showWaitingBanner =
    !isAdmin && latestMessage?.sender_role === "client";

  const loadErrorText = loadErrorRaw
    ? getFriendlyErrorMessage(loadErrorRaw, language, "loadChat")
    : null;
  const sendErrorText = sendErrorRaw
    ? getFriendlyErrorMessage(sendErrorRaw, language, "sendChat")
    : null;
  const displayError = validationError ?? sendErrorText ?? loadErrorText;

  const nextTarget = encodeURIComponent(pathname || "/");

  function handleSelectAdminClient(client: AdminChatTargetClient) {
    setSelectedClient(client);
    setMessages([]);
    setValidationError(null);
    setSendErrorRaw(null);
    setLoadErrorRaw(null);
    setRefreshTick((n) => n + 1);
  }

  function handleBackToClients() {
    setSelectedClient(null);
    setMessages([]);
    setValidationError(null);
    setSendErrorRaw(null);
    setLoadErrorRaw(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isAuthenticated || sending) return;
    if (isAdmin && !selectedClient) return;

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
      if (isAdmin && selectedClient) {
        const existingAll = loadAdminDemoData(
          DEMO_CHAT_MESSAGES_KEY,
          initialDemoChatMessages,
        );
        const hadPrior = existingAll.some(
          (m) => m.client_user_id === selectedClient.id,
        );
        const nextMsg = buildDemoChatMessage({
          clientUserId: selectedClient.id,
          senderUserId: userId,
          senderRole: "admin",
          senderName: userName || c.dealerLabel,
          message: trimmed,
          language,
        });
        saveAdminDemoData(DEMO_CHAT_MESSAGES_KEY, [
          ...existingAll.map((m) =>
            m.client_user_id === selectedClient.id
              ? { ...m, is_read_by_admin: true }
              : m,
          ),
          nextMsg,
        ]);

        const existingClientNotifs = loadAdminDemoData(
          DEMO_ADMIN_CLIENT_NOTIFS_KEY,
          initialDemoClientNotifications,
        );
        const clientNotif = buildDemoClientNotifFromAdmin({
          clientId: selectedClient.id,
          message: trimmed,
          isNewThread: !hadPrior,
        });
        saveAdminDemoData(DEMO_ADMIN_CLIENT_NOTIFS_KEY, [
          clientNotif,
          ...existingClientNotifs,
        ]);

        setMessages((prev) => [...prev, nextMsg]);
        setDraft("");
        setSending(false);
        window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
        window.dispatchEvent(new Event(NOTIFS_CHANGE_EVENT));
        return;
      }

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
      if (isAdmin && selectedClient) {
        const res = await replyToClientChatApi(selectedClient.id, {
          message: trimmed,
        });
        setMessages((prev) => [...prev, res.data]);
        setDraft("");
        window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
        window.dispatchEvent(new Event(NOTIFS_CHANGE_EVENT));
      } else {
        const res = await sendClientChatMessageApi({
          message: trimmed,
          language,
        });
        setMessages((prev) => [...prev, res.data]);
        setDraft("");
        window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
      }
    } catch (err: unknown) {
      setSendErrorRaw(err);
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label={c.panelTitle}
          data-testid="floating-help-chat-panel"
          className="pointer-events-auto fixed right-4 bottom-20 z-[59] flex max-h-[75dvh] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0e1015] text-white shadow-[0_20px_55px_rgba(0,0,0,0.8)] sm:right-6 sm:bottom-22"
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
                {isAdmin && selectedClient
                  ? selectedClient.full_name
                  : isAdmin
                    ? c.adminPickClientTitle
                    : c.panelSubtitle}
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

          {isAuthenticated && isAdmin && (
            <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#E22227]/10 px-4 py-2 text-xs">
              {selectedClient ? (
                <button
                  type="button"
                  onClick={handleBackToClients}
                  className="cursor-pointer font-bold text-red-200 underline decoration-red-400/60 underline-offset-2 hover:text-white"
                >
                  ← {c.adminBackToClientsBtn}
                </button>
              ) : (
                <Link
                  href="/admin#chat-messages"
                  onClick={() => setOpen(false)}
                  className="font-bold text-red-200 underline decoration-red-400/60 underline-offset-2 hover:text-white"
                >
                  {c.adminLinkLabel} →
                </Link>
              )}
              {selectedClient?.email && (
                <span className="truncate text-[11px] text-gray-300">
                  {selectedClient.email}
                </span>
              )}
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
          ) : isAdmin && !selectedClient ? (
            /* Admin Client Picker */
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="border-b border-white/10 p-3">
                <p className="mb-2 text-xs text-gray-300">
                  {c.adminPickClientSubtitle}
                </p>
                <input
                  type="search"
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  placeholder={c.adminSearchClientsPlaceholder}
                  aria-label={c.adminSearchClientsPlaceholder}
                  className="min-h-[38px] w-full rounded-xl border border-white/15 bg-[#161922] px-3 py-2 text-xs text-white placeholder-gray-400 focus:border-[#E22227] focus:outline-none"
                />
              </div>

              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {loadingClients ? (
                  <div className="space-y-2">
                    <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
                    <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
                    <div className="h-12 animate-pulse rounded-xl bg-white/[0.06]" />
                  </div>
                ) : loadErrorText ? (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-2 text-xs text-red-100"
                  >
                    {loadErrorText}
                  </p>
                ) : adminClients.length === 0 ? (
                  <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-4 text-center text-xs text-gray-300">
                    {c.adminNoClientsYet}
                  </p>
                ) : filteredAdminClients.length === 0 ? (
                  <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-4 text-center text-xs text-gray-300">
                    {c.adminNoClientsMatch}
                  </p>
                ) : (
                  filteredAdminClients.map((client) => (
                    <button
                      key={client.id}
                      type="button"
                      onClick={() => handleSelectAdminClient(client)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-left transition hover:border-red-400/45 hover:bg-red-500/15"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-white">
                          {client.full_name}
                        </p>
                        <p className="truncate text-[11px] text-gray-400">
                          {[client.email, client.phone]
                            .filter((v) => Boolean(v && v !== "—"))
                            .join(" · ")}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] font-black text-red-300">
                        {c.adminStartChatLabel} →
                      </span>
                    </button>
                  ))
                )}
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
                    {isAdmin ? c.adminEmptyThreadForClient : c.emptyState}
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isClientSender = msg.sender_role === "client";
                    const alignRight = isAdmin
                      ? !isClientSender
                      : isClientSender;
                    const senderHeading = isClientSender
                      ? isAdmin
                        ? selectedClient?.full_name || msg.sender_name || "Client"
                        : c.youLabel
                      : isAdmin
                        ? c.youLabel
                        : msg.sender_name || c.dealerLabel;

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          alignRight ? "items-end" : "items-start"
                        }`}
                      >
                        <div
                          className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                            alignRight
                              ? "border border-[#E22227]/45 bg-[#E22227]/20 text-white"
                              : "border border-white/10 bg-white/[0.07] text-gray-100"
                          }`}
                        >
                          <p className="mb-1 text-[10px] font-bold tracking-wide text-gray-300 uppercase">
                            {senderHeading}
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
                    placeholder={
                      isAdmin && selectedClient
                        ? c.adminReplyPlaceholder
                        : c.inputPlaceholder
                    }
                    aria-label={
                      isAdmin && selectedClient
                        ? c.adminReplyPlaceholder
                        : c.inputPlaceholder
                    }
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

      {/* Draggable Floating Chat Button (default bottom-right on every page, phone and PC) */}
      <button
        ref={buttonRef}
        type="button"
        onPointerDown={handleButtonPointerDown}
        onPointerMove={handleButtonPointerMove}
        onPointerUp={(e) => finishButtonDrag(e, false)}
        onPointerCancel={(e) => finishButtonDrag(e, true)}
        onClick={handleButtonClick}
        aria-label={open ? c.closeBtn : c.fabLabel}
        aria-expanded={open}
        data-testid="floating-help-chat-button"
        title={c.fabLabel}
        style={
          buttonPos
            ? {
                left: buttonPos.left,
                top: buttonPos.top,
                right: "auto",
                bottom: "auto",
              }
            : undefined
        }
        className={`pointer-events-auto fixed right-4 bottom-4 z-[60] flex h-12 w-12 touch-none select-none items-center justify-center rounded-full border border-[#E22227]/80 bg-[#0d0e13] text-white shadow-[0_10px_28px_rgba(0,0,0,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E22227] sm:right-6 sm:bottom-6 sm:h-13 sm:w-13 ${
          isDraggingButton
            ? "scale-105 cursor-grabbing border-[#E22227] bg-[#1a090c]"
            : "cursor-grab transition hover:scale-105 hover:border-[#E22227] hover:bg-[#1a090c]"
        }`}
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
    </>
  );
}
