"use client";

import Link from "next/link";
import PublicNavbar from "../../../components/PublicNavbar";
import AboutVideoBackground from "../../../components/AboutVideoBackground";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const services = [
  {
    title: "Houses",
    text: "Rental and sale opportunities for families and clients looking for a full house.",
    icon: "🏠",
    examples: ["Family houses", "Long-term rent", "Sale options"],
    delay: "motion-card-delay-1",
  },
  {
    title: "Apartments",
    text: "Apartment options for workers, students, families, and short or long-term clients.",
    icon: "🏢",
    examples: ["Studio", "1 bedroom", "2+ bedrooms"],
    delay: "motion-card-delay-2",
  },
  {
    title: "Cars",
    text: "Car rental and sale opportunities with clear information and direct follow-up.",
    icon: "🚗",
    examples: ["Daily rent", "Airport pickup", "Sale listings"],
    delay: "motion-card-delay-3",
  },
  {
    title: "Land",
    text: "Land options for residential use, future building, and long-term investment.",
    icon: "📍",
    examples: ["Residential land", "Investment land", "Sale"],
    delay: "motion-card-delay-4",
  },
  {
    title: "Halls",
    text: "Meeting halls and event spaces for programs, training, and family events.",
    icon: "🎤",
    examples: ["Meetings", "Events", "Training"],
    delay: "motion-card-delay-5",
  },
  {
    title: "Guest Houses",
    text: "Guest house rooms for travelers, business clients, and short-stay visitors.",
    icon: "🛏️",
    examples: ["Nightly stay", "Short stay", "City access"],
    delay: "motion-card-delay-6",
  },
];

export default function AboutServicesPage() {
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

          <div className="mb-12 grid gap-5 md:grid-cols-[0.85fr_1fr] md:items-end">
            <div className="animate-page-in">
              <p
                className="text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                Services
              </p>

              <h1 className="font-heading mt-5 text-5xl font-black leading-tight sm:text-6xl md:text-8xl">
                What Mengistu handles.
              </h1>
            </div>

            <p className="animate-page-in text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
              Services are grouped clearly so clients immediately know whether
              Mengistu can help them before they send a request.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.title}
                className={`group motion-card ${service.delay} motion-hover-lift relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.06] p-7 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl hover:bg-white/[0.10]`}
              >
                <div className="absolute right-[-60px] top-[-60px] h-40 w-40 rounded-full bg-red-500/10 blur-2xl transition duration-500 group-hover:scale-150" />

                <div className="relative">
                  <div
                    className="motion-icon flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                    }}
                  >
                    {service.icon}
                  </div>

                  <h2 className="font-heading mt-6 text-3xl font-black">
                    {service.title}
                  </h2>

                  <p className="mt-4 leading-7 text-gray-300">
                    {service.text}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2">
                    {service.examples.map((example) => (
                      <span
                        key={example}
                        className="rounded-full border border-white/10 bg-black/20 px-4 py-2 text-xs font-bold text-gray-300 transition group-hover:bg-white/10"
                      >
                        {example}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="motion-card motion-card-delay-6 mt-12 rounded-[3rem] border border-red-400/20 bg-red-500/10 p-8 text-center shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-2xl md:p-12">
            <p
              className="text-sm font-black uppercase tracking-[0.35em]"
              style={{ color: colors.brightRed }}
            >
              Next step
            </p>

            <h2 className="font-heading mx-auto mt-5 max-w-4xl text-4xl font-black leading-tight md:text-6xl">
              Browse available listings.
            </h2>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-300">
              After checking the services, visitors can explore available
              listings and create an account when they are ready to request or
              book.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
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
                href="/about/contact"
                className="motion-button font-heading flex items-center justify-center rounded-full border border-white/20 bg-white/10 px-9 py-4 text-sm font-black uppercase tracking-wide text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/15"
              >
                Contact Mengistu
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}