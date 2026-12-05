"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LocationMap from "../../../components/LocationMap";
import PublicNavbar from "../../../components/PublicNavbar";
import WantedRequestTrigger from "../../../components/WantedRequestTrigger";
import {
  listings as mockFallbackListings,
  type Listing,
  type ListingMediaItem,
} from "../../../data/listings";
import {
  ApiClientError,
  getListing,
  getSavedListings,
  isApiConfigured,
  isOfflineError,
  mapApiListingToDisplayListing,
  saveListingApi,
  unsaveListingApi,
} from "../../../lib/api";
import { useAuthSession } from "../../../lib/auth";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
import { useTranslations } from "../../../lib/i18n";
import {
  readBrowserSavedListingIds,
  useBrowserSavedListingIds,
  writeBrowserSavedListingIds,
} from "../../../lib/savedListings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

type ListingDetailState = {
  status: "loading" | "ready" | "not_found" | "error";
  listing: Listing | null;
  rawError: unknown;
  isFallback: boolean;
};

function findMockFallbackListing(id: string): Listing | null {
  return mockFallbackListings.find((item: Listing) => item.id === id) ?? null;
}

function getInitialDetailState(id: string): ListingDetailState {
  if (!isApiConfigured()) {
    const fallbackListing = findMockFallbackListing(id);
    return {
      status: fallbackListing ? "ready" : "not_found",
      listing: fallbackListing,
      rawError: null,
      isFallback: true,
    };
  }

  return {
    status: "loading",
    listing: null,
    rawError: null,
    isFallback: false,
  };
}

function buildGalleryItems(listing: Listing): ListingMediaItem[] {
  if (Array.isArray(listing.gallery) && listing.gallery.length > 0) {
    return [...listing.gallery].sort((a, b) => {
      if (a.isCover && !b.isCover) return -1;
      if (!a.isCover && b.isCover) return 1;
      return 0;
    });
  }

  return [
    {
      id: `${listing.id}-cover`,
      url: listing.imageUrl,
      alt: listing.imageAlt,
      type: "image",
      isCover: true,
    },
  ];
}

