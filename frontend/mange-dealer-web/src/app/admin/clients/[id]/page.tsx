"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../../components/AdminAuthGuard";
import AdminNavbar from "../../../../components/AdminNavbar";
import {
  DEMO_ADMIN_CLIENT_NOTIFS_KEY,
  DEMO_ADMIN_CLIENT_SAVED_KEY,
  DEMO_ADMIN_CLIENTS_KEY,
  DEMO_ADMIN_LISTINGS_KEY,
  DEMO_ADMIN_MEETINGS_KEY,
  DEMO_ADMIN_REQUESTS_KEY,
  initialDemoAdminClients,
  initialDemoAdminListings,
  initialDemoAdminMeetings,
  initialDemoAdminRequests,
  initialDemoClientNotifications,
  initialDemoClientSavedListings,
  loadAdminDemoData,
  type AdminClientRecord,
} from "../../../../data/adminDemo";
import {
  DEMO_NOTIFICATIONS_STORAGE_KEY,
  initialDemoNotifications,
  loadDemoItems,
} from "../../../../data/clientDemo";
import { listings as staticListings } from "../../../../data/listings";
import {
  getAdminClientsApi,
  getMeetings,
  getRequests,
  type ApiAdminClient,
  type ApiClientRequest,
  type ApiMeeting,
  type ApiNotification,
} from "../../../../lib/api";
import { replaceRawDeadlineCodesInText } from "../../../../lib/deadlineLabel";
import { getFriendlyErrorMessage } from "../../../../lib/friendlyError";
import { useTranslations } from "../../../../lib/i18n";
import { useExtraTranslations } from "../../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
};

type SavedListingSummary = {
  id: string;
  title: string;
  category: "real_estate" | "vehicle";
  listingType: "sale" | "rent";
  location: string;
  priceLabel: string;
  description: string;
  href: string;
};

type LastBusinessKind = "meeting" | "request" | "saved_listing";

type LastBusinessSummary = {
  kind: LastBusinessKind;
  category: "real_estate" | "vehicle" | null;
  listingType: "sale" | "rent" | null;
  activityLabel: string | null;
  dateIso: string;
  scheduledLabel: string | null;
  preferredLabel: string | null;
  place: string;
  listingTitle: string;
  listingHref: string | null;
  status: string;
  amount: string | null;
  detailsText: string | null;
  adminNote: string | null;
  dealDeadline: string | null;
};

type ClientDetailData = {
  client: AdminClientRecord | null;
  savedListings: SavedListingSummary[];
  requests: ApiClientRequest[];
  meetings: ApiMeeting[];
  notifications: ApiNotification[];
  lastBusiness: LastBusinessSummary | null;
};

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function requestStatusBadgeClass(status: string): string {
  switch (status.trim().toLowerCase()) {
    case "approved":
      return "border-emerald-400/35 bg-emerald-500/15 text-emerald-200";
    case "completed":
      return "border-sky-400/35 bg-sky-500/15 text-sky-200";
    case "declined":
    case "cancelled":
      return "border-red-400/35 bg-red-500/15 text-red-200";
    default:
      return "border-amber-400/35 bg-amber-500/15 text-amber-200";
  }
}

function meetingStatusBadgeClass(status: string): string {
  switch (status.trim().toLowerCase()) {
    case "completed":
      return "border-emerald-400/35 bg-emerald-500/15 text-emerald-200";
    case "cancelled":
      return "border-red-400/35 bg-red-500/15 text-red-200";
    case "rescheduled":
      return "border-amber-400/35 bg-amber-500/15 text-amber-200";
    default:
      return "border-sky-400/35 bg-sky-500/15 text-sky-200";
  }
}

function matchesClientRequest(
  req: ApiClientRequest,
  client: AdminClientRecord,
): boolean {
  if (req.user_id && req.user_id === client.id) return true;
  if (req.email && req.email.toLowerCase() === client.email.toLowerCase()) {
    return true;
  }
  return req.client_name.toLowerCase() === client.full_name.toLowerCase();
}

function matchesClientMeeting(
  mtg: ApiMeeting,
  client: AdminClientRecord,
): boolean {
  if (mtg.user_id && mtg.user_id === client.id) return true;
  if (mtg.phone && mtg.phone === client.phone) return true;
  return mtg.client_name.toLowerCase() === client.full_name.toLowerCase();
}

function formatListingPrice(
  price?: number | null,
  currency?: string | null,
  listingType?: string | null,
): string | null {
  if (typeof price !== "number" || Number.isNaN(price)) return null;
  const formatted =
    (currency || "USD") === "USD"
      ? `$${price.toLocaleString()}`
      : `${price.toLocaleString()} ${currency}`;
  return listingType === "rent" ? `${formatted} / month` : formatted;
}

