"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import PublicNavbar from "../../../components/PublicNavbar";
import { listings, type Listing } from "../../../data/listings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const savedListingsStorageKey = "mengistuSavedListings";

export default function ListingDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const [savedMessage, setSavedMessage] = useState("");

  const listing = listings.find((item: Listing) => item.id === id);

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

  function saveListing() {
    if (!listing) {
      return;
    }

    const currentSavedIds = getSavedListingIds();

    if (currentSavedIds.includes(listing.id)) {
      setSavedMessage(`${listing.title} is already saved.`);
      return;
    }

    const updatedSavedIds = [...currentSavedIds, listing.id];

    localStorage.setItem(
      savedListingsStorageKey,
      JSON.stringify(updatedSavedIds)
    );

    setSavedMessage(`${listing.title} saved successfully.`);

    setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  }

  if (!listing) {
    return (
      <main className="min-h-screen bg-[#222831] text-white">
        <PublicNavbar />

        <div className="flex min-h-[calc(100vh-90px)] items-center justify-center px-5">
          <div className="max-w-xl rounded-[2rem] border border-white/10 bg-white/[0.06] p-10 text-center backdrop-blur-xl">
            <h1 className="text-3xl font-black">Listing not found</h1>

            <p className="mt-4 text-gray-300">
              The listing you are looking for does not exist.
            </p>

            <Link
              href="/explore"
              className="mt-8 inline-flex rounded-full px-6 py-3 text-sm font-black text-white"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              Back to Explore
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <PublicNavbar />

      <section className="relative overflow-hidden px-5 py-16 sm:px-8 md:px-10 md:py-20">
        <div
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
          {savedMessage && (
            <div className="mb-8 rounded-[2rem] border border-green-400/30 bg-green-500/10 p-5 backdrop-blur-xl">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-bold text-green-200">✅ {savedMessage}</p>

                <Link
                  href="/dashboard/saved"
                  className="rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-black text-white transition hover:bg-white/20"
                >
                  View Saved Listings
                </Link>
              </div>
            </div>
          )}

          <Link
            href="/explore"
            className="mb-10 inline-flex rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold backdrop-blur-md transition hover:bg-white/20"
          >
            ← Back to Explore
          </Link>

          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <p
                className="mb-4 text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                {listing.category} • {listing.type}
              </p>

              <h1 className="font-heading text-4xl font-black leading-tight sm:text-5xl md:text-7xl">
                {listing.title}
              </h1>

              <p className="mt-5 text-xl text-gray-300">{listing.location}</p>

              <p
                className="mt-8 text-5xl font-black"
                style={{ color: colors.brightRed }}
              >
                {listing.priceLabel}
              </p>

              <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-300">
                {listing.description}
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="rounded-full border border-white/10 bg-white/10 px-5 py-3 text-sm font-bold">
                  Status: {listing.status}
                </span>

                <span className="rounded-full border border-white/10 bg-white/10 px-5 py-3 text-sm font-bold">
                  Type: {listing.type}
                </span>

                <span className="rounded-full border border-white/10 bg-white/10 px-5 py-3 text-sm font-bold">
                  Category: {listing.category}
                </span>
              </div>

              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                <button
                  type="button"
                  onClick={saveListing}
                  className="rounded-full border border-white/15 bg-white/10 px-8 py-4 text-sm font-black text-white transition hover:scale-105 hover:bg-white/15"
                >
                  Save Listing
                </button>

                <Link
                  href={`/dashboard/requests?listing=${listing.id}`}
                  className="rounded-full px-8 py-4 text-center text-sm font-black text-white shadow-[0_0_35px_rgba(226,34,39,0.35)] transition hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  Request This Listing
                </Link>
              </div>
            </div>

            <div className="group relative overflow-hidden rounded-[3rem] border border-white/10 bg-white/[0.06] p-3 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-xl">
              <div className="relative h-[440px] overflow-hidden rounded-[2.4rem]">
                <img
                  src={listing.imageUrl}
                  alt={listing.imageAlt}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                <div
                  className="absolute left-6 top-6 rounded-full px-5 py-3 text-xs font-black uppercase tracking-wide"
                  style={{ backgroundColor: colors.darkRed }}
                >
                  {listing.status}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 pb-24 sm:px-8 md:px-10">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.8fr_0.4fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-8 backdrop-blur-xl">
            <h2 className="font-heading text-3xl font-black">Features</h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {listing.features.map((feature: string) => (
                <div
                  key={feature}
                  className="rounded-2xl border border-white/10 bg-black/20 p-5 transition hover:-translate-y-1 hover:bg-white/10"
                >
                  <p className="font-bold">✓ {feature}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-8 backdrop-blur-xl">
            <h2 className="font-heading text-3xl font-black">Interested?</h2>

            <p className="mt-4 leading-7 text-gray-300">
              Save this listing or send a request for viewing, booking, or
              direct contact with Mengistu.
            </p>

            <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-500/10 p-5">
              <p className="text-sm leading-6 text-gray-200">
                No online negotiation is available. Price discussion happens
                directly with Mengistu through phone, email, or meeting.
              </p>
            </div>

            <Link
              href={`/dashboard/requests?listing=${listing.id}`}
              className="mt-6 flex w-full items-center justify-center rounded-full px-6 py-4 text-sm font-black text-white shadow-[0_0_30px_rgba(226,34,39,0.35)] transition hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              Request / Book
            </Link>

            <Link
              href="/dashboard/saved"
              className="mt-3 flex w-full items-center justify-center rounded-full border border-white/15 bg-white/5 px-6 py-4 text-sm font-black text-white transition hover:bg-white/10"
            >
              View Saved Listings
            </Link>
          </aside>
        </div>
      </section>
    </main>
  );
}