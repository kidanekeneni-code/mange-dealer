"use client";

import Link from "next/link";
import { useState } from "react";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const requestTypes = [
  "House",
  "Apartment",
  "Car",
  "Land",
  "Hall",
  "Guest House",
  "Other",
];

export default function BookPage() {
  const [selectedType, setSelectedType] = useState("House");

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <section className="relative overflow-hidden px-5 py-8 sm:px-8 md:px-10">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 18% 20%, rgba(226,34,39,0.20), transparent 30%),
              radial-gradient(circle at 88% 15%, rgba(199,8,12,0.18), transparent 30%),
              radial-gradient(circle at 70% 80%, rgba(85,96,110,0.14), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #222831 55%, #440101 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <nav className="flex flex-wrap items-center justify-between gap-4">
            <Link
              href="/"
              className="rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold backdrop-blur-md transition hover:bg-white/20"
            >
              ← Home
            </Link>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/about"
                className="rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold backdrop-blur-md transition hover:bg-white/20"
              >
                About
              </Link>

              <Link
                href="/explore"
                className="rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold backdrop-blur-md transition hover:bg-white/20"
              >
                Explore
              </Link>

              <Link
                href="/login"
                className="rounded-full px-6 py-3 text-sm font-black text-white shadow-[0_0_30px_rgba(226,34,39,0.35)] transition hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                Sign In / Up
              </Link>
            </div>
          </nav>

          <div className="grid gap-10 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p
                className="text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                Book / Request
              </p>

              <h1 className="font-heading mt-5 text-5xl font-black leading-tight sm:text-6xl md:text-7xl">
                Tell Mengistu what you need.
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
                This page is the future booking and request page. Clients will
                use it to request viewings, ask for specific deals, set
                deadlines, and book meetings.
              </p>

              <div className="mt-8 rounded-[2rem] border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-xl">
                <h2 className="font-heading text-2xl font-black">
                  Important
                </h2>

                <p className="mt-3 leading-7 text-gray-300">
                  No online negotiation happens here. This page only collects
                  the client request. Final discussion happens directly with
                  Mengistu.
                </p>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {[
                  ["Request Viewing", "For a listing already shown."],
                  ["Book Meeting", "Choose a meeting time later."],
                  ["Custom Request", "Ask for something not listed yet."],
                  ["Deadline Request", "Tell when you need it."],
                ].map(([title, text]) => (
                  <div
                    key={title}
                    className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl transition hover:-translate-y-2 hover:bg-white/[0.1]"
                  >
                    <h3 className="font-heading text-xl font-black">
                      {title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-gray-300">
                      {text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[3rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
              <div className="mb-8">
                <p
                  className="text-sm font-black uppercase tracking-[0.35em]"
                  style={{ color: colors.brightRed }}
                >
                  Request Form Preview
                </p>

                <h2 className="font-heading mt-4 text-3xl font-black sm:text-4xl">
                  Future booking form
                </h2>

                <p className="mt-3 leading-7 text-gray-300">
                  For now this is only the design. Later we’ll connect it to
                  login, database, notifications, and Mengistu’s admin panel.
                </p>
              </div>

              <form className="space-y-5">
                <div>
                  <label className="text-sm font-bold text-gray-300">
                    What are you looking for?
                  </label>

                  <div className="mt-3 flex flex-wrap gap-3">
                    {requestTypes.map((type) => (
                      <button
                        type="button"
                        key={type}
                        onClick={() => setSelectedType(type)}
                        className={`rounded-full border px-5 py-3 text-sm font-bold transition ${
                          selectedType === type
                            ? "border-red-400 bg-red-500/20 text-white"
                            : "border-white/10 bg-white/5 text-gray-300 hover:bg-white/10"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Full Name
                    </label>

                    <input
                      type="text"
                      placeholder="Client full name"
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Phone / WhatsApp
                    </label>

                    <input
                      type="tel"
                      placeholder="+251..."
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Preferred Location
                    </label>

                    <input
                      type="text"
                      placeholder="Example: Bole, CMC, Adama..."
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Budget
                    </label>

                    <input
                      type="text"
                      placeholder="Example: $700/month"
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-300">
                    Deadline / Needed Date
                  </label>

                  <input
                    type="date"
                    className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none focus:border-red-400"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-300">
                    Message
                  </label>

                  <textarea
                    placeholder="Describe what you need..."
                    rows={5}
                    className="mt-3 w-full resize-none rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                  />
                </div>

                <button
                  type="button"
                  className="w-full rounded-full px-6 py-4 text-sm font-black text-white shadow-[0_0_35px_rgba(226,34,39,0.35)] transition hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                  }}
                >
                  Create Account to Send Request
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}