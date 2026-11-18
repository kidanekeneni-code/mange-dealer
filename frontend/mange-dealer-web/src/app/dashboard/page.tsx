"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import ClientNavbar from "../../components/ClientNavbar";
import { listings, type Listing } from "../../data/listings";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
  deepRed: "#440101",
  darkNavy: "#222831",
  grayBlue: "#55606E",
};

const savedListingsStorageKey = "mengistuSavedListings";

const dashboardCards = [
  {
    title: "New Request",
    text: "Tell Mengistu what you are looking for.",
    icon: "📩",
    href: "/dashboard/requests",
  },
  {
    title: "Book Meeting",
    text: "Request a meeting or viewing appointment.",
    icon: "📅",
    href: "/dashboard/requests",
  },
  {
    title: "Saved Listings",
    text: "See listings you saved for later.",
    icon: "⭐",
    href: "/dashboard/saved",
  },
  {
    title: "Profile",
    text: "Manage your contact information.",
    icon: "👤",
    href: "/dashboard/profile",
  },
];

function formatMoney(value: number) {
  return `$${value.toLocaleString()}`;
}

function getPercent(value: number, total: number) {
  if (total === 0) {
    return 0;
  }

  return Math.round((value / total) * 100);
}

export default function DashboardPage() {
  const [savedListingIds, setSavedListingIds] = useState<string[]>([]);

  useEffect(() => {
    const savedValue = localStorage.getItem(savedListingsStorageKey);

    if (!savedValue) {
      setSavedListingIds([]);
      return;
    }

    try {
      const parsedValue = JSON.parse(savedValue);

      if (Array.isArray(parsedValue)) {
        setSavedListingIds(parsedValue);
      } else {
        setSavedListingIds([]);
      }
    } catch {
      setSavedListingIds([]);
    }
  }, []);

  const summaryData = useMemo(() => {
    const totalListings = listings.length;
    const savedListings = listings.filter((listing) =>
      savedListingIds.includes(listing.id)
    );

    const availableListings = listings.filter(
      (listing) => listing.status === "Available"
    );

    const rentListings = listings.filter((listing) => listing.type === "Rent");
    const saleListings = listings.filter((listing) => listing.type === "Sale");

    const totalPrice = listings.reduce((sum, listing) => sum + listing.price, 0);
    const averagePrice =
      totalListings > 0 ? Math.round(totalPrice / totalListings) : 0;

    const categoryCounts = listings.reduce<Record<string, number>>(
      (accumulator, listing) => {
        accumulator[listing.category] =
          (accumulator[listing.category] || 0) + 1;

        return accumulator;
      },
      {}
    );

    const categoryChart = Object.entries(categoryCounts).map(
      ([category, count]) => ({
        category,
        count,
        percent: getPercent(count, totalListings),
      })
    );

    const statusCounts = listings.reduce<Record<string, number>>(
      (accumulator, listing) => {
        accumulator[listing.status] = (accumulator[listing.status] || 0) + 1;

        return accumulator;
      },
      {}
    );

    const statusChart = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      percent: getPercent(count, totalListings),
    }));

    return {
      totalListings,
      savedListings,
      savedCount: savedListings.length,
      availableCount: availableListings.length,
      rentCount: rentListings.length,
      saleCount: saleListings.length,
      averagePrice,
      categoryChart,
      statusChart,
    };
  }, [savedListingIds]);

  const highestPercent = Math.max(
    ...summaryData.categoryChart.map((item) => item.count),
    1
  );

  const rentPercent = getPercent(
    summaryData.rentCount,
    summaryData.totalListings
  );

  const salePercent = getPercent(
    summaryData.saleCount,
    summaryData.totalListings
  );

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar />

      <section className="relative overflow-hidden px-5 py-12 sm:px-8 md:px-10 md:py-20">
        <div
          className="absolute inset-0 motion-bg"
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
          <div className="animate-page-in">
            <p
              className="text-sm font-black uppercase tracking-[0.35em]"
              style={{ color: colors.brightRed }}
            >
              Client Dashboard
            </p>

            <h1 className="font-heading mt-5 max-w-5xl text-5xl font-black leading-tight sm:text-6xl md:text-8xl">
              Your real-time summary space.
            </h1>

            <p className="mt-7 max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
              This dashboard gives clients a visual summary of listings, saved
              items, availability, and activity. Later, these numbers will come
              directly from Supabase.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <div className="motion-card motion-card-delay-1 motion-hover-lift rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                }}
              >
                🏘️
              </div>

              <p className="mt-6 text-sm font-black uppercase tracking-[0.25em] text-red-200">
                Total Listings
              </p>

              <h2 className="mt-3 text-5xl font-black">
                {summaryData.totalListings}
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-300">
                Houses, cars, land, halls, guest houses, and more.
              </p>
            </div>

            <div className="motion-card motion-card-delay-2 motion-hover-lift rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                }}
              >
                ⭐
              </div>

              <p className="mt-6 text-sm font-black uppercase tracking-[0.25em] text-red-200">
                Saved
              </p>

              <h2 className="mt-3 text-5xl font-black">
                {summaryData.savedCount}
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-300">
                Listings you saved from Explore or Details.
              </p>
            </div>

            <div className="motion-card motion-card-delay-3 motion-hover-lift rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                }}
              >
                ✅
              </div>

              <p className="mt-6 text-sm font-black uppercase tracking-[0.25em] text-red-200">
                Available
              </p>

              <h2 className="mt-3 text-5xl font-black">
                {summaryData.availableCount}
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-300">
                Listings currently marked as available.
              </p>
            </div>

            <div className="motion-card motion-card-delay-4 motion-hover-lift rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl">
              <div
                className="flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                }}
              >
                💵
              </div>

              <p className="mt-6 text-sm font-black uppercase tracking-[0.25em] text-red-200">
                Average Price
              </p>

              <h2 className="mt-3 text-5xl font-black">
                {formatMoney(summaryData.averagePrice)}
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-300">
                Based on the current sample listing data.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
            <section className="motion-card motion-card-delay-1 rounded-[3rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div>
                  <p
                    className="text-sm font-black uppercase tracking-[0.35em]"
                    style={{ color: colors.brightRed }}
                  >
                    Category Chart
                  </p>

                  <h2 className="font-heading mt-4 text-3xl font-black sm:text-4xl">
                    Listings by category.
                  </h2>
                </div>

                <Link
                  href="/explore"
                  className="motion-button rounded-full border border-white/15 bg-white/10 px-6 py-3 text-sm font-black text-white transition hover:bg-white/20"
                >
                  Explore More
                </Link>
              </div>

              <div className="mt-8 space-y-5">
                {summaryData.categoryChart.map((item) => {
                  const barWidth = Math.max(
                    12,
                    Math.round((item.count / highestPercent) * 100)
                  );

                  return (
                    <div key={item.category}>
                      <div className="mb-2 flex items-center justify-between gap-4">
                        <p className="font-bold text-gray-200">
                          {item.category}
                        </p>

                        <p className="text-sm text-gray-400">
                          {item.count} listing(s)
                        </p>
                      </div>

                      <div className="h-4 overflow-hidden rounded-full border border-white/10 bg-black/30">
                        <div
                          className="h-full rounded-full shadow-[0_0_26px_rgba(226,34,39,0.45)] transition-all duration-700"
                          style={{
                            width: `${barWidth}%`,
                            background: `linear-gradient(90deg, ${colors.brightRed}, ${colors.darkRed})`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="motion-card motion-card-delay-2 rounded-[3rem] border border-red-400/20 bg-red-500/10 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
              <p
                className="text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                Rent vs Sale
              </p>

              <h2 className="font-heading mt-4 text-3xl font-black sm:text-4xl">
                Deal type summary.
              </h2>

              <div className="mt-8 grid gap-6 md:grid-cols-[0.8fr_1fr] md:items-center xl:grid-cols-1">
                <div className="flex justify-center">
                  <div
                    className="relative h-52 w-52 rounded-full border border-white/10 shadow-[0_0_60px_rgba(226,34,39,0.22)]"
                    style={{
                      background: `conic-gradient(${colors.brightRed} 0deg ${
                        rentPercent * 3.6
                      }deg, ${colors.grayBlue} ${rentPercent * 3.6}deg 360deg)`,
                    }}
                  >
                    <div className="absolute inset-6 flex flex-col items-center justify-center rounded-full bg-[#08080a] text-center">
                      <p className="text-sm font-black uppercase tracking-[0.2em] text-gray-400">
                        Rent
                      </p>

                      <p className="mt-2 text-4xl font-black">
                        {rentPercent}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid gap-4">
                  <div className="rounded-2xl border border-white/10 bg-black/25 p-5">
                    <div className="flex items-center justify-between">
                      <p className="font-black">Rent</p>
                      <p className="text-gray-300">
                        {summaryData.rentCount} listing(s)
                      </p>
                    </div>

                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-black/35">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${rentPercent}%`,
                          background: colors.brightRed,
                        }}
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-black/25 p-5">
                    <div className="flex items-center justify-between">
                      <p className="font-black">Sale</p>
                      <p className="text-gray-300">
                        {summaryData.saleCount} listing(s)
                      </p>
                    </div>

                    <div className="mt-3 h-3 overflow-hidden rounded-full bg-black/35">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${salePercent}%`,
                          background: colors.grayBlue,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="mt-8 grid gap-8 xl:grid-cols-[0.9fr_1.1fr]">
            <section className="motion-card motion-card-delay-3 rounded-[3rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
              <p
                className="text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                Status Summary
              </p>

              <h2 className="font-heading mt-4 text-3xl font-black sm:text-4xl">
                Current listing status.
              </h2>

              <div className="mt-8 grid gap-4">
                {summaryData.statusChart.map((item) => (
                  <div
                    key={item.status}
                    className="rounded-2xl border border-white/10 bg-black/25 p-5"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-black">{item.status}</p>
                      <p className="text-sm text-gray-400">{item.percent}%</p>
                    </div>

                    <div className="mt-4 h-3 overflow-hidden rounded-full bg-black/35">
                      <div
                        className="h-full rounded-full shadow-[0_0_24px_rgba(226,34,39,0.35)]"
                        style={{
                          width: `${item.percent}%`,
                          background: `linear-gradient(90deg, ${colors.brightRed}, ${colors.darkRed})`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="motion-card motion-card-delay-4 rounded-[3rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
              <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
                <div>
                  <p
                    className="text-sm font-black uppercase tracking-[0.35em]"
                    style={{ color: colors.brightRed }}
                  >
                    Quick Actions
                  </p>

                  <h2 className="font-heading mt-4 text-3xl font-black sm:text-4xl">
                    What do you want to do?
                  </h2>
                </div>
              </div>

              <div className="mt-8 grid gap-5 md:grid-cols-2">
                {dashboardCards.map((card, index) => (
                  <Link
                    key={card.title}
                    href={card.href}
                    className={`group motion-hover-lift relative overflow-hidden rounded-[2rem] border border-white/10 bg-black/25 p-6 backdrop-blur-xl hover:bg-white/[0.08] ${
                      index === 0
                        ? "motion-card-delay-1"
                        : index === 1
                          ? "motion-card-delay-2"
                          : index === 2
                            ? "motion-card-delay-3"
                            : "motion-card-delay-4"
                    }`}
                  >
                    <div className="absolute right-[-60px] top-[-60px] h-40 w-40 rounded-full bg-red-500/10 blur-2xl transition duration-500 group-hover:scale-150" />

                    <div className="relative">
                      <div
                        className="motion-icon flex h-14 w-14 items-center justify-center rounded-2xl text-2xl"
                        style={{
                          background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                        }}
                      >
                        {card.icon}
                      </div>

                      <h3 className="font-heading mt-5 text-2xl font-black">
                        {card.title}
                      </h3>

                      <p className="mt-3 leading-7 text-gray-300">
                        {card.text}
                      </p>

                      <p className="mt-5 text-sm font-bold text-white/80">
                        Open <span className="motion-arrow">→</span>
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>

          <section className="motion-card motion-card-delay-5 mt-8 rounded-[3rem] border border-red-400/20 bg-red-500/10 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div>
                <p
                  className="text-sm font-black uppercase tracking-[0.35em]"
                  style={{ color: colors.brightRed }}
                >
                  Real-life summary preview
                </p>

                <h2 className="font-heading mt-4 text-4xl font-black md:text-5xl">
                  Visual reports like a business dashboard.
                </h2>

                <p className="mt-5 leading-8 text-gray-300">
                  This section is inspired by premium report/dashboard visuals.
                  Right now it uses local listing data. Later, Mengistu and
                  clients will see live database summaries.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-[2rem] border border-white/10 bg-black/25 p-5">
                  <p className="text-sm text-gray-400">Saved Ratio</p>

                  <p className="mt-3 text-3xl font-black">
                    {getPercent(
                      summaryData.savedCount,
                      summaryData.totalListings
                    )}
                    %
                  </p>
                </div>

                <div className="rounded-[2rem] border border-white/10 bg-black/25 p-5">
                  <p className="text-sm text-gray-400">Available Ratio</p>

                  <p className="mt-3 text-3xl font-black">
                    {getPercent(
                      summaryData.availableCount,
                      summaryData.totalListings
                    )}
                    %
                  </p>
                </div>

                <div className="rounded-[2rem] border border-white/10 bg-black/25 p-5">
                  <p className="text-sm text-gray-400">Categories</p>

                  <p className="mt-3 text-3xl font-black">
                    {summaryData.categoryChart.length}
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}