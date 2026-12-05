"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import AdminClientReplyModal, {
  type ReplySendResult,
} from "../../../components/AdminClientReplyModal";
import LocationMap from "../../../components/LocationMap";
import MeetingCalendarMonth from "../../../components/MeetingCalendarMonth";
import {
  DEMO_ADMIN_CLIENTS_KEY,
  DEMO_ADMIN_LISTINGS_KEY,
  DEMO_ADMIN_MEETINGS_KEY,
  DEMO_ADMIN_REQUESTS_KEY,
  initialDemoAdminClients,
  initialDemoAdminListings,
  initialDemoAdminMeetings,
  initialDemoAdminRequests,
  loadAdminDemoData,
  saveAdminDemoData,
  type DemoEmailReplyRecord,
} from "../../../data/adminDemo";
import {
  createMeetingApi,
  getAdminListings,
  getMeetings,
  getRequests,
  replyToMeetingApi,
  rescheduleMeetingApi,
  updateMeetingStatusApi,
  type ApiClientRequest,
  type ApiListing,
  type ApiMeeting,
  type ApiMeetingMode,
  type ApiMeetingStatus,
} from "../../../lib/api";
import type {
  BuiltClientReply,
  ReplyDecision,
  ReplyMessageMode,
  ReplyReasonId,
  ReplyTargetContext,
} from "../../../lib/clientReplyEmail";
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
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isStrictlyFutureDateTime(date: string, time: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}/.test(time)) {
    return false;
  }
  const dt = new Date(`${date}T${time.slice(0, 5)}:00`);
  return !Number.isNaN(dt.getTime()) && dt.getTime() > Date.now();
}

function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  return /^https?:\/\/.+/i.test(url.trim());
}

function sortChronologically(list: ApiMeeting[]): ApiMeeting[] {
  return [...list].sort((a, b) => {
    const dateCmp = a.scheduled_date.localeCompare(b.scheduled_date);
    if (dateCmp !== 0) return dateCmp;
    return a.scheduled_time.localeCompare(b.scheduled_time);
  });
}

function statusTone(status: string): string {
  switch (status.trim().toLowerCase()) {
    case "scheduled":
      return "border-amber-400/35 bg-amber-500/15 text-amber-200";
    case "completed":
      return "border-emerald-400/35 bg-emerald-500/15 text-emerald-200";
    case "cancelled":
      return "border-red-400/35 bg-red-500/15 text-red-200";
    default:
      return "border-amber-400/35 bg-amber-500/15 text-amber-200";
  }
}

type RescheduleDraft = {
  id: string;
  date: string;
  time: string;
  location: string;
  mode: ApiMeetingMode;
  note: string;
};

type MeetingFeedbackKey =
  | "meetingSelectRequestOrListing"
  | "meetingLocationRequired"
  | "meetingMapLinkInvalid"
  | "meetingDeadlinePast"
  | "meetingScheduledDemo"
  | "meetingScheduledSuccess"
  | "meetingRescheduledDemo"
  | "meetingRescheduledAdmin"
  | "meetingStatusDemo"
  | "meetingStatusSuccess";

