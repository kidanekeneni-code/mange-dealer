"use client";

import Image from "next/image";
import Link from "next/link";
import PublicNavbar from "../../../components/PublicNavbar";
import AboutVideoBackground from "../../../components/AboutVideoBackground";
import { useTranslations } from "../../../lib/i18n";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

export default function AboutProfilePage() {
  const { t } = useTranslations();
  const copy = t.aboutProfile;

  return (
    <main
      data-explicit-theme="true"
      className="min-h-screen overflow-x-clip bg-[#08080a] text-white"
    >
      <PublicNavbar />

      <section className="relative overflow-hidden px-4 py-10 sm:px-6 md:px-10 md:py-14">
        <AboutVideoBackground />

        <div className="relative z-10 mx-auto max-w-7xl">
          <Link
            href="/about"
            className="mb-8 inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            ← {copy.backToAbout}
          </Link>

          <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <p className="text-xs font-bold tracking-[0.22em] text-red-400 sm:text-sm">
                {copy.eyebrow}
              </p>

              <h1 className="font-heading mt-3 max-w-3xl text-balance text-[clamp(2rem,4.5vw,3.5rem)] font-black leading-[1.1] tracking-tight text-white">
                {copy.heading}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-200 sm:text-base">
                {copy.intro}
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/about/contact"
                  className="flex min-h-[48px] items-center justify-center rounded-full px-7 py-3 text-sm font-bold text-white shadow-[0_8px_28px_rgba(226,34,39,0.32)] transition hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {copy.contactCta}
                </Link>

                <Link
                  href="/explore"
                  className="flex min-h-[48px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  {copy.exploreCta}
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-white/15 bg-black/50 p-3 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-xl">
              <div className="relative h-[340px] overflow-hidden rounded-2xl bg-neutral-900 sm:h-[420px]">
                <Image
                  src="/images/mengistu.png"
                  alt="Portrait of Mengistu, Personal Dealer"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center opacity-85"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent"
                />

                <div className="absolute inset-x-5 bottom-5">
                  <p className="text-xs font-bold tracking-[0.2em] text-red-300">
                    {copy.roleLabel}
                  </p>
                  <h2 className="font-heading mt-1.5 text-3xl font-black text-white">
                    Mengistu
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-gray-200">
                    {copy.portraitCaption}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {copy.trustPoints.map((point) => (
              <div
                key={point.number}
                className="rounded-2xl border border-white/12 bg-black/50 p-6 backdrop-blur-xl"
              >
                <p className="font-heading text-xs font-black tabular-nums text-red-400">
                  {point.number}.
                </p>
                <h2 className="font-heading mt-2 text-xl font-black text-white">
                  {point.title}
                </h2>
                <p className="mt-2.5 text-sm leading-6 text-gray-200">
                  {point.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}