"use client";

import Link from "next/link";
import { useState } from "react";
import PublicNavbar from "../../components/PublicNavbar";
import { useExtraTranslations } from "../../lib/i18nExtra";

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
  const { extra } = useExtraTranslations();
  const copy = extra.book;

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <PublicNavbar />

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
          <div className="grid gap-10 py-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div>
              <p
                className="text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                {copy.eyebrow}
              </p>

              <h1 className="font-heading mt-5 text-5xl font-black leading-tight sm:text-6xl md:text-7xl">
                {copy.heading}
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
                {copy.intro}
              </p>

              <div className="mt-8 rounded-[2rem] border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-xl">
                <h2 className="font-heading text-2xl font-black">
                  {copy.importantHeading}
                </h2>

                <p className="mt-3 leading-7 text-gray-300">
                  {copy.importantBody}
                </p>
              </div>

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {copy.cards.map((card) => (
                  <div
                    key={card.title}
                    className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl transition hover:-translate-y-2 hover:bg-white/[0.1]"
                  >
                    <h3 className="font-heading text-xl font-black">
                      {card.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-gray-300">
                      {card.text}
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
                  {copy.formEyebrow}
                </p>

                <h2 className="font-heading mt-4 text-3xl font-black sm:text-4xl">
                  {copy.formHeading}
                </h2>

                <p className="mt-3 leading-7 text-gray-300">{copy.formIntro}</p>
              </div>

              <form className="space-y-5">
                <div>
                  <label className="text-sm font-bold text-gray-300">
                    {copy.lookingForLabel}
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
                        {copy.requestTypes[type] ?? type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      {copy.fullNameLabel}
                    </label>

                    <input
                      type="text"
                      placeholder={copy.fullNamePlaceholder}
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      {copy.phoneLabel}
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
                      {copy.locationLabel}
                    </label>

                    <input
                      type="text"
                      placeholder={copy.locationPlaceholder}
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      {copy.budgetLabel}
                    </label>

                    <input
                      type="text"
                      placeholder={copy.budgetPlaceholder}
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-300">
                    {copy.deadlineLabel}
                  </label>

                  <input
                    type="date"
                    className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none focus:border-red-400"
                  />
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-300">
                    {copy.messageLabel}
                  </label>

                  <textarea
                    placeholder={copy.messagePlaceholder}
                    rows={5}
                    className="mt-3 w-full resize-none rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                  />
                </div>

                <Link
                  href="/login?mode=signup"
                  className="block w-full rounded-full px-6 py-4 text-center text-sm font-black text-white shadow-[0_0_35px_rgba(226,34,39,0.35)] transition hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                  }}
                >
                  {copy.submitCta}
                </Link>
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}