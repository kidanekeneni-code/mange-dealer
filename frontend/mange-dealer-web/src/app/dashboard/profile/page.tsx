"use client";

import ClientNavbar from "../../../components/ClientNavbar";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const profileCards = [
  {
    title: "Account type",
    value: "Client",
    icon: "👤",
  },
  {
    title: "Requests",
    value: "0 sent",
    icon: "📩",
  },
  {
    title: "Saved listings",
    value: "3 saved",
    icon: "⭐",
  },
  {
    title: "Meetings",
    value: "0 booked",
    icon: "📅",
  },
];

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <ClientNavbar />

      <section className="relative overflow-hidden px-5 py-12 sm:px-8 md:px-10 md:py-20">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 16% 22%, rgba(226,34,39,0.22), transparent 30%),
              radial-gradient(circle at 88% 18%, rgba(199,8,12,0.18), transparent 28%),
              radial-gradient(circle at 72% 82%, rgba(85,96,110,0.16), transparent 30%),
              linear-gradient(135deg, #08080a 0%, #222831 54%, #440101 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <p
            className="text-sm font-black uppercase tracking-[0.35em]"
            style={{ color: colors.brightRed }}
          >
            Profile
          </p>

          <h1 className="font-heading mt-5 max-w-5xl text-5xl font-black leading-tight sm:text-6xl md:text-8xl">
            Manage your client information.
          </h1>

          <p className="mt-7 max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
            This page will store the client’s contact information so Mengistu
            can reply easily to requests, bookings, and follow-ups.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {profileCards.map((card) => (
              <div
                key={card.title}
                className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-7 shadow-[0_20px_70px_rgba(0,0,0,0.35)] backdrop-blur-xl transition hover:-translate-y-2 hover:bg-white/[0.1]"
              >
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-2xl text-3xl"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                  }}
                >
                  {card.icon}
                </div>

                <p className="mt-6 text-sm font-black uppercase tracking-[0.25em] text-red-200">
                  {card.title}
                </p>

                <h2 className="font-heading mt-3 text-3xl font-black">
                  {card.value}
                </h2>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="rounded-[3rem] border border-white/10 bg-white/[0.06] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-8">
              <div className="mb-8">
                <p
                  className="text-sm font-black uppercase tracking-[0.35em]"
                  style={{ color: colors.brightRed }}
                >
                  Contact Information
                </p>

                <h2 className="font-heading mt-4 text-3xl font-black sm:text-4xl">
                  Client profile form
                </h2>

                <p className="mt-3 leading-7 text-gray-300">
                  Front-end preview only. Later this will update the user’s
                  Supabase profile.
                </p>
              </div>

              <form className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Full Name
                    </label>

                    <input
                      type="text"
                      defaultValue="Client Name"
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Email Address
                    </label>

                    <input
                      type="email"
                      defaultValue="client@example.com"
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Phone / WhatsApp
                    </label>

                    <input
                      type="tel"
                      defaultValue="+251 9XX XXX XXX"
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Main Interest
                    </label>

                    <select className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none focus:border-red-400">
                      <option className="bg-[#222831]">House</option>
                      <option className="bg-[#222831]">Apartment</option>
                      <option className="bg-[#222831]">Car</option>
                      <option className="bg-[#222831]">Land</option>
                      <option className="bg-[#222831]">Hall</option>
                      <option className="bg-[#222831]">Guest House</option>
                      <option className="bg-[#222831]">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-bold text-gray-300">
                    Preferred Contact Method
                  </label>

                  <select className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none focus:border-red-400">
                    <option className="bg-[#222831]">Phone Call</option>
                    <option className="bg-[#222831]">WhatsApp</option>
                    <option className="bg-[#222831]">Email</option>
                    <option className="bg-[#222831]">Telegram</option>
                  </select>
                </div>

                <button
                  type="button"
                  className="w-full rounded-full px-6 py-4 text-sm font-black uppercase tracking-wide text-white shadow-[0_0_35px_rgba(226,34,39,0.35)] transition hover:scale-[1.02]"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                  }}
                >
                  Save Profile Preview
                </button>
              </form>
            </div>

            <aside className="rounded-[3rem] border border-red-400/20 bg-red-500/10 p-7 shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-2xl sm:p-10">
              <p
                className="text-sm font-black uppercase tracking-[0.35em]"
                style={{ color: colors.brightRed }}
              >
                Why this matters
              </p>

              <h2 className="font-heading mt-4 text-4xl font-black">
                Mengistu needs clean contact info.
              </h2>

              <p className="mt-5 leading-8 text-gray-300">
                When clients send requests or book meetings, Mengistu should not
                struggle to contact them. This page keeps phone, email, and
                contact method organized.
              </p>

              <div className="mt-8 grid gap-4">
                {[
                  "Faster follow-up",
                  "Less repeated questions",
                  "Cleaner request history",
                  "Better client communication",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-2xl border border-white/10 bg-black/20 p-5"
                  >
                    <p className="font-bold">✓ {item}</p>
                  </div>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}