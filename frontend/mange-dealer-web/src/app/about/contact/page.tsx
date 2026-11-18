"use client";

import Link from "next/link";
import PublicNavbar from "../../../components/PublicNavbar";
import AboutVideoBackground from "../../../components/AboutVideoBackground";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const contactLinks = [
  {
    label: "Phone",
    value: "+251 9XX XXX XXX",
    href: "tel:+251900000000",
    icon: "📞",
    description: "Call Mengistu directly for serious inquiries.",
    delay: "motion-card-delay-1",
  },
  {
    label: "WhatsApp",
    value: "+251 9XX XXX XXX",
    href: "https://wa.me/251900000000",
    icon: "💬",
    description: "Send a quick message about listings or meetings.",
    delay: "motion-card-delay-2",
  },
  {
    label: "Email",
    value: "mengistu@example.com",
    href: "mailto:mengistu@example.com",
    icon: "✉️",
    description: "Use email for professional requests and documents.",
    delay: "motion-card-delay-3",
  },
  {
    label: "Telegram",
    value: "@mengistu_dealer",
    href: "https://t.me/mengistu_dealer",
    icon: "📨",
    description: "Reach Mengistu through Telegram.",
    delay: "motion-card-delay-4",
  },
];

const socialLinks = [
  {
    name: "Facebook",
    handle: "Mengistu Dealer",
    href: "https://facebook.com",
    icon: "f",
  },
  {
    name: "Instagram",
    handle: "@mengistu_dealer",
    href: "https://instagram.com",
    icon: "◎",
  },
  {
    name: "TikTok",
    handle: "@mengistu_dealer",
    href: "https://tiktok.com",
    icon: "♪",
  },
  {
    name: "YouTube",
    handle: "Mengistu Deals",
    href: "https://youtube.com",
    icon: "▶",
  },
];

export default function AboutContactPage() {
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
                Contact Mengistu
              </p>

              <h1 className="font-heading mt-5 text-5xl font-black leading-tight sm:text-6xl md:text-8xl">
                Reach him directly.
              </h1>
            </div>

            <p className="animate-page-in text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
              Use phone, WhatsApp, email, Telegram, or social media. Serious
              requests can also be sent from the client dashboard after signing
              in.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="grid gap-5 sm:grid-cols-2">
              {contactLinks.map((contact) => (
                <a
                  key={contact.label}
                  href={contact.href}
                  target={
                    contact.href.startsWith("http") ? "_blank" : undefined
                  }
                  rel={
                    contact.href.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className={`group motion-card ${contact.delay} motion-hover-lift relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl hover:bg-white/[0.10]`}
                >
                  <div className="absolute right-[-60px] top-[-60px] h-40 w-40 rounded-full bg-red-500/10 blur-2xl transition duration-500 group-hover:scale-150" />

                  <div className="relative">
                    <div className="motion-icon flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-black/25 text-3xl">
                      {contact.icon}
                    </div>

                    <p className="mt-6 text-sm font-black uppercase tracking-[0.25em] text-red-200">
                      {contact.label}
                    </p>

                    <h2 className="mt-3 text-2xl font-black">
                      {contact.value}
                    </h2>

                    <p className="mt-4 leading-7 text-gray-300">
                      {contact.description}
                    </p>

                    <p className="mt-5 text-sm font-bold text-white/80">
                      Open <span className="motion-arrow">→</span>
                    </p>
                  </div>
                </a>
              ))}
            </div>

            <div className="motion-card motion-card-delay-5 relative overflow-hidden rounded-[3rem] border border-red-400/20 bg-red-500/10 p-7 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl">
              <div className="absolute right-[-90px] top-[-90px] h-64 w-64 rounded-full bg-red-500/20 blur-3xl motion-glow" />

              <div className="relative">
                <p
                  className="text-sm font-black uppercase tracking-[0.35em]"
                  style={{ color: colors.brightRed }}
                >
                  Social Media
                </p>

                <h2 className="font-heading mt-5 text-4xl font-black">
                  Follow and reach him.
                </h2>

                <p className="mt-5 leading-8 text-gray-300">
                  These public contact links help visitors reach Mengistu
                  quickly.
                </p>

                <div className="mt-7 grid gap-4">
                  {socialLinks.map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 rounded-[2rem] border border-white/10 bg-black/20 p-5 transition hover:-translate-x-2 hover:bg-white/10"
                    >
                      <div
                        className="motion-icon flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl font-black text-white"
                        style={{
                          background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                        }}
                      >
                        {social.icon}
                      </div>

                      <div>
                        <p className="font-black">{social.name}</p>
                        <p className="mt-1 text-sm text-gray-300">
                          {social.handle}
                        </p>
                      </div>

                      <span className="motion-arrow ml-auto text-gray-400 transition group-hover:text-white">
                        →
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="motion-card motion-card-delay-6 mt-6 rounded-[2rem] border border-white/10 bg-white/[0.06] p-6 backdrop-blur-xl">
            <p className="text-sm font-black uppercase tracking-[0.25em] text-red-200">
              Meeting location
            </p>

            <div className="mt-4 grid gap-5 md:grid-cols-[1fr_0.8fr] md:items-center">
              <div>
                <h2 className="font-heading text-3xl font-black">
                  Addis Ababa, Ethiopia
                </h2>

                <p className="mt-3 leading-7 text-gray-300">
                  Exact office or meeting place will be arranged after checking
                  the client request.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
                <a
                  href="tel:+251900000000"
                  className="motion-button flex items-center justify-center rounded-full px-6 py-4 text-sm font-black text-white"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  Call Now
                </a>

                <a
                  href="mailto:mengistu@example.com"
                  className="motion-button flex items-center justify-center rounded-full border border-white/15 bg-white/10 px-6 py-4 text-sm font-black text-white transition hover:bg-white/15"
                >
                  Send Email
                </a>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <Link
              href="/login?mode=signup"
              className="motion-button inline-flex rounded-full px-8 py-4 text-sm font-black uppercase tracking-wide text-white shadow-[0_0_35px_rgba(226,34,39,0.35)] transition hover:scale-105"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              Create Account to Request / Book
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}