function buildLastBusiness(
  client: AdminClientRecord,
  requests: ApiClientRequest[],
  meetings: ApiMeeting[],
  savedListings: SavedListingSummary[],
): LastBusinessSummary | null {
  type Candidate = { timestamp: number; summary: LastBusinessSummary };
  const candidates: Candidate[] = [];

  for (const mtg of meetings) {
    const listing = Array.isArray(mtg.listings)
      ? mtg.listings[0]
      : mtg.listings;
    const linkedRequest = mtg.request_id
      ? requests.find((r) => r.id === mtg.request_id)
      : requests.find(
          (r) => mtg.listing_id && r.listing_id === mtg.listing_id,
        );
    const linkedListing = linkedRequest
      ? Array.isArray(linkedRequest.listings)
        ? linkedRequest.listings[0]
        : linkedRequest.listings
      : null;

    const amount =
      linkedRequest?.budget ||
      formatListingPrice(
        linkedListing?.price,
        linkedListing?.currency,
        linkedListing?.listing_type,
      ) ||
      savedListings.find((s) => s.id === mtg.listing_id)?.priceLabel ||
      null;

    const listingHref = mtg.listing_id
      ? savedListings.find((s) => s.id === mtg.listing_id)?.href ??
        (linkedListing?.status === "published"
          ? `/listings/${encodeURIComponent(mtg.listing_id)}`
          : "/admin/listings")
      : null;

    const ts = new Date(mtg.created_at || mtg.scheduled_date).getTime();
    candidates.push({
      timestamp: Number.isNaN(ts) ? 0 : ts,
      summary: {
        kind: "meeting",
        category:
          listing?.category === "vehicle" || listing?.category === "real_estate"
            ? listing.category
            : linkedRequest?.category === "vehicle" ||
                linkedRequest?.category === "real_estate"
              ? linkedRequest.category
              : null,
        listingType:
          listing?.listing_type === "rent" || listing?.listing_type === "sale"
            ? listing.listing_type
            : linkedListing?.listing_type === "rent" ||
                linkedListing?.listing_type === "sale"
              ? linkedListing.listing_type
              : null,
        activityLabel: mtg.meeting_type || null,
        dateIso: mtg.created_at || mtg.scheduled_date,
        scheduledLabel: `${mtg.scheduled_date} ${mtg.scheduled_time.slice(0, 5)}`,
        preferredLabel: null,
        place: mtg.location || listing?.city || "—",
        listingTitle: listing?.title || mtg.meeting_type,
        listingHref,
        status: mtg.status,
        amount,
        detailsText: mtg.note || linkedRequest?.message || null,
        adminNote: linkedRequest?.admin_notes || null,
        dealDeadline: mtg.deal_deadline || null,
      },
    });
  }

  for (const req of requests) {
    const listing = Array.isArray(req.listings)
      ? req.listings[0]
      : req.listings;
    const amount =
      req.budget ||
      formatListingPrice(
        listing?.price,
        listing?.currency,
        listing?.listing_type,
      ) ||
      null;
    const listingHref = req.listing_id
      ? listing?.status === "published"
        ? `/listings/${encodeURIComponent(req.listing_id)}`
        : "/admin/listings"
      : null;

    const ts = new Date(req.created_at).getTime();
    candidates.push({
      timestamp: Number.isNaN(ts) ? 0 : ts,
      summary: {
        kind: "request",
        category:
          req.category === "vehicle" || req.category === "real_estate"
            ? req.category
            : listing?.category === "vehicle" ||
                listing?.category === "real_estate"
              ? listing.category
              : null,
        listingType:
          listing?.listing_type === "rent" || listing?.listing_type === "sale"
            ? listing.listing_type
            : null,
        activityLabel: req.request_type || null,
        dateIso: req.created_at,
        scheduledLabel: null,
        preferredLabel: req.preferred_date
          ? `${req.preferred_date}${req.preferred_time ? ` ${req.preferred_time.slice(0, 5)}` : ""}`
          : null,
        place: req.location || listing?.city || "—",
        listingTitle: listing?.title || req.request_type,
        listingHref,
        status: req.status,
        amount,
        detailsText: req.message || null,
        adminNote: req.admin_notes || null,
        dealDeadline: null,
      },
    });
  }

  if (candidates.length > 0) {
    candidates.sort((a, b) => b.timestamp - a.timestamp);
    return candidates[0].summary;
  }

  if (savedListings.length > 0) {
    const firstSaved = savedListings[0];
    return {
      kind: "saved_listing",
      category: firstSaved.category,
      listingType: firstSaved.listingType,
      activityLabel: null,
      dateIso: client.created_at,
      scheduledLabel: null,
      preferredLabel: null,
      place: firstSaved.location || "—",
      listingTitle: firstSaved.title,
      listingHref: firstSaved.href,
      status: "saved",
      amount: firstSaved.priceLabel || null,
      detailsText: firstSaved.description || null,
      adminNote: null,
      dealDeadline: null,
    };
  }

  return null;
}

