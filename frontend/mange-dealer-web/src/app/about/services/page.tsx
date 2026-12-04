"use client";

import Link from "next/link";
import PublicNavbar from "../../../components/PublicNavbar";
import AboutVideoBackground from "../../../components/AboutVideoBackground";
import { useTranslations } from "../../../lib/i18n";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

export default function AboutServicesPage() {
  const { t } = useTranslations();
  const copy = t.aboutServices;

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

          <div className="mb-10 grid gap-4 md:grid-cols-[0.85fr_1fr] md:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.22em] text-red-400 sm:text-sm">
                {copy.eyebrow}
              </p>

              <h1 className="font-heading mt-3 text-balance text-[clamp(2rem,4.5vw,3.5rem)] font-black leading-[1.1] tracking-tight text-white">
                {copy.heading}
              </h1>
            </div>

            <p className="text-sm leading-7 text-gray-200 sm:text-base">
              {copy.intro}
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {copy.services.map((service) => (
              <article
                key={service.number}
                className="rounded-3xl border border-white/12 bg-black/50 p-6 backdrop-blur-xl transition hover:border-white/25 hover:bg-white/[0.08]"
              >
                <p className="font-heading text-xs font-black tabular-nums text-red-400">
                  {service.number}.
                </p>

                <h2 className="font-heading mt-2 text-2xl font-black text-white">
                  {service.title}
                </h2>

                <p className="mt-3 text-sm leading-6 text-gray-200">
                  {service.text}
                </p>

                <p className="mt-4 text-xs font-semibold text-gray-300">
                  {service.examples.join(" · ")}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-red-400/25 bg-red-950/35 p-6 text-center backdrop-blur-xl sm:p-10">
            <p className="text-xs font-bold tracking-[0.22em] text-red-400 sm:text-sm">
              {copy.nextStepEyebrow}
            </p>

            <h2 className="font-heading mx-auto mt-3 max-w-3xl text-balance text-[clamp(1.65rem,3.6vw,2.6rem)] font-black text-white">
              {copy.nextStepHeading}
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-200 sm:text-base">
              {copy.nextStepBody}
            </p>

            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/explore"
                className="flex min-h-[48px] items-center justify-center rounded-full px-7 py-3 text-sm font-bold text-white shadow-[0_8px_28px_rgba(226,34,39,0.32)] transition hover:brightness-110"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                {copy.exploreCta}
              </Link>

              <Link
                href="/about/contact"
                className="flex min-h-[48px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                {copy.contactCta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}