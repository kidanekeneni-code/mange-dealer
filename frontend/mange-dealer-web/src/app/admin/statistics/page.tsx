"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import {
  DEMO_ADMIN_CLIENTS_KEY,
  DEMO_ADMIN_LISTINGS_KEY,
  DEMO_ADMIN_MEETINGS_KEY,
  DEMO_ADMIN_NOTIFS_KEY,
  DEMO_ADMIN_REQUESTS_KEY,
  initialDemoAdminClients,
  initialDemoAdminListings,
  initialDemoAdminMeetings,
  initialDemoAdminNotifications,
  initialDemoAdminRequests,
  loadAdminDemoData,
  type AdminClientRecord,
} from "../../../data/adminDemo";
import {
  getAdminClientsApi,
  getAdminListings,
  getMeetings,
  getNotifications,
  getRequests,
  type ApiAdminClient,
  type ApiClientRequest,
  type ApiListing,
  type ApiMeeting,
} from "../../../lib/api";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
import { useTranslations } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";

type StatsRawData = {
  listings: ApiListing[];
  requests: ApiClientRequest[];
  meetings: ApiMeeting[];
  clients: AdminClientRecord[];
  unreadNotifications: number;
};

type WeekBucket = {
  label: string;
  requests: number;
  meetings: number;
};

function startOfDayMs(daysOffset: number): number {
  const dt = new Date();
  dt.setHours(0, 0, 0, 0);
  dt.setDate(dt.getDate() + daysOffset);
  return dt.getTime();
}

