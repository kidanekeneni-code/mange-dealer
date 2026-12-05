"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import AdminAuthGuard, { useAdminAuth } from "../../components/AdminAuthGuard";
import AdminNavbar from "../../components/AdminNavbar";
import {
  DEMO_ADMIN_CLIENT_NOTIFS_KEY,
  DEMO_ADMIN_CLIENTS_KEY,
  DEMO_ADMIN_MEETINGS_KEY,
  DEMO_ADMIN_NOTIFS_KEY,
  DEMO_ADMIN_NOTES_KEY,
  DEMO_ADMIN_REQUESTS_KEY,
  DEMO_ADMIN_WANTED_KEY,
  DEMO_CHAT_MESSAGES_KEY,
  initialDemoAdminClients,
  initialDemoAdminMeetings,
  initialDemoAdminNotes,
  initialDemoAdminNotifications,
  initialDemoAdminRequests,
  initialDemoChatMessages,
  initialDemoClientNotifications,
  initialDemoWantedRequests,
  loadAdminDemoData,
  saveAdminDemoData,
  type AdminClientRecord,
} from "../../data/adminDemo";
import {
  createAdminNoteApi,
  deleteAdminNoteApi,
  getAdminChatConversationsApi,
  getAdminClientsApi,
  getAdminNotesApi,
  getAdminWantedRequestsApi,
  getMeetings,
  getNotifications,
  getRequests,
  replyToClientChatApi,
  type ApiAdminClient,
  type ApiAdminNote,
  type ApiChatConversation,
  type ApiChatMessage,
  type ApiClientRequest,
  type ApiMeeting,
  type ApiNotification,
  type ApiWantedRequest,
} from "../../lib/api";
import { DEMO_PREVIEW_USER } from "../../lib/auth";
import { formatDeadlineDisplay } from "../../lib/deadlineLabel";
import { getFriendlyErrorMessage } from "../../lib/friendlyError";
import { useTranslations } from "../../lib/i18n";
import { useExtraTranslations } from "../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

type CalendarRange = "today" | "week" | "month";

type WorkJobKind = "meeting" | "viewing" | "inspection" | "deadline";

type WorkJobItem = {
  id: string;
  date: string;
  time: string;
  kind: WorkJobKind;
  clientName: string;
  listingTitle: string;
  place: string;
  href: string;
  urgent: boolean;
};

type WantedEntry = {
  id: string;
  clientName: string;
  listingTitle: string;
  message: string;
  place: string;
  createdAt: string;
  isNew: boolean;
  isUrgent: boolean;
  urgentReason: "waiting" | "meeting_today" | "deadline_soon" | null;
  href: string;
};

function getLocalDateString(daysOffset = 0): string {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysOffset);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

const CHAT_CHANGE_EVENT = "mengistu:chat-changed";

function buildDemoChatConversations(
  messages: ApiChatMessage[],
): ApiChatConversation[] {
  const clients = loadAdminDemoData(
    DEMO_ADMIN_CLIENTS_KEY,
    initialDemoAdminClients,
  );
  const clientById = new Map<
    string,
    { id: string; full_name: string; email: string; phone?: string | null }
  >();
  clientById.set(DEMO_PREVIEW_USER.id, {
    id: DEMO_PREVIEW_USER.id,
    full_name: DEMO_PREVIEW_USER.full_name,
    email: DEMO_PREVIEW_USER.email,
    phone: DEMO_PREVIEW_USER.phone ?? null,
  });
  for (const c of clients) {
    clientById.set(c.id, {
      id: c.id,
      full_name: c.full_name,
      email: c.email,
      phone: c.phone,
    });
  }

  const grouped = new Map<string, ApiChatMessage[]>();
  for (const msg of messages) {
    const existing = grouped.get(msg.client_user_id) ?? [];
    existing.push(msg);
    grouped.set(msg.client_user_id, existing);
  }

  const conversations: ApiChatConversation[] = [];
  for (const [clientId, thread] of grouped.entries()) {
    const sorted = [...thread].sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );
    const latest = sorted[sorted.length - 1];
    const firstClientMsg = sorted.find((m) => m.sender_role === "client");
    const knownClient = clientById.get(clientId);

    conversations.push({
      client_user_id: clientId,
      client: {
        id: clientId,
        full_name:
          knownClient?.full_name || firstClientMsg?.sender_name || "Client",
        email: knownClient?.email || "",
        phone: knownClient?.phone ?? null,
      },
      messages: sorted,
      last_message_at: latest?.created_at ?? "",
      awaiting_reply: latest?.sender_role === "client",
      unread_count: sorted.filter(
        (m) => m.sender_role === "client" && !m.is_read_by_admin,
      ).length,
    });
  }

  conversations.sort(
    (a, b) =>
      new Date(b.last_message_at).getTime() -
      new Date(a.last_message_at).getTime(),
  );
  return conversations;
}

