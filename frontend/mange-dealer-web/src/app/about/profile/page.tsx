"use client";

import Image from "next/image";
import Link from "next/link";
import PublicNavbar from "../../../components/PublicNavbar";
import AboutVideoBackground from "../../../components/AboutVideoBackground";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const trustPoints = [
  {
    title: "Direct contact",
    text: "Clients do not need to guess who to speak with. Mengistu is the main contact point.",
    icon: "📞",
    delay: "motion-card-delay-1",
  },
  {
    title: "Clear categories",
    text: "Listings are organized into houses, apartments, cars, land, halls, and guest houses.",
    icon: "🗂️",
    delay: "motion-card-delay-2",
  },
  {
    title: "Visible prices",
    text: "Listings show prices clearly before the client sends a request.",
    icon: "💵",
    delay: "motion-card-delay-3",
  },
  {
    title: "No online negotiation",
    text: "Final discussion happens directly with Mengistu by phone, email, WhatsApp, or meeting.",
    icon: "🤝",
    delay: "motion-card-delay-4",
  },
];

export default function AboutProfilePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#08080a] text-white">
      <PublicNavbar />

      <section className="relative overflow-hidden px-5 py-16 sm:px-8 md:px-10 md:py-24">
        <AboutVideoBackground />

        <div className="relative z-10 mx-auto max-w-7xl">
          <Link
            href="/about"
            className="motion-button mb-10 inline-flex rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold backdrop-blur-md transition hover:bg-white/20"
          >
            ← Back to About
          </Link>

          <div className="grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-center">
            <div className="animate-page-in">
              <p
                className="text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                Mengistu Profile
              </p>

              <h1 className="font-heading mt-5 max-w-5xl text-5xl font-black leading-tight sm:text-6xl md:text-8xl">
                Trust first. Listings second.
              </h1>

              <p className="mt-7 max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
                Mengistu connects clients with rent and sale opportunities such
                as houses, apartments, cars, land, halls, and guest houses. The
                platform helps visitors understand the service, explore
                available options, and contact him clearly.
              </p>

              <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                <Link
                  href="/about/contact"
                  className="motion-button font-heading flex items-center justify-center rounded-full px-9 py-4 text-sm font-black uppercase tracking-wide text-white shadow-[0_0_40px_rgba(226,34,39,0.35)] transition hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  Contact Mengistu
                </Link>

                <Link
                  href="/explore"
                  className="motion-button font-heading flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-9 py-4 text-sm font-black uppercase tracking-wide text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/15"
                >
                  Explore Listings
                </Link>
              </div>
            </div>

            <div className="relative animate-page-in">
              <div className="absolute -inset-6 rounded-[3rem] bg-red-500/10 blur-3xl motion-glow" />

              <div className="group motion-float relative overflow-hidden rounded-[3rem] border border-white/10 bg-white/[0.07] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.6)] backdrop-blur-2xl transition duration-500 hover:bg-white/[0.09]">
                <div className="relative h-[460px] overflow-hidden rounded-[2.2rem] border border-white/10 bg-black/30">
                  <Image
                    src="/images/mengistu.png"
                    alt="Mengistu portrait"
                    fill
                    priority
                    className="object-cover object-center opacity-80 transition duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/25 to-transparent" />

                  <div className="absolute bottom-6 left-6 right-6">
                    <p className="text-sm font-black uppercase tracking-[0.35em] text-red-200">
                      Personal Dealer
                    </p>

                    <h2 className="font-heading mt-3 text-4xl font-black">
                      Mengistu
                    </h2>

                    <p className="mt-3 leading-7 text-gray-200">
                      A simple contact point for clients looking for clear
                      opportunities.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {trustPoints.map((point) => (
              <div
                key={point.title}
                className={`group motion-card ${point.delay} motion-hover-lift relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.06] p-7 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl hover:bg-white/[0.10]`}
              >
                <div className="absolute right-[-60px] top-[-60px] h-40 w-40 rounded-full bg-red-500/10 blur-2xl transition duration-500 group-hover:scale-150" />

                <div className="relative">
                  <div
                    className="motion-icon flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                    }}
                  >
                    {point.icon}
                  </div>

                  <h2 className="font-heading mt-6 text-2xl font-black">
                    {point.title}
                  </h2>

                  <p className="mt-3 leading-7 text-gray-300">{point.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}