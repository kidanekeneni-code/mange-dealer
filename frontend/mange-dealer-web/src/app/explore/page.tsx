"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import PublicNavbar from "../../components/PublicNavbar";
import {
  listings,
  type ListingCategory,
  type ListingType,
} from "../../data/listings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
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

const savedListingsStorageKey = "mengistuSavedListings";

export default function ExplorePage() {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ListingCategory
  >("All");

  const [selectedType, setSelectedType] = useState<"All" | ListingType>("All");
  const [searchText, setSearchText] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    if (heroVideoRef.current) {
      heroVideoRef.current.playbackRate = 0.40;
    }
  }, []);

  const filteredListings = useMemo(() => {
    return listings.filter((listing) => {
      const matchesCategory =
        selectedCategory === "All" || listing.category === selectedCategory;

      const matchesType =
        selectedType === "All" || listing.type === selectedType;

      const matchesSearch =
        listing.title.toLowerCase().includes(searchText.toLowerCase()) ||
        listing.location.toLowerCase().includes(searchText.toLowerCase()) ||
        listing.category.toLowerCase().includes(searchText.toLowerCase());

      const matchesPrice =
        maxPrice.trim() === "" || listing.price <= Number(maxPrice);

      return matchesCategory && matchesType && matchesSearch && matchesPrice;
    });
  }, [selectedCategory, selectedType, searchText, maxPrice]);

  function resetFilters() {
    setSelectedCategory("All");
    setSelectedType("All");
    setSearchText("");
    setMaxPrice("");
  }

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

  function saveListing(listingId: string, listingTitle: string) {
    const currentSavedIds = getSavedListingIds();

    if (currentSavedIds.includes(listingId)) {
      setSavedMessage(`${listingTitle} is already saved.`);

      setTimeout(() => {
        setSavedMessage("");
      }, 3000);

      return;
    }

    const updatedSavedIds = [...currentSavedIds, listingId];

    localStorage.setItem(
      savedListingsStorageKey,
      JSON.stringify(updatedSavedIds)
    );

    setSavedMessage(`${listingTitle} saved successfully.`);

    setTimeout(() => {
      setSavedMessage("");
    }, 3000);
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <PublicNavbar />

      <section className="relative overflow-hidden px-5 py-16 sm:px-8 md:px-10 md:py-20">
        <div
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

        <div className="absolute inset-0 overflow-hidden">
          <video
            ref={heroVideoRef}
            src="/videos/explore-text-motion.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover opacity-35 mix-blend-screen"
          />

          <div className="absolute inset-0 bg-black/35" />

          <div className="absolute inset-0 bg-gradient-to-r from-[#08080a]/90 via-[#222831]/55 to-[#6C0102]/75" />

          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#08080a]" />
        </div>

        <div
          className="absolute left-[8%] top-[18%] h-72 w-72 rounded-full blur-3xl motion-bg"
          style={{ backgroundColor: "rgba(226,34,39,0.18)" }}
        />

        <div
          className="absolute right-[10%] top-[8%] h-80 w-80 rounded-full blur-3xl motion-bg"
          style={{ backgroundColor: "rgba(199,8,12,0.16)" }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          {savedMessage && (
            <div className="motion-card mb-8 rounded-[2rem] border border-green-400/30 bg-green-500/10 p-5 backdrop-blur-xl">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="font-bold text-green-200">✅ {savedMessage}</p>

                <Link
                  href="/dashboard/saved"
                  className="motion-button rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-black text-white transition hover:bg-white/20"
                >
                  View Saved Listings
                </Link>
              </div>
            </div>
          )}

        <div className="animate-page-in text-center">
  <p
    className="mb-4 text-sm font-black uppercase tracking-[0.35em]"
    style={{ color: colors.brightRed }}
  >
    Explore Listings
  </p>

  <h1 className="font-heading mx-auto max-w-5xl text-4xl font-black leading-tight sm:text-5xl md:text-7xl">
    Real options, clear prices, direct contact.
  </h1>

  <p className="mx-auto mt-6 max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
    Browse available houses, apartments, cars, land, halls, and guest houses.
    Prices are visible. Final discussion happens directly with Mengistu.
  </p>
</div>

          <div className="motion-card motion-card-delay-1 mt-10 grid gap-4 rounded-[2rem] border border-white/10 bg-white/[0.08] p-4 shadow-[0_25px_80px_rgba(0,0,0,0.38)] backdrop-blur-2xl md:grid-cols-4">
            <input
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search location or title..."
              className="rounded-2xl border border-white/10 bg-black/35 px-5 py-4 text-white outline-none placeholder:text-gray-400 focus:border-red-400 md:col-span-2"
            />

            <select
              value={selectedType}
              onChange={(e) =>
                setSelectedType(e.target.value as "All" | ListingType)
              }
              className="rounded-2xl border border-white/10 bg-black/35 px-5 py-4 text-white outline-none focus:border-red-400"
            >
              {listingTypes.map((type) => (
                <option key={type} className="bg-[#222831]">
                  {type === "All" ? "Rent / Sale" : type}
                </option>
              ))}
            </select>

            <input
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              type="number"
              min="0"
              placeholder="Max price"
              className="rounded-2xl border border-white/10 bg-black/35 px-5 py-4 text-white outline-none placeholder:text-gray-400 focus:border-red-400"
            />
          </div>
        </div>
      </section>

      <section className="px-5 pb-24 sm:px-8 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-center gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() =>
                  setSelectedCategory(category as "All" | ListingCategory)
                }
                className={`rounded-full border px-5 py-3 text-sm font-bold transition ${
                  selectedCategory === category
                    ? "border-red-400 bg-red-500/20 text-white"
                    : "border-white/10 bg-white/5 text-gray-300 hover:bg-white/10"
                }`}
              >
                {category}
              </button>
            ))}

            <button
              onClick={resetFilters}
              className="rounded-full border border-white/10 bg-black/20 px-5 py-3 text-sm font-bold text-gray-300 transition hover:bg-white/10 hover:text-white"
            >
              Reset
            </button>
          </div>

          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-sm text-gray-300">
              Showing{" "}
              <span className="font-black text-white">
                {filteredListings.length}
              </span>{" "}
              listing(s)
            </p>

            <p className="hidden text-sm text-gray-400 md:block">
              No online negotiation. Contact Mengistu directly.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
            {filteredListings.map((listing, index) => (
              <article
                key={listing.id}
                className={`group motion-card motion-hover-lift overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.06] shadow-[0_20px_70px_rgba(0,0,0,0.42)] backdrop-blur-xl hover:bg-white/[0.09] ${
                  index === 0
                    ? "motion-card-delay-1"
                    : index === 1
                      ? "motion-card-delay-2"
                      : index === 2
                        ? "motion-card-delay-3"
                        : index === 3
                          ? "motion-card-delay-4"
                          : index === 4
                            ? "motion-card-delay-5"
                            : "motion-card-delay-6"
                }`}
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={listing.imageUrl}
                    alt={listing.imageAlt}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />
                  <div className="absolute inset-0 bg-red-950/10 mix-blend-multiply" />

                  <div className="absolute left-5 top-5 rounded-full border border-white/20 bg-black/35 px-4 py-2 text-xs font-black uppercase tracking-wide backdrop-blur-md">
                    {listing.type}
                  </div>

                  <div className="absolute right-5 top-5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-wide backdrop-blur-md">
                    {listing.status}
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

                  <div className="mt-5 flex flex-wrap gap-2">
                    {listing.features.slice(0, 3).map((feature) => (
                      <span
                        key={feature}
                        className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-gray-300"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <Link
                      href={`/listings/${listing.id}`}
                      className="motion-button rounded-full border border-white/15 bg-white/5 px-5 py-3 text-center text-sm font-black text-white transition hover:bg-white/10"
                    >
                      Details
                    </Link>

                    <button
                      type="button"
                      onClick={() => saveListing(listing.id, listing.title)}
                      className="motion-button rounded-full border border-white/15 bg-white/5 px-5 py-3 text-center text-sm font-black text-white transition hover:bg-white/10"
                    >
                      Save
                    </button>

                    <Link
                      href="/login?mode=signup"
                      className="motion-button rounded-full px-5 py-3 text-center text-sm font-black text-white transition hover:scale-105"
                      style={{
                        background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                      }}
                    >
                      Contact
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredListings.length === 0 && (
            <div className="motion-card mt-10 rounded-[2rem] border border-white/10 bg-white/[0.06] p-10 text-center">
              <h2 className="text-2xl font-black">No listings found</h2>

              <p className="mt-3 text-gray-300">
                Try a different category, search word, or price.
              </p>

              <button
                onClick={resetFilters}
                className="motion-button mt-6 rounded-full px-6 py-3 text-sm font-black text-white"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}