function readDemoClientDetail(clientId: string): ClientDetailData {
  const clients = loadAdminDemoData(
    DEMO_ADMIN_CLIENTS_KEY,
    initialDemoAdminClients,
  );
  const client = clients.find((item) => item.id === clientId) ?? null;

  if (!client) {
    return {
      client: null,
      savedListings: [],
      requests: [],
      meetings: [],
      notifications: [],
      lastBusiness: null,
    };
  }

  const allAdminListings = loadAdminDemoData(
    DEMO_ADMIN_LISTINGS_KEY,
    initialDemoAdminListings,
  );
  const savedMap = loadAdminDemoData(
    DEMO_ADMIN_CLIENT_SAVED_KEY,
    initialDemoClientSavedListings,
  );
  const savedIds = Array.isArray(savedMap[client.id])
    ? savedMap[client.id]
    : [];

  const savedListings: SavedListingSummary[] = savedIds
    .map((listingId): SavedListingSummary | null => {
      const publicMatch = staticListings.find((l) => l.id === listingId);
      if (publicMatch) {
        return {
          id: publicMatch.id,
          title: publicMatch.title,
          category: publicMatch.category === "Car" ? "vehicle" : "real_estate",
          listingType: publicMatch.type === "Rent" ? "rent" : "sale",
          location: publicMatch.location,
          priceLabel: publicMatch.priceLabel,
          description: publicMatch.shortDescription,
          href: `/listings/${encodeURIComponent(publicMatch.id)}`,
        };
      }
      const adminMatch = allAdminListings.find((l) => l.id === listingId);
      if (adminMatch) {
        const formattedPrice =
          adminMatch.currency === "USD"
            ? `$${adminMatch.price.toLocaleString()}`
            : `${adminMatch.price.toLocaleString()} ${adminMatch.currency}`;
        return {
          id: adminMatch.id,
          title: adminMatch.title,
          category: adminMatch.category,
          listingType: adminMatch.listing_type,
          location: [adminMatch.region, adminMatch.city]
            .filter(Boolean)
            .join(", "),
          priceLabel:
            adminMatch.listing_type === "rent"
              ? `${formattedPrice} / mo`
              : formattedPrice,
          description: adminMatch.description,
          href:
            adminMatch.status === "published"
              ? `/listings/${encodeURIComponent(adminMatch.id)}`
              : "/admin/listings",
        };
      }
      return null;
    })
    .filter((item): item is SavedListingSummary => item !== null);

  const requests = loadAdminDemoData(
    DEMO_ADMIN_REQUESTS_KEY,
    initialDemoAdminRequests,
  ).filter((req) => matchesClientRequest(req, client));

  const meetings = loadAdminDemoData(
    DEMO_ADMIN_MEETINGS_KEY,
    initialDemoAdminMeetings,
  ).filter((mtg) => matchesClientMeeting(mtg, client));

  const adminClientNotifs = loadAdminDemoData(
    DEMO_ADMIN_CLIENT_NOTIFS_KEY,
    initialDemoClientNotifications,
  ).filter((n) => n.user_id === client.id);

  const clientDemoNotifs = loadDemoItems(
    DEMO_NOTIFICATIONS_STORAGE_KEY,
    initialDemoNotifications,
  ).filter((n) => n.user_id === client.id);

  const seenNotifIds = new Set<string>();
  const notifications = [...adminClientNotifs, ...clientDemoNotifs]
    .filter((n) => {
      if (seenNotifIds.has(n.id)) return false;
      seenNotifIds.add(n.id);
      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

  return {
    client,
    savedListings,
    requests,
    meetings,
    notifications,
    lastBusiness: buildLastBusiness(client, requests, meetings, savedListings),
  };
}

function openAdminChatForClient(client: AdminClientRecord) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("mengistu:open-chat", {
      detail: {
        clientId: client.id,
        clientName: client.full_name,
        clientEmail: client.email === "—" ? "" : client.email,
        clientPhone: client.phone === "—" ? null : client.phone,
      },
    }),
  );
}

