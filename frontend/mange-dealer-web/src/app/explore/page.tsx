"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import PublicNavbar from "../../components/PublicNavbar";
import WantedRequestTrigger from "../../components/WantedRequestTrigger";
import {
  listings as mockFallbackListings,
  type Listing,
  type ListingCategory,
  type ListingType,
} from "../../data/listings";
import {
  ApiClientError,
  getListings,
  getSavedListings,
  isApiConfigured,
  isOfflineError,
  mapApiListingToDisplayListing,
  saveListingApi,
  unsaveListingApi,
} from "../../lib/api";
import { useAuthSession } from "../../lib/auth";
import { getFriendlyErrorMessage } from "../../lib/friendlyError";
import { useTranslations } from "../../lib/i18n";
import {
  readBrowserSavedListingIds,
  useBrowserSavedListingIds,
  writeBrowserSavedListingIds,
} from "../../lib/savedListings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

const categories = [
  "All",
  "Apartment",
  "House",
  "Car",
  "Land",
  "Hall",
  "Guest House",
] as const;

const listingTypes = ["All", "Rent", "Sale"] as const;

type SortOption = "default" | "price_asc" | "price_desc" | "title_asc";

const PAGE_SIZE = 6;

type ListingsLoadState =
  | {
      status: "loading";
      items: Listing[];
      rawError: unknown;
      isFallback: boolean;
      currentPage: number;
      totalPages: number;
    }
  | {
      status: "live";
      items: Listing[];
      rawError: null;
      isFallback: false;
      currentPage: number;
      totalPages: number;
    }
  | {
      status: "error";
      items: Listing[];
      rawError: unknown;
      isFallback: false;
      currentPage: number;
      totalPages: number;
    }
  | {
      status: "fallback";
      items: Listing[];
      rawError: unknown;
      isFallback: true;
      currentPage: number;
      totalPages: number;
    };

function getInitialListingsState(): ListingsLoadState {
  if (!isApiConfigured()) {
    return {
      status: "fallback",
      items: mockFallbackListings,
      rawError: null,
      isFallback: true,
      currentPage: 1,
      totalPages: 1,
    };
  }

  return {
    status: "loading",
    items: [],
    rawError: null,
    isFallback: false,
    currentPage: 1,
    totalPages: 1,
  };
}

