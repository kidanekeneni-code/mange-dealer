"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ClientAuthGuard, {
  useClientAuth,
} from "../../../components/ClientAuthGuard";
import ClientNavbar from "../../../components/ClientNavbar";
import {
  listings as mockFallbackListings,
  type Listing,
} from "../../../data/listings";
import {
  ApiClientError,
  getSavedListings,
  mapApiListingToDisplayListing,
  unsaveListingApi,
} from "../../../lib/api";
import { useTranslations } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";
import {
  readBrowserSavedListingIds,
  writeBrowserSavedListingIds,
} from "../../../lib/savedListings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

type SavedDisplayItem = {
  savedId: string;
  listingId: string;
  savedAt: string;
  listing: Listing;
};

type SavedState = {
  key: string;
  items: SavedDisplayItem[];
  error: string | null;
};

function loadDemoSavedItems(): SavedDisplayItem[] {
  const ids = readBrowserSavedListingIds();
  return mockFallbackListings
    .filter((item) => ids.includes(item.id))
    .map((listing) => ({
      savedId: `demo-${listing.id}`,
      listingId: listing.id,
      savedAt: new Date().toISOString(),
      listing,
    }));
}

function SavedListingsContent() {
  const { user, isDemoMode } = useClientAuth();
  const { t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.client;
  const [reloadTick, setReloadTick] = useState(0);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${reloadTick}`;
  const [state, setState] = useState<SavedState>({
    key: "",
    items: [],
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        setState({
          key: requestKey,
          items: loadDemoSavedItems(),
          error: null,
        });
      });
      return () => controller.abort();
    }

    getSavedListings(controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        const mapped: SavedDisplayItem[] = res.data
          .filter((entry) => Boolean(entry.listing))
          .map((entry) => ({
            savedId: entry.id,
            listingId: entry.listing_id,
            savedAt: entry.created_at,
            listing: mapApiListingToDisplayListing(entry.listing!),
          }));
        setState({
          key: requestKey,
          items: mapped,
          error: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof ApiClientError
            ? err.status === 503
              ? "Database is temporarily unavailable (503). Could not load saved listings."
              : err.message
            : "Could not load your saved listings. Please try again.";
        setState({
          key: requestKey,
          items: [],
          error: message,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, requestKey]);

  const loading = state.key !== requestKey;
  const items = state.items;
  const error = state.error;

  async function handleUnsave(listingId: string) {
    setActionError(null);
    setRemovingId(listingId);

    if (isDemoMode) {
      const updated = readBrowserSavedListingIds().filter(
        (id) => id !== listingId,
      );
      writeBrowserSavedListingIds(updated);
      setState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.listingId !== listingId),
      }));
      setRemovingId(null);
      return;
    }

    try {
      await unsaveListingApi(listingId);
      setState((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.listingId !== listingId),
      }));
    } catch (err: unknown) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : "Could not remove listing from your saved list.";
      setActionError(message);
    } finally {
      setRemovingId(null);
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
                {copy.savedEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.savedHeading}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">
                {copy.savedSubtitle}
              </p>
            </div>

            <Link
              href="/explore"
              className="rounded-xl px-5 py-3 text-sm font-black text-white shadow-[0_0_24px_rgba(226,34,39,0.3)] transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {copy.exploreMoreListings}
            </Link>
          </div>

          {(error || actionError) && (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-500/15 p-5"
            >
              <p className="text-sm text-red-100">{error || actionError}</p>
              {error && (
                <button
                  type="button"
                  onClick={() => setReloadTick((n) => n + 1)}
                  className="rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-black uppercase tracking-wider text-white hover:bg-red-500/35"
                >
                  {t.common.retry}
                </button>
              )}
            </div>
          )}

          {loading ? (
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {[0, 1, 2].map((idx) => (
                <div
                  key={idx}
                  className="h-96 animate-pulse rounded-2xl border border-white/10 bg-white/[0.05]"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center backdrop-blur-xl">
              <h2 className="font-heading text-2xl font-black sm:text-3xl">
                {copy.noSavedYet}
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-gray-300">
                {copy.noSavedBody}
              </p>
              <Link
                href="/explore"
                className="mt-6 inline-flex rounded-xl px-6 py-3 text-sm font-black text-white shadow-[0_0_24px_rgba(226,34,39,0.3)] transition hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                {copy.browseListings}
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {items.map(({ listingId, listing }) => (
                <article
                  key={listingId}
                  className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.05] shadow-[0_20px_60px_rgba(0,0,0,0.4)] backdrop-blur-xl transition hover:border-white/20"
                >
                  <Link
                    href={`/listings/${listing.id}`}
                    aria-label={`${copy.detailsBtn}: ${listing.title}`}
                    className="group relative block h-56 w-full cursor-pointer overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                  >
                    <img
                      src={listing.imageUrl}
                      alt={listing.imageAlt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                    <div className="absolute left-4 top-4 flex items-center gap-2">
                      <span
                        className="rounded-lg px-2.5 py-1 text-[11px] font-black uppercase tracking-wide text-white"
                        style={{ backgroundColor: colors.darkRed }}
                      >
                        {listing.category}
                      </span>
                      <span className="rounded-lg border border-white/20 bg-black/50 px-2.5 py-1 text-[11px] font-bold text-gray-100">
                        {listing.type}
                      </span>
                    </div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <p className="text-xs font-medium text-gray-200">
                        {listing.location}
                      </p>
                      <h2 className="font-heading mt-1 text-xl font-black text-white">
                        {listing.title}
                      </h2>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p
                        className="text-2xl font-black tabular-nums"
                        style={{ color: colors.brightRed }}
                      >
                        {listing.priceLabel}
                      </p>
                      <p className="mt-2.5 text-sm leading-6 text-gray-300">
                        {listing.shortDescription}
                      </p>
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-2">
                      <Link
                        href={`/listings/${listing.id}`}
                        className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-center text-xs font-bold text-white transition hover:bg-white/15"
                      >
                        {copy.detailsBtn}
                      </Link>
                      <Link
                        href={`/dashboard/requests?listing=${encodeURIComponent(listing.id)}`}
                        className="rounded-xl px-3 py-2.5 text-center text-xs font-black text-white transition hover:brightness-110"
                        style={{
                          background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                        }}
                      >
                        {copy.requestBtn}
                      </Link>
                      <button
                        type="button"
                        disabled={removingId === listingId}
                        onClick={() => handleUnsave(listingId)}
                        className="rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-center text-xs font-bold text-gray-200 transition hover:border-red-400/50 hover:bg-red-500/15 hover:text-white disabled:opacity-50"
                      >
                        {removingId === listingId ? "..." : copy.unsaveBtn}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function SavedListingsPage() {
  return (
    <ClientAuthGuard>
      <SavedListingsContent />
    </ClientAuthGuard>
  );
}