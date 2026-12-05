"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import ClientAuthGuard, {
  useClientAuth,
} from "../../../components/ClientAuthGuard";
import ClientNavbar from "../../../components/ClientNavbar";
import LocationMap from "../../../components/LocationMap";
import MeetingCalendarMonth from "../../../components/MeetingCalendarMonth";
import {
  DEMO_MEETINGS_STORAGE_KEY,
  initialDemoMeetings,
  loadDemoItems,
  saveDemoItems,
} from "../../../data/clientDemo";
import {
  getMeetings,
  rescheduleMeetingApi,
  updateMeetingStatusApi,
  type ApiMeeting,
  type ApiMeetingMode,
  type ApiMeetingStatus,
} from "../../../lib/api";
import {
  getFriendlyErrorMessage,
  type FriendlyErrorContext,
} from "../../../lib/friendlyError";
import { useTranslations } from "../../../lib/i18n";
import {
  useExtraTranslations,
  type ExtraTranslations,
} from "../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

function statusBadge(status: ApiMeetingStatus): string {
  switch (status) {
    case "scheduled":
      return "border-amber-400/35 bg-amber-500/15 text-amber-200";
    case "completed":
      return "border-emerald-400/35 bg-emerald-500/15 text-emerald-200";
    case "cancelled":
      return "border-red-400/35 bg-red-500/15 text-red-200";
  }
}

function isSafeHttpUrl(url: string | null | undefined): url is string {
  if (!url) return false;
  return /^https?:\/\/.+/i.test(url.trim());
}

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

function sortChronologically(list: ApiMeeting[]): ApiMeeting[] {
  return [...list].sort((a, b) => {
    const dateCmp = a.scheduled_date.localeCompare(b.scheduled_date);
    if (dateCmp !== 0) return dateCmp;
    return a.scheduled_time.localeCompare(b.scheduled_time);
  });
}

type RescheduleDraft = {
  id: string;
  date: string;
  time: string;
  location: string;
  mode: ApiMeetingMode;
  note: string;
};

type MeetingFeedbackState =
  | {
      kind: "success" | "error";
      messageKey: keyof ExtraTranslations["messages"] | "pastDateRejected";
    }
  | {
      kind: "error";
      rawError: unknown;
      context: FriendlyErrorContext;
    };

