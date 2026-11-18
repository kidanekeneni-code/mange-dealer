"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import PublicNavbar from "../../components/PublicNavbar";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const accountBenefits = [
  {
    icon: "📅",
    title: "Book meetings",
    text: "Request a meeting or viewing appointment with Mengistu.",
  },
  {
    icon: "📩",
    title: "Send requests",
    text: "Describe what you need even if it is not listed yet.",
  },
  {
    icon: "⏳",
    title: "Add deadlines",
    text: "Tell Mengistu when you need the house, car, land, or service.",
  },
  {
    icon: "📋",
    title: "Track history",
    text: "Your requests and contacts can be saved for follow-up later.",
  },
];

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<"login" | "signup">("login");

  useEffect(() => {
    const urlMode = searchParams.get("mode");

    if (urlMode === "signup") {
      setMode("signup");
    } else {
      setMode("login");
    }
  }, [searchParams]);

  function continueToDashboard() {
    router.push("/dashboard");
  }

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <PublicNavbar />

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

        <div className="relative z-10 mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <p
              className="text-sm font-black uppercase tracking-[0.35em]"
              style={{ color: colors.brightRed }}
            >
              Client Account
            </p>

            <h1 className="font-heading mt-5 max-w-4xl text-5xl font-black leading-tight sm:text-6xl md:text-7xl">
              Sign in when you are ready to contact or request.
            </h1>

            <p className="mt-6 max-w-3xl text-lg leading-8 text-gray-300 md:text-xl md:leading-9">
              Anyone can browse listings publicly. But booking, request viewing,
              custom requests, and serious contact actions need a client
              account.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {accountBenefits.map((benefit) => (
                <div
                  key={benefit.title}
                  className="group rounded-[2rem] border border-white/10 bg-white/[0.06] p-5 backdrop-blur-xl transition duration-500 hover:-translate-y-2 hover:bg-white/[0.10]"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-black/25 text-2xl">
                    {benefit.icon}
                  </div>

                  <h3 className="font-heading mt-5 text-xl font-black">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-gray-300">
                    {benefit.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-[2rem] border border-red-400/20 bg-red-500/10 p-6 backdrop-blur-xl">
              <h2 className="font-heading text-2xl font-black">
                No online negotiation
              </h2>

              <p className="mt-3 leading-7 text-gray-300">
                The account is used for requests, booking, contact, and
                follow-up. Final price discussion still happens directly with
                Mengistu through phone, email, or meeting.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-6 rounded-[3rem] bg-red-500/10 blur-3xl" />

            <div className="relative overflow-hidden rounded-[3rem] border border-white/10 bg-white/[0.07] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:p-8">
              <div className="absolute right-[-90px] top-[-90px] h-64 w-64 rounded-full bg-red-500/20 blur-3xl" />
              <div className="absolute bottom-[-120px] left-[-120px] h-72 w-72 rounded-full bg-white/5 blur-3xl" />

              <div className="relative">
                <div className="flex justify-center">
                  <div className="relative h-32 w-52 sm:h-40 sm:w-64">
                    <Image
                      src="/images/mengistu-logo-big.png"
                      alt="Mengistu logo"
                      fill
                      priority
                      className="object-contain drop-shadow-[0_0_45px_rgba(226,34,39,0.95)]"
                    />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-2 rounded-2xl border border-white/10 bg-black/25 p-2">
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className={`rounded-xl px-5 py-4 text-sm font-black transition ${
                      mode === "login"
                        ? "text-white shadow-lg"
                        : "text-gray-300 hover:text-white"
                    }`}
                    style={{
                      background:
                        mode === "login"
                          ? `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`
                          : "transparent",
                    }}
                  >
                    Sign In
                  </button>

                  <button
                    type="button"
                    onClick={() => setMode("signup")}
                    className={`rounded-xl px-5 py-4 text-sm font-black transition ${
                      mode === "signup"
                        ? "text-white shadow-lg"
                        : "text-gray-300 hover:text-white"
                    }`}
                    style={{
                      background:
                        mode === "signup"
                          ? `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`
                          : "transparent",
                    }}
                  >
                    Create Account
                  </button>
                </div>

                <div className="mt-8">
                  <h2 className="font-heading text-3xl font-black sm:text-4xl">
                    {mode === "login"
                      ? "Welcome back."
                      : "Create your client account."}
                  </h2>

                  <p className="mt-3 leading-7 text-gray-300">
                    {mode === "login"
                      ? "Sign in to continue to your client area."
                      : "Create an account to request, book, and contact Mengistu seriously."}
                  </p>
                </div>

                <form className="mt-8 space-y-5">
                  {mode === "signup" && (
                    <div>
                      <label className="text-sm font-bold text-gray-300">
                        Full Name
                      </label>

                      <input
                        type="text"
                        placeholder="Enter your full name"
                        className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Email Address
                    </label>

                    <input
                      type="email"
                      placeholder="Enter your email"
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  {mode === "signup" && (
                    <div>
                      <label className="text-sm font-bold text-gray-300">
                        Phone / WhatsApp Number
                      </label>

                      <input
                        type="tel"
                        placeholder="+251..."
                        className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                      />
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-bold text-gray-300">
                      Password
                    </label>

                    <input
                      type="password"
                      placeholder="Enter your password"
                      className="mt-3 w-full rounded-2xl border border-white/10 bg-black/25 px-5 py-4 text-white outline-none placeholder:text-gray-500 focus:border-red-400"
                    />
                  </div>

                  {mode === "signup" && (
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
                  )}

                  <button
                    type="button"
                    onClick={continueToDashboard}
                    className="w-full rounded-full px-6 py-4 text-sm font-black uppercase tracking-wide text-white shadow-[0_0_35px_rgba(226,34,39,0.35)] transition hover:scale-[1.02]"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                    }}
                  >
                    {mode === "login" ? "Sign In" : "Create Account"}
                  </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-300">
                  {mode === "login" ? (
                    <p>
                      Don’t have an account?{" "}
                      <button
                        type="button"
                        onClick={() => setMode("signup")}
                        className="font-black text-white underline decoration-red-500 underline-offset-4"
                      >
                        Create one
                      </button>
                    </p>
                  ) : (
                    <p>
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => setMode("login")}
                        className="font-black text-white underline decoration-red-500 underline-offset-4"
                      >
                        Sign in
                      </button>
                    </p>
                  )}
                </div>

                <div className="mt-6 rounded-2xl border border-white/10 bg-black/20 p-5">
                  <p className="text-sm leading-6 text-gray-300">
                    Front-end preview only. Real authentication will be added
                    later with Supabase.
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#08080a] text-white">
          Loading...
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}