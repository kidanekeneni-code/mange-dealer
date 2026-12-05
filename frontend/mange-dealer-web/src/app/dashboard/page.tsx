"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ClientAuthGuard, {
  useClientAuth,
} from "../../components/ClientAuthGuard";
import ClientNavbar from "../../components/ClientNavbar";
import {
  DEMO_MEETINGS_STORAGE_KEY,
  DEMO_NOTIFICATIONS_STORAGE_KEY,
  DEMO_REQUESTS_STORAGE_KEY,
  initialDemoMeetings,
  initialDemoNotifications,
  initialDemoRequests,
  loadDemoItems,
} from "../../data/clientDemo";
import {
  getMeetings,
  getNotifications,
  getRequests,
  getSavedListings,
  type ApiClientRequest,
  type ApiMeeting,
  type ApiNotification,
} from "../../lib/api";
import { replaceRawDeadlineCodesInText } from "../../lib/deadlineLabel";
import { getFriendlyErrorMessage } from "../../lib/friendlyError";
import { useTranslations } from "../../lib/i18n";
import { useExtraTranslations } from "../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

type OverviewData = {
  savedCount: number;
  requestsCount: number;
  meetingsCount: number;
  unreadNotifications: number;
  recentRequests: ApiClientRequest[];
  upcomingMeetings: ApiMeeting[];
  recentNotifications: ApiNotification[];
};

type OverviewState = {
  key: string;
  data: OverviewData | null;
  rawErrors: unknown[];
};

function readDemoOverview(): OverviewData {
  let savedCount = 0;
  try {
    const raw = window.localStorage.getItem("mengistuSavedListings") ?? "[]";
    const parsed = JSON.parse(raw);
    savedCount = Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    savedCount = 0;
  }

  const requests = loadDemoItems(DEMO_REQUESTS_STORAGE_KEY, initialDemoRequests);
  const meetings = loadDemoItems(DEMO_MEETINGS_STORAGE_KEY, initialDemoMeetings);
  const notifications = loadDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    initialDemoNotifications,
  );

  return {
    savedCount,
    requestsCount: requests.length,
    meetingsCount: meetings.length,
    unreadNotifications: notifications.filter((n) => !n.is_read).length,
    recentRequests: requests.slice(0, 3),
    upcomingMeetings: meetings
      .filter((m) => m.status === "scheduled")
      .slice(0, 3),
    recentNotifications: notifications.slice(0, 3),
  };
}

function statusTone(status: string): string {
  switch (status) {
    case "approved":
    case "completed":
      return "border-emerald-400/30 bg-emerald-500/15 text-emerald-200";
    case "scheduled":
    case "pending":
      return "border-amber-400/30 bg-amber-500/15 text-amber-200";
    case "declined":
    case "cancelled":
      return "border-red-400/30 bg-red-500/15 text-red-200";
    default:
      return "border-white/15 bg-white/10 text-gray-200";
  }
}

