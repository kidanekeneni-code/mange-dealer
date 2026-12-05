"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import ClientAuthGuard, {
  useClientAuth,
} from "../../../components/ClientAuthGuard";
import ClientNavbar from "../../../components/ClientNavbar";
import {
  DEMO_REQUESTS_STORAGE_KEY,
  initialDemoRequests,
  loadDemoItems,
  saveDemoItems,
} from "../../../data/clientDemo";
import {
  listings as mockFallbackListings,
  type Listing,
} from "../../../data/listings";
import {
  createRequestApi,
  getListing,
  getListings,
  getRequestById,
  getRequests,
  mapApiListingToDisplayListing,
  type ApiClientRequest,
  type ApiContactMethod,
  type ApiRequestStatus,
  type ApiRequestType,
} from "../../../lib/api";
import { replaceRawDeadlineCodesInText } from "../../../lib/deadlineLabel";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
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

const REQUEST_TYPE_OPTIONS: { value: ApiRequestType; label: string; desc: string }[] = [
  { value: "viewing", label: "Viewing", desc: "Schedule a property or vehicle inspection" },
  { value: "purchase", label: "Purchase", desc: "Express direct buying interest" },
  { value: "rent", label: "Rent", desc: "Enquire about renting a real-estate listing" },
  { value: "enquiry", label: "General Enquiry", desc: "Ask a question about this listing" },
];

const CONTACT_METHOD_OPTIONS: { value: ApiContactMethod; label: string }[] = [
  { value: "phone", label: "Phone Call" },
  { value: "whatsapp", label: "WhatsApp" },
  { value: "email", label: "Email" },
  { value: "telegram", label: "Telegram" },
];

const STATUS_FILTERS: { value: "all" | ApiRequestStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "declined", label: "Declined" },
  { value: "completed", label: "Completed" },
];

function statusBadgeStyle(status: string): string {
  switch (status.trim().toLowerCase()) {
    case "approved":
      return "border-emerald-400/35 bg-emerald-500/15 text-emerald-200";
    case "completed":
      return "border-sky-400/35 bg-sky-500/15 text-sky-200";
    case "declined":
      return "border-red-400/35 bg-red-500/15 text-red-200";
    default:
      return "border-amber-400/35 bg-amber-500/15 text-amber-200";
  }
}