export default function ListingDetailsPage() {
  const params = useParams();
  const id = params.id as string;
  const { language, t } = useTranslations();
  const copy = t.listingDetail;

  const session = useAuthSession();
  const isSignedIn = session.status === "authenticated";
  const savedMessageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const [liveSavedIds, setLiveSavedIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [togglingSave, setTogglingSave] = useState(false);
  const [savedToast, setSavedToast] = useState<{
    message: string;
    tone: "success" | "error";
    requiresAuth?: boolean;
  } | null>(null);
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [videoErrorId, setVideoErrorId] = useState<string | null>(null);
  const [detailState, setDetailState] = useState<ListingDetailState>(() =>
    getInitialDetailState(id),
  );
  const [retryCount, setRetryCount] = useState(0);
  const browserSavedIdList = useBrowserSavedListingIds();

  useEffect(() => {
    if (!isApiConfigured()) {
      return;
    }

    const controller = new AbortController();

    getListing(id, { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted) return;

        setActiveMediaIndex(0);
        setVideoErrorId(null);
        setDetailState({
          status: "ready",
          listing: mapApiListingToDisplayListing(response.data),
          rawError: null,
          isFallback: false,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        if (err instanceof ApiClientError && err.status === 404) {
          setDetailState({
            status: "not_found",
            listing: null,
            rawError: null,
            isFallback: false,
          });
          return;
        }

        const fallbackListing = findMockFallbackListing(id);
        if (fallbackListing) {
          setActiveMediaIndex(0);
          setVideoErrorId(null);
          setDetailState({
            status: "ready",
            listing: fallbackListing,
            rawError: err,
            isFallback: true,
          });
          return;
        }

        setDetailState({
          status: "error",
          listing: null,
          rawError: err,
          isFallback: false,
        });
      });

    return () => {
      controller.abort();
    };
  }, [id, retryCount]);

  useEffect(() => {
    return () => {
      if (savedMessageTimerRef.current) {
        clearTimeout(savedMessageTimerRef.current);
      }
    };
  }, []);

  const useBrowserSaved = !isApiConfigured() || detailState.isFallback;

  useEffect(() => {
    if (useBrowserSaved || !isSignedIn) {
      return;
    }

    const controller = new AbortController();
    getSavedListings(controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setLiveSavedIds(new Set(res.data.map((entry) => entry.listing_id)));
      })
      .catch(() => {
        // Keep current saved state if fetch fails
      });

    return () => {
      controller.abort();
    };
  }, [id, useBrowserSaved, isSignedIn]);

  const isSaved = useBrowserSaved
    ? browserSavedIdList.includes(id)
    : isSignedIn && liveSavedIds.has(id);

  function handleRetry() {
    if (!isApiConfigured()) return;
    setDetailState({
      status: "loading",
      listing: null,
      rawError: null,
      isFallback: false,
    });
    setRetryCount((count) => count + 1);
  }

  const listing = detailState.listing;

  function showSavedToast(
    message: string,
    tone: "success" | "error" = "success",
    durationMs = 3500,
    requiresAuth = false,
  ) {
    setSavedToast({ message, tone, requiresAuth });
    if (savedMessageTimerRef.current) {
      clearTimeout(savedMessageTimerRef.current);
    }
    savedMessageTimerRef.current = setTimeout(() => {
      setSavedToast(null);
    }, durationMs);
  }

  async function toggleSaveListing() {
    if (!listing) {
      return;
    }

    if (!useBrowserSaved) {
      setTogglingSave(true);
      try {
        if (isSaved) {
          await unsaveListingApi(listing.id);
          setLiveSavedIds((prev) => {
            const next = new Set(prev);
            next.delete(listing.id);
            return next;
          });
          showSavedToast(`${listing.title} — ${copy.removedFromSaved}`, "success");
        } else {
          await saveListingApi(listing.id);
          setLiveSavedIds((prev) => {
            const next = new Set(prev);
            next.add(listing.id);
            return next;
          });
          showSavedToast(`${listing.title} — ${copy.savedToAccount}`, "success");
        }
      } catch (err: unknown) {
        if (err instanceof ApiClientError && err.status === 409 && !isSaved) {
          setLiveSavedIds((prev) => {
            const next = new Set(prev);
            next.add(listing.id);
            return next;
          });
          showSavedToast(`${listing.title} — ${copy.savedToAccount}`, "success");
          return;
        }
        if (err instanceof ApiClientError && err.status === 404 && isSaved) {
          setLiveSavedIds((prev) => {
            const next = new Set(prev);
            next.delete(listing.id);
            return next;
          });
          showSavedToast(`${listing.title} — ${copy.removedFromSaved}`, "success");
          return;
        }
        const isAuthError = err instanceof ApiClientError && err.status === 401;
        const msg = isAuthError
          ? copy.signInToSave
          : getFriendlyErrorMessage(err, language, isSaved ? "unsave" : "save");
        showSavedToast(msg, "error", 5000, isAuthError);
      } finally {
        setTogglingSave(false);
      }
      return;
    }

    const currentSavedIds = readBrowserSavedListingIds();
    if (isSaved || currentSavedIds.includes(listing.id)) {
      writeBrowserSavedListingIds(
        currentSavedIds.filter((itemId) => itemId !== listing.id),
      );
      showSavedToast(`${listing.title} — ${copy.removedFromSaved}`, "success");
      return;
    }

    writeBrowserSavedListingIds([...currentSavedIds, listing.id]);
    showSavedToast(`${listing.title} — ${copy.savedToPreview}`, "success");
  }

  if (detailState.status === "loading") {
    return (
      <main
        data-explicit-theme="true"
        className="min-h-screen overflow-x-clip bg-[#08080a] text-white"
      >
        <PublicNavbar />

        <div
          aria-busy="true"
          aria-label={copy.loadingLabel}
          className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:px-10"
        >
          <div className="mb-8 h-11 w-40 animate-pulse rounded-full bg-white/10" />
          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="space-y-4">
              <div className="h-5 w-44 animate-pulse rounded bg-white/10" />
              <div className="h-12 w-3/4 animate-pulse rounded-xl bg-white/10" />
              <div className="h-6 w-1/2 animate-pulse rounded bg-white/10" />
              <div className="h-11 w-48 animate-pulse rounded-xl bg-red-500/20" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-white/10" />
            </div>

            <div className="h-[340px] animate-pulse rounded-3xl border border-white/10 bg-white/[0.06] sm:h-[420px]" />
          </div>
        </div>
      </main>
    );
  }

  if (detailState.status === "error") {
    return (
      <main
        data-explicit-theme="true"
        className="min-h-screen overflow-x-clip bg-[#08080a] text-white"
      >
        <PublicNavbar />

        <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4">
          <div className="max-w-xl rounded-3xl border border-red-400/30 bg-white/[0.06] p-8 text-center backdrop-blur-xl">
            <h1 className="font-heading text-2xl font-black sm:text-3xl">
              {copy.errorTitle}
            </h1>

            <p className="mt-3 text-sm text-gray-200 sm:text-base">
              {detailState.rawError
                ? getFriendlyErrorMessage(
                    detailState.rawError,
                    language,
                    "loadListing",
                  )
                : copy.errorFallbackBody}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="min-h-[44px] rounded-full px-6 py-3 text-sm font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                {copy.tryAgain}
              </button>

              <Link
                href="/explore"
                className="flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20"
              >
                {copy.backToExplore}
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (!listing) {
    return (
      <main
        data-explicit-theme="true"
        className="min-h-screen overflow-x-clip bg-[#08080a] text-white"
      >
        <PublicNavbar />

        <div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4">
          <div className="max-w-xl rounded-3xl border border-white/15 bg-white/[0.06] p-8 text-center backdrop-blur-xl">
            <h1 className="font-heading text-2xl font-black sm:text-3xl">
              {copy.notFoundTitle}
            </h1>

            <p className="mt-3 text-sm text-gray-200 sm:text-base">
              {copy.notFoundBody}
            </p>

            <Link
              href="/explore"
              className="mt-6 inline-flex min-h-[44px] items-center rounded-full px-6 py-3 text-sm font-bold text-white"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {copy.backToExplore}
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const galleryItems = buildGalleryItems(listing);
  const safeIndex = Math.min(activeMediaIndex, galleryItems.length - 1);
  const currentMedia = galleryItems[safeIndex];

  const requestHref = isSignedIn
    ? `/dashboard/requests?listing=${encodeURIComponent(listing.id)}`
    : `/login?mode=login&next=${encodeURIComponent(`/listings/${listing.id}`)}`;

  const signupHref = `/login?mode=signup&next=${encodeURIComponent(`/listings/${listing.id}`)}`;

  return (
    <main
      data-explicit-theme="true"
      className="min-h-screen overflow-x-clip bg-[#08080a] text-white"
    >
      <PublicNavbar />

      <section className="relative overflow-hidden px-4 py-10 sm:px-6 md:px-10 md:py-14">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 18% 20%, rgba(226,34,39,0.18), transparent 30%),
              radial-gradient(circle at 88% 15%, rgba(199,8,12,0.18), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #222831 55%, #440101 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          {savedToast && (
            <div
              role={savedToast.tone === "error" ? "alert" : "status"}
              aria-live={savedToast.tone === "error" ? "assertive" : "polite"}
              className={`fixed bottom-5 right-5 z-50 w-[min(92vw,420px)] rounded-2xl border p-4 shadow-[0_20px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl ${
                savedToast.tone === "error"
                  ? "border-red-400/50 bg-[#2a0709]/95"
                  : "border-emerald-400/40 bg-emerald-950/90"
              }`}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p
                  className={`text-sm font-semibold ${
                    savedToast.tone === "error"
                      ? "text-red-100"
                      : "text-emerald-100"
                  }`}
                >
                  {savedToast.message}
                </p>

                {savedToast.tone === "success" ? (
                  <Link
                    href="/dashboard/saved"
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-white/20"
                  >
                    {copy.viewSaved}
                  </Link>
                ) : savedToast.requiresAuth ? (
                  <Link
                    href={`/login?mode=login&next=${encodeURIComponent(`/listings/${listing.id}`)}`}
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-full border border-red-300/40 bg-red-600/40 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-red-600/60"
                  >
                    {t.nav.signIn}
                  </Link>
                ) : null}
              </div>
            </div>
          )}

          {detailState.isFallback && (
            <div
              role="status"
              className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-400/35 bg-amber-950/50 px-5 py-4 text-sm text-amber-100 sm:flex-row sm:items-center sm:justify-between"
            >
              <p>
                {detailState.rawError
                  ? isOfflineError(detailState.rawError)
                    ? getFriendlyErrorMessage(
                        detailState.rawError,
                        language,
                        "loadListing",
                      )
                    : `${copy.fallbackWithErrorPrefix}.`
                  : copy.fallbackNoApi}
              </p>

              {isApiConfigured() && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="min-h-[40px] shrink-0 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  {t.common.retryLiveApi}
                </button>
              )}
            </div>
          )}

          <Link
            href="/explore"
            className="mb-6 inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            ← {copy.backToExplore}
          </Link>

          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div>
              <p className="text-xs font-bold tracking-[0.2em] text-red-400 sm:text-sm">
                {t.explore.categories[listing.category]}
                <span aria-hidden="true"> · </span>
                {listing.type === "Rent"
                  ? t.explore.typeRent
                  : t.explore.typeSale}
                <span aria-hidden="true"> · </span>
                {t.explore.statuses[listing.status]}
              </p>

              <h1 className="font-heading mt-3 text-balance text-[clamp(1.85rem,4.2vw,3.35rem)] font-black leading-[1.12] tracking-tight text-white">
                {listing.title}
              </h1>

              <p className="mt-3 text-base text-gray-200 sm:text-lg">
                {listing.location}
              </p>

              <p className="mt-5 text-3xl font-black tabular-nums text-red-400 sm:text-4xl">
                {listing.priceLabel}
              </p>

              <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-200 sm:text-base">
                {listing.description}
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  href={requestHref}
                  className="flex min-h-[48px] items-center justify-center rounded-full px-7 py-3 text-center text-sm font-bold text-white shadow-[0_8px_28px_rgba(226,34,39,0.32)] transition hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {isSignedIn ? copy.requestListing : copy.signInToRequest}
                </Link>

                <button
                  type="button"
                  aria-pressed={isSaved}
                  disabled={togglingSave}
                  onClick={toggleSaveListing}
                  className={`flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-full border px-7 py-3 text-sm font-bold transition disabled:opacity-60 ${
                    isSaved
                      ? "border-[#E22227] bg-[#C7080C] text-white shadow-[0_8px_24px_rgba(226,34,39,0.32)] hover:bg-[#E22227]"
                      : "border-white/20 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0"
                    fill={isSaved ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                  <span>{isSaved ? copy.saved : copy.saveListing}</span>
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-white/15 bg-black/50 p-3 shadow-[0_24px_70px_rgba(0,0,0,0.5)] backdrop-blur-xl">
              <div className="relative h-[300px] overflow-hidden rounded-2xl bg-neutral-950 sm:h-[400px]">
                {currentMedia.type === "video" ? (
                  videoErrorId === currentMedia.id ? (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-neutral-950 px-6 text-center text-sm text-gray-200">
                      <p className="font-bold">{t.common.videoUnavailable}</p>
                    </div>
                  ) : (
                    <video
                      key={currentMedia.id}
                      src={currentMedia.url}
                      controls
                      playsInline
                      preload="metadata"
                      aria-label={currentMedia.alt || listing.title}
                      onError={() => setVideoErrorId(currentMedia.id)}
                      className="h-full w-full bg-black object-contain"
                    />
                  )
                ) : (
                  <img
                    src={currentMedia.url}
                    alt={currentMedia.alt}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = "/images/mengistu-logo-big.png";
                    }}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              {/* Dedicated gallery bar below the media frame so native video controls are never obstructed */}
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-gray-100">
                <span>
                  {currentMedia.type === "video"
                    ? `${t.common.videoLabel} ${safeIndex + 1}`
                    : currentMedia.isCover || safeIndex === 0
                      ? copy.coverLabel
                      : `${copy.mediaWord} ${safeIndex + 1}`}
                  {" · "}
                  <span className="tabular-nums">
                    {safeIndex + 1} / {galleryItems.length}
                  </span>
                </span>

                {galleryItems.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={copy.previousPhoto}
                      onClick={() => {
                        setVideoErrorId(null);
                        setActiveMediaIndex((prev) =>
                          prev === 0 ? galleryItems.length - 1 : prev - 1,
                        );
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white transition hover:bg-white/20"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      aria-label={copy.nextPhoto}
                      onClick={() => {
                        setVideoErrorId(null);
                        setActiveMediaIndex((prev) =>
                          prev === galleryItems.length - 1 ? 0 : prev + 1,
                        );
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/65 text-white transition hover:bg-white/20"
                    >
                      →
                    </button>
                  </div>
                )}
              </div>

              {galleryItems.length > 1 && (
                <div
                  role="group"
                  aria-label="Listing media gallery"
                  className="mt-3 flex gap-2 overflow-x-auto pb-1"
                >
                  {galleryItems.map((media, idx) => (
                    <button
                      key={media.id}
                      type="button"
                      aria-label={`View ${
                        media.type === "video"
                          ? `${t.common.videoLabel} ${idx + 1}`
                          : media.isCover
                            ? copy.coverLabel
                            : `${copy.mediaWord} ${idx + 1}`
                      }`}
                      aria-pressed={idx === safeIndex}
                      onClick={() => {
                        setVideoErrorId(null);
                        setActiveMediaIndex(idx);
                      }}
                      className={`relative h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                        idx === safeIndex
                          ? "border-[#E22227]"
                          : "border-white/15 opacity-80 hover:opacity-100"
                      }`}
                    >
                      {media.type === "video" ? (
                        <span className="flex h-full w-full flex-col items-center justify-center gap-0.5 bg-neutral-900 text-[11px] font-bold text-white">
                          <span aria-hidden="true">▶</span>
                          <span>{t.common.videoLabel}</span>
                        </span>
                      ) : (
                        <img
                          src={media.url}
                          alt={media.alt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3">
                <p className="text-xs font-bold text-white">
                  {copy.mediaPolicyTitle}
                </p>
                <p className="mt-1 text-xs leading-5 text-gray-300">
                  {copy.mediaPolicyBody}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 md:px-10">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.65fr_0.35fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/12 bg-white/[0.05] p-6 sm:p-8">
              <h2 className="font-heading text-2xl font-black text-white">
                {copy.featuresHeading}
              </h2>

              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {listing.features.map((feature: string) => (
                  <li
                    key={feature}
                    className="rounded-xl border border-white/10 bg-black/30 px-4 py-3.5 text-sm font-semibold text-gray-100"
                  >
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            <LocationMap
              heading={copy.locationHeading}
              title={listing.title}
              address={listing.location}
              latitude={listing.latitude}
              longitude={listing.longitude}
            />
          </div>

          <aside className="h-fit rounded-3xl border border-white/12 bg-white/[0.05] p-6 sm:p-8">
            <h2 className="font-heading text-2xl font-black text-white">
              {copy.interestedHeading}
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-200">
              {copy.interestedBody}
            </p>

            <div className="mt-5 rounded-2xl border border-red-400/25 bg-red-950/40 p-4">
              <p className="text-xs leading-5 text-gray-100 sm:text-sm sm:leading-6">
                {copy.noNegotiation}
              </p>
            </div>

            <Link
              href={requestHref}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-full px-6 py-3 text-center text-sm font-bold text-white shadow-[0_8px_24px_rgba(226,34,39,0.32)] transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {isSignedIn ? copy.requestListing : copy.signInToRequest}
            </Link>

            {!isSignedIn && (
              <Link
                href={signupHref}
                className="mt-3 flex min-h-[48px] w-full items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-center text-sm font-bold text-white transition hover:bg-white/15"
              >
                {copy.createAccountToBook}
              </Link>
            )}

            <WantedRequestTrigger
              variant="sidebar"
              nextPath={`/listings/${listing.id}`}
            />
          </aside>
        </div>
      </section>
    </main>
  );
}