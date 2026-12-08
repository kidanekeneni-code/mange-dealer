"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import InstallAppButton from "../components/InstallAppButton";
import LanguageSwitcher from "../components/LanguageSwitcher";
import NotificationBell from "../components/NotificationBell";
import ThemeToggleButton from "../components/ThemeToggleButton";
import { useAuthSession } from "../lib/auth";
import { useTranslations } from "../lib/i18n";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

function subscribeNoop() {
  return () => {};
}

function getIntroPlayedSnapshot() {
  try {
    return sessionStorage.getItem("mengistuIntroPlayed") === "true";
  } catch {
    return true;
  }
}

function getIntroPlayedServerSnapshot() {
  return true;
}

function subscribeMobileViewport(onStoreChange: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) {
    return () => {};
  }
  const mediaQuery = window.matchMedia("(max-width: 767px)");
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

function getMobileViewportSnapshot() {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia
    ? window.matchMedia("(max-width: 767px)").matches
    : window.innerWidth < 768;
}

function getMobileViewportServerSnapshot() {
  return false;
}

export default function Home() {
  const introAlreadyPlayed = useSyncExternalStore(
    subscribeNoop,
    getIntroPlayedSnapshot,
    getIntroPlayedServerSnapshot,
  );
  const isMobileViewport = useSyncExternalStore(
    subscribeMobileViewport,
    getMobileViewportSnapshot,
    getMobileViewportServerSnapshot,
  );
  const [introDismissed, setIntroDismissed] = useState(false);
  const { t } = useTranslations();
  const session = useAuthSession();
  const isSignedIn =
    session.status === "authenticated" && Boolean(session.user);
  const accountHref =
    session.user?.role === "admin" ? "/admin" : "/dashboard";
  const accountLabel =
    session.user?.role === "admin" ? t.adminNav.adminPanel : t.nav.dashboard;

  const showIntro = !introAlreadyPlayed && !introDismissed;
  const copy = t.home;

  useEffect(() => {
    if (!showIntro || !isMobileViewport) {
      return;
    }
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [showIntro, isMobileViewport]);

  function closeIntro() {
    try {
      sessionStorage.setItem("mengistuIntroPlayed", "true");
    } catch {
      // Ignore storage errors in restricted iframe or private browsing modes
    }
    setIntroDismissed(true);
  }

  return (
    <main
      data-explicit-theme="true"
      className="relative min-h-dvh overflow-x-clip bg-black text-white"
    >
      {showIntro && (
        <div
          className={
            isMobileViewport
              ? "fixed inset-0 z-[9999] m-0 flex h-[100dvh] min-h-[100svh] w-screen max-h-none max-w-none touch-none items-center justify-center overflow-hidden overscroll-none rounded-none bg-[#1f0d09] p-0"
              : "fixed inset-0 z-[9999] flex items-center justify-center bg-black"
          }
          style={
            isMobileViewport
              ? {
                  background:
                    "linear-gradient(180deg, #1f0d09 0%, #200d09 50%, #210e0a 100%)",
                }
              : undefined
          }
          role="dialog"
          aria-modal="true"
          aria-label="Intro video"
        >
          <video
            key={
              isMobileViewport
                ? "/videos/mange-intro-mobile.mp4"
                : "/videos/mange-intro.mp4"
            }
            src={
              isMobileViewport
                ? "/videos/mange-intro-mobile.mp4"
                : "/videos/mange-intro.mp4"
            }
            autoPlay
            muted
            playsInline
            preload="metadata"
            onEnded={closeIntro}
            onError={closeIntro}
            className={
              isMobileViewport
                ? "m-0 block h-[100dvh] min-h-[100svh] w-full max-h-none max-w-none rounded-none object-contain object-center p-0"
                : "h-full w-full object-contain lg:object-cover"
            }
          />

          {isMobileViewport && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, #1f0d09 0%, rgba(31,13,9,0.92) 9%, rgba(31,13,9,0) 20%, rgba(33,14,10,0) 80%, rgba(33,14,10,0.92) 91%, #210e0a 100%)",
              }}
            />
          )}

          <button
            type="button"
            onClick={closeIntro}
            className="absolute bottom-6 right-6 z-10 min-h-[44px] rounded-full border border-white/25 bg-black/70 px-5 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20 sm:bottom-8 sm:right-8 sm:px-6 sm:text-sm"
          >
            {copy.skipIntro}
          </button>
        </div>
      )}

      <section className="relative flex min-h-dvh flex-col overflow-hidden">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 16% 14%, rgba(226,34,39,0.28) 0%, transparent 46%), radial-gradient(circle at 86% 82%, rgba(199,8,12,0.24) 0%, transparent 52%), radial-gradient(circle at 82% 22%, rgba(85,96,110,0.16) 0%, transparent 48%), linear-gradient(135deg, #222831 0%, #440101 50%, #050505 100%)",
          }}
        />

        <div aria-hidden="true" className="absolute inset-0 opacity-[0.18]">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "70px 70px",
              animation: "homeGridMove 18s linear infinite",
            }}
          />
        </div>

        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <div className="home-orb-one absolute left-[-12%] top-[15%] h-[360px] w-[360px] rounded-full bg-red-600/20 blur-3xl sm:h-[460px] sm:w-[460px]" />
          <div className="home-orb-two absolute right-[-10%] top-[8%] h-[380px] w-[380px] rounded-full bg-red-900/30 blur-3xl sm:h-[480px] sm:w-[480px]" />
          <div className="home-orb-three absolute bottom-[-20%] left-[35%] h-[360px] w-[360px] rounded-full bg-[#55606E]/15 blur-3xl sm:h-[460px] sm:w-[460px]" />
        </div>

        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          <div className="absolute bottom-0 right-0 h-[42%] w-[56%] sm:inset-y-0 sm:h-auto sm:w-[66%] md:w-[58%]">
            <div
              className="home-image-drift absolute inset-0"
              style={{
                maskImage:
                  "linear-gradient(to left, rgba(0,0,0,1), rgba(0,0,0,0.82), rgba(0,0,0,0.45), transparent)",
                WebkitMaskImage:
                  "linear-gradient(to left, rgba(0,0,0,1), rgba(0,0,0,0.82), rgba(0,0,0,0.45), transparent)",
              }}
            >
              <Image
                src="/images/mengistu.png"
                alt=""
                fill
                priority
                sizes="(max-width: 640px) 56vw, (max-width: 768px) 66vw, 58vw"
                className="scale-90 object-contain object-right-bottom opacity-[0.16] blur-[1px] sm:scale-105 sm:object-cover sm:object-center sm:opacity-30 lg:opacity-35"
              />
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/45 sm:bg-black/42 md:bg-black/40"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
        >
          <div className="home-scan-line absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r from-transparent via-red-500/35 to-transparent" />
        </div>

        <header className="relative z-30 mx-auto flex w-full max-w-7xl items-center justify-end gap-2 px-4 pt-3 sm:px-8 sm:pt-5 lg:px-12">
          <ThemeToggleButton />
          <NotificationBell pill />
          <LanguageSwitcher id="home-language-select" pill />
        </header>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-3 sm:px-8 sm:py-6 md:justify-start lg:px-12 lg:py-8">
          <div
            className="animate-page-in relative w-full max-w-[min(92vw,760px)] overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.075] p-4 shadow-[0_30px_100px_rgba(0,0,0,0.60)] backdrop-blur-2xl sm:rounded-[2.5rem] sm:p-6 md:rounded-[3rem] lg:p-8"
            style={{ padding: "clamp(1rem, 3vw, 2rem)" }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[-90px] top-[-90px] h-56 w-56 rounded-full bg-white/[0.04]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-80px] left-[-80px] h-48 w-48 rounded-full bg-red-500/[0.08]"
            />

            <div className="relative text-center md:text-left">
              <div className="home-logo-pulse relative mx-auto mb-2.5 h-[74px] w-[190px] max-w-full sm:mb-4 sm:h-[84px] sm:w-[210px] md:mx-0 lg:h-[96px] lg:w-[244px]">
                <Image
                  src="/images/mengistu-logo-big.png"
                  alt="Mengistu Dealer Platform logo"
                  fill
                  priority
                  sizes="(max-width: 640px) 190px, (max-width: 1024px) 210px, 244px"
                  className="object-contain object-center drop-shadow-[0_0_40px_rgba(226,34,39,0.85)] md:object-left"
                />
              </div>

              <div className="flex flex-col items-center gap-1 md:items-start">
                <p className="font-heading text-[clamp(1.45rem,2.8vw,2.35rem)] font-extrabold leading-none tracking-tight text-white">
                  {copy.name}
                </p>
                <p className="text-xs font-semibold text-gray-200 sm:text-sm">
                  {copy.subtitle}
                </p>
              </div>

              <h1 className="font-heading mx-auto mt-2.5 max-w-3xl text-balance text-[clamp(1.5rem,3.6vw,2.85rem)] font-black leading-[1.12] tracking-tight text-white sm:mt-4 md:mx-0">
                {copy.headline}
              </h1>

              <p className="mx-auto mt-2.5 max-w-2xl text-xs leading-5 text-gray-200 sm:mt-4 sm:text-base sm:leading-7 md:mx-0">
                {copy.paragraph}
              </p>

              <nav
                aria-label="Primary actions"
                className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-3 lg:grid-cols-4"
              >
                <Link
                  href="/how-it-works"
                  className="motion-button font-heading flex min-h-[44px] items-center justify-center rounded-full border border-red-400/50 bg-red-600/20 px-3 py-2.5 text-center text-xs font-bold tracking-wide text-white backdrop-blur-md transition hover:bg-red-600/30 sm:px-4 sm:py-3 sm:text-sm"
                >
                  {copy.howItWorks}
                </Link>

                <Link
                  href="/explore"
                  className="motion-button font-heading flex min-h-[44px] items-center justify-center rounded-full px-3 py-2.5 text-center text-xs font-bold tracking-wide text-white shadow-[0_8px_28px_rgba(226,34,39,0.38)] transition hover:brightness-110 sm:px-4 sm:py-3 sm:text-sm"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {copy.explore}
                </Link>

                <Link
                  href="/about"
                  className="motion-button font-heading flex min-h-[44px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-3 py-2.5 text-center text-xs font-bold tracking-wide text-white backdrop-blur-md transition hover:bg-white/20 sm:px-4 sm:py-3 sm:text-sm"
                >
                  {copy.aboutMe}
                </Link>

                <Link
                  href={isSignedIn ? accountHref : "/login"}
                  className="motion-button font-heading flex min-h-[44px] items-center justify-center rounded-full border border-white/25 bg-white/10 px-3 py-2.5 text-center text-xs font-bold tracking-wide text-white backdrop-blur-md transition hover:bg-white/20 sm:px-4 sm:py-3 sm:text-sm"
                >
                  {isSignedIn ? accountLabel : copy.signInUp}
                </Link>
              </nav>

              <div className="mt-3 flex justify-center md:justify-start empty:hidden">
                <InstallAppButton variant="hero" />
              </div>

              <div className="mt-3.5 flex flex-col items-center justify-between gap-1.5 border-t border-white/10 pt-3 text-center text-xs text-gray-200 sm:mt-5 sm:gap-2 sm:pt-3.5 sm:text-sm md:flex-row md:text-left">
                <p>{copy.note}</p>
                <Link
                  href="/about/contact"
                  className="font-semibold text-red-300 underline decoration-red-400/70 underline-offset-4 transition hover:text-white"
                >
                  {copy.contactLink} →
                </Link>
              </div>
            </div>
          </div>
        </div>

        <style jsx global>{`
          @keyframes homeGridMove {
            0% {
              transform: translate(0, 0);
            }
            100% {
              transform: translate(70px, 70px);
            }
          }

          @keyframes homeOrbOne {
            0%,
            100% {
              transform: translate(0, 0) scale(1);
            }
            50% {
              transform: translate(40px, -20px) scale(1.06);
            }
          }

          @keyframes homeOrbTwo {
            0%,
            100% {
              transform: translate(0, 0) scale(1);
            }
            50% {
              transform: translate(-35px, 25px) scale(1.05);
            }
          }

          @keyframes homeOrbThree {
            0%,
            100% {
              transform: translate(0, 0) scale(1);
            }
            50% {
              transform: translate(20px, -35px) scale(1.08);
            }
          }

          @keyframes homeImageDrift {
            0%,
            100% {
              transform: scale(1.05) translateX(0);
            }
            50% {
              transform: scale(1.08) translateX(-10px);
            }
          }

          @keyframes homeScanLine {
            0% {
              transform: translateY(-10vh);
              opacity: 0;
            }
            20% {
              opacity: 1;
            }
            80% {
              opacity: 1;
            }
            100% {
              transform: translateY(110vh);
              opacity: 0;
            }
          }

          @keyframes homeLogoPulse {
            0%,
            100% {
              transform: scale(1);
            }
            50% {
              transform: scale(1.02);
            }
          }

          .home-orb-one {
            animation: homeOrbOne 10s ease-in-out infinite;
          }

          .home-orb-two {
            animation: homeOrbTwo 12s ease-in-out infinite;
          }

          .home-orb-three {
            animation: homeOrbThree 14s ease-in-out infinite;
          }

          .home-image-drift {
            animation: homeImageDrift 9s ease-in-out infinite;
          }

          .home-scan-line {
            animation: homeScanLine 7s ease-in-out infinite;
          }

          .home-logo-pulse {
            animation: homeLogoPulse 4s ease-in-out infinite;
          }
        `}</style>
      </section>
    </main>
  );
}