function AdminMeetingsContent() {
  const searchParams = useSearchParams();
  const initialRequestId = searchParams.get("requestId")?.trim() ?? "";
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;
  const replyCopy = extra.adminReply;

  const [statusFilter, setStatusFilter] = useState<"all" | ApiMeetingStatus>(
    "all",
  );
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [reloadTick, setReloadTick] = useState(0);

  // Lookup lists for schedule form
  const [requestsList, setRequestsList] = useState<ApiClientRequest[]>([]);
  const [listingsList, setListingsList] = useState<ApiListing[]>([]);

  // Schedule form state
  const [requestId, setRequestId] = useState(initialRequestId);
  const [listingId, setListingId] = useState("");
  const [clientName, setClientName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [mode, setMode] = useState<ApiMeetingMode>("in_person");
  const [meetingType, setMeetingType] = useState("Viewing Appointment");
  const [location, setLocation] = useState("");
  const [mapLink, setMapLink] = useState("");
  const [dealDeadline, setDealDeadline] = useState("");
  const [note, setNote] = useState("");
  const [creating, setCreating] = useState(false);

  // Reschedule / status actions
  const [rescheduleDraft, setRescheduleDraft] =
    useState<RescheduleDraft | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [replyTarget, setReplyTarget] = useState<{
    mtg: ApiMeeting;
    ctx: ReplyTargetContext;
  } | null>(null);
  const [recordedReplies, setRecordedReplies] = useState<
    DemoEmailReplyRecord[]
  >([]);
  const [feedbackState, setFeedbackState] = useState<
    | { kind: "success" | "error"; key: MeetingFeedbackKey }
    | { kind: "pastDate" }
    | {
        kind: "error";
        error: unknown;
        context: "scheduleMeeting" | "rescheduleMeeting" | "updateMeeting";
      }
    | null
  >(null);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${statusFilter}:${page}:${reloadTick}`;
  const [state, setState] = useState<{
    key: string;
    items: ApiMeeting[];
    totalPages: number;
    totalMeetings: number;
    rawError: unknown | null;
  }>({ key: "", items: [], totalPages: 1, totalMeetings: 0, rawError: null });

  // Load lookup options (requests + listings)
  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const reqs = loadAdminDemoData(
          DEMO_ADMIN_REQUESTS_KEY,
          initialDemoAdminRequests,
        );
        const lsts = loadAdminDemoData(
          DEMO_ADMIN_LISTINGS_KEY,
          initialDemoAdminListings,
        );
        setRequestsList(reqs);
        setListingsList(lsts);
      });
      return () => controller.abort();
    }

    Promise.all([
      getRequests({ page: 1, limit: 50, signal: controller.signal }),
      getAdminListings({
        page: 1,
        limit: 50,
        signal: controller.signal,
      }),
    ])
      .then(([reqRes, lstRes]) => {
        if (controller.signal.aborted) return;
        setRequestsList(reqRes.data);
        setListingsList(lstRes.data);
      })
      .catch(() => {
        // Keep empty lookup lists if unavailable
      });

    return () => controller.abort();
  }, [isDemoMode, user.id]);

  // Load meetings list
  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const allDemo = loadAdminDemoData(
          DEMO_ADMIN_MEETINGS_KEY,
          initialDemoAdminMeetings,
        );
        const filtered =
          statusFilter === "all"
            ? allDemo
            : allDemo.filter((m) => m.status === statusFilter);
        setRecordedReplies(loadRecordedEmailReplies());
        setState({
          key: requestKey,
          items: sortChronologically(filtered),
          totalPages: 1,
          totalMeetings: filtered.length,
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    getMeetings({
      page,
      limit: 50,
      status: statusFilter === "all" ? undefined : statusFilter,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: sortChronologically(res.data),
          totalPages: Math.max(1, res.pagination?.totalPages ?? 1),
          totalMeetings: res.pagination?.totalMeetings ?? res.data.length,
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: [],
          totalPages: 1,
          totalMeetings: 0,
          rawError: err,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, statusFilter, page, requestKey]);

  const loading = state.key !== requestKey;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadMeetings")
    : null;
  const feedback = feedbackState
    ? "key" in feedbackState
      ? { kind: feedbackState.kind, text: extra.messages[feedbackState.key] }
      : feedbackState.kind === "pastDate"
        ? { kind: "error" as const, text: t.meetings.pastDateRejected }
        : {
            kind: "error" as const,
            text: getFriendlyErrorMessage(
              feedbackState.error,
              language,
              feedbackState.context,
            ),
          }
    : null;

  const visibleMeetings = useMemo(() => {
    if (!selectedDate) return state.items;
    return state.items.filter(
      (m) => m.scheduled_date.slice(0, 10) === selectedDate,
    );
  }, [state.items, selectedDate]);

  const statusFilters: { value: "all" | ApiMeetingStatus; label: string }[] = [
    { value: "all", label: t.meetings.all },
    { value: "scheduled", label: t.meetings.scheduled },
    { value: "completed", label: t.meetings.completed },
    { value: "cancelled", label: t.meetings.cancelled },
  ];

  const modeLabels: Record<ApiMeetingMode, string> = {
    in_person: t.meetings.modeInPerson,
    phone: t.meetings.modePhone,
    video: t.meetings.modeVideo,
  };

  const statusLabels: Record<ApiMeetingStatus, string> = {
    scheduled: t.meetings.scheduled,
    completed: t.meetings.completed,
    cancelled: t.meetings.cancelled,
  };

  function handleSelectRequest(nextReqId: string) {
    setRequestId(nextReqId);
    const matched = requestsList.find((r) => r.id === nextReqId);
    if (matched) {
      if (matched.listing_id) setListingId(matched.listing_id);
      if (matched.client_name) setClientName(matched.client_name);
      if (matched.phone) setPhone(matched.phone);
      if (
        matched.preferred_date &&
        matched.preferred_date >= getTodayDateString()
      ) {
        setDate(matched.preferred_date);
      }
      if (matched.preferred_time) setTime(matched.preferred_time.slice(0, 5));
    }
  }

  async function handleScheduleMeeting(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedbackState(null);

    if (!requestId && !listingId) {
      setFeedbackState({
        kind: "error",
        key: "meetingSelectRequestOrListing",
      });
      return;
    }

    if (!date || !time || !isStrictlyFutureDateTime(date, time)) {
      setFeedbackState({ kind: "pastDate" });
      return;
    }

    if (mode === "in_person" && location.trim().length < 2) {
      setFeedbackState({
        kind: "error",
        key: "meetingLocationRequired",
      });
      return;
    }

    if (mapLink.trim() && !isSafeHttpUrl(mapLink)) {
      setFeedbackState({
        kind: "error",
        key: "meetingMapLinkInvalid",
      });
      return;
    }

    if (dealDeadline && dealDeadline < getTodayDateString()) {
      setFeedbackState({
        kind: "error",
        key: "meetingDeadlinePast",
      });
      return;
    }

    setCreating(true);

    if (isDemoMode) {
      const allDemo = loadAdminDemoData(
        DEMO_ADMIN_MEETINGS_KEY,
        initialDemoAdminMeetings,
      );
      const matchedReq = requestsList.find((r) => r.id === requestId);
      const matchedLst = listingsList.find((l) => l.id === listingId);
      const newMtg: ApiMeeting = {
        id: `demo-amtg-${Date.now()}`,
        request_id: requestId || null,
        listing_id: listingId || matchedReq?.listing_id || null,
        client_name:
          clientName.trim() ||
          matchedReq?.client_name ||
          extra.messages.demoClientFallback,
        phone: phone.trim() || matchedReq?.phone || "+251 900 000 000",
        meeting_type: meetingType.trim() || "Viewing Appointment",
        mode,
        scheduled_date: date,
        scheduled_time: time,
        location:
          location.trim() || (mode === "phone" ? "Phone Call" : "Video Call"),
        map_link: mapLink.trim() || null,
        deal_deadline: dealDeadline || null,
        note: note.trim() || null,
        status: "scheduled",
        created_at: new Date().toISOString(),
        listings: matchedLst
          ? {
              id: matchedLst.id,
              title: matchedLst.title,
              city: matchedLst.city,
              category: matchedLst.category,
              listing_type: matchedLst.listing_type,
            }
          : null,
      };
      saveAdminDemoData(DEMO_ADMIN_MEETINGS_KEY, [newMtg, ...allDemo]);
      setFeedbackState({
        kind: "success",
        key: "meetingScheduledDemo",
      });
      setDate("");
      setLocation("");
      setMapLink("");
      setNote("");
      setReloadTick((n) => n + 1);
      setCreating(false);
      return;
    }

    try {
      await createMeetingApi({
        requestId: requestId || undefined,
        listingId: listingId || undefined,
        date,
        time,
        location: location.trim(),
        mode,
        meetingType: meetingType.trim() || undefined,
        mapLink: mapLink.trim() || undefined,
        dealDeadline: dealDeadline || undefined,
        note: note.trim() || undefined,
        clientName: clientName.trim() || undefined,
        phone: phone.trim() || undefined,
      });
      setFeedbackState({
        kind: "success",
        key: "meetingScheduledSuccess",
      });
      setDate("");
      setLocation("");
      setMapLink("");
      setNote("");
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setFeedbackState({
        kind: "error",
        error: err,
        context: "scheduleMeeting",
      });
    } finally {
      setCreating(false);
    }
  }

  async function handleRescheduleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rescheduleDraft) return;
    setFeedbackState(null);

    if (!isStrictlyFutureDateTime(rescheduleDraft.date, rescheduleDraft.time)) {
      setFeedbackState({ kind: "pastDate" });
      return;
    }

    setBusyId(rescheduleDraft.id);

    if (isDemoMode) {
      const allDemo = loadAdminDemoData(
        DEMO_ADMIN_MEETINGS_KEY,
        initialDemoAdminMeetings,
      );
      saveAdminDemoData(
        DEMO_ADMIN_MEETINGS_KEY,
        allDemo.map((m) =>
          m.id === rescheduleDraft.id
            ? {
                ...m,
                scheduled_date: rescheduleDraft.date,
                scheduled_time: rescheduleDraft.time,
                location: rescheduleDraft.location.trim(),
                mode: rescheduleDraft.mode,
                note: rescheduleDraft.note.trim() || null,
              }
            : m,
        ),
      );
      setRescheduleDraft(null);
      setFeedbackState({
        kind: "success",
        key: "meetingRescheduledDemo",
      });
      setReloadTick((n) => n + 1);
      setBusyId(null);
      return;
    }

    try {
      await rescheduleMeetingApi(rescheduleDraft.id, {
        date: rescheduleDraft.date,
        time: rescheduleDraft.time,
        location: rescheduleDraft.location.trim(),
        mode: rescheduleDraft.mode,
        note: rescheduleDraft.note.trim() || undefined,
      });
      setRescheduleDraft(null);
      setFeedbackState({
        kind: "success",
        key: "meetingRescheduledAdmin",
      });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setFeedbackState({
        kind: "error",
        error: err,
        context: "rescheduleMeeting",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleStatusChange(
    meetingId: string,
    nextStatus: "completed" | "cancelled",
  ) {
    setFeedbackState(null);
    setBusyId(meetingId);

    if (isDemoMode) {
      const allDemo = loadAdminDemoData(
        DEMO_ADMIN_MEETINGS_KEY,
        initialDemoAdminMeetings,
      );
      saveAdminDemoData(
        DEMO_ADMIN_MEETINGS_KEY,
        allDemo.map((m) =>
          m.id === meetingId ? { ...m, status: nextStatus } : m,
        ),
      );
      setFeedbackState({
        kind: "success",
        key: "meetingStatusDemo",
      });
      setReloadTick((n) => n + 1);
      setBusyId(null);
      return;
    }

    try {
      await updateMeetingStatusApi(meetingId, nextStatus);
      setFeedbackState({
        kind: "success",
        key: "meetingStatusSuccess",
      });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setFeedbackState({
        kind: "error",
        error: err,
        context: "updateMeeting",
      });
    } finally {
      setBusyId(null);
    }
  }

  function resolveClientEmailForMeeting(mtg: ApiMeeting): string | null {
    const matchedReq = requestsList.find(
      (r) =>
        (mtg.request_id && r.id === mtg.request_id) ||
        (mtg.user_id && r.user_id === mtg.user_id) ||
        (mtg.phone && r.phone === mtg.phone),
    );
    if (matchedReq?.email) return matchedReq.email;

    if (isDemoMode) {
      const demoClients = loadAdminDemoData(
        DEMO_ADMIN_CLIENTS_KEY,
        initialDemoAdminClients,
      );
      const matchedClient = demoClients.find(
        (c) =>
          (mtg.user_id && c.id === mtg.user_id) ||
          (mtg.phone && c.phone === mtg.phone),
      );
      if (matchedClient?.email) return matchedClient.email;
    }

    return null;
  }

  async function handleSendMeetingReply(payload: {
    target: ReplyTargetContext;
    decision: ReplyDecision;
    reasonId: ReplyReasonId;
    optionalNote: string;
    language: Language;
    messageMode: ReplyMessageMode;
    customMessage: string;
    built: BuiltClientReply;
  }): Promise<ReplySendResult> {
    const mtg = replyTarget?.mtg;
    const currentStatus = mtg
      ? mtg.status.trim().toLowerCase()
      : "";
    const targetNextStatus: ApiMeetingStatus | null =
      mtg && currentStatus === "scheduled" && payload.decision === "reject"
        ? "cancelled"
        : mtg && currentStatus === "cancelled" && payload.decision === "approve"
          ? "scheduled"
          : null;

    let statusUpdated = false;
    let notificationCreated = isDemoMode;

    if (mtg) {
      if (isDemoMode) {
        if (targetNextStatus) {
          const allDemo = loadAdminDemoData(
            DEMO_ADMIN_MEETINGS_KEY,
            initialDemoAdminMeetings,
          );
          saveAdminDemoData(
            DEMO_ADMIN_MEETINGS_KEY,
            allDemo.map((m) =>
              m.id === mtg.id ? { ...m, status: targetNextStatus } : m,
            ),
          );
          statusUpdated = true;
        }
      } else {
        const replyResponse = await replyToMeetingApi(mtg.id, {
          decision: payload.decision,
          language: payload.language,
          reason: payload.built.reasonLabel,
          listingTitle: payload.target.listingTitle,
          notificationTitle: payload.built.notificationTitle,
          notificationMessage: payload.built.notificationMessage,
        });
        statusUpdated = Boolean(replyResponse.statusUpdated);
        notificationCreated = Boolean(replyResponse.notificationCreated);

        if (replyResponse.data) {
          setState((prev) => ({
            ...prev,
            items: prev.items.map((item) =>
              item.id === mtg.id
                ? {
                    ...item,
                    ...replyResponse.data,
                    status: (replyResponse.data.status || item.status)
                      .trim()
                      .toLowerCase() as ApiMeetingStatus,
                  }
                : item,
            ),
          }));
        }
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

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3.5 py-2.5 text-xs text-white outline-none placeholder:text-gray-500 focus:border-red-400";

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <AdminNavbar />

      <section className="relative overflow-hidden px-5 py-10 sm:px-8 md:px-10 md:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_22%,rgba(226,34,39,0.2),transparent_30%),radial-gradient(circle_at_88%_18%,rgba(199,8,12,0.16),transparent_28%),linear-gradient(135deg,#08080a_0%,#171b22_56%,#350203_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <p
            className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
            style={{ color: colors.brightRed }}
          >
            {t.meetings.adminEyebrow}
          </p>
          <h1 className="font-heading mt-3 text-3xl font-black leading-tight text-white sm:text-5xl">
            {t.meetings.adminHeading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-gray-300 sm:text-base">
            {t.meetings.adminSubtitle}
          </p>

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

          <div className="mt-8 grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            {/* Schedule New Meeting Form */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl sm:p-7">
              <p
                className="text-xs font-black uppercase tracking-[0.25em]"
                style={{ color: colors.brightRed }}
              >
                {t.meetings.newAppointmentEyebrow}
              </p>
              <h2 className="font-heading mt-1.5 text-2xl font-black text-white">
                {t.meetings.scheduleMeetingHeading}
              </h2>

              <form onSubmit={handleScheduleMeeting} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="adm-mtg-req"
                    className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                  >
                    {copy.meetingsLinkedRequest}
                  </label>
                  <select
                    id="adm-mtg-req"
                    value={requestId}
                    onChange={(e) => handleSelectRequest(e.target.value)}
                    className={inputClass}
                  >
                    <option value="" className="bg-[#111319] text-white">
                      {copy.meetingsLinkedRequestPlaceholder}
                    </option>
                    {requestsList.map((r) => (
                      <option
                        key={r.id}
                        value={r.id}
                        className="bg-[#111319] text-white"
                      >
                        {r.client_name} ({r.request_type} • {r.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="adm-mtg-lst"
                    className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                  >
                    {copy.meetingsLinkedListing}
                  </label>
                  <select
                    id="adm-mtg-lst"
                    value={listingId}
                    onChange={(e) => setListingId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="" className="bg-[#111319] text-white">
                      {copy.meetingsLinkedListingPlaceholder}
                    </option>
                    {listingsList.map((l) => (
                      <option
                        key={l.id}
                        value={l.id}
                        className="bg-[#111319] text-white"
                      >
                        {l.title} ({l.city})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="adm-mtg-client"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {copy.meetingsClientName}
                    </label>
                    <input
                      id="adm-mtg-client"
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder={copy.meetingsClientNamePlaceholder}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="adm-mtg-phone"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {copy.meetingsClientPhone}
                    </label>
                    <input
                      id="adm-mtg-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+251..."
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="adm-mtg-date"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {t.meetings.dateLabel} *
                    </label>
                    <input
                      id="adm-mtg-date"
                      type="date"
                      min={getTodayDateString()}
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="adm-mtg-time"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {t.meetings.timeLabel} (24h) *
                    </label>
                    <input
                      id="adm-mtg-time"
                      type="time"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="adm-mtg-mode"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {t.meetings.modeLabel} *
                    </label>
                    <select
                      id="adm-mtg-mode"
                      value={mode}
                      onChange={(e) => setMode(e.target.value as ApiMeetingMode)}
                      className={inputClass}
                    >
                      <option
                        value="in_person"
                        className="bg-[#111319] text-white"
                      >
                        {t.meetings.modeInPerson}
                      </option>
                      <option value="phone" className="bg-[#111319] text-white">
                        {t.meetings.modePhone}
                      </option>
                      <option value="video" className="bg-[#111319] text-white">
                        {t.meetings.modeVideo}
                      </option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="adm-mtg-type"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {copy.meetingsTypeLabel}
                    </label>
                    <input
                      id="adm-mtg-type"
                      type="text"
                      value={meetingType}
                      onChange={(e) => setMeetingType(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="adm-mtg-loc"
                    className="block text-xs font-bold text-gray-300"
                  >
                    {t.meetings.locationLabel}{" "}
                    {mode === "in_person" ? "*" : copy.meetingsOptional}
                  </label>
                  <input
                    id="adm-mtg-loc"
                    type="text"
                    required={mode === "in_person"}
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Bole Medhanialem, Addis Ababa"
                    className={inputClass}
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="adm-mtg-map"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {copy.meetingsMapLink}
                    </label>
                    <input
                      id="adm-mtg-map"
                      type="url"
                      value={mapLink}
                      onChange={(e) => setMapLink(e.target.value)}
                      placeholder="https://www.openstreetmap.org/..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="adm-mtg-deadline"
                      className="block text-xs font-bold text-gray-300"
                    >
                      {copy.meetingsDealDeadline}
                    </label>
                    <input
                      id="adm-mtg-deadline"
                      type="date"
                      min={getTodayDateString()}
                      value={dealDeadline}
                      onChange={(e) => setDealDeadline(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="adm-mtg-note"
                    className="block text-xs font-bold text-gray-300"
                  >
                    {t.meetings.noteOptionalLabel}
                  </label>
                  <textarea
                    id="adm-mtg-note"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={copy.meetingsNotePlaceholder}
                    className={inputClass}
                  />
                </div>

                <button
                  type="submit"
                  disabled={creating}
                  className="w-full rounded-xl px-5 py-3 text-xs font-black uppercase tracking-wider text-white shadow-[0_8px_24px_rgba(226,34,39,0.28)] transition hover:brightness-110 disabled:opacity-50"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                  }}
                >
                  {creating ? t.meetings.saving : t.meetings.scheduleMeetingHeading}
                </button>
              </form>
            </section>

            {/* All Meetings List & Month Calendar */}
            <section className="space-y-5">
              <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {statusFilters.map((f) => (
                      <button
                        key={f.value}
                        type="button"
                        onClick={() => {
                          setStatusFilter(f.value);
                          setSelectedDate(null);
                          setPage(1);
                        }}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                          statusFilter === f.value
                            ? "border-red-400 bg-red-500/25 text-white"
                            : "border-white/10 bg-black/30 text-gray-300 hover:bg-white/10"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div
                      role="tablist"
                      aria-label="Admin schedule view"
                      className="inline-flex rounded-xl border border-white/15 bg-black/40 p-0.5"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === "list"}
                        onClick={() => setViewMode("list")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          viewMode === "list"
                            ? "bg-[#E22227] text-white shadow-sm"
                            : "text-gray-300 hover:text-white"
                        }`}
                      >
                        {t.meetings.listView}
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={viewMode === "calendar"}
                        onClick={() => setViewMode("calendar")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          viewMode === "calendar"
                            ? "bg-[#E22227] text-white shadow-sm"
                            : "text-gray-300 hover:text-white"
                        }`}
                      >
                        {t.meetings.calendarView}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setReloadTick((n) => n + 1)}
                      className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-gray-200 hover:bg-white/15"
                    >
                      {t.common.refresh}
                    </button>
                  </div>
                </div>

                {!loading && viewMode === "calendar" && (
                  <div className="mt-5">
                    <MeetingCalendarMonth
                      meetings={state.items}
                      selectedDate={selectedDate}
                      onSelectDate={setSelectedDate}
                    />
                  </div>
                )}

                {selectedDate && (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-400/30 bg-red-500/15 px-3.5 py-2 text-xs font-bold text-red-100">
                    <span>
                      {t.meetings.showingDatePrefix}{" "}
                      <span className="font-black tabular-nums">
                        {selectedDate}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedDate(null)}
                      className="underline underline-offset-4 hover:text-white"
                    >
                      {t.meetings.clearDateFilter}
                    </button>
                  </div>
                )}

                {loadError && (
                  <div
                    role="alert"
                    className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-400/35 bg-red-500/15 p-4"
                  >
                    <p className="text-sm text-red-100">{loadError}</p>
                    <button
                      type="button"
                      onClick={() => setReloadTick((n) => n + 1)}
                      className="cursor-pointer rounded-lg border border-red-300/40 bg-red-500/20 px-3.5 py-1.5 text-xs font-black uppercase text-white"
                    >
                      {t.common.retry}
                    </button>
                  </div>
                )}

                {loading ? (
                  <div className="mt-5 space-y-3">
                    <div className="h-28 animate-pulse rounded-xl bg-white/10" />
                    <div className="h-28 animate-pulse rounded-xl bg-white/10" />
                  </div>
                ) : visibleMeetings.length === 0 ? (
                  <div className="mt-5 rounded-xl border border-white/10 bg-black/25 p-8 text-center text-sm text-gray-300">
                    {selectedDate
                      ? t.meetings.noMeetingsOnDate
                      : t.meetings.noMeetingsEmpty}
                  </div>
                ) : (
                  <ul className="mt-5 space-y-4">
                    {visibleMeetings.map((mtg) => {
                      const linked = Array.isArray(mtg.listings)
                        ? mtg.listings[0]
                        : mtg.listings;
                      const isEditing = rescheduleDraft?.id === mtg.id;
                      const latestReply = recordedReplies.find(
                        (r) =>
                          r.targetKind === "meeting" && r.targetId === mtg.id,
                      );

                      return (
                        <li
                          key={mtg.id}
                          className="rounded-xl border border-white/10 bg-black/30 p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-red-300">
                                {mtg.meeting_type} •{" "}
                                {modeLabels[mtg.mode] ?? mtg.mode}
                              </p>
                              <h3 className="font-heading mt-1 text-lg font-black text-white">
                                {mtg.client_name}{" "}
                                <span className="text-xs font-normal text-gray-300">
                                  ({mtg.phone})
                                </span>
                              </h3>
                              {linked && (
                                <Link
                                  href={`/listings/${linked.id}`}
                                  className="text-xs font-semibold text-red-200 underline underline-offset-4 hover:text-white"
                                >
                                  {linked.title}
                                </Link>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {latestReply && (
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${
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
                              <span
                                className={`rounded-md border px-2.5 py-0.5 text-[10px] font-black uppercase ${statusTone(mtg.status)}`}
                              >
                                {statusLabels[mtg.status] ?? mtg.status}
                              </span>
                            </div>
                          </div>

                          <dl className="mt-3 grid grid-cols-2 gap-2 rounded-lg border border-white/10 bg-black/35 p-3 text-xs sm:grid-cols-3">
                            <div>
                              <dt className="text-gray-400">
                                {t.meetings.dateLabel}
                              </dt>
                              <dd className="mt-0.5 font-black text-white tabular-nums">
                                {mtg.scheduled_date}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-gray-400">
                                {t.meetings.timeLabel}
                              </dt>
                              <dd className="mt-0.5 font-black text-white tabular-nums">
                                {mtg.scheduled_time.slice(0, 5)}
                              </dd>
                            </div>
                            <div className="col-span-2 sm:col-span-1">
                              <dt className="text-gray-400">
                                {t.meetings.modeLabel}
                              </dt>
                              <dd className="mt-0.5 font-bold text-gray-100">
                                {modeLabels[mtg.mode] ?? mtg.mode}
                              </dd>
                            </div>
                            <div className="col-span-2 sm:col-span-3">
                              <dt className="text-gray-400">
                                {t.meetings.locationLabel}
                              </dt>
                              <dd className="mt-0.5 font-bold text-gray-100">
                                {mtg.location}
                              </dd>
                            </div>
                          </dl>

                          {mtg.note && (
                            <p className="mt-2 text-xs text-gray-300">
                              <span className="font-bold text-gray-200">
                                {t.meetings.noteLabel}:
                              </span>{" "}
                              {mtg.note}
                            </p>
                          )}
                          {isSafeHttpUrl(mtg.map_link) && (
                            <a
                              href={mtg.map_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-block text-xs font-bold text-red-300 hover:text-white hover:underline"
                            >
                              {t.meetings.openMapLink} ↗
                            </a>
                          )}

                          {mtg.mode === "in_person" && mtg.location && (
                            <LocationMap
                              compact
                              heading={t.meetings.locationLabel}
                              title={`${mtg.meeting_type} — ${mtg.client_name}`}
                              address={mtg.location}
                              mapLink={mtg.map_link}
                            />
                          )}

                          {!isEditing && (
                            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
                              <button
                                type="button"
                                onClick={() =>
                                  setReplyTarget({
                                    mtg,
                                    ctx: {
                                      kind: "meeting",
                                      id: mtg.id,
                                      userId: mtg.user_id ?? null,
                                      clientName: mtg.client_name,
                                      clientEmail:
                                        resolveClientEmailForMeeting(mtg),
                                      listingTitle:
                                        linked?.title || mtg.meeting_type,
                                      preferredDate: mtg.scheduled_date,
                                      preferredTime: mtg.scheduled_time.slice(
                                        0,
                                        5,
                                      ),
                                    },
                                  })
                                }
                                className="cursor-pointer rounded-lg bg-[#E22227] px-3 py-1.5 text-xs font-black text-white shadow-[0_6px_16px_rgba(226,34,39,0.28)] transition hover:bg-[#C7080C]"
                              >
                                {replyCopy.replyButton}
                              </button>
                              {mtg.status === "scheduled" && (
                                <>
                                  <button
                                    type="button"
                                    disabled={busyId === mtg.id}
                                    onClick={() =>
                                      setRescheduleDraft({
                                        id: mtg.id,
                                        date: mtg.scheduled_date,
                                        time: mtg.scheduled_time.slice(0, 5),
                                        location: mtg.location,
                                        mode: mtg.mode,
                                        note: mtg.note ?? "",
                                      })
                                    }
                                    className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-40"
                                  >
                                    {t.meetings.reschedule}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyId === mtg.id}
                                    onClick={() =>
                                      handleStatusChange(mtg.id, "completed")
                                    }
                                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-black text-white hover:bg-emerald-500 disabled:opacity-40"
                                  >
                                    {t.meetings.markCompleted}
                                  </button>
                                  <button
                                    type="button"
                                    disabled={busyId === mtg.id}
                                    onClick={() =>
                                      handleStatusChange(mtg.id, "cancelled")
                                    }
                                    className="rounded-lg border border-red-400/40 bg-red-500/20 px-3 py-1.5 text-xs font-black text-red-100 hover:bg-red-500/35 disabled:opacity-40"
                                  >
                                    {t.common.cancel}
                                  </button>
                                </>
                              )}
                            </div>
                          )}

                          {isEditing && rescheduleDraft && (
                            <form
                              onSubmit={handleRescheduleSubmit}
                              className="mt-4 space-y-2.5 border-t border-white/10 pt-3"
                            >
                              <div className="grid gap-2.5 sm:grid-cols-2">
                                <input
                                  type="date"
                                  min={getTodayDateString()}
                                  required
                                  value={rescheduleDraft.date}
                                  onChange={(e) =>
                                    setRescheduleDraft({
                                      ...rescheduleDraft,
                                      date: e.target.value,
                                    })
                                  }
                                  className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                                />
                                <input
                                  type="time"
                                  required
                                  value={rescheduleDraft.time}
                                  onChange={(e) =>
                                    setRescheduleDraft({
                                      ...rescheduleDraft,
                                      time: e.target.value,
                                    })
                                  }
                                  className="rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                                />
                              </div>
                              <input
                                type="text"
                                required
                                value={rescheduleDraft.location}
                                onChange={(e) =>
                                  setRescheduleDraft({
                                    ...rescheduleDraft,
                                    location: e.target.value,
                                  })
                                }
                                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="submit"
                                  disabled={busyId === mtg.id}
                                  className="rounded-lg bg-[#E22227] px-3.5 py-1.5 text-xs font-black text-white disabled:opacity-40"
                                >
                                  {t.meetings.saveNewTime}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setRescheduleDraft(null)}
                                  className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-bold text-gray-300 hover:bg-white/10"
                                >
                                  {t.common.cancel}
                                </button>
                              </div>
                            </form>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </div>
      </section>

      {replyTarget && (
        <AdminClientReplyModal
          key={`meeting:${replyTarget.ctx.id}`}
          target={replyTarget.ctx}
          onClose={() => setReplyTarget(null)}
          onSend={handleSendMeetingReply}
        />
      )}
    </main>
  );
}

function AdminMeetingsFallback() {
  const { extra } = useExtraTranslations();
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#08080a] text-sm font-bold text-gray-300">
      {extra.admin.loadingMeetings}
    </main>
  );
}

export default function AdminMeetingsPage() {
  return (
    <AdminAuthGuard>
      <Suspense fallback={<AdminMeetingsFallback />}>
        <AdminMeetingsContent />
      </Suspense>
    </AdminAuthGuard>
  );
}