function MeetingsContent() {
  const { user, isDemoMode } = useClientAuth();
  const { t, language } = useTranslations();
  const { extra } = useExtraTranslations();

  const [statusFilter, setStatusFilter] = useState<"all" | ApiMeetingStatus>(
    "all",
  );
  const [viewMode, setViewMode] = useState<"list" | "calendar">("list");
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [rescheduleDraft, setRescheduleDraft] =
    useState<RescheduleDraft | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedbackState, setFeedbackState] =
    useState<MeetingFeedbackState | null>(null);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${statusFilter}:${reloadTick}`;
  const [state, setState] = useState<{
    key: string;
    items: ApiMeeting[];
    rawError: unknown | null;
  }>({ key: "", items: [], rawError: null });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const allDemo = loadDemoItems(
          DEMO_MEETINGS_STORAGE_KEY,
          initialDemoMeetings,
        );
        const filtered =
          statusFilter === "all"
            ? allDemo
            : allDemo.filter((m) => m.status === statusFilter);
        setState({
          key: requestKey,
          items: sortChronologically(filtered),
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    getMeetings({
      page: 1,
      limit: 50,
      status: statusFilter === "all" ? undefined : statusFilter,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: sortChronologically(res.data),
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: [],
          rawError: err,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, statusFilter, requestKey]);

  const loading = state.key !== requestKey;
  const meetings = state.items;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadMeetings")
    : null;
  const feedback = feedbackState
    ? {
        kind: feedbackState.kind,
        text:
          "rawError" in feedbackState
            ? getFriendlyErrorMessage(
                feedbackState.rawError,
                language,
                feedbackState.context,
              )
            : feedbackState.messageKey === "pastDateRejected"
              ? t.meetings.pastDateRejected
              : extra.messages[feedbackState.messageKey],
      }
    : null;

  const visibleMeetings = useMemo(() => {
    if (!selectedDate) return meetings;
    return meetings.filter(
      (m) => m.scheduled_date.slice(0, 10) === selectedDate,
    );
  }, [meetings, selectedDate]);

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

  function openReschedule(meeting: ApiMeeting) {
    setFeedbackState(null);
    setConfirmCancelId(null);
    setRescheduleDraft({
      id: meeting.id,
      date: meeting.scheduled_date,
      time: meeting.scheduled_time.slice(0, 5),
      location: meeting.location,
      mode: meeting.mode,
      note: meeting.note ?? "",
    });
  }

  async function handleRescheduleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rescheduleDraft) return;
    setFeedbackState(null);

    if (!rescheduleDraft.date || !rescheduleDraft.time) {
      setFeedbackState({
        kind: "error",
        messageKey: "pastDateRejected",
      });
      return;
    }

    if (
      !isStrictlyFutureDateTime(rescheduleDraft.date, rescheduleDraft.time)
    ) {
      setFeedbackState({
        kind: "error",
        messageKey: "pastDateRejected",
      });
      return;
    }

    if (rescheduleDraft.location.trim().length < 2) {
      setFeedbackState({
        kind: "error",
        messageKey: "invalidMeetingLocation",
      });
      return;
    }

    setBusyId(rescheduleDraft.id);

    if (isDemoMode) {
      const allDemo = loadDemoItems(
        DEMO_MEETINGS_STORAGE_KEY,
        initialDemoMeetings,
      );
      const updated = allDemo.map((m) =>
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
      );
      saveDemoItems(DEMO_MEETINGS_STORAGE_KEY, updated);
      setRescheduleDraft(null);
      setFeedbackState({
        kind: "success",
        messageKey: "meetingRescheduledDemo",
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
        messageKey: "meetingRescheduledSuccess",
      });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setFeedbackState({
        kind: "error",
        rawError: err,
        context: "rescheduleMeeting",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancelMeeting(meetingId: string) {
    setFeedbackState(null);
    setBusyId(meetingId);

    if (isDemoMode) {
      const allDemo = loadDemoItems(
        DEMO_MEETINGS_STORAGE_KEY,
        initialDemoMeetings,
      );
      const updated = allDemo.map((m) =>
        m.id === meetingId ? { ...m, status: "cancelled" as const } : m,
      );
      saveDemoItems(DEMO_MEETINGS_STORAGE_KEY, updated);
      setConfirmCancelId(null);
      setRescheduleDraft(null);
      setFeedbackState({
        kind: "success",
        messageKey: "meetingCancelledDemo",
      });
      setReloadTick((n) => n + 1);
      setBusyId(null);
      return;
    }

    try {
      await updateMeetingStatusApi(meetingId, "cancelled");
      setConfirmCancelId(null);
      setRescheduleDraft(null);
      setFeedbackState({
        kind: "success",
        messageKey: "meetingCancelledSuccess",
      });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setFeedbackState({
        kind: "error",
        rawError: err,
        context: "cancelMeeting",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar />

      <section className="relative overflow-hidden px-5 py-10 sm:px-8 md:px-10 md:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_22%,rgba(226,34,39,0.2),transparent_30%),radial-gradient(circle_at_88%_18%,rgba(199,8,12,0.16),transparent_28%),linear-gradient(135deg,#08080a_0%,#171b22_56%,#350203_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <Link
            href="/dashboard"
            className="mb-6 inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            ← {extra.client.backToDashboard}
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {t.meetings.clientEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight text-white sm:text-5xl">
                {t.meetings.clientHeading}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
                {t.meetings.clientSubtitle}
              </p>
            </div>

            <Link
              href="/dashboard/requests"
              className="rounded-xl px-5 py-3 text-sm font-black text-white shadow-[0_8px_24px_rgba(226,34,39,0.28)] transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {t.meetings.requestViewingCta}
            </Link>
          </div>

          {/* Filter & View Switcher Bar */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {statusFilters.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => {
                    setStatusFilter(f.value);
                    setSelectedDate(null);
                  }}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    statusFilter === f.value
                      ? "border-red-400 bg-red-500/25 text-white"
                      : "border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div
                role="tablist"
                aria-label="Schedule view"
                className="inline-flex rounded-xl border border-white/15 bg-black/40 p-0.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === "list"}
                  onClick={() => setViewMode("list")}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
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
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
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
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
              >
                {t.common.refresh}
              </button>
            </div>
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
                className="rounded-xl border border-red-300/40 bg-red-500/25 px-4 py-2 text-xs font-black uppercase tracking-wider text-white hover:bg-red-500/40"
              >
                {t.common.retry}
              </button>
            </div>
          )}

          {/* Optional Month Calendar */}
          {!loading && viewMode === "calendar" && (
            <div className="mt-6">
              <MeetingCalendarMonth
                meetings={meetings}
                selectedDate={selectedDate}
                onSelectDate={setSelectedDate}
              />
            </div>
          )}

          {selectedDate && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-2.5 text-xs font-bold text-red-100">
              <span>
                {t.meetings.showingDatePrefix}{" "}
                <span className="font-black tabular-nums">{selectedDate}</span>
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

          {loading ? (
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              <div className="h-56 animate-pulse rounded-2xl border border-white/10 bg-white/[0.05]" />
              <div className="h-56 animate-pulse rounded-2xl border border-white/10 bg-white/[0.05]" />
            </div>
          ) : visibleMeetings.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center backdrop-blur-xl">
              <h2 className="font-heading text-2xl font-black text-white sm:text-3xl">
                {selectedDate
                  ? t.meetings.noMeetingsOnDate
                  : t.meetings.noMeetingsEmpty}
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-300">
                {t.meetings.noMeetingsBody}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {selectedDate && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(null)}
                    className="rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white hover:bg-white/20"
                  >
                    {t.meetings.clearDateFilter}
                  </button>
                )}
                <Link
                  href="/dashboard/requests"
                  className="inline-flex rounded-xl px-6 py-3 text-sm font-black text-white shadow-[0_8px_24px_rgba(226,34,39,0.28)] transition hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {t.meetings.goToRequests}
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              {visibleMeetings.map((meeting) => {
                const linkedListing = Array.isArray(meeting.listings)
                  ? meeting.listings[0]
                  : meeting.listings;
                const isEditing = rescheduleDraft?.id === meeting.id;
                const isConfirmingCancel = confirmCancelId === meeting.id;
                const canModify = meeting.status === "scheduled";

                return (
                  <article
                    key={meeting.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-red-300">
                          {meeting.meeting_type} •{" "}
                          {modeLabels[meeting.mode] ?? meeting.mode}
                        </p>
                        <h2 className="font-heading mt-1.5 text-xl font-black text-white">
                          {linkedListing?.title || "Dealer Appointment"}
                        </h2>
                      </div>
                      <span
                        className={`shrink-0 rounded-md border px-2.5 py-1 text-[11px] font-black uppercase ${statusBadge(meeting.status)}`}
                      >
                        {statusLabels[meeting.status] ?? meeting.status}
                      </span>
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/30 p-4 text-xs">
                      <div>
                        <dt className="text-gray-400">
                          {t.meetings.dateLabel}
                        </dt>
                        <dd className="mt-1 text-sm font-black text-white tabular-nums">
                          {meeting.scheduled_date}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gray-400">
                          {t.meetings.timeLabel}
                        </dt>
                        <dd className="mt-1 text-sm font-black text-white tabular-nums">
                          {meeting.scheduled_time.slice(0, 5)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gray-400">
                          {t.meetings.modeLabel}
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-100">
                          {modeLabels[meeting.mode] ?? meeting.mode}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-gray-400">
                          {t.meetings.statusLabel}
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-100">
                          {statusLabels[meeting.status] ?? meeting.status}
                        </dd>
                      </div>
                      <div className="col-span-2">
                        <dt className="text-gray-400">
                          {t.meetings.locationLabel}
                        </dt>
                        <dd className="mt-1 text-sm font-bold text-gray-100">
                          {meeting.location}
                        </dd>
                      </div>
                    </dl>

                    {meeting.note && (
                      <p className="mt-4 text-xs leading-5 text-gray-300">
                        <span className="font-bold text-gray-200">
                          {t.meetings.noteLabel}:
                        </span>{" "}
                        {meeting.note}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs">
                      {meeting.listing_id && (
                        <Link
                          href={`/listings/${meeting.listing_id}`}
                          className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-bold text-white transition hover:bg-white/15"
                        >
                          {t.meetings.viewListing} →
                        </Link>
                      )}
                      {isSafeHttpUrl(meeting.map_link) && (
                        <a
                          href={meeting.map_link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 font-bold text-red-200 transition hover:bg-white/15"
                        >
                          {t.meetings.openMapLink} ↗
                        </a>
                      )}
                    </div>

                    {meeting.mode === "in_person" && meeting.location && (
                      <LocationMap
                        compact
                        heading={t.meetings.locationLabel}
                        title={meeting.meeting_type}
                        address={meeting.location}
                        mapLink={meeting.map_link}
                      />
                    )}

                    {canModify && !isEditing && (
                      <div className="mt-5 flex flex-wrap gap-2.5 border-t border-white/10 pt-4">
                        <button
                          type="button"
                          disabled={busyId === meeting.id}
                          onClick={() => openReschedule(meeting)}
                          className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-xs font-black text-white transition hover:bg-white/20 disabled:opacity-50"
                        >
                          {t.meetings.reschedule}
                        </button>

                        {!isConfirmingCancel ? (
                          <button
                            type="button"
                            disabled={busyId === meeting.id}
                            onClick={() => setConfirmCancelId(meeting.id)}
                            className="rounded-xl border border-red-400/35 bg-red-500/15 px-4 py-2 text-xs font-black text-red-100 transition hover:bg-red-500/30 disabled:opacity-50"
                          >
                            {t.meetings.cancelMeeting}
                          </button>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-red-200">
                              {t.meetings.confirmCancel}
                            </span>
                            <button
                              type="button"
                              disabled={busyId === meeting.id}
                              onClick={() => handleCancelMeeting(meeting.id)}
                              className="rounded-xl bg-[#C7080C] px-3.5 py-2 text-xs font-black text-white hover:bg-[#E22227] disabled:opacity-50"
                            >
                              {busyId === meeting.id
                                ? t.meetings.cancelling
                                : t.meetings.yesCancel}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="rounded-xl border border-white/15 px-3 py-2 text-xs font-bold text-gray-300 hover:bg-white/10"
                            >
                              {t.common.keep}
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {isEditing && rescheduleDraft && (
                      <form
                        onSubmit={handleRescheduleSubmit}
                        className="mt-5 space-y-3.5 border-t border-white/10 pt-4"
                      >
                        <p className="text-xs font-black uppercase tracking-wider text-red-300">
                          {t.meetings.rescheduleHeading}
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`mtg-date-${meeting.id}`}
                              className="block text-xs font-bold text-gray-300"
                            >
                              {t.meetings.newDateLabel}
                            </label>
                            <input
                              id={`mtg-date-${meeting.id}`}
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
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`mtg-time-${meeting.id}`}
                              className="block text-xs font-bold text-gray-300"
                            >
                              {t.meetings.newTimeLabel}
                            </label>
                            <input
                              id={`mtg-time-${meeting.id}`}
                              type="time"
                              required
                              value={rescheduleDraft.time}
                              onChange={(e) =>
                                setRescheduleDraft({
                                  ...rescheduleDraft,
                                  time: e.target.value,
                                })
                              }
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
                            />
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor={`mtg-loc-${meeting.id}`}
                              className="block text-xs font-bold text-gray-300"
                            >
                              {t.meetings.locationLabel}
                            </label>
                            <input
                              id={`mtg-loc-${meeting.id}`}
                              type="text"
                              required
                              value={rescheduleDraft.location}
                              onChange={(e) =>
                                setRescheduleDraft({
                                  ...rescheduleDraft,
                                  location: e.target.value,
                                })
                              }
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`mtg-mode-${meeting.id}`}
                              className="block text-xs font-bold text-gray-300"
                            >
                              {t.meetings.modeLabel}
                            </label>
                            <select
                              id={`mtg-mode-${meeting.id}`}
                              value={rescheduleDraft.mode}
                              onChange={(e) =>
                                setRescheduleDraft({
                                  ...rescheduleDraft,
                                  mode: e.target.value as ApiMeetingMode,
                                })
                              }
                              className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
                            >
                              <option value="in_person" className="bg-[#111319] text-white">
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
                        </div>

                        <div>
                          <label
                            htmlFor={`mtg-note-${meeting.id}`}
                            className="block text-xs font-bold text-gray-300"
                          >
                            {t.meetings.noteOptionalLabel}
                          </label>
                          <input
                            id={`mtg-note-${meeting.id}`}
                            type="text"
                            value={rescheduleDraft.note}
                            onChange={(e) =>
                              setRescheduleDraft({
                                ...rescheduleDraft,
                                note: e.target.value,
                              })
                            }
                            className="mt-1.5 w-full rounded-xl border border-white/15 bg-black/45 px-3 py-2.5 text-xs text-white outline-none focus:border-red-400"
                          />
                        </div>

                        <div className="flex flex-wrap gap-2.5">
                          <button
                            type="submit"
                            disabled={busyId === meeting.id}
                            className="rounded-xl px-4 py-2 text-xs font-black text-white disabled:opacity-50"
                            style={{
                              background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                            }}
                          >
                            {busyId === meeting.id
                              ? t.meetings.saving
                              : t.meetings.saveNewTime}
                          </button>
                          <button
                            type="button"
                            onClick={() => setRescheduleDraft(null)}
                            className="rounded-xl border border-white/15 px-4 py-2 text-xs font-bold text-gray-300 hover:bg-white/10"
                          >
                            {t.common.cancel}
                          </button>
                        </div>
                      </form>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function MeetingsPage() {
  return (
    <ClientAuthGuard>
      <MeetingsContent />
    </ClientAuthGuard>
  );
}
