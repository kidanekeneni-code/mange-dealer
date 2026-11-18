"use client";

import Image from "next/image";
import { useState } from "react";


const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
  deepRed: "#440101",
  darkNavy: "#222831",
  grayBlue: "#55606E",
};

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#08080a] px-5 py-10 text-white">
      {/* background */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(circle at 15% 25%, rgba(226,34,39,0.18), transparent 30%),
            radial-gradient(circle at 80% 15%, rgba(85,96,110,0.16), transparent 28%),
            radial-gradient(circle at 65% 80%, rgba(199,8,12,0.24), transparent 34%),
            linear-gradient(135deg, #08080a 0%, #222831 42%, #440101 100%)
          `,
        }}
      />

      {/* soft shapes */}
      <div className="absolute -left-32 bottom-[-120px] h-[420px] w-[420px] rounded-full bg-white/5 blur-2xl" />
      <div className="absolute -right-20 top-[-120px] h-[420px] w-[420px] rounded-full bg-white/5 blur-2xl" />
      <div
        className="absolute left-[25%] top-[20%] h-72 w-72 rounded-full blur-3xl"
        style={{ backgroundColor: "rgba(226,34,39,0.16)" }}
      />

      {/* main glass box */}
      <section className="relative z-10 grid w-full max-w-6xl overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.06] shadow-[0_30px_100px_rgba(0,0,0,0.55)] backdrop-blur-2xl md:grid-cols-[1.25fr_0.85fr]">
        {/* left brand panel */}
        <div className="relative border-b border-white/10 bg-white/[0.04] px-8 py-10 md:border-b-0 md:border-r md:px-12 md:py-14">
          <div className="flex flex-col items-center text-center">
            <div className="relative h-44 w-64 md:h-56 md:w-80">
              <Image
                src="/images/mengistu-logo-big.png"
                alt="Mengistu logo"
                fill
                priority
                className="object-contain drop-shadow-[0_0_45px_rgba(226,34,39,0.9)]"
              />
            </div>

            <p
              className="mt-4 text-sm font-black uppercase tracking-[0.55em]"
              style={{ color: colors.brightRed }}
            >
              Welcome to
            </p>

            <h1 className="mt-4 text-5xl font-black tracking-tight md:text-6xl">
              Mengistu<span style={{ color: colors.brightRed }}>.</span>
            </h1>

            <p className="mt-3 text-xl text-gray-200">
              Personal Dealer Platform
            </p>

            <p className="mt-6 max-w-xl text-lg italic leading-8 text-gray-300">
              “Explore trusted properties, cars, land, rentals, halls, and guest houses.”
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {[
              {
                icon: "🏠",
                title: "Trusted property and asset listings",
              },
              {
                icon: "📍",
                title: "Meeting scheduling with location support",
              },
              {
                icon: "🔔",
                title: "Deadline alerts and daily summaries",
              },
              {
                icon: "📊",
                title: "Client history and business statistics",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.07] px-5 py-4 shadow-lg backdrop-blur-md"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-black/25 text-xl">
                  {item.icon}
                </div>
                <p className="font-semibold text-gray-100">{item.title}</p>
              </div>
            ))}
          </div>
        </div>

        {/* right auth panel */}
        <div className="relative flex items-center px-8 py-10 md:px-10 md:py-14">
          <div className="w-full">
            {/* tabs */}
            <div className="mb-10 grid grid-cols-2 rounded-2xl border border-white/10 bg-white/[0.05] p-2 backdrop-blur-xl">
              <button
                onClick={() => setMode("login")}
                className={`rounded-xl px-5 py-4 font-black transition ${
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
                🔑 Login
              </button>

              <button
                onClick={() => setMode("signup")}
                className={`rounded-xl px-5 py-4 font-black transition ${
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
                ✨ Sign Up
              </button>
            </div>

            <h2 className="text-3xl font-black md:text-4xl">
              {mode === "login" ? "Welcome back 👋" : "Create account 🚀"}
            </h2>

            <p className="mt-2 text-gray-300">
              {mode === "login"
                ? "Enter your credentials to continue."
                : "Create your profile to request, book, and contact Mengistu."}
            </p>

            <form className="mt-8 space-y-4">
              {mode === "signup" && (
                <input
                  type="text"
                  placeholder="Full Name"
                  className="w-full rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-white outline-none transition placeholder:text-gray-400 focus:border-red-400"
                />
              )}

              <input
                type="email"
                placeholder="Email Address"
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-white outline-none transition placeholder:text-gray-400 focus:border-red-400"
              />

              {mode === "signup" && (
                <input
                  type="tel"
                  placeholder="Phone / WhatsApp Number"
                  className="w-full rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-white outline-none transition placeholder:text-gray-400 focus:border-red-400"
                />
              )}

              <input
                type="password"
                placeholder="Password"
                className="w-full rounded-2xl border border-white/10 bg-black/20 px-5 py-4 text-white outline-none transition placeholder:text-gray-400 focus:border-red-400"
              />

              <button
                type="button"
                className="mt-3 w-full rounded-2xl px-5 py-4 text-lg font-black text-white shadow-[0_0_35px_rgba(226,34,39,0.35)] transition hover:scale-[1.02]"
                style={{
                  background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                }}
              >
                {mode === "login" ? "Login to Mengistu" : "Create Profile"}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-gray-300">
              {mode === "login" ? (
                <>
                  Don’t have an account?{" "}
                  <button
                    onClick={() => setMode("signup")}
                    className="font-black"
                    style={{ color: colors.brightRed }}
                  >
                    Sign up here
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    onClick={() => setMode("login")}
                    className="font-black"
                    style={{ color: colors.brightRed }}
                  >
                    Login here
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}