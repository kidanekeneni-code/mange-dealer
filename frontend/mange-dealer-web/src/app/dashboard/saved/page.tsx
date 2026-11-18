    "use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ClientNavbar from "../../../components/ClientNavbar";
import { listings, type Listing } from "../../../data/listings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const savedListingsStorageKey = "mengistuSavedListings";

export default function SavedListingsPage() {
  const [savedListings, setSavedListings] = useState<Listing[]>([]);

  useEffect(() => {
    loadSavedListings();
  }, []);

  function getSavedListingIds() {
    if (typeof window === "undefined") {
      return [];
    }

    const savedValue = localStorage.getItem(savedListingsStorageKey);

    if (!savedValue) {
      return [];
    }

    try {
      const parsedValue = JSON.parse(savedValue);

      if (Array.isArray(parsedValue)) {
        return parsedValue as string[];
      }

      return [];
    } catch {
      return [];
    }
  }

  function loadSavedListings() {
    const savedIds = getSavedListingIds();

    const matchedListings = listings.filter((listing) =>
      savedIds.includes(listing.id)
    );

    setSavedListings(matchedListings);
  }

  function removeSavedListing(listingId: string) {
    const savedIds = getSavedListingIds();

    const updatedSavedIds = savedIds.filter((id) => id !== listingId);

    localStorage.setItem(
      savedListingsStorageKey,
      JSON.stringify(updatedSavedIds)
    );

    const updatedListings = savedListings.filter(
      (listing) => listing.id !== listingId
    );

    setSavedListings(updatedListings);
  }

  function clearAllSavedListings() {
    localStorage.removeItem(savedListingsStorageKey);
    setSavedListings([]);
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar />

      <section className="relative overflow-hidden px-5 py-12 sm:px-8 md:px-10 md:py-20">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 16% 22%, rgba(226,34,39,0.22), transparent 30%),
              radial-gradient(circle at 88% 18%, rgba(199,8,12,0.18), transparent 28%),
              radial-gradient(circle at 72% 82%, rgba(85,96,110,0.16), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #222831 54%, #440101 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p
                className="text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                Saved Listings
              </p>

              <h1 className="font-heading mt-5 max-w-5xl text-5xl font-black leading-tight sm:text-6xl md:text-8xl">
                Listings saved for later.
              </h1>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/explore"
                className="rounded-full px-6 py-3 text-sm font-black text-white shadow-[0_0_30px_rgba(226,34,39,0.35)] transition hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                Explore More
              </Link>

              {savedListings.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllSavedListings}
                  className="rounded-full border border-white/15 bg-white/10 px-6 py-3 text-sm font-black text-white transition hover:bg-white/20"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>

          <p className="max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
            This page shows listings saved from the Explore or Listing Details
            page. For now, it uses browser storage. Later it will use Supabase
            and each client will have their own saved listings.
          </p>

          {savedListings.length === 0 ? (
            <div className="mt-10 rounded-[3rem] border border-white/10 bg-white/[0.06] p-10 text-center shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
              <div
                className="mx-auto flex h-20 w-20 items-center justify-center rounded-[2rem] text-4xl"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                }}
              >
                ⭐
              </div>

              <h2 className="font-heading mt-6 text-4xl font-black">
                No saved listings yet.
              </h2>

              <p className="mx-auto mt-4 max-w-xl leading-8 text-gray-300">
                Go to Explore and click Save on any listing you want to keep for
                later.
              </p>

              <Link
                href="/explore"
                className="mt-8 inline-flex rounded-full px-8 py-4 text-sm font-black text-white shadow-[0_0_30px_rgba(226,34,39,0.35)] transition hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                Explore Listings
              </Link>
            </div>
          ) : (
            <div className="mt-10 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
              {savedListings.map((listing) => (
                <article
                  key={listing.id}
                  className="group overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.06] shadow-[0_20px_70px_rgba(0,0,0,0.42)] backdrop-blur-xl transition duration-500 hover:-translate-y-3 hover:bg-white/[0.09]"
                >
                  <div className="relative h-64 overflow-hidden">
                    <img
                      src={listing.imageUrl}
                      alt={listing.imageAlt}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />

                    <div className="absolute left-5 top-5 rounded-full border border-white/20 bg-black/35 px-4 py-2 text-xs font-black uppercase tracking-wide backdrop-blur-md">
                      Saved
                    </div>

                    <div className="absolute bottom-5 left-5 right-5">
                      <p className="text-sm font-semibold text-gray-200">
                        {listing.location}
                      </p>

                      <h2 className="font-heading mt-2 text-2xl font-black">
                        {listing.title}
                      </h2>
                    </div>
                  </div>

                  <div className="p-6">
                    <span
                      className="rounded-full px-4 py-2 text-xs font-black uppercase tracking-wide text-white"
                      style={{ backgroundColor: colors.darkRed }}
                    >
                      {listing.category}
                    </span>

                    <p
                      className="mt-5 text-3xl font-black"
                      style={{ color: colors.brightRed }}
                    >
                      {listing.priceLabel}
                    </p>

                    <p className="mt-4 leading-7 text-gray-300">
                      {listing.shortDescription}
                    </p>

                    <div className="mt-6 grid gap-3 sm:grid-cols-3">
                      <Link
                        href={`/listings/${listing.id}`}
                        className="rounded-full border border-white/15 bg-white/5 px-5 py-3 text-center text-sm font-black text-white transition hover:bg-white/10"
                      >
                        Details
                      </Link>

                      <Link
                        href="/dashboard/requests"
                        className="rounded-full px-5 py-3 text-center text-sm font-black text-white transition hover:scale-105"
                        style={{
                          background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                        }}
                      >
                        Request
                      </Link>

                      <button
                        type="button"
                        onClick={() => removeSavedListing(listing.id)}
                        className="rounded-full border border-white/15 bg-white/5 px-5 py-3 text-center text-sm font-black text-white transition hover:bg-white/10"
                      >
                        Remove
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