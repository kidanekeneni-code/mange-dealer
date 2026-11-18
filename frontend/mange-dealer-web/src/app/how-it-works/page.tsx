"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import PublicNavbar from "../../components/PublicNavbar";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const steps = [
  {
    number: "01",
    title: "Understand the service",
    text: "Visitors first learn what Mengistu handles and how the platform helps them find clear rent or sale opportunities.",
    icon: "🧭",
  },
  {
    number: "02",
    title: "Explore available listings",
    text: "Users browse houses, apartments, cars, land, halls, guest houses, and other opportunities with visible prices.",
    icon: "🔎",
  },
  {
    number: "03",
    title: "Sign in when serious",
    text: "When a user wants to contact, request viewing, or book a meeting, they create an account or sign in.",
    icon: "👤",
  },
  {
    number: "04",
    title: "Send request or book",
    text: "Inside the account, clients can request a viewing, book a meeting, or describe what they are looking for.",
    icon: "📅",
  },
  {
    number: "05",
    title: "Mengistu follows up",
    text: "Mengistu reviews the request and contacts the client directly through phone, email, WhatsApp, or meeting.",
    icon: "📞",
  },
  {
    number: "06",
    title: "Final discussion happens directly",
    text: "The website does not handle online negotiation. Final price discussion and agreement happen directly with Mengistu.",
    icon: "🤝",
  },
];

const clientFeatures = [
  "Browse available listings",
  "See prices clearly",
  "Create account when serious",
  "Request a viewing",
  "Book a meeting",
  "Send custom request",
  "Add needed deadline",
  "Contact Mengistu directly",
];

export default function HowItWorksPage() {
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (heroVideoRef.current) {
      heroVideoRef.current.playbackRate = 0.4;
    }
  }, []);

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <PublicNavbar />

      <section className="relative overflow-hidden px-5 py-16 sm:px-8 md:px-10 md:py-24">
        {/* Original background stays */}
        <div
          className="absolute inset-0 motion-bg"
          style={{
            background: `
              radial-gradient(circle at 18% 20%, rgba(226,34,39,0.20), transparent 30%),
              radial-gradient(circle at 88% 15%, rgba(199,8,12,0.18), transparent 30%),
              radial-gradient(circle at 70% 80%, rgba(85,96,110,0.14), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #222831 55%, #440101 100%)
            `,
          }}
        />

        {/* Blended video layer */}
        <div className="absolute inset-0 overflow-hidden">
          <video
            ref={heroVideoRef}
            src="/videos/how-it-works-motion.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="h-full w-full object-cover opacity-30 mix-blend-screen"
          />

          {/* Keep text readable */}
          <div className="absolute inset-0 bg-black/42" />

          {/* Blend video with our red/navy palette */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#08080a]/92 via-[#222831]/60 to-[#6C0102]/78" />

          {/* Smooth connection to next section */}
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-b from-transparent to-[#08080a]" />
        </div>

        {/* Extra cinematic glow */}
        <div
          className="absolute left-[8%] top-[18%] h-72 w-72 rounded-full blur-3xl motion-bg"
          style={{ backgroundColor: "rgba(226,34,39,0.18)" }}
        />

        <div
          className="absolute right-[10%] top-[8%] h-80 w-80 rounded-full blur-3xl motion-bg"
          style={{ backgroundColor: "rgba(199,8,12,0.16)" }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="animate-page-in">
            <p
              className="text-sm font-black uppercase tracking-[0.35em]"
              style={{ color: colors.brightRed }}
            >
              How It Works
            </p>

            <h1 className="font-heading mt-5 max-w-5xl text-5xl font-black leading-tight sm:text-6xl md:text-8xl">
              Clear steps from browsing to direct contact.
            </h1>

            <p className="mt-7 max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
              The platform is designed to make the process simple. Users can
              learn about Mengistu, explore listings, and only create an account
              when they are ready to contact, request, or book.
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/explore"
                className="motion-button font-heading flex items-center justify-center rounded-full px-9 py-4 text-sm font-black uppercase tracking-wide text-white shadow-[0_0_40px_rgba(226,34,39,0.35)] transition hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                }}
              >
                Explore Listings
              </Link>

              <Link
                href="/login"
                className="motion-button font-heading flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-9 py-4 text-sm font-black uppercase tracking-wide text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/15"
              >
                Sign In to Request / Book
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-5 pb-20 sm:px-8 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 animate-page-in">
            <p
              className="text-sm font-black uppercase tracking-[0.35em]"
              style={{ color: colors.brightRed }}
            >
              Step by step
            </p>

            <h2 className="font-heading mt-4 max-w-4xl text-4xl font-black md:text-6xl">
              No confusion. Just follow the path.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {steps.map((step, index) => (
              <article
                key={step.number}
                className={`group motion-card motion-hover-lift relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.06] p-7 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl hover:bg-white/[0.10] ${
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
                <div className="absolute right-[-60px] top-[-60px] h-40 w-40 rounded-full bg-red-500/10 blur-2xl transition duration-500 group-hover:scale-150" />

                <div className="relative">
                  <div className="flex items-center justify-between gap-4">
                    <div
                      className="motion-icon flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
                      style={{
                        background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                      }}
                    >
                      {step.icon}
                    </div>

                    <p className="font-heading text-5xl font-black text-white/10">
                      {step.number}
                    </p>
                  </div>

                  <h2 className="font-heading mt-7 text-2xl font-black">
                    {step.title}
                  </h2>

                  <p className="mt-4 leading-7 text-gray-300">{step.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-5 pb-24 sm:px-8 md:px-10">
        <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="motion-card motion-card-delay-1 rounded-[3rem] border border-white/10 bg-white/[0.06] p-7 shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-2xl sm:p-10">
            <p
              className="text-sm font-black uppercase tracking-[0.35em]"
              style={{ color: colors.brightRed }}
            >
              What users can do
            </p>

            <h2 className="font-heading mt-4 text-4xl font-black">
              Public browsing first. Account actions later.
            </h2>

            <p className="mt-5 leading-8 text-gray-300">
              Anyone can browse and learn. But booking, requesting, and serious
              contact actions require an account so Mengistu can keep track of
              client history and follow-ups.
            </p>
          </div>

          <div className="motion-card motion-card-delay-2 rounded-[3rem] border border-red-400/20 bg-red-500/10 p-7 shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-2xl sm:p-10">
            <div className="grid gap-4 sm:grid-cols-2">
              {clientFeatures.map((feature, index) => (
                <div
                  key={feature}
                  className={`motion-card rounded-2xl border border-white/10 bg-black/20 p-5 transition hover:-translate-y-1 hover:bg-white/10 ${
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
                  <p className="font-bold">✓ {feature}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}