function deriveLiveClientDetail(
  clientId: string,
  registeredClients: ApiAdminClient[],
  requests: ApiClientRequest[],
  meetings: ApiMeeting[],
): ClientDetailData {
  const byId = new Map<string, AdminClientRecord>();

  for (const userClient of registeredClients) {
    byId.set(userClient.id, {
      id: userClient.id,
      full_name: userClient.full_name,
      email: userClient.email || "—",
      phone: userClient.phone || "—",
      status: userClient.is_active === false ? "inactive" : "active",
      created_at: userClient.created_at || new Date().toISOString(),
    });
  }

  for (const req of requests) {
    const id = req.user_id || req.id;
    const existing = byId.get(id);
    const createdAt = req.created_at || new Date().toISOString();
    if (!existing) {
      byId.set(id, {
        id,
        full_name: req.client_name,
        email: req.email || "—",
        phone: req.phone || "—",
        status: "active",
        created_at: createdAt,
      });
    } else if (
      new Date(createdAt).getTime() < new Date(existing.created_at).getTime()
    ) {
      existing.created_at = createdAt;
    }
  }

  for (const mtg of meetings) {
    const id = mtg.user_id || mtg.id;
    if (!byId.has(id)) {
      byId.set(id, {
        id,
        full_name: mtg.client_name,
        email: "—",
        phone: mtg.phone || "—",
        status: "active",
        created_at: mtg.created_at || new Date().toISOString(),
      });
    }
  }

  const client = byId.get(clientId) ?? null;
  if (!client) {
    return {
      client: null,
      savedListings: [],
      requests: [],
      meetings: [],
      notifications: [],
      lastBusiness: null,
    };
  }

  const matchedRequests = requests.filter((req) =>
    matchesClientRequest(req, client),
  );
  const matchedMeetings = meetings.filter((mtg) =>
    matchesClientMeeting(mtg, client),
  );

  return {
    client,
    savedListings: [],
    requests: matchedRequests,
    meetings: matchedMeetings,
    notifications: [],
    lastBusiness: buildLastBusiness(
      client,
      matchedRequests,
      matchedMeetings,
      [],
    ),
  };
}