function buildDemoAdminChatReply(input: {
  clientId: string;
  adminId: string;
  adminName: string;
  message: string;
  language: string;
}): { reply: ApiChatMessage; clientNotif: ApiNotification } {
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();
  return {
    reply: {
      id: `demo-chat-reply-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
      client_user_id: input.clientId,
      sender_user_id: input.adminId,
      sender_role: "admin",
      sender_name: input.adminName,
      message: input.message,
      language: input.language,
      is_read_by_admin: true,
      created_at: nowIso,
    },
    clientNotif: {
      id: `demo-cnotif-chat-${nowMs}`,
      user_id: input.clientId,
      type: "chat_reply",
      priority: "medium",
      title: "New reply from Mengistu",
      message:
        input.message.length > 140
          ? `${input.message.slice(0, 137)}...`
          : input.message,
      action_href: "/dashboard?openChat=1",
      is_read: false,
      read_at: null,
      created_at: nowIso,
    },
  };
}

function classifyMeetingKind(meetingType: string): WorkJobKind {
  const lower = meetingType.toLowerCase();
  if (lower.includes("inspect")) return "inspection";
  if (lower.includes("view")) return "viewing";
  return "meeting";
}

function isDateWithinRange(
  dateStr: string,
  range: CalendarRange,
  todayStr: string,
  weekEndStr: string,
  monthEndStr: string,
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}/.test(dateStr)) return false;
  const normalized = dateStr.slice(0, 10);
  if (range === "today") return normalized === todayStr;
  if (range === "week") return normalized >= todayStr && normalized <= weekEndStr;
  return normalized >= todayStr && normalized <= monthEndStr;
}

function buildWorkJobs(
  meetings: ApiMeeting[],
  requests: ApiClientRequest[],
  todayStr: string,
  soonDeadlineStr: string,
): WorkJobItem[] {
  const jobs: WorkJobItem[] = [];
  const linkedRequestIds = new Set<string>();

  for (const mtg of meetings) {
    if (mtg.status === "cancelled") continue;
    if (mtg.request_id) linkedRequestIds.add(mtg.request_id);

    const listing = Array.isArray(mtg.listings) ? mtg.listings[0] : mtg.listings;
    const listingTitle = listing?.title || mtg.meeting_type || "Listing";
    const schedDate = mtg.scheduled_date?.slice(0, 10) ?? "";

    if (schedDate) {
      jobs.push({
        id: `mtg-${mtg.id}`,
        date: schedDate,
        time: mtg.scheduled_time ? mtg.scheduled_time.slice(0, 5) : "",
        kind: classifyMeetingKind(mtg.meeting_type || ""),
        clientName: mtg.client_name,
        listingTitle,
        place: mtg.location || listing?.city || "—",
        href: "/admin/meetings",
        urgent: schedDate === todayStr && mtg.status === "scheduled",
      });
    }

    const deadlineDate = mtg.deal_deadline?.slice(0, 10) ?? "";
    if (deadlineDate && mtg.status === "scheduled") {
      jobs.push({
        id: `deadline-${mtg.id}`,
        date: deadlineDate,
        time: "",
        kind: "deadline",
        clientName: mtg.client_name,
        listingTitle,
        place: mtg.location || listing?.city || "—",
        href: "/admin/meetings",
        urgent: deadlineDate >= todayStr && deadlineDate <= soonDeadlineStr,
      });
    }
  }

  for (const req of requests) {
    if (req.status === "declined" || req.status === "completed") continue;
    if (linkedRequestIds.has(req.id)) continue;
    const prefDate = req.preferred_date?.slice(0, 10) ?? "";
    if (!prefDate) continue;

    const listing = Array.isArray(req.listings) ? req.listings[0] : req.listings;
    const listingTitle =
      listing?.title ||
      [req.category, req.location].filter(Boolean).join(" — ") ||
      "Listing";
    const kind: WorkJobKind =
      req.request_type === "viewing" ? "viewing" : "meeting";

    jobs.push({
      id: `req-${req.id}`,
      date: prefDate,
      time: req.preferred_time ? req.preferred_time.slice(0, 5) : "",
      kind,
      clientName: req.client_name,
      listingTitle,
      place: req.location || listing?.city || "—",
      href: `/admin/requests/${encodeURIComponent(req.id)}`,
      urgent: prefDate === todayStr,
    });
  }

  return jobs.sort((a, b) => {
    const dateCmp = a.date.localeCompare(b.date);
    if (dateCmp !== 0) return dateCmp;
    return (a.time || "23:59").localeCompare(b.time || "23:59");
  });
}

function buildWantedEntries(
  requests: ApiClientRequest[],
  meetings: ApiMeeting[],
  todayStr: string,
  soonDeadlineStr: string,
): { pendingCount: number; entries: WantedEntry[] } {
  const nowMs = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;

  const pendingRequests = requests.filter((r) => r.status === "pending");

  const entries: WantedEntry[] = pendingRequests.map((req) => {
    const listing = Array.isArray(req.listings) ? req.listings[0] : req.listings;
    const createdMs = new Date(req.created_at).getTime();
    const waitingOverDay =
      !Number.isNaN(createdMs) && nowMs - createdMs > oneDayMs;
    const prefIsToday = req.preferred_date?.slice(0, 10) === todayStr;

    const urgentReason: WantedEntry["urgentReason"] = waitingOverDay
      ? "waiting"
      : prefIsToday
        ? "meeting_today"
        : null;

    return {
      id: `req-${req.id}`,
      clientName: req.client_name,
      listingTitle:
        listing?.title ||
        [req.category, req.location].filter(Boolean).join(" — ") ||
        "Listing",
      message: req.message,
      place: req.location || listing?.city || "—",
      createdAt: req.created_at,
      isNew: true,
      isUrgent: urgentReason !== null,
      urgentReason,
      href: `/admin/requests/${encodeURIComponent(req.id)}`,
    };
  });

  // Also highlight urgent today meetings / soon deadlines so nothing critical is missed
  for (const mtg of meetings) {
    if (mtg.status !== "scheduled") continue;
    const listing = Array.isArray(mtg.listings) ? mtg.listings[0] : mtg.listings;
    const schedDate = mtg.scheduled_date?.slice(0, 10) ?? "";
    const deadlineDate = mtg.deal_deadline?.slice(0, 10) ?? "";

    const isMeetingToday = schedDate === todayStr;
    const isDeadlineSoon =
      Boolean(deadlineDate) &&
      deadlineDate >= todayStr &&
      deadlineDate <= soonDeadlineStr;

    if (isMeetingToday || isDeadlineSoon) {
      entries.push({
        id: `mtg-urgent-${mtg.id}`,
        clientName: mtg.client_name,
        listingTitle: listing?.title || mtg.meeting_type,
        message: `${mtg.meeting_type} · ${schedDate} ${mtg.scheduled_time.slice(0, 5)}`,
        place: mtg.location || listing?.city || "—",
        createdAt: mtg.created_at,
        isNew: false,
        isUrgent: true,
        urgentReason: isMeetingToday ? "meeting_today" : "deadline_soon",
        href: "/admin/meetings",
      });
    }
  }

  // Keep NEW requests at the top, with URGENT items prioritized first
  entries.sort((a, b) => {
    if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
    if (a.isUrgent !== b.isUrgent) return a.isUrgent ? -1 : 1;
    return (
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  });

  return {
    pendingCount: pendingRequests.length,
    entries,
  };
}

function AdminWorkdayContent() {
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const w = extra.adminWorkday;

  const [range, setRange] = useState<CalendarRange>("today");
  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${isDemoMode ? "demo" : user.id}:${reloadTick}`;

  const [state, setState] = useState<{
    key: string;
    meetings: ApiMeeting[];
    requests: ApiClientRequest[];
    wantedRequests: ApiWantedRequest[];
    chatConversations: ApiChatConversation[];
    clients: AdminClientRecord[];
    unreadNotifications: number;
    rawError: unknown | null;
    notesLoadError: unknown | null;
    wantedLoadError: unknown | null;
    chatLoadError: unknown | null;
  }>({
    key: "",
    meetings: [],
    requests: [],
    wantedRequests: [],
    chatConversations: [],
    clients: [],
    unreadNotifications: 0,
    rawError: null,
    notesLoadError: null,
    wantedLoadError: null,
    chatLoadError: null,
  });

  const [selectedStartChatClientId, setSelectedStartChatClientId] =
    useState("");
  const [chatReplyDrafts, setChatReplyDrafts] = useState<Record<string, string>>(
    {},
  );
  const [replyingChatClientId, setReplyingChatClientId] = useState<
    string | null
  >(null);
  const [chatErrorState, setChatErrorState] = useState<{
    clientId: string;
    error: unknown;
  } | null>(null);

  const [notes, setNotes] = useState<ApiAdminNote[]>([]);
  const [noteInput, setNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);
  const [deletingNoteId, setDeletingNoteId] = useState<string | null>(null);
  const [noteErrorState, setNoteErrorState] = useState<{
    error: unknown;
    context: "saveNote" | "deleteNote";
  } | null>(null);

  useEffect(() => {
    function onChatChanged() {
      setReloadTick((n) => n + 1);
    }
    window.addEventListener(CHAT_CHANGE_EVENT, onChatChanged);
    return () => window.removeEventListener(CHAT_CHANGE_EVENT, onChatChanged);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const demoMeetings = loadAdminDemoData(
          DEMO_ADMIN_MEETINGS_KEY,
          initialDemoAdminMeetings,
        );
        const demoRequests = loadAdminDemoData(
          DEMO_ADMIN_REQUESTS_KEY,
          initialDemoAdminRequests,
        );
        const demoNotifs = loadAdminDemoData(
          DEMO_ADMIN_NOTIFS_KEY,
          initialDemoAdminNotifications,
        );
        const demoNotes = loadAdminDemoData(
          DEMO_ADMIN_NOTES_KEY,
          initialDemoAdminNotes,
        );
        const demoWanted = loadAdminDemoData(
          DEMO_ADMIN_WANTED_KEY,
          initialDemoWantedRequests,
        );
        const demoChatMsgs = loadAdminDemoData(
          DEMO_CHAT_MESSAGES_KEY,
          initialDemoChatMessages,
        );
        const demoClients = loadAdminDemoData(
          DEMO_ADMIN_CLIENTS_KEY,
          initialDemoAdminClients,
        );
        setNotes(demoNotes);
        setState({
          key: requestKey,
          meetings: demoMeetings,
          requests: demoRequests,
          wantedRequests: demoWanted,
          chatConversations: buildDemoChatConversations(demoChatMsgs),
          clients: demoClients,
          unreadNotifications: demoNotifs.filter((n) => !n.is_read).length,
          rawError: null,
          notesLoadError: null,
          wantedLoadError: null,
          chatLoadError: null,
        });
      });
      return () => controller.abort();
    }

    const wrapSection = <T,>(promise: Promise<T>) =>
      promise
        .then((res) => ({ ok: true as const, res }))
        .catch((err: unknown) => ({ ok: false as const, err }));

    Promise.all([
      getMeetings({ page: 1, limit: 50, signal: controller.signal }),
      getRequests({ page: 1, limit: 50, signal: controller.signal }),
      getNotifications({ page: 1, limit: 10, signal: controller.signal }),
      wrapSection(getAdminNotesApi({ signal: controller.signal })),
      wrapSection(
        getAdminWantedRequestsApi({
          page: 1,
          limit: 50,
          signal: controller.signal,
        }),
      ),
      wrapSection(getAdminChatConversationsApi({ signal: controller.signal })),
      wrapSection(getAdminClientsApi({ signal: controller.signal })),
    ])
      .then(
        ([
          meetingsRes,
          requestsRes,
          notifsRes,
          notesResult,
          wantedResult,
          chatResult,
          clientsResult,
        ]) => {
          if (controller.signal.aborted) return;
          setNotes(notesResult.ok ? (notesResult.res.data ?? []) : []);
          const clientRows = clientsResult.ok
            ? (clientsResult.res.data ?? [])
            : [];
          setState({
            key: requestKey,
            meetings: meetingsRes.data,
            requests: requestsRes.data,
            wantedRequests: wantedResult.ok
              ? (wantedResult.res.data ?? [])
              : [],
            chatConversations: chatResult.ok
              ? (chatResult.res.data ?? [])
              : [],
            clients: clientRows.map((client) => ({
              id: client.id,
              full_name: client.full_name,
              email: client.email,
              phone: client.phone || "—",
              status: client.is_active === false ? "inactive" : "active",
              created_at: client.created_at,
            })),
            unreadNotifications: notifsRes.unreadCount ?? 0,
            rawError: null,
            notesLoadError: notesResult.ok ? null : notesResult.err,
            wantedLoadError: wantedResult.ok ? null : wantedResult.err,
            chatLoadError: chatResult.ok ? null : chatResult.err,
          });
        },
      )
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          meetings: [],
          requests: [],
          wantedRequests: [],
          chatConversations: [],
          clients: [],
          unreadNotifications: 0,
          rawError: err,
          notesLoadError: null,
          wantedLoadError: null,
          chatLoadError: null,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, requestKey]);

  const loading = state.key !== requestKey;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadDashboard")
    : null;
  const noteError = noteErrorState
    ? getFriendlyErrorMessage(
        noteErrorState.error,
        language,
        noteErrorState.context,
      )
    : null;
  const todayStr = getLocalDateString(0);
  const weekEndStr = getLocalDateString(6);
  const monthEndStr = getLocalDateString(29);
  const soonDeadlineStr = getLocalDateString(2);

  const allJobs = useMemo(
    () =>
      buildWorkJobs(
        state.meetings,
        state.requests,
        todayStr,
        soonDeadlineStr,
      ),
    [state.meetings, state.requests, todayStr, soonDeadlineStr],
  );

  const visibleJobs = useMemo(
    () =>
      allJobs.filter((job) =>
        isDateWithinRange(
          job.date,
          range,
          todayStr,
          weekEndStr,
          monthEndStr,
        ),
      ),
    [allJobs, range, todayStr, weekEndStr, monthEndStr],
  );

  const wanted = useMemo(
    () =>
      buildWantedEntries(
        state.requests,
        state.meetings,
        todayStr,
        soonDeadlineStr,
      ),
    [state.requests, state.meetings, todayStr, soonDeadlineStr],
  );

  function jobKindLabel(kind: WorkJobKind): string {
    switch (kind) {
      case "inspection":
        return w.jobTypeInspection;
      case "viewing":
        return w.jobTypeViewing;
      case "deadline":
        return w.jobTypeDeadline;
      default:
        return w.jobTypeMeeting;
    }
  }

  function urgentReasonLabel(reason: WantedEntry["urgentReason"]): string {
    switch (reason) {
      case "waiting":
        return w.urgentWaitingOverDay;
      case "meeting_today":
        return w.urgentMeetingToday;
      case "deadline_soon":
        return w.urgentDeadlineSoon;
      default:
        return "";
    }
  }

  async function handleAddNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = noteInput.trim();
    if (!content) return;
    setNoteErrorState(null);
    setSavingNote(true);

    if (isDemoMode) {
      const nextNote: ApiAdminNote = {
        id: `demo-note-${Date.now()}`,
        admin_id: user.id,
        content,
        note_date: todayStr,
        created_at: new Date().toISOString(),
      };
      const updated = [nextNote, ...notes];
      saveAdminDemoData(DEMO_ADMIN_NOTES_KEY, updated);
      setNotes(updated);
      setNoteInput("");
      setSavingNote(false);
      return;
    }

    try {
      const res = await createAdminNoteApi({ content, noteDate: todayStr });
      setNotes((prev) => [res.data, ...prev]);
      setNoteInput("");
    } catch (err: unknown) {
      setNoteErrorState({ error: err, context: "saveNote" });
    } finally {
      setSavingNote(false);
    }
  }

  async function handleDeleteNote(noteId: string) {
    setNoteErrorState(null);
    setDeletingNoteId(noteId);

    if (isDemoMode) {
      const updated = notes.filter((n) => n.id !== noteId);
      saveAdminDemoData(DEMO_ADMIN_NOTES_KEY, updated);
      setNotes(updated);
      setDeletingNoteId(null);
      return;
    }

    try {
      await deleteAdminNoteApi(noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
    } catch (err: unknown) {
      setNoteErrorState({ error: err, context: "deleteNote" });
    } finally {
      setDeletingNoteId(null);
    }
  }

  async function handleSendChatReply(
    event: FormEvent<HTMLFormElement>,
    clientId: string,
  ) {
    event.preventDefault();
    const message = (chatReplyDrafts[clientId] ?? "").trim();
    if (!message || replyingChatClientId) return;

    setChatErrorState(null);
    setReplyingChatClientId(clientId);

    if (isDemoMode) {
      const existingMsgs = loadAdminDemoData(
        DEMO_CHAT_MESSAGES_KEY,
        initialDemoChatMessages,
      );
      const { reply, clientNotif } = buildDemoAdminChatReply({
        clientId,
        adminId: user.id,
        adminName: user.full_name || extra.chat.dealerLabel,
        message,
        language,
      });

      const updatedMsgs = [
        ...existingMsgs.map((m) =>
          m.client_user_id === clientId ? { ...m, is_read_by_admin: true } : m,
        ),
        reply,
      ];
      saveAdminDemoData(DEMO_CHAT_MESSAGES_KEY, updatedMsgs);

      const existingClientNotifs = loadAdminDemoData(
        DEMO_ADMIN_CLIENT_NOTIFS_KEY,
        initialDemoClientNotifications,
      );
      saveAdminDemoData(DEMO_ADMIN_CLIENT_NOTIFS_KEY, [
        clientNotif,
        ...existingClientNotifs,
      ]);

      setState((prev) => ({
        ...prev,
        chatConversations: buildDemoChatConversations(updatedMsgs),
      }));
      setChatReplyDrafts((prev) => ({ ...prev, [clientId]: "" }));
      setReplyingChatClientId(null);
      window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
      window.dispatchEvent(new Event("mengistu:notifications-changed"));
      return;
    }

    try {
      const res = await replyToClientChatApi(clientId, { message });
      setState((prev) => {
        const updatedConvs = prev.chatConversations.map((conv) => {
          if (conv.client_user_id !== clientId) return conv;
          const nextMsgs = [
            ...conv.messages.map((m) => ({ ...m, is_read_by_admin: true })),
            res.data,
          ];
          return {
            ...conv,
            messages: nextMsgs,
            last_message_at: res.data.created_at,
            awaiting_reply: false,
            unread_count: 0,
          };
        });
        updatedConvs.sort(
          (a, b) =>
            new Date(b.last_message_at).getTime() -
            new Date(a.last_message_at).getTime(),
        );
        return { ...prev, chatConversations: updatedConvs };
      });
      setChatReplyDrafts((prev) => ({ ...prev, [clientId]: "" }));
      window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
    } catch (err: unknown) {
      setChatErrorState({ clientId, error: err });
    } finally {
      setReplyingChatClientId(null);
    }
  }

  const emptyRangeMessage =
    range === "today"
      ? w.emptyToday
      : range === "week"
        ? w.emptyWeek
        : w.emptyMonth;

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <AdminNavbar unreadCount={state.unreadNotifications} />

      <section className="relative overflow-hidden px-4 py-8 sm:px-8 md:px-10 md:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 12% 14%, rgba(226,34,39,0.18), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #14171d 60%, #2a0405 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-6xl">
          {/* Simple Working-Day Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p
                className="text-xs font-bold tracking-wider uppercase"
                style={{ color: colors.brightRed }}
              >
                {w.pageEyebrow} · <span className="tabular-nums">{todayStr}</span>
              </p>
              <h1 className="font-heading mt-2 text-3xl font-black leading-tight text-white sm:text-4xl">
                {w.pageTitle}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => setReloadTick((n) => n + 1)}
              className="min-h-[40px] cursor-pointer rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
            >
              {t.common.refresh}
            </button>
          </div>

          {loadError && (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-400/35 bg-red-500/15 px-5 py-4"
            >
              <p className="text-sm text-red-100">{loadError}</p>
              <button
                type="button"
                onClick={() => setReloadTick((n) => n + 1)}
                className="rounded-lg border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-bold text-white hover:bg-red-500/35"
              >
                {t.common.retry}
              </button>
            </div>
          )}

          {/* ONLY 3 SECTIONS: Today's Work, How Many People Wanted Me, Notes */}
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* 1. TODAY'S WORK — Calendar / Day View */}
            <section
              aria-labelledby="workday-calendar-heading"
              className="rounded-2xl border border-white/10 bg-[#111319]/90 p-5 sm:p-6 lg:col-span-7"
            >
              <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2
                    id="workday-calendar-heading"
                    className="font-heading text-xl font-black text-white sm:text-2xl"
                  >
                    {w.todayWorkTitle}
                  </h2>
                  <p className="mt-1 text-xs text-gray-300">
                    {w.todayWorkSubtitle}
                  </p>
                </div>

                {/* Today / This Week / This Month switcher */}
                <div
                  role="tablist"
                  aria-label={w.todayWorkTitle}
                  className="inline-flex shrink-0 rounded-xl border border-white/15 bg-black/45 p-1"
                >
                  {(
                    [
                      { id: "today", label: w.rangeToday },
                      { id: "week", label: w.rangeWeek },
                      { id: "month", label: w.rangeMonth },
                    ] as const
                  ).map((tab) => {
                    const active = range === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setRange(tab.id)}
                        className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          active
                            ? "bg-[#E22227] text-white"
                            : "text-gray-300 hover:text-white"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {loading ? (
                <div className="mt-5 space-y-3">
                  <div className="h-20 animate-pulse rounded-xl bg-white/[0.06]" />
                  <div className="h-20 animate-pulse rounded-xl bg-white/[0.06]" />
                </div>
              ) : visibleJobs.length === 0 ? (
                <div className="mt-6 rounded-xl border border-white/10 bg-black/30 px-5 py-8 text-center">
                  <p className="text-sm font-semibold text-gray-200">
                    {emptyRangeMessage}
                  </p>
                </div>
              ) : (
                <ul
                  data-testid="workday-jobs-list"
                  className="mt-4 divide-y divide-white/10"
                >
                  {visibleJobs.map((job) => (
                    <li key={job.id} className="py-4 first:pt-2 last:pb-1">
                      <Link
                        href={job.href}
                        className="group flex flex-col gap-2 rounded-xl px-2 py-1.5 transition hover:bg-white/[0.04] sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400">
                            <span className="font-mono font-bold text-white tabular-nums">
                              {job.date}
                              {job.time ? ` · ${job.time}` : ` · ${w.allDayLabel}`}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold text-red-300">
                              {jobKindLabel(job.kind)}
                            </span>
                            {job.urgent && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-black text-[#FF4D52]">
                                  {w.badgeUrgent}
                                </span>
                              </>
                            )}
                          </div>

                          <p className="mt-1 text-base font-bold text-white group-hover:text-red-200">
                            {job.clientName}
                          </p>

                          <p className="mt-0.5 text-xs text-gray-300">
                            <span>{job.listingTitle}</span>
                            <span className="mx-1.5 text-gray-500">·</span>
                            <span className="text-gray-400">{job.place}</span>
                          </p>
                        </div>

                        <span className="shrink-0 text-xs font-bold text-red-300 group-hover:text-white">
                          {t.common.open} →
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-5 flex justify-end border-t border-white/10 pt-4">
                <Link
                  href="/admin/meetings"
                  className="text-xs font-bold text-red-300 transition hover:text-white"
                >
                  {w.openSchedule} →
                </Link>
              </div>
            </section>

            {/* Right column: 2. HOW MANY PEOPLE WANTED ME + 3. NOTES */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {/* 2. HOW MANY PEOPLE WANTED ME */}
              <section
                aria-labelledby="workday-wanted-heading"
                className="rounded-2xl border border-white/10 bg-[#111319]/90 p-5 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <h2
                      id="workday-wanted-heading"
                      className="font-heading text-xl font-black text-white"
                    >
                      {w.wantedTitle}
                    </h2>
                    <p className="mt-1 text-xs text-gray-300">
                      {w.wantedSubtitle}
                    </p>
                  </div>
                  <Link
                    href="/admin/requests"
                    className="shrink-0 text-xs font-bold text-red-300 hover:text-white"
                  >
                    {w.openRequests} →
                  </Link>
                </div>

                {/* Clear Count of People Who Wanted Him */}
                <div className="mt-4 flex items-baseline gap-3">
                  <span
                    data-testid="wanted-people-count"
                    className="font-heading text-5xl font-black text-white tabular-nums"
                  >
                    {loading ? "—" : wanted.pendingCount}
                  </span>
                  <span className="text-sm font-semibold text-gray-300">
                    {wanted.pendingCount === 1
                      ? w.peopleWaitingSingle
                      : w.peopleWaitingPlural}
                  </span>
                </div>

                {loading ? (
                  <div className="mt-4 space-y-3">
                    <div className="h-16 animate-pulse rounded-xl bg-white/[0.06]" />
                  </div>
                ) : wanted.entries.length === 0 ? (
                  <p className="mt-4 rounded-xl border border-white/10 bg-black/30 px-4 py-5 text-sm text-gray-300">
                    {w.noNewRequests}
                  </p>
                ) : (
                  <ul
                    data-testid="wanted-requests-list"
                    className="mt-4 divide-y divide-white/10"
                  >
                    {wanted.entries.map((item) => (
                      <li key={item.id} className="py-3.5 first:pt-1 last:pb-0">
                        <Link
                          href={item.href}
                          className="block rounded-xl px-2 py-1.5 transition hover:bg-white/[0.04]"
                        >
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            {item.isUrgent && (
                              <span className="rounded bg-[#E22227] px-2 py-0.5 text-[11px] font-black tracking-wide text-white">
                                {w.badgeUrgent}
                              </span>
                            )}
                            {item.isNew && (
                              <span className="font-black text-amber-300">
                                {w.badgeNew}
                              </span>
                            )}
                            {item.urgentReason && (
                              <span className="font-semibold text-red-300">
                                {urgentReasonLabel(item.urgentReason)}
                              </span>
                            )}
                          </div>

                          <p className="mt-1 text-sm font-bold text-white">
                            {item.clientName}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-gray-300">
                            {item.listingTitle}
                            <span className="mx-1.5 text-gray-500">·</span>
                            <span className="text-gray-400">{item.place}</span>
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs text-gray-400">
                            {item.message}
                          </p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* 3. NOTES */}
              <section
                aria-labelledby="workday-notes-heading"
                className="rounded-2xl border border-white/10 bg-[#111319]/90 p-5 sm:p-6"
              >
                <div className="border-b border-white/10 pb-4">
                  <h2
                    id="workday-notes-heading"
                    className="font-heading text-xl font-black text-white"
                  >
                    {w.notesTitle}
                  </h2>
                  <p className="mt-1 text-xs text-gray-300">
                    {w.notesSubtitle}
                  </p>
                </div>

                <form onSubmit={handleAddNote} className="mt-4 space-y-2.5">
                  <label htmlFor="admin-day-note" className="sr-only">
                    {w.notesTitle}
                  </label>
                  <textarea
                    id="admin-day-note"
                    rows={2}
                    maxLength={1000}
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder={w.notePlaceholder}
                    className="w-full rounded-xl border border-white/15 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder:text-gray-500 outline-none focus:border-[#E22227]"
                  />

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] text-gray-400">
                      {isDemoMode ? w.noteSavedLocalHint : w.noteSavedDbHint}
                    </span>
                    <button
                      type="submit"
                      disabled={savingNote || noteInput.trim().length === 0}
                      className="min-h-[40px] shrink-0 cursor-pointer rounded-xl px-4 py-2 text-xs font-black text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
                      style={{
                        background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                      }}
                    >
                      {savingNote ? w.savingNoteBtn : w.saveNoteBtn}
                    </button>
                  </div>
                </form>

                {noteError && (
                  <p role="alert" className="mt-3 text-xs font-semibold text-red-300">
                    {noteError}
                  </p>
                )}

                {state.notesLoadError ? (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100"
                  >
                    {getFriendlyErrorMessage(
                      state.notesLoadError,
                      language,
                      "general",
                    )}
                  </p>
                ) : null}

                {notes.length === 0 && !state.notesLoadError ? (
                  <p className="mt-4 rounded-xl border border-white/10 bg-black/30 px-4 py-5 text-xs text-gray-400">
                    {w.noNotesYet}
                  </p>
                ) : notes.length === 0 ? null : (
                  <ul
                    data-testid="admin-notes-list"
                    className="mt-4 divide-y divide-white/10"
                  >
                    {notes.map((note) => (
                      <li
                        key={note.id}
                        className="flex items-start justify-between gap-3 py-3 first:pt-1 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="text-sm leading-snug text-gray-100">
                            {note.content}
                          </p>
                          <p className="mt-1 font-mono text-[11px] text-gray-400 tabular-nums">
                            {note.note_date || note.created_at.slice(0, 10)}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={deletingNoteId === note.id}
                          onClick={() => handleDeleteNote(note.id)}
                          className="shrink-0 cursor-pointer rounded-lg border border-white/15 px-2.5 py-1 text-[11px] font-bold text-gray-300 transition hover:border-red-400/50 hover:bg-red-500/15 hover:text-red-200 disabled:opacity-40"
                        >
                          {w.deleteNoteBtn}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </div>

          {/* WANTED REQUESTS — What clients are looking for */}
          <section
            aria-labelledby="admin-wanted-requests-heading"
            className="mt-6 rounded-2xl border border-white/10 bg-[#111319]/90 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: colors.brightRed }}
                >
                  {extra.wanted.adminSectionEyebrow}
                </p>
                <h2
                  id="admin-wanted-requests-heading"
                  className="font-heading mt-1 text-xl font-black text-white sm:text-2xl"
                >
                  {extra.wanted.adminSectionTitle}
                </h2>
                <p className="mt-1 text-xs text-gray-300">
                  {extra.wanted.adminSectionSubtitle}
                </p>
              </div>

              <span className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs font-bold tabular-nums text-white">
                {loading
                  ? "—"
                  : `${state.wantedRequests.length} ${
                      state.wantedRequests.length === 1
                        ? extra.wanted.adminCountSingle
                        : extra.wanted.adminCountPlural
                    }`}
              </span>
            </div>

            {loading ? (
              <div className="mt-4 space-y-3">
                <div className="h-20 animate-pulse rounded-xl bg-white/[0.06]" />
                <div className="h-20 animate-pulse rounded-xl bg-white/[0.06]" />
              </div>
            ) : state.wantedLoadError ? (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-4 text-sm text-red-100"
              >
                {getFriendlyErrorMessage(
                  state.wantedLoadError,
                  language,
                  "loadWanted",
                )}
              </p>
            ) : state.wantedRequests.length === 0 ? (
              <p className="mt-4 rounded-xl border border-white/10 bg-black/30 px-4 py-6 text-center text-sm text-gray-300">
                {extra.wanted.adminEmpty}
              </p>
            ) : (
              <div
                data-testid="admin-client-wanted-list"
                className="mt-4 grid gap-4 md:grid-cols-2"
              >
                {state.wantedRequests.map((item) => {
                  const userObj = Array.isArray(item.app_users)
                    ? item.app_users[0]
                    : item.app_users;
                  const userName =
                    userObj?.full_name || item.client_name || "Client";
                  const userEmail = userObj?.email || item.client_email || "";
                  const userPhone = userObj?.phone || item.client_phone || "";
                  const typeMap = extra.wanted.types as Record<string, string>;
                  const typeLabel =
                    typeMap[item.property_type] ?? item.property_type;
                  const purposeLabel =
                    item.listing_type === "rent"
                      ? extra.wanted.rentLabel
                      : item.listing_type === "sale"
                        ? extra.wanted.buySaleLabel
                        : item.listing_type;
                  const statusLabel =
                    item.status === "matched"
                      ? extra.wanted.adminStatusMatched
                      : item.status === "closed"
                        ? extra.wanted.adminStatusClosed
                        : extra.wanted.adminStatusOpen;

                  const budgetDisplay = item.budget_text?.trim()
                    ? item.budget_text
                    : item.budget != null
                      ? `ETB ${Number(item.budget).toLocaleString()}`
                      : extra.wanted.adminAnyBudget;

                  const detailsDisplay =
                    item.details_text === "not_important"
                      ? extra.wanted.bedroomOptions.notImportant
                      : item.details_text === "5+"
                        ? extra.wanted.bedroomOptions.fivePlus
                        : item.details_text?.trim()
                          ? item.details_text
                          : item.bedrooms != null
                            ? String(item.bedrooms)
                            : null;

                  const deadlineDisplay = formatDeadlineDisplay(
                    item.deadline_date,
                    item.deadline_option,
                    extra.wanted.deadlineOptions,
                    extra.wanted.adminNoDeadline,
                  );

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-black/35 p-4 transition hover:border-white/20"
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                            <span className="rounded bg-[#E22227]/20 px-2.5 py-0.5 text-red-200">
                              {typeLabel}
                            </span>
                            <span className="rounded border border-white/15 bg-white/5 px-2.5 py-0.5 text-gray-200">
                              {purposeLabel}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                                item.status === "matched"
                                  ? "bg-emerald-500/20 text-emerald-200"
                                  : "bg-white/10 text-gray-300"
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </div>

                          <span className="font-mono text-[11px] text-gray-400 tabular-nums">
                            {item.created_at.slice(0, 10)}
                          </span>
                        </div>

                        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                          <div>
                            <dt className="text-gray-400">
                              {extra.wanted.adminColPlace}
                            </dt>
                            <dd className="font-semibold text-white">
                              {item.place || extra.wanted.adminNoPlace}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-gray-400">
                              {extra.wanted.adminColBudget}
                            </dt>
                            <dd className="font-semibold tabular-nums text-white">
                              {budgetDisplay}
                            </dd>
                          </div>

                          <div>
                            <dt className="text-gray-400">
                              {extra.wanted.adminColDeadline}
                            </dt>
                            <dd className="font-semibold tabular-nums text-white">
                              {deadlineDisplay}
                            </dd>
                          </div>

                          {detailsDisplay && (
                            <div>
                              <dt className="text-gray-400">
                                {extra.wanted.adminColBedrooms}
                              </dt>
                              <dd className="font-semibold tabular-nums text-white">
                                {detailsDisplay}
                              </dd>
                            </div>
                          )}
                        </dl>

                        {item.message?.trim() ? (
                          <p className="mt-3 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm leading-5 text-gray-100">
                            {item.message}
                          </p>
                        ) : null}
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-gray-300">
                        <div>
                          <span className="font-bold text-white">
                            {userName}
                          </span>
                          {userPhone ? (
                            <span className="ml-2 text-gray-300">
                              · {userPhone}
                            </span>
                          ) : null}
                          {userEmail ? (
                            <span className="ml-2 text-gray-400">
                              · {userEmail}
                            </span>
                          ) : null}
                        </div>

                        <span className="text-[11px] text-gray-400">
                          {item.language}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* 5. CHAT MESSAGES — Direct help/contact conversations with clients (newest first) */}
          <section
            id="chat-messages"
            aria-labelledby="admin-chat-messages-heading"
            className="mt-6 rounded-2xl border border-white/10 bg-[#111319]/90 p-5 sm:p-6"
          >
            <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <p
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: colors.brightRed }}
                >
                  {extra.chat.adminSectionEyebrow}
                </p>
                <h2
                  id="admin-chat-messages-heading"
                  className="font-heading mt-1 text-xl font-black text-white sm:text-2xl"
                >
                  {extra.chat.adminSectionTitle}
                </h2>
                <p className="mt-1 text-xs text-gray-300">
                  {extra.chat.adminSectionSubtitle}
                </p>
              </div>

              <span className="rounded-xl border border-white/15 bg-black/40 px-3.5 py-1.5 text-xs font-bold tabular-nums text-white">
                {loading
                  ? "—"
                  : `${state.chatConversations.length} ${
                      state.chatConversations.length === 1
                        ? extra.chat.adminCountSingle
                        : extra.chat.adminCountPlural
                    }`}
              </span>
            </div>

            {!loading && state.clients.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-white/10 bg-black/35 p-3">
                <label
                  htmlFor="admin-dashboard-start-chat-client"
                  className="text-xs font-bold text-gray-200"
                >
                  {extra.chat.adminSelectClientLabel}
                </label>
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:justify-end">
                  <select
                    id="admin-dashboard-start-chat-client"
                    value={selectedStartChatClientId}
                    onChange={(e) => setSelectedStartChatClientId(e.target.value)}
                    className="min-h-[38px] min-w-[200px] flex-1 rounded-xl border border-white/15 bg-[#161922] px-3 py-1.5 text-xs text-white outline-none focus:border-[#E22227] sm:max-w-xs"
                  >
                    <option value="">
                      {extra.chat.adminSelectClientPlaceholder}
                    </option>
                    {state.clients.map((client) => (
                      <option key={client.id} value={client.id}>
                        {client.full_name}
                        {client.email && client.email !== "—"
                          ? ` (${client.email})`
                          : ""}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedStartChatClientId}
                    onClick={() => {
                      const target = state.clients.find(
                        (c) => c.id === selectedStartChatClientId,
                      );
                      if (!target) return;
                      window.dispatchEvent(
                        new CustomEvent("mengistu:open-chat", {
                          detail: {
                            clientId: target.id,
                            clientName: target.full_name,
                            clientEmail:
                              target.email === "—" ? "" : target.email,
                            clientPhone:
                              target.phone === "—" ? null : target.phone,
                          },
                        }),
                      );
                    }}
                    className="min-h-[38px] cursor-pointer rounded-xl bg-gradient-to-r from-[#E22227] to-[#C7080C] px-4 py-1.5 text-xs font-black text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {extra.chat.adminOpenChatBtn}
                  </button>
                </div>
              </div>
            )}

            {loading ? (
              <div className="mt-4 space-y-3">
                <div className="h-24 animate-pulse rounded-xl bg-white/[0.06]" />
                <div className="h-24 animate-pulse rounded-xl bg-white/[0.06]" />
              </div>
            ) : state.chatLoadError ? (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-4 text-sm text-red-100"
              >
                {getFriendlyErrorMessage(
                  state.chatLoadError,
                  language,
                  "loadChat",
                )}
              </p>
            ) : state.chatConversations.length === 0 ? (
              <p className="mt-4 rounded-xl border border-white/10 bg-black/30 px-4 py-6 text-center text-sm text-gray-300">
                {extra.chat.adminEmpty}
              </p>
            ) : (
              <div
                data-testid="admin-chat-conversations-list"
                className="mt-4 grid gap-4 md:grid-cols-2"
              >
                {state.chatConversations.map((conv) => {
                  const clientName = conv.client?.full_name || "Client";
                  const clientEmail = conv.client?.email || "";
                  const clientPhone = conv.client?.phone || "";
                  const draftValue =
                    chatReplyDrafts[conv.client_user_id] ?? "";
                  const isReplyingHere =
                    replyingChatClientId === conv.client_user_id;
                  const threadError =
                    chatErrorState?.clientId === conv.client_user_id
                      ? getFriendlyErrorMessage(
                          chatErrorState.error,
                          language,
                          "sendChat",
                        )
                      : null;

                  return (
                    <article
                      key={conv.client_user_id}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-black/35 p-4 transition hover:border-white/20"
                    >
                      <div>
                        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/10 pb-3">
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-bold text-white">
                              {clientName}
                            </h3>
                            <p className="mt-0.5 truncate text-xs text-gray-400">
                              {[clientPhone, clientEmail]
                                .filter(Boolean)
                                .join(" · ")}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span
                              className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                                conv.awaiting_reply
                                  ? "bg-[#E22227]/25 text-red-200"
                                  : "bg-emerald-500/20 text-emerald-200"
                              }`}
                            >
                              {conv.awaiting_reply
                                ? extra.chat.adminAwaitingReplyBadge
                                : extra.chat.adminRepliedBadge}
                            </span>
                            <span className="font-mono text-[11px] text-gray-400 tabular-nums">
                              {conv.last_message_at.slice(0, 10)}
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
                          {conv.messages.map((msg) => {
                            const fromClient = msg.sender_role === "client";
                            return (
                              <div
                                key={msg.id}
                                className={`rounded-xl px-3 py-2 text-xs leading-relaxed ${
                                  fromClient
                                    ? "border border-white/10 bg-white/[0.04] text-gray-100"
                                    : "border border-[#E22227]/35 bg-[#E22227]/15 text-white"
                                }`}
                              >
                                <div className="mb-1 flex items-center justify-between gap-2 text-[10px] text-gray-400">
                                  <span className="font-bold tracking-wide text-gray-200 uppercase">
                                    {fromClient
                                      ? clientName
                                      : msg.sender_name ||
                                        extra.chat.dealerLabel}
                                  </span>
                                  <span className="tabular-nums">
                                    {msg.created_at.slice(0, 16).replace("T", " ")}
                                  </span>
                                </div>
                                <p className="break-words whitespace-pre-wrap">
                                  {msg.message}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <form
                        onSubmit={(e) =>
                          handleSendChatReply(e, conv.client_user_id)
                        }
                        className="mt-3 border-t border-white/10 pt-3"
                      >
                        {threadError && (
                          <p
                            role="alert"
                            className="mb-2 rounded-lg border border-red-400/35 bg-red-500/15 px-3 py-1.5 text-xs text-red-100"
                          >
                            {threadError}
                          </p>
                        )}
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            maxLength={2000}
                            value={draftValue}
                            onChange={(e) =>
                              setChatReplyDrafts((prev) => ({
                                ...prev,
                                [conv.client_user_id]: e.target.value,
                              }))
                            }
                            placeholder={extra.chat.adminReplyPlaceholder}
                            aria-label={extra.chat.adminReplyPlaceholder}
                            className="min-h-[40px] min-w-0 flex-1 rounded-xl border border-white/15 bg-black/50 px-3 py-2 text-xs text-white placeholder-gray-400 focus:border-[#E22227] focus:outline-none"
                          />
                          <button
                            type="submit"
                            disabled={isReplyingHere || !draftValue.trim()}
                            className="min-h-[40px] shrink-0 cursor-pointer rounded-xl bg-gradient-to-r from-[#E22227] to-[#C7080C] px-4 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55"
                          >
                            {isReplyingHere
                              ? extra.chat.adminSendingReplyBtn
                              : extra.chat.adminReplyBtn}
                          </button>
                        </div>
                      </form>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminAuthGuard>
      <AdminWorkdayContent />
    </AdminAuthGuard>
  );
}