export default function ExplorePage() {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const savedMessageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const { language, t } = useTranslations();
  const copy = t.explore;
  const session = useAuthSession();

  const [loadState, setLoadState] = useState<ListingsLoadState>(
    getInitialListingsState,
  );
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ListingCategory
  >("All");
  const [selectedType, setSelectedType] = useState<"All" | ListingType>("All");
  const [searchText, setSearchText] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [liveSavedIds, setLiveSavedIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [savedToast, setSavedToast] = useState<{
    message: string;
    tone: "success" | "error";
    requiresAuth?: boolean;
  } | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const browserSavedIdList = useBrowserSavedListingIds();

  useEffect(() => {
    if (heroVideoRef.current) {
      heroVideoRef.current.playbackRate = 0.4;
    }
  }, []);

  useEffect(() => {
    if (!isApiConfigured()) {
      return;
    }

    const controller = new AbortController();

    getListings({
      page: 1,
      limit: 24,
      signal: controller.signal,
      onRetry: () => {
        if (!controller.signal.aborted) {
          setIsRetrying(true);
        }
      },
    })
      .then((response) => {
        if (controller.signal.aborted) return;

        setIsRetrying(false);
        const mapped = (response.data ?? []).map(mapApiListingToDisplayListing);
        setLoadState({
          status: "live",
          items: mapped,
          rawError: null,
          isFallback: false,
          currentPage: response.pagination?.page ?? 1,
          totalPages: response.pagination?.totalPages ?? 1,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setIsRetrying(false);
        setLoadState({
          status: "error",
          items: [],
          rawError: err,
          isFallback: false,
          currentPage: 1,
          totalPages: 1,
        });
      });

    return () => {
      controller.abort();
    };
  }, [retryCount]);

  useEffect(() => {
    return () => {
      if (savedMessageTimerRef.current) {
        clearTimeout(savedMessageTimerRef.current);
      }
    };
  }, []);

  const useBrowserSaved = !isApiConfigured() || loadState.isFallback;

  useEffect(() => {
    if (useBrowserSaved || session.status !== "authenticated") {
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
  }, [useBrowserSaved, session.status]);

  const savedIds = useMemo(() => {
    if (useBrowserSaved) {
      return new Set(browserSavedIdList);
    }
    return session.status === "authenticated" ? liveSavedIds : new Set<string>();
  }, [useBrowserSaved, browserSavedIdList, session.status, liveSavedIds]);

  function handleRetryFetch() {
    if (!isApiConfigured()) return;
    setIsRetrying(false);
    setLoadState({
      status: "loading",
      items: [],
      rawError: null,
      isFallback: false,
      currentPage: 1,
      totalPages: 1,
    });
    setVisibleCount(PAGE_SIZE);
    setRetryCount((count) => count + 1);
  }

  const filteredAndSortedListings = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    const minVal = minPrice.trim() === "" ? null : Number(minPrice);
    const maxVal = maxPrice.trim() === "" ? null : Number(maxPrice);

    const filtered = loadState.items.filter((listing) => {
      const matchesCategory =
        selectedCategory === "All" || listing.category === selectedCategory;

      const matchesType =
        selectedType === "All" || listing.type === selectedType;

      const matchesSearch =
        query === "" ||
        listing.title.toLowerCase().includes(query) ||
        listing.location.toLowerCase().includes(query) ||
        listing.category.toLowerCase().includes(query) ||
        listing.shortDescription.toLowerCase().includes(query);

      const matchesMinPrice =
        minVal === null || !Number.isFinite(minVal) || listing.price >= minVal;

      const matchesMaxPrice =
        maxVal === null || !Number.isFinite(maxVal) || listing.price <= maxVal;

      return (
        matchesCategory &&
        matchesType &&
        matchesSearch &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    });

    if (sortBy === "price_asc") {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price_desc") {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "title_asc") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    return filtered;
  }, [
    loadState.items,
    selectedCategory,
    selectedType,
    searchText,
    minPrice,
    maxPrice,
    sortBy,
  ]);

  async function handleLoadMore() {
    if (visibleCount < filteredAndSortedListings.length) {
      setVisibleCount((prev) => prev + PAGE_SIZE);
      return;
    }

    if (
      loadState.status === "live" &&
      loadState.currentPage < loadState.totalPages &&
      !loadingMore
    ) {
      setLoadingMore(true);
      try {
        const nextPage = loadState.currentPage + 1;
        const response = await getListings({ page: nextPage, limit: 24 });
        const nextItems = (response.data ?? []).map(
          mapApiListingToDisplayListing,
        );
        setLoadState((prev) => {
          if (prev.status !== "live") return prev;
          const existingIds = new Set(prev.items.map((item) => item.id));
          const merged = [
            ...prev.items,
            ...nextItems.filter((item) => !existingIds.has(item.id)),
          ];
          return {
            ...prev,
            items: merged,
            currentPage: response.pagination?.page ?? nextPage,
            totalPages: response.pagination?.totalPages ?? prev.totalPages,
          };
        });
        setVisibleCount((prev) => prev + PAGE_SIZE);
      } catch (err: unknown) {
        showSavedToast(
          getFriendlyErrorMessage(err, language, "loadListings"),
          "error",
        );
      } finally {
        setLoadingMore(false);
      }
    }
  }

  const displayedListings = filteredAndSortedListings.slice(0, visibleCount);
  const canLoadMore =
    visibleCount < filteredAndSortedListings.length ||
    (loadState.status === "live" &&
      loadState.currentPage < loadState.totalPages);

  function resetFilters() {
    setSelectedCategory("All");
    setSelectedType("All");
    setSearchText("");
    setMinPrice("");
    setMaxPrice("");
    setSortBy("default");
    setVisibleCount(PAGE_SIZE);
  }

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

  async function toggleSaveListing(listingId: string, listingTitle: string) {
    const currentlySaved = savedIds.has(listingId);

    if (!useBrowserSaved) {
      setTogglingId(listingId);
      try {
        if (currentlySaved) {
          await unsaveListingApi(listingId);
          setLiveSavedIds((prev) => {
            const next = new Set(prev);
            next.delete(listingId);
            return next;
          });
          showSavedToast(`${listingTitle} — ${copy.removedFromSaved}`, "success");
        } else {
          await saveListingApi(listingId);
          setLiveSavedIds((prev) => {
            const next = new Set(prev);
            next.add(listingId);
            return next;
          });
          showSavedToast(`${listingTitle} — ${copy.savedToAccount}`, "success");
        }
      } catch (err: unknown) {
        if (err instanceof ApiClientError && err.status === 409 && !currentlySaved) {
          setLiveSavedIds((prev) => {
            const next = new Set(prev);
            next.add(listingId);
            return next;
          });
          showSavedToast(`${listingTitle} — ${copy.savedToAccount}`, "success");
          return;
        }
        if (err instanceof ApiClientError && err.status === 404 && currentlySaved) {
          setLiveSavedIds((prev) => {
            const next = new Set(prev);
            next.delete(listingId);
            return next;
          });
          showSavedToast(`${listingTitle} — ${copy.removedFromSaved}`, "success");
          return;
        }
        const isAuthError = err instanceof ApiClientError && err.status === 401;
        const msg = isAuthError
          ? `${listingTitle}: ${copy.signInToSave}`
          : getFriendlyErrorMessage(
              err,
              language,
              currentlySaved ? "unsave" : "save",
            );
        showSavedToast(msg, "error", 5000, isAuthError);
      } finally {
        setTogglingId(null);
      }
      return;
    }

    const currentSavedIds = readBrowserSavedListingIds();

    if (currentlySaved || currentSavedIds.includes(listingId)) {
      writeBrowserSavedListingIds(
        currentSavedIds.filter((itemId) => itemId !== listingId),
      );
      showSavedToast(`${listingTitle} — ${copy.removedFromSaved}`, "success");
      return;
    }

    writeBrowserSavedListingIds([...currentSavedIds, listingId]);
    showSavedToast(`${listingTitle} — ${copy.savedToPreview}`, "success");
  }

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
              radial-gradient(circle at 15% 20%, rgba(226,34,39,0.20), transparent 30%),
              radial-gradient(circle at 85% 10%, rgba(199,8,12,0.18), transparent 30%),
              radial-gradient(circle at 75% 75%, rgba(85,96,110,0.16), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #222831 52%, #440101 100%)
            `,
          }}
        />

        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <video
            ref={heroVideoRef}
            src="/videos/explore-text-motion.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover opacity-30 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-black/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08080a]/90 via-[#222831]/60 to-[#6C0102]/75" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#08080a]" />
        </div>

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
                    href="/login?mode=login&next=%2Fexplore"
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center rounded-full border border-red-300/40 bg-red-600/40 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-red-600/60"
                  >
                    {t.nav.signIn}
                  </Link>
                ) : null}
              </div>
            </div>
          )}

          <div className="animate-page-in text-center">
            <p className="mb-2 text-xs font-bold tracking-[0.22em] text-red-400 sm:text-sm">
              {copy.eyebrow}
            </p>

            <h1 className="font-heading mx-auto max-w-4xl text-balance text-[clamp(1.85rem,4.4vw,3.5rem)] font-black leading-[1.12] tracking-tight text-white">
              {copy.heading}
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-gray-200 sm:text-base sm:leading-7">
              {copy.subtitle}
            </p>
          </div>

          <div
            role="search"
            aria-label="Filter and sort listings"
            className="mt-8 grid gap-3 rounded-2xl border border-white/15 bg-black/55 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:grid-cols-2 lg:grid-cols-6"
          >
            <div className="sm:col-span-2">
              <label htmlFor="explore-search" className="sr-only">
                {copy.searchPlaceholder}
              </label>
              <input
                id="explore-search"
                type="search"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder={copy.searchPlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-black/45 px-4 py-2.5 text-sm text-white placeholder:text-gray-400 focus:border-red-400"
              />
            </div>

            <div>
              <label htmlFor="explore-type" className="sr-only">
                {copy.allTypes}
              </label>
              <select
                id="explore-type"
                value={selectedType}
                onChange={(e) => {
                  setSelectedType(e.target.value as "All" | ListingType);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-black/45 px-4 py-2.5 text-sm text-white focus:border-red-400"
              >
                {listingTypes.map((type) => (
                  <option
                    key={type}
                    value={type}
                    className="bg-[#181b20] text-white"
                  >
                    {type === "All"
                      ? copy.allTypes
                      : type === "Rent"
                        ? copy.typeRent
                        : copy.typeSale}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="explore-min-price" className="sr-only">
                {copy.minPricePlaceholder}
              </label>
              <input
                id="explore-min-price"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                type="number"
                min="0"
                placeholder={copy.minPricePlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-black/45 px-4 py-2.5 text-sm tabular-nums text-white placeholder:text-gray-400 focus:border-red-400"
              />
            </div>

            <div>
              <label htmlFor="explore-max-price" className="sr-only">
                {copy.maxPricePlaceholder}
              </label>
              <input
                id="explore-max-price"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                type="number"
                min="0"
                placeholder={copy.maxPricePlaceholder}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-black/45 px-4 py-2.5 text-sm tabular-nums text-white placeholder:text-gray-400 focus:border-red-400"
              />
            </div>

            <div>
              <label htmlFor="explore-sort" className="sr-only">
                {copy.sortLabel}
              </label>
              <select
                id="explore-sort"
                aria-label={copy.sortLabel}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[44px] w-full rounded-xl border border-white/15 bg-black/45 px-4 py-2.5 text-sm text-white focus:border-red-400"
              >
                <option value="default" className="bg-[#181b20] text-white">
                  {copy.sortDefault}
                </option>
                <option value="price_asc" className="bg-[#181b20] text-white">
                  {copy.sortPriceAsc}
                </option>
                <option value="price_desc" className="bg-[#181b20] text-white">
                  {copy.sortPriceDesc}
                </option>
                <option value="title_asc" className="bg-[#181b20] text-white">
                  {copy.sortTitleAsc}
                </option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div
            role="group"
            aria-label="Filter by category"
            className="mb-6 flex flex-wrap items-center gap-2"
          >
            {categories.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedCategory(category as "All" | ListingCategory);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`min-h-[40px] whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-bold transition sm:text-sm ${
                    active
                      ? "border-red-400 bg-red-600/25 text-white"
                      : "border-white/15 bg-white/5 text-gray-200 hover:bg-white/10"
                  }`}
                >
                  {copy.categories[category]}
                </button>
              );
            })}

            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[40px] whitespace-nowrap rounded-lg border border-white/15 bg-black/40 px-4 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/10 hover:text-white sm:text-sm"
            >
              {copy.reset}
            </button>
          </div>

          {loadState.isFallback && (
            <div
              role="status"
              className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-400/35 bg-amber-950/50 px-5 py-4 text-sm text-amber-100 sm:flex-row sm:items-center sm:justify-between"
            >
              <p>
                {loadState.rawError
                  ? isOfflineError(loadState.rawError)
                    ? getFriendlyErrorMessage(
                        loadState.rawError,
                        language,
                        "loadListings",
                      )
                    : `${copy.fallbackWithErrorPrefix}.`
                  : copy.fallbackNoApi}
              </p>

              {isApiConfigured() && (
                <button
                  type="button"
                  onClick={handleRetryFetch}
                  className="min-h-[40px] shrink-0 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  {copy.retryApi}
                </button>
              )}
            </div>
          )}

          {loadState.status !== "error" && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-200 tabular-nums">
                {copy.showing}{" "}
                <span className="font-bold text-white">
                  {loadState.status === "loading" ? "…" : displayedListings.length}
                </span>{" "}
                {loadState.status !== "loading" &&
                  filteredAndSortedListings.length > displayedListings.length && (
                    <>
                      {copy.of}{" "}
                      <span className="font-bold text-white">
                        {filteredAndSortedListings.length}
                      </span>{" "}
                    </>
                  )}
                {copy.listingsWord}
              </p>

              <p className="text-xs text-gray-300 sm:text-sm">
                {copy.noNegotiation}
              </p>
            </div>
          )}

          {loadState.status === "loading" ? (
            <>
              {isRetrying && (
                <p
                  role="status"
                  aria-live="polite"
                  className="mb-5 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 text-center text-xs font-semibold text-gray-200 sm:text-sm"
                >
                  {copy.stillConnecting}
                </p>
              )}
              <div
                aria-busy="true"
                aria-label={copy.loadingLabel}
                className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
              >
                {[0, 1, 2, 3, 4, 5].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="flex h-[470px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.05]"
                  >
                    <div className="h-60 w-full shrink-0 animate-pulse bg-white/10" />
                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div className="space-y-3">
                        <div className="h-4 w-36 animate-pulse rounded bg-white/10" />
                        <div className="h-7 w-4/5 animate-pulse rounded bg-white/10" />
                        <div className="h-8 w-36 animate-pulse rounded bg-red-500/20" />
                        <div className="h-12 w-full animate-pulse rounded bg-white/10" />
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-4">
                        <div className="h-11 animate-pulse rounded-full bg-white/10" />
                        <div className="h-11 animate-pulse rounded-full bg-white/10" />
                        <div className="h-11 animate-pulse rounded-full bg-red-500/20" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : loadState.status === "error" ? (
            <div
              role="alert"
              className="mt-4 rounded-3xl border border-red-400/35 bg-white/[0.05] p-8 text-center backdrop-blur-xl"
            >
              <p className="text-base font-semibold text-white sm:text-lg">
                {copy.connectionFailed}
              </p>

              <button
                type="button"
                onClick={handleRetryFetch}
                className="mt-6 min-h-[44px] rounded-full px-6 py-3 text-sm font-bold text-white transition hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                {t.common.retryLiveApi}
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {displayedListings.map((listing) => {
                  const isSaved = savedIds.has(listing.id);
                  const isBusy = togglingId === listing.id;

                  return (
                    <article
                      key={listing.id}
                      className="group flex flex-col overflow-hidden rounded-3xl border border-white/12 bg-white/[0.05] shadow-[0_16px_50px_rgba(0,0,0,0.38)] transition hover:border-white/25 hover:bg-white/[0.08]"
                    >
                      <Link
                        href={`/listings/${listing.id}`}
                        aria-label={`${copy.details}: ${listing.title}`}
                        className="relative block h-60 w-full shrink-0 cursor-pointer overflow-hidden bg-[#14161b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                      >
                        <img
                          src={listing.imageUrl}
                          alt={listing.imageAlt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = "/images/mengistu-logo-big.png";
                          }}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />

                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent"
                        />

                        <div className="absolute inset-x-4 bottom-4">
                          <p className="text-xs font-medium text-gray-200">
                            {copy.categories[listing.category]}
                            <span aria-hidden="true"> · </span>
                            {listing.type === "Rent"
                              ? copy.typeRent
                              : copy.typeSale}
                            <span aria-hidden="true"> · </span>
                            {copy.statuses[listing.status]}
                          </p>

                          <h2 className="font-heading mt-1 text-xl font-black leading-snug text-white">
                            {listing.title}
                          </h2>

                          <p className="mt-0.5 text-xs text-gray-200">
                            {listing.location}
                          </p>
                        </div>
                      </Link>

                      <div className="flex flex-1 flex-col justify-between p-5">
                        <div>
                          <p className="text-2xl font-black tabular-nums text-red-400">
                            {listing.priceLabel}
                          </p>

                          <p className="mt-2.5 text-sm leading-6 text-gray-200">
                            {listing.shortDescription}
                          </p>

                          <p className="mt-3 text-xs leading-5 text-gray-300">
                            {listing.features.slice(0, 3).join(" · ")}
                          </p>
                        </div>

                        <div className="mt-5 grid grid-cols-3 gap-2">
                          <Link
                            href={`/listings/${listing.id}`}
                            className="flex min-h-[44px] items-center justify-center rounded-full border border-white/20 bg-white/5 px-3 py-2 text-center text-xs font-bold text-white transition hover:bg-white/15 sm:text-sm"
                          >
                            {copy.details}
                          </Link>

                          <button
                            type="button"
                            aria-pressed={isSaved}
                            disabled={isBusy}
                            onClick={() =>
                              toggleSaveListing(listing.id, listing.title)
                            }
                            className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border px-3 py-2 text-center text-xs font-bold transition disabled:opacity-60 sm:text-sm ${
                              isSaved
                                ? "border-[#E22227] bg-[#C7080C] text-white shadow-[0_6px_18px_rgba(226,34,39,0.3)] hover:bg-[#E22227]"
                                : "border-white/20 bg-white/5 text-white hover:bg-white/15"
                            }`}
                          >
                            <svg
                              aria-hidden="true"
                              viewBox="0 0 24 24"
                              className="h-3.5 w-3.5 shrink-0"
                              fill={isSaved ? "currentColor" : "none"}
                              stroke="currentColor"
                              strokeWidth={2.2}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                            <span>{isSaved ? copy.saved : copy.save}</span>
                          </button>

                          <Link
                            href={
                              session.status === "authenticated"
                                ? `/dashboard/requests?listing=${encodeURIComponent(listing.id)}`
                                : `/login?mode=login&next=${encodeURIComponent(`/listings/${listing.id}`)}`
                            }
                            className="flex min-h-[44px] items-center justify-center rounded-full px-3 py-2 text-center text-xs font-bold text-white transition hover:brightness-110 sm:text-sm"
                            style={{
                              background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                            }}
                          >
                            {copy.contact}
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {canLoadMore && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={handleLoadMore}
                    className="min-h-[44px] rounded-full border border-white/25 bg-white/10 px-8 py-3 text-sm font-bold text-white transition hover:bg-white/20 disabled:opacity-60"
                  >
                    {loadingMore ? copy.loadingMore : copy.loadMore}
                  </button>
                </div>
              )}
            </>
          )}

          {loadState.status !== "loading" &&
            loadState.status !== "error" &&
            filteredAndSortedListings.length === 0 && (
              <div className="mt-10 rounded-3xl border border-white/15 bg-white/[0.05] p-8 text-center">
                <h2 className="font-heading text-2xl font-black text-white">
                  {loadState.items.length === 0
                    ? copy.emptyTitle
                    : copy.noMatchesTitle}
                </h2>

                <p className="mt-3 text-sm text-gray-200 sm:text-base">
                  {loadState.items.length === 0
                    ? copy.emptyBody
                    : copy.noMatchesBody}
                </p>

                {loadState.items.length > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-6 min-h-[44px] rounded-full px-6 py-3 text-sm font-bold text-white"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                    }}
                  >
                    {copy.clearFilters}
                  </button>
                )}

                <WantedRequestTrigger variant="empty" nextPath="/explore" />
              </div>
            )}

          {loadState.status !== "loading" &&
            loadState.status !== "error" &&
            filteredAndSortedListings.length > 0 && (
              <WantedRequestTrigger variant="banner" nextPath="/explore" />
            )}
        </div>
      </section>
    </main>
  );
}