function AdminClientDetailContent() {
  const params = useParams<{ id?: string | string[] }>();
  const rawId = Array.isArray(params?.id) ? params.id[0] : (params?.id ?? "");
  let clientId = rawId;
  try {
    clientId = decodeURIComponent(rawId);
  } catch {
    clientId = rawId;
  }

  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;

  const [reloadTick, setReloadTick] = useState(0);
  const [expandedForKey, setExpandedForKey] = useState<string | null>(null);
  const requestKey = `${isDemoMode ? "demo" : user.id}:${clientId}:${reloadTick}`;
  const lastBusinessExpanded = expandedForKey === requestKey;
  const [state, setState] = useState<{
    key: string;
    data: ClientDetailData | null;
    rawError: unknown | null;
  }>({ key: "", data: null, rawError: null });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          data: readDemoClientDetail(clientId),
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    Promise.all([
      getAdminClientsApi({ signal: controller.signal }),
      getRequests({ page: 1, limit: 100, signal: controller.signal }),
      getMeetings({ page: 1, limit: 100, signal: controller.signal }),
    ])
      .then(([clientsRes, reqRes, mtgRes]) => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          data: deriveLiveClientDetail(
            clientId,
            clientsRes.data,
            reqRes.data,
            mtgRes.data,
          ),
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
  }, [clientId, isDemoMode, requestKey]);

  const loading = state.key !== requestKey;
  const loadError = state.rawError
    ? getFriendlyErrorMessage(state.rawError, language, "loadClientDetail")
    : null;
  const detail = state.data;
  const client = detail?.client ?? null;
  const lastBusiness = detail?.lastBusiness ?? null;

  function formatLastBusinessType(item: LastBusinessSummary): string {
    const types = copy.lastBusinessTypes;
    let base: string | null = null;
    if (item.category === "real_estate" && item.listingType === "sale") {
      base = types.propertySale;
    } else if (item.category === "real_estate" && item.listingType === "rent") {
      base = types.propertyRent;
    } else if (item.category === "vehicle" && item.listingType === "sale") {
      base = types.vehicleSale;
    } else if (item.category === "vehicle" && item.listingType === "rent") {
      base = types.vehicleRent;
    }

    const requestTypeOptions = extra.client.requestTypeOptions as Record<
      string,
      { label: string; desc: string } | undefined
    >;
    const kindLabel =
      item.kind === "meeting"
        ? item.activityLabel || types.meeting
        : item.kind === "request"
          ? (item.activityLabel
              ? requestTypeOptions[item.activityLabel]?.label
              : undefined) || types.request
          : types.savedListing;

    return base ? `${base} • ${kindLabel}` : kindLabel;
  }

  function lastBusinessStatusBadgeClass(item: LastBusinessSummary): string {
    if (item.kind === "meeting") return meetingStatusBadgeClass(item.status);
    if (item.kind === "request") return requestStatusBadgeClass(item.status);
    return "border-red-400/35 bg-red-500/15 text-red-200";
  }

  const meetingStatusLabels: Record<string, string> = {
    scheduled: t.meetings.scheduled,
    completed: t.meetings.completed,
    cancelled: t.meetings.cancelled,
  };

  function formatLastBusinessStatus(item: LastBusinessSummary): string {
    if (item.kind === "saved_listing") return copy.lastBusinessSavedStatus;
    const norm = item.status.trim().toLowerCase();
    if (item.kind === "meeting") {
      return meetingStatusLabels[norm] ?? item.status;
    }
    const reqStatusesMap = extra.client.requestStatuses as Record<string, string>;
    return reqStatusesMap[norm] ?? item.status;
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

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/clients"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              ← {copy.backToClients}
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
            >
              ← {copy.backToDashboard}
            </Link>
          </div>

          {loadError && (
            <div
              role="alert"
              className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-500/15 p-5"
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
            <div className="space-y-4">
              <div className="h-12 w-64 animate-pulse rounded-xl bg-white/10" />
              <div className="h-40 animate-pulse rounded-2xl bg-white/[0.05]" />
              <div className="grid gap-5 md:grid-cols-2">
                <div className="h-48 animate-pulse rounded-2xl bg-white/[0.05]" />
                <div className="h-48 animate-pulse rounded-2xl bg-white/[0.05]" />
              </div>
            </div>
          ) : !client || !detail ? (
            <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center backdrop-blur-xl">
              <p
                className="text-xs font-black uppercase tracking-[0.28em]"
                style={{ color: colors.brightRed }}
              >
                {copy.clientDetailsHeading}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black text-white">
                {copy.clientNotFoundTitle}
              </h1>
              <p className="mx-auto mt-2 max-w-md text-sm text-gray-300">
                {copy.clientNotFoundBody}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/admin/clients"
                  className="rounded-xl border border-red-400/40 bg-red-500/20 px-4 py-2.5 text-xs font-black text-white transition hover:bg-red-500/30"
                >
                  ← {copy.backToClients}
                </Link>
                <Link
                  href="/admin"
                  className="rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
                >
                  ← {copy.backToDashboard}
                </Link>
              </div>
            </div>
          ) : (
            <>
              {/* Header */}
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p
                    className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                    style={{ color: colors.brightRed }}
                  >
                    {copy.clientDetailsHeading}
                  </p>
                  <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                    {client.full_name}
                  </h1>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-md border px-2.5 py-1 text-[11px] font-black uppercase ${
                        client.status === "active"
                          ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                          : "border-white/20 bg-white/10 text-gray-300"
                      }`}
                    >
                      {client.status === "active"
                        ? copy.clientsStatusActive
                        : copy.clientsStatusInactive}
                    </span>
                    <span className="inline-flex rounded-md border border-red-400/30 bg-red-500/10 px-2.5 py-1 text-[11px] font-black uppercase text-red-200">
                      {copy.clientRoleValue}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openAdminChatForClient(client)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-br from-[#E22227] to-[#6C0102] px-4 py-2.5 text-xs font-black text-white shadow-[0_6px_18px_rgba(226,34,39,0.3)] transition hover:brightness-110"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                    <span>{copy.chatClientBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setReloadTick((n) => n + 1)}
                    className="rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    {t.common.refresh}
                  </button>
                </div>
              </div>

              {/* Account Details */}
              <section className="mt-8 rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                <h2 className="font-heading text-xl font-black text-white">
                  {copy.accountDetailsHeading}
                </h2>
                <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                      {copy.clientsColName}
                    </dt>
                    <dd className="mt-1.5 text-sm font-bold text-white">
                      {client.full_name}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                      {copy.clientsColEmail}
                    </dt>
                    <dd className="mt-1.5 break-all text-sm font-semibold text-gray-200">
                      {client.email}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                      {copy.clientsColPhone}
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-gray-200 tabular-nums">
                      {client.phone}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                      {copy.clientsColStatus}
                    </dt>
                    <dd className="mt-1.5">
                      <span
                        className={`inline-flex rounded-md border px-2.5 py-0.5 text-xs font-black uppercase ${
                          client.status === "active"
                            ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
                            : "border-white/20 bg-white/10 text-gray-300"
                        }`}
                      >
                        {client.status === "active"
                          ? copy.clientsStatusActive
                          : copy.clientsStatusInactive}
                      </span>
                    </dd>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                      {copy.clientsColJoined}
                    </dt>
                    <dd className="mt-1.5 text-sm font-semibold text-gray-200 tabular-nums">
                      {formatDate(client.created_at)}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                      {copy.clientRoleLabel}
                    </dt>
                    <dd className="mt-1.5 text-sm font-bold text-white">
                      {copy.clientRoleValue}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* History */}
              <div className="mt-10">
                <h2 className="font-heading text-2xl font-black text-white">
                  {copy.historyHeading}
                </h2>

                {/* Last Business with this client */}
                <section className="mt-5 rounded-2xl border border-red-400/25 bg-white/[0.06] backdrop-blur-xl">
                  {!lastBusiness ? (
                    <div className="p-6">
                      <p
                        className="text-[11px] font-black uppercase tracking-[0.26em]"
                        style={{ color: colors.brightRed }}
                      >
                        {copy.lastBusinessEyebrow}
                      </p>
                      <h3 className="font-heading mt-2 text-xl font-black text-white">
                        {copy.lastBusinessHeading}
                      </h3>
                      <div className="mt-4 rounded-xl border border-white/10 bg-black/30 p-5">
                        <p className="text-sm font-black text-white">
                          {copy.noBusinessYetTitle}
                        </p>
                        <p className="mt-1 text-xs text-gray-300">
                          {copy.noBusinessYetBody}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <button
                        type="button"
                        aria-expanded={lastBusinessExpanded}
                        aria-controls="last-business-details"
                        onClick={() =>
                          setExpandedForKey((prev) =>
                            prev === requestKey ? null : requestKey,
                          )
                        }
                        className="group flex w-full cursor-pointer flex-col gap-4 rounded-2xl p-6 text-left transition hover:bg-red-500/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-red-400/80"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p
                              className="text-[11px] font-black uppercase tracking-[0.26em]"
                              style={{ color: colors.brightRed }}
                            >
                              {copy.lastBusinessEyebrow}
                            </p>
                            <h3 className="font-heading mt-1.5 text-xl font-black text-white">
                              {copy.lastBusinessHeading}
                            </h3>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-md border px-2.5 py-1 text-[11px] font-black uppercase ${lastBusinessStatusBadgeClass(
                                lastBusiness,
                              )}`}
                            >
                              {formatLastBusinessStatus(lastBusiness)}
                            </span>
                            <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/35 px-3 py-1.5 text-xs font-bold text-gray-200 transition group-hover:border-red-400/40 group-hover:text-white">
                              <span>
                                {lastBusinessExpanded
                                  ? copy.lastBusinessHideDetails
                                  : copy.lastBusinessViewDetails}
                              </span>
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                                className={`h-4 w-4 transition-transform duration-200 ${
                                  lastBusinessExpanded ? "rotate-180" : ""
                                }`}
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </span>
                          </div>
                        </div>

                        <div className="grid gap-3 rounded-xl border border-white/10 bg-black/30 p-4 sm:grid-cols-2 lg:grid-cols-5">
                          <div className="sm:col-span-2 lg:col-span-2">
                            <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                              {copy.lastBusinessListingLabel}
                            </p>
                            <p className="mt-1 text-sm font-black text-white">
                              {lastBusiness.listingTitle}
                            </p>
                            <p className="mt-1 text-xs font-semibold text-red-200">
                              {formatLastBusinessType(lastBusiness)}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                              {copy.lastBusinessDateLabel}
                            </p>
                            <p className="mt-1 text-sm font-bold text-white tabular-nums">
                              {formatDate(lastBusiness.dateIso)}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                              {copy.lastBusinessPlaceLabel}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-200">
                              {lastBusiness.place}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
                              {copy.lastBusinessAmountLabel}
                            </p>
                            <p className="mt-1 text-sm font-black text-red-300 tabular-nums">
                              {lastBusiness.amount || "—"}
                            </p>
                          </div>
                        </div>
                      </button>

                      {lastBusinessExpanded && (
                        <div
                          id="last-business-details"
                          className="border-t border-white/10 px-6 pb-6 pt-5"
                        >
                          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            <div className="rounded-xl border border-white/10 bg-black/35 p-4">
                              <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                                {copy.lastBusinessListingLabel}
                              </dt>
                              <dd className="mt-1.5 text-sm font-bold text-white">
                                {lastBusiness.listingTitle}
                              </dd>
                              {lastBusiness.listingHref && (
                                <dd className="mt-2">
                                  <Link
                                    href={lastBusiness.listingHref}
                                    className="inline-flex items-center gap-1 text-xs font-black text-red-300 transition hover:text-white hover:underline"
                                  >
                                    {copy.lastBusinessOpenListing} →
                                  </Link>
                                </dd>
                              )}
                            </div>

                            <div className="rounded-xl border border-white/10 bg-black/35 p-4">
                              <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                                {copy.lastBusinessTypeLabel}
                              </dt>
                              <dd className="mt-1.5 text-sm font-bold text-white">
                                {formatLastBusinessType(lastBusiness)}
                              </dd>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-black/35 p-4">
                              <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                                {copy.lastBusinessDateLabel}
                              </dt>
                              <dd className="mt-1.5 text-sm font-semibold text-gray-200 tabular-nums">
                                {formatDateTime(lastBusiness.dateIso)}
                              </dd>
                              {lastBusiness.scheduledLabel && (
                                <dd className="mt-1 text-xs font-bold text-red-300 tabular-nums">
                                  {copy.lastBusinessScheduledFor}:{" "}
                                  {lastBusiness.scheduledLabel}
                                </dd>
                              )}
                              {lastBusiness.preferredLabel && (
                                <dd className="mt-1 text-xs font-semibold text-gray-300 tabular-nums">
                                  {copy.lastBusinessPreferredTime}:{" "}
                                  {lastBusiness.preferredLabel}
                                </dd>
                              )}
                            </div>

                            <div className="rounded-xl border border-white/10 bg-black/35 p-4">
                              <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                                {copy.lastBusinessPlaceLabel}
                              </dt>
                              <dd className="mt-1.5 text-sm font-semibold text-gray-200">
                                {lastBusiness.place}
                              </dd>
                            </div>

                            <div className="rounded-xl border border-white/10 bg-black/35 p-4">
                              <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                                {copy.lastBusinessStatusLabel}
                              </dt>
                              <dd className="mt-1.5">
                                <span
                                  className={`inline-flex rounded-md border px-2.5 py-0.5 text-xs font-black uppercase ${lastBusinessStatusBadgeClass(
                                    lastBusiness,
                                  )}`}
                                >
                                  {formatLastBusinessStatus(lastBusiness)}
                                </span>
                              </dd>
                              {lastBusiness.dealDeadline && (
                                <dd className="mt-2 text-xs text-gray-300 tabular-nums">
                                  {copy.lastBusinessDealDeadline}:{" "}
                                  {lastBusiness.dealDeadline}
                                </dd>
                              )}
                            </div>

                            <div className="rounded-xl border border-white/10 bg-black/35 p-4">
                              <dt className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                                {copy.lastBusinessAmountLabel}
                              </dt>
                              <dd className="mt-1.5 text-sm font-black text-red-300 tabular-nums">
                                {lastBusiness.amount || "—"}
                              </dd>
                            </div>
                          </dl>

                          {(lastBusiness.detailsText ||
                            lastBusiness.adminNote) && (
                            <div className="mt-4 space-y-2.5 rounded-xl border border-white/10 bg-black/35 p-4">
                              {lastBusiness.detailsText && (
                                <div>
                                  <p className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                                    {copy.lastBusinessDetailsLabel}
                                  </p>
                                  <p className="mt-1 text-sm text-gray-200">
                                    {lastBusiness.detailsText}
                                  </p>
                                </div>
                              )}
                              {lastBusiness.adminNote && (
                                <div className="border-t border-white/10 pt-2.5">
                                  <p className="text-[11px] font-black uppercase tracking-wider text-gray-400">
                                    {copy.lastBusinessAdminNote}
                                  </p>
                                  <p className="mt-1 text-sm text-gray-300">
                                    {lastBusiness.adminNote}
                                  </p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </section>

                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  {/* Saved Listings */}
                  <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-lg font-black text-white">
                        {copy.savedListingsHeading}
                      </h3>
                      <span className="rounded-md border border-white/15 bg-black/35 px-2.5 py-0.5 text-xs font-black text-gray-200 tabular-nums">
                        {detail.savedListings.length}
                      </span>
                    </div>

                    {detail.savedListings.length === 0 ? (
                      <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-5 text-sm text-gray-300">
                        {copy.noSavedListingsForClient}
                      </div>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {detail.savedListings.map((item) => (
                          <li
                            key={item.id}
                            className="rounded-xl border border-white/10 bg-black/30 p-4 transition hover:border-red-400/35"
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <Link
                                  href={item.href}
                                  className="text-sm font-black text-white hover:text-red-200 hover:underline"
                                >
                                  {item.title}
                                </Link>
                                <p className="mt-1 text-xs text-gray-400">
                                  {item.location}
                                </p>
                              </div>
                              <span className="shrink-0 text-xs font-black text-red-300 tabular-nums">
                                {item.priceLabel}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  {/* Requests */}
                  <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-lg font-black text-white">
                        {copy.requestsHeadingShort}
                      </h3>
                      <span className="rounded-md border border-white/15 bg-black/35 px-2.5 py-0.5 text-xs font-black text-gray-200 tabular-nums">
                        {detail.requests.length}
                      </span>
                    </div>

                    {detail.requests.length === 0 ? (
                      <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-5 text-sm text-gray-300">
                        {copy.noRequestsForClient}
                      </div>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {detail.requests.map((req) => {
                          const listing = Array.isArray(req.listings)
                            ? req.listings[0]
                            : req.listings;
                          const reqTypeLabel =
                            extra.client.requestTypeOptions[req.request_type]
                              ?.label ?? req.request_type;
                          const wantedTitle = [req.category, req.location]
                            .filter(Boolean)
                            .join(" — ");
                          const reqHeadline =
                            listing?.title ||
                            wantedTitle ||
                            reqTypeLabel ||
                            copy.requestsHeadingShort;
                          return (
                            <li
                              key={req.id}
                              className="rounded-xl border border-white/10 bg-black/30 p-4"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <Link
                                    href={`/admin/requests/${encodeURIComponent(req.id)}`}
                                    className="text-sm font-black text-white hover:text-red-300"
                                  >
                                    {reqHeadline}
                                  </Link>
                                  <p className="mt-0.5 text-[11px] font-bold text-gray-400">
                                    {reqTypeLabel}
                                  </p>
                                </div>
                                <span
                                  className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-black uppercase ${requestStatusBadgeClass(
                                    req.status,
                                  )}`}
                                >
                                  {(
                                    extra.client.requestStatuses as Record<
                                      string,
                                      string
                                    >
                                  )[req.status.trim().toLowerCase()] ??
                                    req.status}
                                </span>
                              </div>
                              <p className="mt-1.5 whitespace-pre-line text-xs text-gray-300">
                                {replaceRawDeadlineCodesInText(
                                  req.message,
                                  extra.wanted.deadlineOptions,
                                )}
                              </p>
                              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                <p className="text-[11px] text-gray-500 tabular-nums">
                                  {formatDate(req.created_at)}
                                </p>
                                <Link
                                  href={`/admin/requests/${encodeURIComponent(req.id)}`}
                                  className="text-[11px] font-bold text-red-300 hover:text-white"
                                >
                                  {copy.openDetailsBtn} →
                                </Link>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>

                  {/* Meetings */}
                  <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-lg font-black text-white">
                        {copy.meetingsHeadingShort}
                      </h3>
                      <span className="rounded-md border border-white/15 bg-black/35 px-2.5 py-0.5 text-xs font-black text-gray-200 tabular-nums">
                        {detail.meetings.length}
                      </span>
                    </div>

                    {detail.meetings.length === 0 ? (
                      <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-5 text-sm text-gray-300">
                        {copy.noMeetingsForClient}
                      </div>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {detail.meetings.map((mtg) => {
                          const listing = Array.isArray(mtg.listings)
                            ? mtg.listings[0]
                            : mtg.listings;
                          return (
                            <li
                              key={mtg.id}
                              className="rounded-xl border border-white/10 bg-black/30 p-4"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-sm font-black text-white">
                                  {mtg.meeting_type}
                                  {listing?.title ? ` — ${listing.title}` : ""}
                                </p>
                                <span
                                  className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-black uppercase ${meetingStatusBadgeClass(
                                    mtg.status,
                                  )}`}
                                >
                                  {meetingStatusLabels[
                                    mtg.status.trim().toLowerCase()
                                  ] ?? mtg.status}
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs font-bold text-red-300 tabular-nums">
                                {mtg.scheduled_date}{" "}
                                {mtg.scheduled_time.slice(0, 5)}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                {mtg.location}
                              </p>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>

                  {/* Notifications */}
                  <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-lg font-black text-white">
                        {copy.notificationsHeadingShort}
                      </h3>
                      <span className="rounded-md border border-white/15 bg-black/35 px-2.5 py-0.5 text-xs font-black text-gray-200 tabular-nums">
                        {detail.notifications.length}
                      </span>
                    </div>

                    {detail.notifications.length === 0 ? (
                      <div className="mt-4 rounded-xl border border-white/10 bg-black/25 p-5 text-sm text-gray-300">
                        {copy.noNotificationsForClient}
                      </div>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {detail.notifications.map((notif) => (
                          <li
                            key={notif.id}
                            className="rounded-xl border border-white/10 bg-black/30 p-4"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-black text-white">
                                {replaceRawDeadlineCodesInText(
                                  notif.title,
                                  extra.wanted.deadlineOptions,
                                )}
                              </p>
                              <span
                                className={`shrink-0 rounded-md border px-2 py-0.5 text-[10px] font-black uppercase ${
                                  notif.is_read
                                    ? "border-white/15 bg-white/10 text-gray-300"
                                    : "border-red-400/35 bg-red-500/15 text-red-200"
                                }`}
                              >
                                {notif.is_read
                                  ? copy.readBadge
                                  : copy.unreadBadge}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs text-gray-300">
                              {replaceRawDeadlineCodesInText(
                                notif.message,
                                extra.wanted.deadlineOptions,
                              )}
                            </p>
                            <p className="mt-2 text-[11px] text-gray-500 tabular-nums">
                              {formatDateTime(notif.created_at)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default function AdminClientDetailPage() {
  return (
    <AdminAuthGuard>
      <AdminClientDetailContent />
    </AdminAuthGuard>
  );
}