function DashboardOverviewContent() {
  const { user, isDemoMode } = useClientAuth();
  const { t, language } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.client;
  const [reloadTick, setReloadTick] = useState(0);
  const requestKey = `${isDemoMode ? "demo" : user.id}:${reloadTick}`;

  const [state, setState] = useState<OverviewState>({
    key: "",
    data: null,
    rawErrors: [],
  });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          data: readDemoOverview(),
          rawErrors: [],
        });
      });
      return () => controller.abort();
    }

    Promise.allSettled([
      getSavedListings(controller.signal),
      getRequests({ page: 1, limit: 5, signal: controller.signal }),
      getMeetings({ page: 1, limit: 5, signal: controller.signal }),
      getNotifications({ page: 1, limit: 5, signal: controller.signal }),
    ]).then(([savedResult, requestsResult, meetingsResult, notificationsResult]) => {
      if (controller.signal.aborted) return;

      const rawErrors: unknown[] = [];
      const collectError = (reason: unknown) => {
        rawErrors.push(reason);
      };

      const savedData =
        savedResult.status === "fulfilled" ? savedResult.value.data : [];
      if (savedResult.status === "rejected") {
        collectError(savedResult.reason);
      }

      const requestsValue =
        requestsResult.status === "fulfilled" ? requestsResult.value : null;
      if (requestsResult.status === "rejected") {
        collectError(requestsResult.reason);
      }

      const meetingsValue =
        meetingsResult.status === "fulfilled" ? meetingsResult.value : null;
      if (meetingsResult.status === "rejected") {
        collectError(meetingsResult.reason);
      }

      const notificationsValue =
        notificationsResult.status === "fulfilled"
          ? notificationsResult.value
          : null;
      if (notificationsResult.status === "rejected") {
        collectError(notificationsResult.reason);
      }

      setState({
        key: requestKey,
        data: {
          savedCount: savedData.length,
          requestsCount:
            requestsValue?.pagination?.totalRequests ??
            requestsValue?.data.length ??
            0,
          meetingsCount:
            meetingsValue?.pagination?.totalMeetings ??
            meetingsValue?.data.length ??
            0,
          unreadNotifications: notificationsValue?.unreadCount ?? 0,
          recentRequests: requestsValue?.data.slice(0, 3) ?? [],
          upcomingMeetings:
            meetingsValue?.data
              .filter((m) => m.status === "scheduled")
              .slice(0, 3) ?? [],
          recentNotifications: notificationsValue?.data.slice(0, 3) ?? [],
        },
        rawErrors,
      });
    });

    return () => controller.abort();
  }, [isDemoMode, requestKey]);

  const loading = state.key !== requestKey;
  const overview = state.data;
  const errorMessages = Array.from(
    new Set(
      state.rawErrors.map((err) =>
        getFriendlyErrorMessage(err, language, "loadDashboard"),
      ),
    ),
  );
  const error = errorMessages.length > 0 ? errorMessages.join(" • ") : null;

  const kpiCards = [
    {
      label: copy.kpiSaved,
      value: overview?.savedCount ?? 0,
      hint: copy.kpiSavedHint,
      href: "/dashboard/saved",
      cta: copy.kpiSavedCta,
    },
    {
      label: copy.kpiRequests,
      value: overview?.requestsCount ?? 0,
      hint: copy.kpiRequestsHint,
      href: "/dashboard/requests",
      cta: copy.kpiRequestsCta,
    },
    {
      label: copy.kpiMeetings,
      value: overview?.meetingsCount ?? 0,
      hint: copy.kpiMeetingsHint,
      href: "/dashboard/meetings",
      cta: copy.kpiMeetingsCta,
    },
    {
      label: copy.kpiUnread,
      value: overview?.unreadNotifications ?? 0,
      hint: copy.kpiUnreadHint,
      href: "/dashboard/notifications",
      cta: copy.kpiUnreadCta,
    },
  ];

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar unreadCount={overview?.unreadNotifications} />

      <section className="relative overflow-hidden px-5 py-10 sm:px-8 md:px-10 md:py-14">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 14% 18%, rgba(226,34,39,0.2), transparent 32%),
              radial-gradient(circle at 88% 12%, rgba(199,8,12,0.16), transparent 28%),
              linear-gradient(135deg, #08080a 0%, #171b22 58%, #350203 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {copy.overviewEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.welcomeBackPrefix} {user.full_name}.
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
                {copy.overviewSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/explore"
                className="rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
              >
                {copy.exploreListings}
              </Link>
              <Link
                href="/dashboard/requests"
                className="rounded-xl px-5 py-3 text-sm font-black text-white shadow-[0_0_26px_rgba(226,34,39,0.3)] transition hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                {copy.newRequest}
              </Link>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-500/15 p-5"
            >
              <div>
                <p className="text-sm font-black text-red-200">
                  {copy.loadErrorTitle}
                </p>
                <p className="mt-1 text-sm text-red-100/90">{error}</p>
              </div>
              <button
                type="button"
                onClick={() => setReloadTick((n) => n + 1)}
                className="rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-2.5 text-xs font-black uppercase tracking-wider text-white transition hover:bg-red-500/35"
              >
                {t.common.retry}
              </button>
            </div>
          )}

          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {kpiCards.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                className="group flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl transition hover:-translate-y-1 hover:border-red-400/40 hover:bg-white/[0.08]"
              >
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.22em] text-red-200">
                    {card.label}
                  </p>
                  {loading ? (
                    <div className="mt-4 h-11 w-20 animate-pulse rounded-lg bg-white/10" />
                  ) : (
                    <p className="mt-3 text-4xl font-black text-white tabular-nums sm:text-5xl">
                      {card.value}
                    </p>
                  )}
                  <p className="mt-3 text-xs leading-5 text-gray-300">
                    {card.hint}
                  </p>
                </div>
                <p className="mt-5 text-xs font-black uppercase tracking-wider text-red-300 group-hover:text-white">
                  {card.cta} →
                </p>
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-black">
                  {copy.recentRequests}
                </h2>
                <Link
                  href="/dashboard/requests"
                  className="text-xs font-bold text-red-300 hover:text-white"
                >
                  {copy.viewAll} →
                </Link>
              </div>

              {loading ? (
                <div className="mt-5 space-y-3">
                  <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                  <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                </div>
              ) : !overview || overview.recentRequests.length === 0 ? (
                <div className="mt-5 rounded-xl border border-white/10 bg-black/25 p-5 text-sm text-gray-300">
                  <p>{copy.noRequestsYet}</p>
                  <Link
                    href="/dashboard/requests"
                    className="mt-3 inline-block font-bold text-red-300 hover:text-white"
                  >
                    {copy.createFirstRequest} →
                  </Link>
                </div>
              ) : (
                <ul className="mt-5 space-y-3">
                  {overview.recentRequests.map((req) => {
                    const listing = Array.isArray(req.listings)
                      ? req.listings[0]
                      : req.listings;
                    const normStatus = (req.status || "pending")
                      .trim()
                      .toLowerCase();
                    const wantedSummary = [req.category, req.location]
                      .filter(Boolean)
                      .join(" — ");
                    return (
                      <li
                        key={req.id}
                        className="rounded-xl border border-white/10 bg-black/25 p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-white">
                            {listing?.title ||
                              wantedSummary ||
                              copy.requestTypeOptions[req.request_type]?.label ||
                              req.request_type}
                          </p>
                          <span
                            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-black uppercase ${statusTone(normStatus)}`}
                          >
                            {(copy.requestStatuses as Record<string, string>)[
                              normStatus
                            ] ?? req.status}
                          </span>
                        </div>
                        <p className="mt-1.5 line-clamp-2 text-xs text-gray-300">
                          {replaceRawDeadlineCodesInText(
                            req.message,
                            extra.wanted.deadlineOptions,
                          )}
                        </p>
                        <p className="mt-2 text-[11px] text-gray-400">
                          {copy.typeLabel}:{" "}
                          {copy.requestTypeOptions[req.request_type]?.label ??
                            req.request_type}
                          {req.preferred_date
                            ? ` • ${copy.preferredLabel}: ${req.preferred_date}`
                            : ""}
                          {req.deadline
                            ? ` • ${copy.deadlineLabel}: ${req.deadline}`
                            : ""}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-black">
                  {copy.upcomingMeetings}
                </h2>
                <Link
                  href="/dashboard/meetings"
                  className="text-xs font-bold text-red-300 hover:text-white"
                >
                  {copy.viewAll} →
                </Link>
              </div>

              {loading ? (
                <div className="mt-5 space-y-3">
                  <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                  <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                </div>
              ) : !overview || overview.upcomingMeetings.length === 0 ? (
                <div className="mt-5 rounded-xl border border-white/10 bg-black/25 p-5 text-sm text-gray-300">
                  <p>{copy.noMeetingsRightNow}</p>
                  <p className="mt-2 text-xs text-gray-400">
                    {copy.noMeetingsHint}
                  </p>
                </div>
              ) : (
                <ul className="mt-5 space-y-3">
                  {overview.upcomingMeetings.map((mtg) => {
                    const listing = Array.isArray(mtg.listings)
                      ? mtg.listings[0]
                      : mtg.listings;
                    const meetingStatusLabels: Record<string, string> = {
                      scheduled: t.meetings.scheduled,
                      completed: t.meetings.completed,
                      cancelled: t.meetings.cancelled,
                    };
                    const meetingModeLabels: Record<string, string> = {
                      in_person: t.meetings.modeInPerson,
                      phone: t.meetings.modePhone,
                      video: t.meetings.modeVideo,
                    };
                    return (
                      <li
                        key={mtg.id}
                        className="rounded-xl border border-white/10 bg-black/25 p-4"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-white">
                            {listing?.title || mtg.meeting_type}
                          </p>
                          <span
                            className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-black uppercase ${statusTone(mtg.status)}`}
                          >
                            {meetingStatusLabels[mtg.status] ?? mtg.status}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs font-semibold text-red-200 tabular-nums">
                          {mtg.scheduled_date} {copy.atTime}{" "}
                          {mtg.scheduled_time}
                        </p>
                        <p className="mt-1 text-xs text-gray-300">
                          {mtg.location} •{" "}
                          {meetingModeLabels[mtg.mode] ??
                            mtg.mode.replace("_", " ")}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-xl font-black">
                  {copy.latestNotifications}
                </h2>
                <Link
                  href="/dashboard/notifications"
                  className="text-xs font-bold text-red-300 hover:text-white"
                >
                  {copy.openInbox} →
                </Link>
              </div>

              {loading ? (
                <div className="mt-5 space-y-3">
                  <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                  <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                </div>
              ) : !overview || overview.recentNotifications.length === 0 ? (
                <div className="mt-5 rounded-xl border border-white/10 bg-black/25 p-5 text-sm text-gray-300">
                  <p>{copy.allCaughtUp}</p>
                </div>
              ) : (
                <ul className="mt-5 space-y-3">
                  {overview.recentNotifications.map((item) => (
                    <li
                      key={item.id}
                      className={`rounded-xl border p-4 ${
                        item.is_read
                          ? "border-white/10 bg-black/20"
                          : "border-red-400/35 bg-red-500/10"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-white">
                          {replaceRawDeadlineCodesInText(
                            item.title,
                            extra.wanted.deadlineOptions,
                          )}
                        </p>
                        {!item.is_read && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#E22227]" />
                        )}
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs text-gray-300">
                        {replaceRawDeadlineCodesInText(
                          item.message,
                          extra.wanted.deadlineOptions,
                        )}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <ClientAuthGuard>
      <DashboardOverviewContent />
    </ClientAuthGuard>
  );
}