function shortMonthDay(ms: number): string {
  return new Date(ms).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function deriveClientsFromLive(
  registeredClients: ApiAdminClient[],
  requests: ApiClientRequest[],
  meetings: ApiMeeting[],
): AdminClientRecord[] {
  const map = new Map<string, AdminClientRecord>();
  const emailToId = new Map<string, string>();

  for (const c of registeredClients) {
    const emailNorm = c.email?.trim().toLowerCase();
    map.set(c.id, {
      id: c.id,
      full_name: c.full_name,
      email: c.email || "—",
      phone: c.phone || "—",
      status: c.is_active === false ? "inactive" : "active",
      created_at: c.created_at,
    });
    if (emailNorm) emailToId.set(emailNorm, c.id);
  }

  for (const req of requests) {
    const emailNorm = req.email?.trim().toLowerCase();
    const mappedByEmail = emailNorm ? emailToId.get(emailNorm) : undefined;
    const id = req.user_id || mappedByEmail || emailNorm || req.phone || req.id;
    if (!map.has(id)) {
      map.set(id, {
        id,
        full_name: req.client_name,
        email: req.email || "—",
        phone: req.phone || "—",
        status: "active",
        created_at: req.created_at,
      });
    }
  }

  for (const mtg of meetings) {
    const id = mtg.user_id || mtg.phone || mtg.id;
    if (!map.has(id)) {
      map.set(id, {
        id,
        full_name: mtg.client_name,
        email: "—",
        phone: mtg.phone || "—",
        status: "active",
        created_at: mtg.created_at,
      });
    }
  }

  return Array.from(map.values());
}

function buildWeeklyBuckets(
  requests: ApiClientRequest[],
  meetings: ApiMeeting[],
): WeekBucket[] {
  // 4 rolling 7-day buckets ending 6 days from now so upcoming scheduled meetings this week also appear
  const todayStart = startOfDayMs(0);
  const dayMs = 24 * 60 * 60 * 1000;
  const buckets: { start: number; end: number; label: string; requests: number; meetings: number }[] =
    [
      {
        start: todayStart - 21 * dayMs,
        end: todayStart - 14 * dayMs,
        label: shortMonthDay(todayStart - 21 * dayMs),
        requests: 0,
        meetings: 0,
      },
      {
        start: todayStart - 14 * dayMs,
        end: todayStart - 7 * dayMs,
        label: shortMonthDay(todayStart - 14 * dayMs),
        requests: 0,
        meetings: 0,
      },
      {
        start: todayStart - 7 * dayMs,
        end: todayStart,
        label: shortMonthDay(todayStart - 7 * dayMs),
        requests: 0,
        meetings: 0,
      },
      {
        start: todayStart,
        end: todayStart + 7 * dayMs,
        label: shortMonthDay(todayStart),
        requests: 0,
        meetings: 0,
      },
    ];

  for (const req of requests) {
    const ts = new Date(req.created_at).getTime();
    if (Number.isNaN(ts)) continue;
    // Place recent requests (last 7 days including today) in the latest bucket if created today
    for (let i = buckets.length - 1; i >= 0; i--) {
      if (ts >= buckets[i].start && ts < buckets[i].end) {
        buckets[i].requests += 1;
        break;
      }
    }
  }

  for (const mtg of meetings) {
    const schedTs = mtg.scheduled_date
      ? new Date(`${mtg.scheduled_date.slice(0, 10)}T12:00:00`).getTime()
      : new Date(mtg.created_at).getTime();
    if (Number.isNaN(schedTs)) continue;
    for (let i = buckets.length - 1; i >= 0; i--) {
      if (schedTs >= buckets[i].start && schedTs < buckets[i].end) {
        buckets[i].meetings += 1;
        break;
      }
    }
  }

  return buckets.map(({ label, requests: r, meetings: m }) => ({
    label,
    requests: r,
    meetings: m,
  }));
}

function AdminStatisticsContent() {
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const s = extra.adminStats;

  const [reloadTick, setReloadTick] = useState(0);
  const [hoveredDonutIdx, setHoveredDonutIdx] = useState<number | null>(null);
  const [hoveredWeekIdx, setHoveredWeekIdx] = useState<number | null>(null);
  const requestKey = `${isDemoMode ? "demo" : user.id}:${reloadTick}`;

  const [state, setState] = useState<{
    key: string;
    data: StatsRawData | null;
    rawError: unknown | null;
  }>({ key: "", data: null, rawError: null });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const listings = loadAdminDemoData(
          DEMO_ADMIN_LISTINGS_KEY,
          initialDemoAdminListings,
        );
        const requests = loadAdminDemoData(
          DEMO_ADMIN_REQUESTS_KEY,
          initialDemoAdminRequests,
        );
        const meetings = loadAdminDemoData(
          DEMO_ADMIN_MEETINGS_KEY,
          initialDemoAdminMeetings,
        );
        const clients = loadAdminDemoData(
          DEMO_ADMIN_CLIENTS_KEY,
          initialDemoAdminClients,
        );
        const notifs = loadAdminDemoData(
          DEMO_ADMIN_NOTIFS_KEY,
          initialDemoAdminNotifications,
        );
        setState({
          key: requestKey,
          data: {
            listings,
            requests,
            meetings,
            clients,
            unreadNotifications: notifs.filter((n) => !n.is_read).length,
          },
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    Promise.all([
      getAdminListings({ page: 1, limit: 200, signal: controller.signal }),
      getRequests({ page: 1, limit: 200, signal: controller.signal }),
      getMeetings({ page: 1, limit: 200, signal: controller.signal }),
      getNotifications({ page: 1, limit: 10, signal: controller.signal }),
      getAdminClientsApi({ signal: controller.signal }).catch(() => ({
        success: true,
        message: "",
        data: [] as ApiAdminClient[],
      })),
    ])
      .then(([listingsRes, requestsRes, meetingsRes, notifsRes, clientsRes]) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          data: {
            listings: listingsRes.data,
            requests: requestsRes.data,
            meetings: meetingsRes.data,
            clients: deriveClientsFromLive(
              clientsRes.data ?? [],
              requestsRes.data,
              meetingsRes.data,
            ),
            unreadNotifications: notifsRes.unreadCount ?? 0,
          },
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          data: null,
          rawError: err,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, requestKey]);

  const loading = state.key !== requestKey;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadStats")
    : null;

  const computed = useMemo(() => {
    const listings = state.data?.listings ?? [];
    const requests = state.data?.requests ?? [];
    const meetings = state.data?.meetings ?? [];
    const clients = state.data?.clients ?? [];

    const sevenDaysAgoMs = startOfDayMs(-6);
    const todayStart = startOfDayMs(0);
    const weekEnd = startOfDayMs(7);

    const publishedListings = listings.filter(
      (l) => l.status === "published",
    ).length;
    const activeClients = clients.filter((c) => c.status === "active").length;

    const newRequestsThisWeek = requests.filter((r) => {
      const ts = new Date(r.created_at).getTime();
      return !Number.isNaN(ts) && ts >= sevenDaysAgoMs;
    }).length;

    const meetingsThisWeek = meetings.filter((m) => {
      if (m.status === "cancelled") return false;
      const schedMs = m.scheduled_date
        ? new Date(`${m.scheduled_date.slice(0, 10)}T12:00:00`).getTime()
        : NaN;
      return !Number.isNaN(schedMs) && schedMs >= todayStart && schedMs < weekEnd;
    }).length;

    const reqApproved = requests.filter(
      (r) => String(r.status || "").trim().toLowerCase() === "approved",
    ).length;
    const reqPending = requests.filter(
      (r) => String(r.status || "").trim().toLowerCase() === "pending",
    ).length;
    const reqCompleted = requests.filter(
      (r) => String(r.status || "").trim().toLowerCase() === "completed",
    ).length;
    const reqDeclined = requests.filter(
      (r) => String(r.status || "").trim().toLowerCase() === "declined",
    ).length;

    const realEstateCount = listings.filter(
      (l) => l.category === "real_estate",
    ).length;
    const vehicleCount = listings.filter((l) => l.category === "vehicle").length;

    const statusPublished = listings.filter(
      (l) => l.status === "published",
    ).length;
    const statusDraft = listings.filter((l) => l.status === "draft").length;
    const statusReserved = listings.filter(
      (l) => l.status === "reserved",
    ).length;
    const statusClosed = listings.filter(
      (l) => l.status === "sold" || l.status === "rented",
    ).length;

    const weeklyBuckets = buildWeeklyBuckets(requests, meetings);

    return {
      totalListings: listings.length,
      publishedListings,
      totalClients: clients.length,
      activeClients,
      newRequestsThisWeek,
      pendingRequests: reqPending,
      meetingsThisWeek,
      scheduledMeetings: meetings.filter((m) => m.status === "scheduled").length,
      totalRequests: requests.length,
      donutSegments: [
        {
          key: "approved",
          label: s.statusApproved,
          value: reqApproved,
          color: "var(--theme-accent)",
        },
        {
          key: "pending",
          label: s.statusPending,
          value: reqPending,
          color: "#F59E0B",
        },
        {
          key: "completed",
          label: s.statusCompleted,
          value: reqCompleted,
          color: "#10B981",
        },
        {
          key: "declined",
          label: s.statusDeclined,
          value: reqDeclined,
          color: "#6B7280",
        },
      ],
      listingBars: [
        { label: s.statusPublished, value: statusPublished, accent: true },
        { label: s.statusDraft, value: statusDraft, accent: false },
        { label: s.statusReserved, value: statusReserved, accent: false },
        { label: s.statusClosed, value: statusClosed, accent: true },
      ],
      categoryBars: [
        { label: s.categoryRealEstate, value: realEstateCount },
        { label: s.categoryVehicles, value: vehicleCount },
      ],
      weeklyBuckets,
    };
  }, [state.data, s]);

  // Donut SVG math
  const donutRadius = 64;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutTotal = Math.max(
    1,
    computed.donutSegments.reduce((acc, seg) => acc + seg.value, 0),
  );
  const donutArcs = computed.donutSegments.reduce<
    {
      key: string;
      label: string;
      value: number;
      color: string;
      dashLength: number;
      offset: number;
      pct: number;
    }[]
  >((acc, seg) => {
    const prevUsed = acc.reduce((sum, item) => sum + item.dashLength, 0);
    const ratio = computed.totalRequests > 0 ? seg.value / donutTotal : 0;
    const dashLength = ratio * donutCircumference;
    acc.push({
      ...seg,
      dashLength,
      offset: -prevUsed,
      pct: computed.totalRequests > 0 ? Math.round(ratio * 100) : 0,
    });
    return acc;
  }, []);

  // Trend chart SVG math
  const chartW = 520;
  const chartH = 210;
  const padX = 42;
  const padTop = 22;
  const padBottom = 34;
  const innerW = chartW - padX * 2;
  const innerH = chartH - padTop - padBottom;
  const maxTrendVal = Math.max(
    3,
    ...computed.weeklyBuckets.flatMap((b) => [b.requests, b.meetings]),
  );

  const trendPoints = computed.weeklyBuckets.map((bucket, idx) => {
    const x =
      padX +
      (idx / Math.max(1, computed.weeklyBuckets.length - 1)) * innerW;
    const yReq = padTop + innerH - (bucket.requests / maxTrendVal) * innerH;
    const yMtg = padTop + innerH - (bucket.meetings / maxTrendVal) * innerH;
    return { ...bucket, x, yReq, yMtg };
  });

  const reqLinePath = trendPoints
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.yReq.toFixed(1)}`)
    .join(" ");
  const reqAreaPath =
    trendPoints.length > 0
      ? `${reqLinePath} L ${trendPoints[trendPoints.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${trendPoints[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : "";
  const mtgLinePath = trendPoints
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.yMtg.toFixed(1)}`)
    .join(" ");

  const maxListingBar = Math.max(
    1,
    ...computed.listingBars.map((b) => b.value),
  );

  const kpis = [
    {
      label: s.kpiTotalListings,
      value: computed.totalListings,
      sub: `${computed.publishedListings} ${s.kpiPublishedSuffix}`,
    },
    {
      label: s.kpiActiveClients,
      value: computed.activeClients,
      sub: `${computed.totalClients} ${s.kpiTotalClientsSuffix}`,
    },
    {
      label: s.kpiRequestsWeek,
      value: computed.newRequestsThisWeek,
      sub: `${computed.pendingRequests} ${s.kpiPendingSuffix}`,
    },
    {
      label: s.kpiMeetingsWeek,
      value: computed.meetingsThisWeek,
      sub: `${computed.scheduledMeetings} ${s.kpiScheduledSuffix}`,
    },
  ];

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <AdminNavbar unreadCount={state.data?.unreadNotifications} />

      <section className="relative overflow-hidden px-4 py-8 sm:px-8 md:px-10 md:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: "var(--theme-stats-hero-bg)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-xs font-bold tracking-wider uppercase text-[#E22227]">
                {s.pageEyebrow}
              </p>
              <h1 className="font-heading mt-2 text-3xl font-black leading-tight text-white sm:text-5xl">
                {s.pageTitle}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-300">
                {s.pageSubtitle}
              </p>
              {isDemoMode && (
                <p className="mt-1.5 text-xs font-semibold text-red-300">
                  {s.demoNote}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/admin"
                className="min-h-[40px] inline-flex items-center rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
              >
                ← {s.backToWorkday}
              </Link>
              <button
                type="button"
                onClick={() => setReloadTick((n) => n + 1)}
                className="min-h-[40px] cursor-pointer rounded-xl bg-[#E22227] px-4 py-2 text-xs font-black text-white transition hover:bg-[#C7080C]"
              >
                {t.common.refresh}
              </button>
            </div>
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
                className="rounded-lg border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-bold text-white"
              >
                {t.common.retry}
              </button>
            </div>
          )}

          {/* 4 Headline Metrics Strip */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-[#11131a]/90 p-5"
              >
                <p className="text-xs font-semibold text-gray-400">
                  {item.label}
                </p>
                {loading ? (
                  <div className="mt-3 h-10 w-20 animate-pulse rounded-lg bg-white/10" />
                ) : (
                  <p className="font-heading mt-2.5 text-4xl font-black text-white tabular-nums">
                    {item.value}
                  </p>
                )}
                <p className="mt-2 text-xs font-medium text-red-300 tabular-nums">
                  {item.sub}
                </p>
              </div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            {/* Chart 1: Requests Donut Chart */}
            <section
              aria-labelledby="stats-donut-title"
              className="rounded-2xl border border-white/10 bg-[#11131a]/90 p-5 sm:p-6 lg:col-span-5"
            >
              <h2
                id="stats-donut-title"
                className="font-heading text-lg font-black text-white sm:text-xl"
              >
                {s.chartRequestsTitle}
              </h2>
              <p className="mt-1 text-xs text-gray-400">
                {s.chartRequestsSubtitle}
              </p>

              <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
                <div className="relative h-44 w-44 shrink-0">
                  <svg
                    role="img"
                    aria-label={s.chartRequestsTitle}
                    viewBox="0 0 160 160"
                    className="h-full w-full -rotate-90"
                  >
                    <defs>
                      <filter id="redGlow">
                        <feGaussianBlur stdDeviation="2.5" result="blur" />
                        <feMerge>
                          <feMergeNode in="blur" />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>
                    <circle
                      cx="80"
                      cy="80"
                      r={donutRadius}
                      fill="none"
                      stroke="var(--theme-border-subtle)"
                      strokeWidth="16"
                    />
                    {donutArcs.map((arc, idx) =>
                      arc.dashLength > 0 ? (
                        <circle
                          key={arc.key}
                          cx="80"
                          cy="80"
                          r={donutRadius}
                          fill="none"
                          stroke={arc.color}
                          strokeWidth={hoveredDonutIdx === idx ? "20" : "16"}
                          strokeDasharray={`${arc.dashLength} ${donutCircumference}`}
                          strokeDashoffset={arc.offset}
                          strokeLinecap="butt"
                          filter={arc.key === "approved" ? "url(#redGlow)" : undefined}
                          className="cursor-pointer transition-all duration-200"
                          onMouseEnter={() => setHoveredDonutIdx(idx)}
                          onMouseLeave={() => setHoveredDonutIdx(null)}
                        />
                      ) : null,
                    )}
                  </svg>
                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-heading text-3xl font-black text-white tabular-nums">
                      {hoveredDonutIdx !== null
                        ? donutArcs[hoveredDonutIdx].value
                        : computed.totalRequests}
                    </span>
                    <span className="mt-0.5 text-[11px] font-semibold text-gray-400">
                      {hoveredDonutIdx !== null
                        ? donutArcs[hoveredDonutIdx].label
                        : s.totalLabel}
                    </span>
                  </div>
                </div>

                <ul className="w-full flex-1 space-y-3">
                  {donutArcs.map((arc, idx) => (
                    <li
                      key={arc.key}
                      onMouseEnter={() => setHoveredDonutIdx(idx)}
                      onMouseLeave={() => setHoveredDonutIdx(null)}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs transition ${
                        hoveredDonutIdx === idx ? "bg-white/[0.06]" : ""
                      }`}
                    >
                      <span className="flex items-center gap-2.5 font-semibold text-gray-200">
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 rounded-sm"
                          style={{ backgroundColor: arc.color }}
                        />
                        {arc.label}
                      </span>
                      <span className="font-mono font-bold text-white tabular-nums">
                        {arc.value}{" "}
                        <span className="text-gray-400">({arc.pct}%)</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Chart 2: Weekly Activity Trend (SVG Area + Line Chart) */}
            <section
              aria-labelledby="stats-trend-title"
              className="rounded-2xl border border-white/10 bg-[#11131a]/90 p-5 sm:p-6 lg:col-span-7"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2
                    id="stats-trend-title"
                    className="font-heading text-lg font-black text-white sm:text-xl"
                  >
                    {s.chartTrendTitle}
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    {s.chartTrendSubtitle}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-xs font-semibold">
                  <span className="flex items-center gap-1.5 text-red-200">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-sm bg-[#E22227]"
                    />
                    {s.seriesRequests}
                  </span>
                  <span className="flex items-center gap-1.5 text-gray-200">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: "var(--theme-text-primary)" }}
                    />
                    {s.seriesMeetings}
                  </span>
                </div>
              </div>

              <div className="mt-5 w-full overflow-x-auto">
                <svg
                  role="img"
                  aria-label={s.chartTrendTitle}
                  viewBox={`0 0 ${chartW} ${chartH}`}
                  className="h-52 w-full min-w-[300px]"
                >
                  <defs>
                    <linearGradient id="reqAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--theme-accent)" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="var(--theme-accent)" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal gridlines */}
                  {[0, 0.33, 0.66, 1].map((frac, idx) => {
                    const y = padTop + innerH * (1 - frac);
                    const tickVal = Math.round(maxTrendVal * frac);
                    return (
                      <g key={idx}>
                        <line
                          x1={padX}
                          y1={y}
                          x2={chartW - padX}
                          y2={y}
                          stroke="var(--theme-border-subtle)"
                          strokeDasharray="3 4"
                        />
                        <text
                          x={padX - 10}
                          y={y + 4}
                          textAnchor="end"
                          fill="var(--theme-chart-muted)"
                          fontSize="10"
                          fontFamily="monospace"
                        >
                          {tickVal}
                        </text>
                      </g>
                    );
                  })}

                  {/* Crimson area fill + glowing trend line for Requests */}
                  {reqAreaPath && (
                    <path d={reqAreaPath} fill="url(#reqAreaGrad)" />
                  )}
                  {reqLinePath && (
                    <path
                      d={reqLinePath}
                      fill="none"
                      stroke="var(--theme-accent)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Crisp line for Meetings */}
                  {mtgLinePath && (
                    <path
                      d={mtgLinePath}
                      fill="none"
                      stroke="var(--theme-text-primary)"
                      strokeWidth="2.5"
                      strokeDasharray="6 4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Interactive points + X-axis labels */}
                  {trendPoints.map((pt, idx) => {
                    const isFocused = hoveredWeekIdx === idx;
                    return (
                      <g
                        key={pt.label}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredWeekIdx(idx)}
                        onMouseLeave={() => setHoveredWeekIdx(null)}
                      >
                        <line
                          x1={pt.x}
                          y1={padTop}
                          x2={pt.x}
                          y2={padTop + innerH}
                          stroke={isFocused ? "var(--theme-accent)" : "transparent"}
                          strokeOpacity={isFocused ? 0.45 : 1}
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.yReq}
                          r={isFocused ? 6 : 4.5}
                          fill="var(--theme-accent)"
                          stroke="var(--background)"
                          strokeWidth="2"
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.yMtg}
                          r={isFocused ? 5.5 : 4}
                          fill="var(--theme-text-primary)"
                          stroke="var(--background)"
                          strokeWidth="2"
                        />
                        <text
                          x={pt.x}
                          y={chartH - 10}
                          textAnchor="middle"
                          fill={
                            isFocused
                              ? "var(--theme-text-primary)"
                              : "var(--theme-chart-muted)"
                          }
                          fontSize="11"
                          fontWeight={isFocused ? "700" : "500"}
                        >
                          {pt.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Compact hover / latest readout row */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs text-gray-300">
                {(() => {
                  const activePt =
                    hoveredWeekIdx !== null
                      ? computed.weeklyBuckets[hoveredWeekIdx]
                      : computed.weeklyBuckets[computed.weeklyBuckets.length - 1];
                  if (!activePt) return <span>{s.noDataYet}</span>;
                  return (
                    <>
                      <span className="font-bold text-white">
                        {activePt.label}
                      </span>
                      <span className="font-mono tabular-nums">
                        {s.seriesRequests}:{" "}
                        <strong className="text-red-300">
                          {activePt.requests}
                        </strong>{" "}
                        · {s.seriesMeetings}:{" "}
                        <strong className="text-white">
                          {activePt.meetings}
                        </strong>
                      </span>
                    </>
                  );
                })()}
              </div>
            </section>

            {/* Chart 3: Listings Bar Chart (Status + Category Mix) */}
            <section
              aria-labelledby="stats-bars-title"
              className="rounded-2xl border border-white/10 bg-[#11131a]/90 p-5 sm:p-6 lg:col-span-12"
            >
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2
                    id="stats-bars-title"
                    className="font-heading text-lg font-black text-white sm:text-xl"
                  >
                    {s.chartListingsTitle}
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    {s.chartListingsSubtitle}
                  </p>
                </div>

                {/* Category summary inline */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-gray-300 tabular-nums">
                  {computed.categoryBars.map((cat) => (
                    <span key={cat.label}>
                      {cat.label}:{" "}
                      <strong className="text-white">{cat.value}</strong>
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {computed.listingBars.map((bar) => {
                  const widthPct = Math.round(
                    (bar.value / maxListingBar) * 100,
                  );
                  return (
                    <div
                      key={bar.label}
                      className="flex flex-col justify-between rounded-xl border border-white/10 bg-black/35 p-4"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-semibold text-gray-300">
                          {bar.label}
                        </span>
                        <span className="font-mono text-2xl font-black text-white tabular-nums">
                          {bar.value}
                        </span>
                      </div>

                      <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.max(bar.value > 0 ? 12 : 0, widthPct)}%`,
                            background: bar.accent
                              ? "var(--theme-btn-gradient)"
                              : "linear-gradient(90deg, var(--theme-border), var(--theme-chart-muted))",
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function AdminStatisticsPage() {
  return (
    <AdminAuthGuard>
      <AdminStatisticsContent />
    </AdminAuthGuard>
  );
}
