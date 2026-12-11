"use client";

import Image from "next/image";
import Link from "next/link";
import PublicNavbar from "../../components/PublicNavbar";
import AboutVideoBackground from "../../components/AboutVideoBackground";
import { useTranslations } from "../../lib/i18n";

export default function AboutPage() {
  const { t } = useTranslations();
  const copy = t.about;

  return (
    <main
      data-explicit-theme="true"
      className="min-h-screen overflow-x-clip bg-[#08080a] text-white"
    >
      <PublicNavbar />

      <section className="relative overflow-hidden px-4 py-12 sm:px-6 md:px-10 md:py-16">
        <AboutVideoBackground />

        <div className="relative z-10 mx-auto grid max-w-7xl gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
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

            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {copy.cards.map((page) => (
                <Link
                  key={page.href}
                  href={page.href}
                  className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-black/50 p-5 backdrop-blur-xl transition hover:border-red-400/50 hover:bg-white/[0.08]"
                >
                  <div>
                    <p className="font-heading text-xs font-black tabular-nums text-red-400">
                      {page.number}.
                    </p>
                    <h2 className="font-heading mt-2 text-xl font-black text-white">
                      {page.title}
                    </h2>
                    <p className="mt-2.5 text-sm leading-6 text-gray-200">
                      {page.text}
                    </p>
                  </div>

                  <p className="mt-4 text-xs font-bold text-red-300 transition group-hover:text-white">
                    {copy.openLabel} →
                  </p>
                </Link>
              ))}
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

              <div className="photo-caption-overlay absolute inset-x-5 bottom-5">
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
      </section>
    </main>
  );
}