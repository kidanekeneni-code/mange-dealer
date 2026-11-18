"use client";

import Image from "next/image";
import Link from "next/link";
import PublicNavbar from "../../components/PublicNavbar";
import AboutVideoBackground from "../../components/AboutVideoBackground";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const aboutPages = [
  {
    title: "Profile",
    text: "Learn who Mengistu is, what he does, and why clients can trust the platform.",
    href: "/about/profile",
    icon: "👤",
    delay: "motion-card-delay-1",
  },
  {
    title: "Contact",
    text: "Find phone, WhatsApp, email, Telegram, social media, and meeting information.",
    href: "/about/contact",
    icon: "📞",
    delay: "motion-card-delay-2",
  },
  {
    title: "Services",
    text: "See the types of deals Mengistu handles: houses, cars, land, halls, guest houses, and more.",
    href: "/about/services",
    icon: "🏠",
    delay: "motion-card-delay-3",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#08080a] text-white">
      <PublicNavbar />

      <section className="relative overflow-hidden px-5 py-16 sm:px-8 md:px-10 md:py-24">
        <AboutVideoBackground />

        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <div className="animate-page-in">
            <p
              className="text-sm font-black uppercase tracking-[0.35em]"
              style={{ color: colors.brightRed }}
            >
              About Mengistu
            </p>

            <h1 className="font-heading mt-5 max-w-5xl text-5xl font-black leading-tight sm:text-6xl md:text-8xl">
              Choose what you want to know.
            </h1>

            <p className="mt-7 max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
              This page is organized into smaller sub-pages so visitors do not
              get lost. You can learn about Mengistu, contact him directly, or
              see the services he handles.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {aboutPages.map((page) => (
                <Link
                  key={page.href}
                  href={page.href}
                  className={`group motion-card ${page.delay} motion-hover-lift relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl hover:bg-white/[0.10]`}
                >
                  <div className="absolute right-[-60px] top-[-60px] h-40 w-40 rounded-full bg-red-500/10 blur-2xl transition duration-500 group-hover:scale-150" />

                  <div className="relative">
                    <div
                      className="motion-icon flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
                      style={{
                        background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                      }}
                    >
                      {page.icon}
                    </div>

                    <h2 className="font-heading mt-6 text-2xl font-black">
                      {page.title}
                    </h2>

                    <p className="mt-3 text-sm leading-6 text-gray-300">
                      {page.text}
                    </p>

                    <p className="mt-5 text-sm font-bold text-white/80">
                      Open <span className="motion-arrow">→</span>
                    </p>
                  </div>
                </Link>
              ))}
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
                    Clear listings. Direct contact. Organized client requests.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}