function getTodayDateString(): string {
  const dt = new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

type RequestMessageKey = keyof ExtraTranslations["messages"];

function RequestsDashboardContent() {
  const searchParams = useSearchParams();
  const initialListingParam = searchParams.get("listing")?.trim() ?? "";
  const { user, isDemoMode } = useClientAuth();
  const { t, language } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.client;

  const [statusFilter, setStatusFilter] = useState<"all" | ApiRequestStatus>("all");
  const [reloadTick, setReloadTick] = useState(0);

  // Listing catalog for selector
  const [catalogState, setCatalogState] = useState<{
    key: string;
    listings: Listing[];
    rawError: unknown | null;
  }>({ key: "", listings: [], rawError: null });

  const catalogKey = `${isDemoMode ? "demo" : "live"}:${initialListingParam}:${reloadTick}`;

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        setCatalogState({
          key: catalogKey,
          listings: mockFallbackListings,
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    getListings({ page: 1, limit: 50, signal: controller.signal })
      .then(async (res) => {
        if (controller.signal.aborted) return;
        const mapped = res.data.map(mapApiListingToDisplayListing);
        if (
          initialListingParam &&
          !mapped.some((item) => item.id === initialListingParam)
        ) {
          try {
            const single = await getListing(initialListingParam, {
              signal: controller.signal,
            });
            if (!controller.signal.aborted && single.data) {
              mapped.unshift(mapApiListingToDisplayListing(single.data));
            }
          } catch {
            // Keep existing catalog list if the query listing could not be fetched
          }
        }
        if (!controller.signal.aborted) {
          setCatalogState({ key: catalogKey, listings: mapped, rawError: null });
        }
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setCatalogState({ key: catalogKey, listings: [], rawError: err });
      });

    return () => controller.abort();
  }, [isDemoMode, initialListingParam, catalogKey]);

  // Own requests list
  const requestsKey = `${isDemoMode ? "demo" : user.id}:${statusFilter}:${reloadTick}`;
  const [requestsState, setRequestsState] = useState<{
    key: string;
    items: ApiClientRequest[];
    rawError: unknown | null;
  }>({ key: "", items: [], rawError: null });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const allDemo = loadDemoItems(
          DEMO_REQUESTS_STORAGE_KEY,
          initialDemoRequests,
        );
        const filtered =
          statusFilter === "all"
            ? allDemo
            : allDemo.filter((item) => item.status === statusFilter);
        setRequestsState({
          key: requestsKey,
          items: filtered,
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    getRequests({
      page: 1,
      limit: 50,
      status: statusFilter === "all" ? undefined : statusFilter,
      signal: controller.signal,
    })
      .then((res) => {
        if (controller.signal.aborted) return;
        setRequestsState({
          key: requestsKey,
          items: res.data,
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setRequestsState({
          key: requestsKey,
          items: [],
          rawError: err,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, statusFilter, requestsKey]);

  // Request detail inspector (uses GET /api/requests/:id)
  const [selectedDetail, setSelectedDetail] = useState<{
    id: string;
    loading: boolean;
    data: ApiClientRequest | null;
    rawError: unknown | null;
    notFoundDemo?: boolean;
  } | null>(null);

  // Create form state
  const [selectedListingId, setSelectedListingId] = useState(initialListingParam);
  const [requestType, setRequestType] = useState<ApiRequestType>("viewing");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [contactMethod, setContactMethod] = useState<ApiContactMethod>("phone");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [budget, setBudget] = useState("");
  const [location, setLocation] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formErrorState, setFormErrorState] = useState<
    { kind: "key"; key: RequestMessageKey } | { kind: "api"; error: unknown } | null
  >(null);
  const [formSuccessKey, setFormSuccessKey] = useState<RequestMessageKey | null>(
    null,
  );

  const selectedListing = useMemo(() => {
    const id = selectedListingId.trim();
    if (!id) return null;
    return catalogState.listings.find((item) => item.id === id) ?? null;
  }, [catalogState.listings, selectedListingId]);

  const isSelectedVehicle = selectedListing?.category === "Car";
  const loadingRequests = requestsState.key !== requestsKey;
  const requests = requestsState.items;
  const requestsError = requestsState.rawError
    ? getFriendlyErrorMessage(requestsState.rawError, language, "loadRequests")
    : null;
  const catalogError = catalogState.rawError
    ? getFriendlyErrorMessage(catalogState.rawError, language, "loadListings")
    : null;
  const formError = formErrorState
    ? formErrorState.kind === "key"
      ? extra.messages[formErrorState.key]
      : getFriendlyErrorMessage(
          formErrorState.error,
          language,
          "submitRequest",
        )
    : null;
  const formSuccess = formSuccessKey ? extra.messages[formSuccessKey] : null;
  const selectedDetailError = selectedDetail?.notFoundDemo
    ? extra.messages.requestNotFoundDemo
    : selectedDetail?.rawError
      ? getFriendlyErrorMessage(
          selectedDetail.rawError,
          language,
          "requestDetail",
        )
      : null;

  async function handleInspectRequest(id: string) {
    setSelectedDetail({
      id,
      loading: true,
      data: null,
      rawError: null,
    });

    if (isDemoMode) {
      const found =
        loadDemoItems(DEMO_REQUESTS_STORAGE_KEY, initialDemoRequests).find(
          (r) => r.id === id,
        ) ?? null;
      setSelectedDetail({
        id,
        loading: false,
        data: found,
        rawError: null,
        notFoundDemo: !found,
      });
      return;
    }

    try {
      const res = await getRequestById(id);
      setSelectedDetail({
        id,
        loading: false,
        data: res.data,
        rawError: null,
      });
    } catch (err: unknown) {
      setSelectedDetail({
        id,
        loading: false,
        data: null,
        rawError: err,
      });
    }
  }

  async function handleCreateRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormErrorState(null);
    setFormSuccessKey(null);

    const trimmedListingId = selectedListingId.trim();
    const trimmedMessage = message.trim();

    if (!trimmedListingId) {
      setFormErrorState({ kind: "key", key: "selectListingRequired" });
      return;
    }

    if (requestType === "rent" && isSelectedVehicle) {
      setFormErrorState({ kind: "key", key: "vehiclesSaleOnlyError" });
      return;
    }

    if (trimmedMessage.length < 5) {
      setFormErrorState({ kind: "key", key: "messageTooShort" });
      return;
    }

    if (trimmedMessage.length > 2000) {
      setFormErrorState({ kind: "key", key: "messageTooLong" });
      return;
    }

    if (preferredDate && preferredDate < getTodayDateString()) {
      setFormErrorState({ kind: "key", key: "pastDateNotAllowed" });
      return;
    }

    setSubmitting(true);

    if (isDemoMode) {
      const existing = loadDemoItems(
        DEMO_REQUESTS_STORAGE_KEY,
        initialDemoRequests,
      );
      const demoCreated: ApiClientRequest = {
        id: `demo-req-${Date.now()}`,
        listing_id: trimmedListingId,
        client_name: user.full_name,
        phone: phone.trim() || user.phone || "Not provided",
        email: user.email,
        preferred_contact_method: contactMethod,
        request_type: requestType,
        location: location.trim() || selectedListing?.location || null,
        budget: budget.trim() || selectedListing?.priceLabel || null,
        preferred_date: preferredDate || null,
        preferred_time: preferredTime || null,
        message: trimmedMessage,
        status: "pending",
        created_at: new Date().toISOString(),
        listings: selectedListing
          ? {
              id: selectedListing.id,
              title: selectedListing.title,
              category:
                selectedListing.category === "Car" ? "vehicle" : "real_estate",
              listing_type: selectedListing.type === "Rent" ? "rent" : "sale",
              price: selectedListing.price,
              currency: "USD",
              city: selectedListing.location,
              status: "published",
            }
          : null,
      };
      saveDemoItems(DEMO_REQUESTS_STORAGE_KEY, [demoCreated, ...existing]);
      setFormSuccessKey("requestSavedDemo");
      setMessage("");
      setPreferredDate("");
      setPreferredTime("");
      setReloadTick((n) => n + 1);
      setSubmitting(false);
      return;
    }

    try {
      await createRequestApi({
        listingId: trimmedListingId,
        requestType,
        message: trimmedMessage,
        preferredDate: preferredDate || undefined,
        preferredTime: preferredTime || undefined,
        preferredContactMethod: contactMethod,
        phone: phone.trim() || undefined,
        budget: budget.trim() || undefined,
        location: location.trim() || undefined,
      });

      setFormSuccessKey("requestSentSuccess");
      setMessage("");
      setPreferredDate("");
      setPreferredTime("");
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setFormErrorState({ kind: "api", error: err });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar />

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
          <Link
            href="/dashboard"
            className="mb-6 inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            ← {copy.backToDashboard}
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {copy.requestsEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.requestsHeading}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
                {copy.requestsSubtitle}
              </p>
            </div>

            <Link
              href="/explore"
              className="rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
            >
              {copy.browseListings}
            </Link>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            {/* Create Request Form */}
            <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl sm:p-8">
              <p
                className="text-xs font-black uppercase tracking-[0.25em]"
                style={{ color: colors.brightRed }}
              >
                {copy.sendRequestEyebrow}
              </p>
              <h2 className="font-heading mt-2 text-2xl font-black">
                {copy.sendRequestHeading}
              </h2>

              {formSuccess && (
                <div
                  role="status"
                  className="mt-5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-4 py-3 text-sm text-emerald-100"
                >
                  {formSuccess}
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm text-red-100"
                >
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateRequest} className="mt-6 space-y-5">
                <div>
                    <label
                      htmlFor="req-listing"
                      className="block text-sm font-bold text-gray-200"
                    >
                      {copy.listingFieldLabel}{" "}
                      <span className="text-red-400">*</span>
                    </label>
                    <select
                      id="req-listing"
                      value={selectedListingId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setSelectedListingId(nextId);
                        const picked = catalogState.listings.find(
                          (item) => item.id === nextId,
                        );
                        if (picked?.category === "Car" && requestType === "rent") {
                          setRequestType("viewing");
                        }
                      }}
                      className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                    >
                      <option value="" className="bg-[#171b22]">
                        {copy.selectListingPlaceholder}
                      </option>
                      {catalogState.listings.map((item) => (
                        <option
                          key={item.id}
                          value={item.id}
                          className="bg-[#171b22]"
                        >
                          {item.title} ({item.category} • {item.type} •{" "}
                          {item.priceLabel})
                        </option>
                      ))}
                    </select>
                    {catalogError && (
                      <div
                        role="alert"
                        className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/35 bg-amber-500/15 px-3.5 py-2.5 text-xs text-amber-100"
                      >
                        <span>{catalogError}</span>
                        <button
                          type="button"
                          onClick={() => setReloadTick((n) => n + 1)}
                          className="rounded-lg border border-amber-300/40 bg-amber-500/20 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-white transition hover:bg-amber-500/35"
                        >
                          {t.common.retry}
                        </button>
                      </div>
                    )}
                    {selectedListing && (
                      <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 px-3.5 py-2.5 text-xs">
                        <span className="text-gray-300">
                          <strong className="text-white">
                            {selectedListing.title}
                          </strong>{" "}
                          — {selectedListing.location} ({selectedListing.priceLabel})
                        </span>
                        <Link
                          href={`/listings/${selectedListing.id}`}
                          className="shrink-0 font-bold text-red-300 hover:text-white"
                        >
                          {copy.viewShort} →
                        </Link>
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="block text-sm font-bold text-gray-200">
                      {copy.requestTypeLabel}{" "}
                      <span className="text-red-400">*</span>
                    </span>
                    <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                      {REQUEST_TYPE_OPTIONS.map((opt) => {
                        const disabled =
                          opt.value === "rent" && isSelectedVehicle;
                        const active = requestType === opt.value;
                        const optCopy = copy.requestTypeOptions[opt.value];
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            disabled={disabled}
                            onClick={() => setRequestType(opt.value)}
                            className={`rounded-xl border px-4 py-3 text-left transition ${
                              active
                                ? "border-red-400 bg-red-500/20 text-white"
                                : "border-white/10 bg-black/30 text-gray-300 hover:bg-white/10"
                            } disabled:cursor-not-allowed disabled:opacity-40`}
                          >
                            <p className="text-sm font-black">
                              {optCopy?.label ?? opt.label}
                            </p>
                            <p className="mt-0.5 text-[11px] text-gray-400">
                              {disabled
                                ? copy.vehiclesSaleOnly
                                : (optCopy?.desc ?? opt.desc)}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="req-date"
                        className="block text-sm font-bold text-gray-200"
                      >
                        {copy.preferredDateLabel}
                      </label>
                      <input
                        id="req-date"
                        type="date"
                        min={getTodayDateString()}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="req-time"
                        className="block text-sm font-bold text-gray-200"
                      >
                        {copy.preferredTimeLabel}
                      </label>
                      <input
                        id="req-time"
                        type="time"
                        value={preferredTime}
                        onChange={(e) => setPreferredTime(e.target.value)}
                        className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="req-contact"
                        className="block text-sm font-bold text-gray-200"
                      >
                        {copy.contactMethodLabel}
                      </label>
                      <select
                        id="req-contact"
                        value={contactMethod}
                        onChange={(e) =>
                          setContactMethod(e.target.value as ApiContactMethod)
                        }
                        className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                      >
                        {CONTACT_METHOD_OPTIONS.map((opt) => (
                          <option
                            key={opt.value}
                            value={opt.value}
                            className="bg-[#171b22]"
                          >
                            {copy.contactMethods[opt.value] ?? opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="req-phone"
                        className="block text-sm font-bold text-gray-200"
                      >
                        {copy.phoneLabel}
                      </label>
                      <input
                        id="req-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+251 9XX XXX XXX"
                        className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="req-location"
                        className="block text-sm font-bold text-gray-200"
                      >
                        {copy.areaNotesLabel}{" "}
                        <span className="font-normal text-gray-400">
                          {copy.optionalTag}
                        </span>
                      </label>
                      <input
                        id="req-location"
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder={copy.areaPlaceholder}
                        className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="req-budget"
                        className="block text-sm font-bold text-gray-200"
                      >
                        {copy.budgetLabel}{" "}
                        <span className="font-normal text-gray-400">
                          {copy.optionalTag}
                        </span>
                      </label>
                      <input
                        id="req-budget"
                        type="text"
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        placeholder={copy.budgetPlaceholder}
                        className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="req-message"
                      className="block text-sm font-bold text-gray-200"
                    >
                      {copy.messageLabel} <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      id="req-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={copy.messagePlaceholder}
                      className="mt-2 w-full resize-y rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-xl px-6 py-3.5 text-sm font-black uppercase tracking-wide text-white shadow-[0_0_26px_rgba(226,34,39,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                    }}
                  >
                    {submitting ? copy.submittingRequest : copy.submitRequest}
                  </button>
                </form>
              </section>

              {/* My Requests List + Detail Drawer */}
              <section className="space-y-5">
                <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-6 backdrop-blur-xl">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p
                        className="text-xs font-black uppercase tracking-[0.25em]"
                        style={{ color: colors.brightRed }}
                      >
                        {copy.myHistoryEyebrow}
                      </p>
                      <h2 className="font-heading mt-1 text-2xl font-black">
                        {copy.submittedRequestsHeading}
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setReloadTick((n) => n + 1)}
                      className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/15 hover:text-white"
                    >
                      {t.common.refresh}
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {STATUS_FILTERS.map((f) => (
                      <button
                        key={f.value}
                        type="button"
                        onClick={() => setStatusFilter(f.value)}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                          statusFilter === f.value
                            ? "border-red-400 bg-red-500/20 text-white"
                            : "border-white/10 bg-black/30 text-gray-300 hover:bg-white/10"
                        }`}
                      >
                        {copy.requestStatuses[f.value] ?? f.label}
                      </button>
                    ))}
                  </div>

                  {requestsError && (
                    <div
                      role="alert"
                      className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-400/35 bg-red-500/15 p-4 text-sm text-red-100"
                    >
                      <span>{requestsError}</span>
                      <button
                        type="button"
                        onClick={() => setReloadTick((n) => n + 1)}
                        className="rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-black uppercase tracking-wider text-white transition hover:bg-red-500/35"
                      >
                        {t.common.retry}
                      </button>
                    </div>
                  )}

                  {loadingRequests ? (
                    <div className="mt-5 space-y-3">
                      <div className="h-24 animate-pulse rounded-xl bg-white/10" />
                      <div className="h-24 animate-pulse rounded-xl bg-white/10" />
                    </div>
                  ) : requests.length === 0 ? (
                    <div className="mt-5 rounded-xl border border-white/10 bg-black/25 p-6 text-center text-sm text-gray-300">
                      {copy.noRequestsFilter}
                    </div>
                ) : (
                  <ul className="mt-5 space-y-3">
                    {requests.map((item) => {
                      const linkedListing = Array.isArray(item.listings)
                        ? item.listings[0]
                        : item.listings;
                      const isSelected = selectedDetail?.id === item.id;

                      const wantedSummary = [item.category, item.location]
                        .filter(Boolean)
                        .join(" — ");
                      const itemTitle =
                        linkedListing?.title ||
                        wantedSummary ||
                        copy.requestTypeOptions[item.request_type]?.label ||
                        item.request_type;

                      return (
                        <li
                          key={item.id}
                          className={`rounded-xl border p-4 transition ${
                            isSelected
                              ? "border-red-400/60 bg-red-500/10"
                              : "border-white/10 bg-black/30 hover:border-white/20"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-black text-white">
                                {itemTitle}
                              </p>
                              <p className="mt-0.5 text-xs text-gray-400">
                                {copy.requestTypeOptions[item.request_type]
                                  ?.label ?? item.request_type}{" "}
                                • {copy.contactShort}:{" "}
                                {copy.contactMethods[
                                  item.preferred_contact_method
                                ] ?? item.preferred_contact_method}
                                {item.preferred_date
                                  ? ` • ${copy.preferredLabel}: ${item.preferred_date}${
                                      item.preferred_time
                                        ? ` ${item.preferred_time}`
                                        : ""
                                    }`
                                  : ""}
                                {item.deadline
                                  ? ` • ${copy.deadlineLabel}: ${item.deadline}`
                                  : ""}
                              </p>
                              {(item.location || item.budget) && (
                                <p className="mt-1 text-[11px] font-bold text-gray-300">
                                  {[
                                    item.location
                                      ? `${copy.locationLabel}: ${item.location}`
                                      : "",
                                    item.budget
                                      ? `${copy.budgetLabel}: ${item.budget}`
                                      : "",
                                  ]
                                    .filter(Boolean)
                                    .join(" • ")}
                                </p>
                              )}
                            </div>
                            <span
                              className={`shrink-0 rounded-md border px-2.5 py-0.5 text-[10px] font-black uppercase ${statusBadgeStyle(item.status)}`}
                            >
                              {(
                                copy.requestStatuses as Record<string, string>
                              )[(item.status || "pending").trim().toLowerCase()] ??
                                item.status}
                            </span>
                          </div>

                          <p className="mt-2.5 line-clamp-2 text-xs leading-5 text-gray-300">
                            {replaceRawDeadlineCodesInText(
                              item.message,
                              extra.wanted.deadlineOptions,
                            )}
                          </p>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="text-gray-400">
                              {copy.sentLabel}{" "}
                              {new Date(item.created_at).toLocaleDateString()}
                            </span>
                            <div className="flex items-center gap-3">
                              {item.listing_id && (
                                <Link
                                  href={`/listings/${item.listing_id}`}
                                  className="font-bold text-gray-300 hover:text-white"
                                >
                                  {copy.listingShort}
                                </Link>
                              )}
                              <button
                                type="button"
                                onClick={() => handleInspectRequest(item.id)}
                                className="font-bold text-red-300 hover:text-white"
                              >
                                {copy.viewDetails} →
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {selectedDetail && (
                <div className="rounded-2xl border border-red-400/30 bg-[#12141b] p-6 shadow-xl">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-heading text-lg font-black text-white">
                      {copy.requestDetailsHeading}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedDetail(null)}
                      className="rounded-lg border border-white/15 px-2.5 py-1 text-xs font-bold text-gray-300 hover:bg-white/10 hover:text-white"
                    >
                      {t.nav.close}
                    </button>
                  </div>

                  {selectedDetail.loading ? (
                    <p className="mt-4 text-sm text-gray-300">
                      {copy.loadingDetails}
                    </p>
                  ) : selectedDetailError ? (
                    <p className="mt-4 text-sm text-red-200">
                      {selectedDetailError}
                    </p>
                  ) : selectedDetail.data ? (
                    <div className="mt-4 space-y-3 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                          {copy.statusLabel}
                        </span>
                        <span
                          className={`rounded-md border px-2.5 py-0.5 text-xs font-black uppercase ${statusBadgeStyle(selectedDetail.data.status)}`}
                        >
                          {(copy.requestStatuses as Record<string, string>)[
                            (selectedDetail.data.status || "pending")
                              .trim()
                              .toLowerCase()
                          ] ?? selectedDetail.data.status}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/30 p-3.5 text-xs">
                        <div>
                          <p className="text-gray-400">{copy.typeLabel}</p>
                          <p className="mt-0.5 font-bold text-white">
                            {copy.requestTypeOptions[
                              selectedDetail.data.request_type
                            ]?.label ?? selectedDetail.data.request_type}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400">
                            {copy.contactMethodLabel}
                          </p>
                          <p className="mt-0.5 font-bold text-white">
                            {copy.contactMethods[
                              selectedDetail.data.preferred_contact_method
                            ] ?? selectedDetail.data.preferred_contact_method}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400">
                            {copy.preferredDateLabel}
                          </p>
                          <p className="mt-0.5 font-bold text-white">
                            {selectedDetail.data.preferred_date ||
                              copy.flexibleLabel}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-400">
                            {copy.preferredTimeLabel}
                          </p>
                          <p className="mt-0.5 font-bold text-white">
                            {selectedDetail.data.preferred_time ||
                              copy.flexibleLabel}
                          </p>
                        </div>
                        {selectedDetail.data.location && (
                          <div>
                            <p className="text-gray-400">
                              {copy.locationLabel}
                            </p>
                            <p className="mt-0.5 font-bold text-white">
                              {selectedDetail.data.location}
                            </p>
                          </div>
                        )}
                        {selectedDetail.data.budget && (
                          <div>
                            <p className="text-gray-400">{copy.budgetLabel}</p>
                            <p className="mt-0.5 font-bold text-white">
                              {selectedDetail.data.budget}
                            </p>
                          </div>
                        )}
                        {selectedDetail.data.deadline && (
                          <div>
                            <p className="text-gray-400">
                              {copy.deadlineLabel}
                            </p>
                            <p className="mt-0.5 font-bold text-white">
                              {selectedDetail.data.deadline}
                            </p>
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl border border-white/10 bg-black/30 p-3.5">
                        <p className="text-xs font-bold text-gray-400">
                          {copy.messageLabel}
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-6 text-gray-200">
                          {replaceRawDeadlineCodesInText(
                            selectedDetail.data.message,
                            extra.wanted.deadlineOptions,
                          )}
                        </p>
                      </div>

                      {selectedDetail.data.listing_id && (
                        <Link
                          href={`/listings/${selectedDetail.data.listing_id}`}
                          className="inline-flex rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/15"
                        >
                          {copy.openLinkedListing} →
                        </Link>
                      )}
                    </div>
                  ) : null}
                </div>
              )}
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

function RequestsFallback() {
  const { extra } = useExtraTranslations();
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#08080a] text-sm font-bold text-gray-300">
      {extra.client.loadingRequests}
    </main>
  );
}

export default function RequestsPage() {
  return (
    <ClientAuthGuard>
      <Suspense fallback={<RequestsFallback />}>
        <RequestsDashboardContent />
      </Suspense>
    </ClientAuthGuard>
  );
}