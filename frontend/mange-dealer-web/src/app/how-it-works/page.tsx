"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import PublicNavbar from "../../components/PublicNavbar";
import { useTranslations } from "../../lib/i18n";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

export default function HowItWorksPage() {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const { t } = useTranslations();
  const copy = t.howItWorks;

  useEffect(() => {
    if (heroVideoRef.current) {
      heroVideoRef.current.playbackRate = 0.4;
    }
  }, []);

  return (
    <main
      data-explicit-theme="true"
      className="min-h-screen overflow-x-clip bg-[#08080a] text-white"
    >
      <PublicNavbar />

      <section className="relative overflow-hidden px-4 py-12 sm:px-6 md:px-10 md:py-16">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 18% 20%, rgba(226,34,39,0.20), transparent 30%),
              radial-gradient(circle at 88% 15%, rgba(199,8,12,0.18), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #222831 55%, #440101 100%)
            `,
          }}
        />

        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <video
            ref={heroVideoRef}
            src="/videos/how-it-works-motion.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover opacity-30 mix-blend-screen"
          />
          <div className="absolute inset-0 bg-black/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#08080a]/90 via-[#222831]/60 to-[#6C0102]/75" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#08080a]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl">
          <p className="text-xs font-bold tracking-[0.22em] text-red-400 sm:text-sm">
            {copy.eyebrow}
          </p>

          <h1 className="font-heading mt-3 max-w-4xl text-balance text-[clamp(2rem,4.5vw,3.6rem)] font-black leading-[1.1] tracking-tight text-white">
            {copy.heading}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-200 sm:text-base">
            {copy.intro}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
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
              href="/login"
              className="flex min-h-[48px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-7 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:bg-white/20"
            >
              {copy.signInCta}
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8">
            <p className="text-xs font-bold tracking-[0.22em] text-red-400 sm:text-sm">
              {copy.stepsEyebrow}
            </p>

            <h2 className="font-heading mt-2 text-balance text-[clamp(1.65rem,3.4vw,2.6rem)] font-black text-white">
              {copy.stepsHeading}
            </h2>
          </div>

          <ol className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {copy.steps.map((step) => (
              <li
                key={step.number}
                className="rounded-3xl border border-white/12 bg-white/[0.05] p-6 transition hover:border-white/25 hover:bg-white/[0.08]"
              >
                <p className="font-heading text-sm font-black tabular-nums text-red-400">
                  {step.number}.
                </p>

                <h3 className="font-heading mt-2 text-xl font-black text-white">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-200">
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-4 pb-20 sm:px-6 md:px-10">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="rounded-3xl border border-white/12 bg-white/[0.05] p-6 sm:p-8">
            <p className="text-xs font-bold tracking-[0.22em] text-red-400 sm:text-sm">
              {copy.publicEyebrow}
            </p>

            <h2 className="font-heading mt-3 text-2xl font-black text-white sm:text-3xl">
              {copy.publicHeading}
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-200 sm:text-base">
              {copy.publicBody}
            </p>
          </div>

          <div className="rounded-3xl border border-red-400/25 bg-red-950/35 p-6 sm:p-8">
            <h2 className="font-heading text-xl font-black text-white sm:text-2xl">
              {copy.checklistHeading}
            </h2>

            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {copy.clientFeatures.map((feature) => (
                <li
                  key={feature}
                  className="rounded-xl border border-white/12 bg-black/35 px-4 py-3 text-sm font-semibold text-gray-100"
                >
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}