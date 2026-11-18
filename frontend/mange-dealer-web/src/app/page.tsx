"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const languages = ["English", "Afaan Oromo", "አማርኛ"] as const;

type Language = (typeof languages)[number];





const text = {
  English: {
    name: "Mengistu.",
    subtitle: "Personal Dealer Platform",
    headline: "Find the right deal through a trusted dealer.",
    paragraph:
      "Learn how the platform works, explore available listings, know Mengistu, or sign in when you are ready to contact, book, or request.",
    howItWorks: "How It Works",
    explore: "Explore",
    aboutMe: "About Mengistu",
    signInUp: "Sign In / Up",
    note: "Booking and requests are available after creating an account.",
  },
  "Afaan Oromo": {
    name: "Mengistu.",
    subtitle: "Waltajjii Daldalaa Dhuunfaa",
    headline: "Daldalaa amanamaa waliin waan barbaaddu argadhu.",
    paragraph:
      "Akka platformichi hojjetu beeki, listings ilaali, waa’ee Mengistu baradhu, ykn yeroo qophoofte seeni.",
    howItWorks: "Akkaataa itti hojjetu",
    explore: "Ilaali",
    aboutMe: "Waa’ee Mengistu",
    signInUp: "Seeni / Galmaa’i",
    note: "Book/request gochuuf account uumuu qabda.",
  },
  "አማርኛ": {
    name: "Mengistu.",
    subtitle: "የግል ዴለር ፕላትፎርም",
    headline: "በታማኝ ዴለር ትክክለኛውን ዕድል ያግኙ።",
    paragraph:
      "ፕላትፎርሙ እንዴት እንደሚሰራ ይወቁ፣ listings ይመልከቱ፣ ስለ Mengistu ይወቁ፣ ወይም ለመጠየቅ/book ለማድረግ ይግቡ።",
    howItWorks: "እንዴት ይሰራል",
    explore: "ይመልከቱ",
    aboutMe: "ስለ Mengistu",
    signInUp: "ይግቡ / ይመዝገቡ",
    note: "Booking/request ለመጠቀም account መፍጠር ያስፈልጋል።",
  },
};

export default function Home() {
  const [showIntro, setShowIntro] = useState(false);
  const [selectedLanguage, setSelectedLanguage] =
    useState<Language>("English");

  const t = text[selectedLanguage];

  useEffect(() => {
    const introPlayed = sessionStorage.getItem("mengistuIntroPlayed");

    if (!introPlayed) {
      setShowIntro(true);
    }
  }, []);

  function closeIntro() {
    sessionStorage.setItem("mengistuIntroPlayed", "true");
    setShowIntro(false);
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      {showIntro && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black">
          <video
            src="/videos/mange-intro.mp4"
            autoPlay
            muted
            playsInline
            onEnded={closeIntro}
            onError={closeIntro}
            className="h-full w-full object-contain lg:object-cover"
          />

          <button
            onClick={closeIntro}
            className="absolute bottom-6 right-6 rounded-full border border-white/20 bg-white/10 px-5 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20 sm:bottom-8 sm:right-8 sm:px-6 sm:text-sm"
          >
            Skip Intro
          </button>
        </div>
      )}

      <section className="relative min-h-screen overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 22% 48%, rgba(226,34,39,0.28), transparent 34%),
              radial-gradient(circle at 75% 80%, rgba(199,8,12,0.24), transparent 35%),
              radial-gradient(circle at 90% 18%, rgba(85,96,110,0.16), transparent 28%),
              linear-gradient(135deg, #222831 0%, #440101 50%, #050505 100%)
            `,
          }}
        />

        <div className="absolute inset-0 opacity-[0.18]">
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

        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute left-[-12%] top-[15%] h-[520px] w-[520px] rounded-full bg-red-600/20 blur-3xl home-orb-one" />
          <div className="absolute right-[-10%] top-[8%] h-[540px] w-[540px] rounded-full bg-red-900/30 blur-3xl home-orb-two" />
          <div className="absolute bottom-[-20%] left-[35%] h-[520px] w-[520px] rounded-full bg-[#55606E]/15 blur-3xl home-orb-three" />
        </div>

        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute inset-y-0 right-0 w-[72%] sm:w-[68%] md:w-[62%]">
            <div
              className="absolute inset-0 home-image-drift"
              style={{
                maskImage:
                  "linear-gradient(to left, rgba(0,0,0,1), rgba(0,0,0,0.82), rgba(0,0,0,0.45), transparent)",
                WebkitMaskImage:
                  "linear-gradient(to left, rgba(0,0,0,1), rgba(0,0,0,0.82), rgba(0,0,0,0.45), transparent)",
              }}
            >
              <Image
                src="/images/mengistu.png"
                alt="Mengistu background"
                fill
                priority
                className="scale-105 object-cover object-center opacity-25 blur-[1px] sm:opacity-30 md:opacity-35"
              />
            </div>
          </div>
        </div>

        <div className="absolute inset-0 bg-black/45 sm:bg-black/42 md:bg-black/40" />

        

        <div className="absolute left-0 top-0 hidden h-full w-16 items-center justify-center lg:flex">
          <p className="rotate-[-90deg] whitespace-nowrap text-xs font-black uppercase tracking-[0.6em] text-white/20">
            Trusted Dealer Platform
          </p>
        </div>

        <div className="absolute inset-0 pointer-events-none">
          <div className="home-scan-line absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r from-transparent via-red-400/40 to-transparent" />
        </div>

        <div className="absolute right-4 top-4 z-20 sm:right-8 sm:top-8">
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value as Language)}
            className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md outline-none sm:px-5 sm:py-3 sm:text-sm"
          >
            {languages.map((language) => (
              <option key={language} className="bg-[#222831] text-white">
                {language}
              </option>
            ))}
          </select>
        </div>

        <div className="relative z-10 flex min-h-screen items-center px-4 py-20 sm:px-8 md:px-12 lg:px-16 xl:px-20">
          <div className="relative ml-0 w-full max-w-[920px] overflow-visible rounded-[2rem] border border-white/10 bg-white/[0.075] p-5 shadow-[0_30px_100px_rgba(0,0,0,0.60)] backdrop-blur-2xl sm:rounded-[2.5rem] sm:p-8 md:rounded-[3rem] md:p-12 lg:p-14 animate-page-in">
            <div className="absolute right-[-120px] top-[-120px] h-72 w-72 rounded-full bg-white/[0.05]" />
            <div className="absolute left-[-100px] bottom-[-100px] h-64 w-64 rounded-full bg-red-500/[0.08]" />

            <div className="relative">
              <div className="relative mb-6 h-[170px] w-[390px] max-w-none sm:mb-8 sm:h-[230px] sm:w-[560px] md:mb-10 md:h-[300px] md:w-[700px] lg:h-[330px] lg:w-[760px] home-logo-pulse">
                <Image
                  src="/images/mengistu-logo-big.png"
                  alt="Mengistu logo"
                  fill
                  priority
                  className="object-contain object-left drop-shadow-[0_0_75px_rgba(226,34,39,1)]"
                />
              </div>

              <h1 className="font-heading text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                {t.name}
              </h1>

              <p className="mt-2 text-lg font-light text-gray-100 sm:mt-3 sm:text-xl md:text-2xl">
                {t.subtitle}
              </p>

              <h2 className="font-heading mt-7 max-w-4xl text-3xl font-black leading-[1.05] tracking-tight sm:mt-9 sm:text-5xl md:mt-10 md:text-6xl lg:text-7xl">
                {t.headline}
              </h2>

              <p className="mt-5 max-w-3xl text-base font-light leading-8 text-gray-200 sm:mt-7 sm:text-lg md:text-xl md:leading-9">
                {t.paragraph}
              </p>

              <div className="mt-8 grid gap-3 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
                <Link
                  href="/how-it-works"
                  className="motion-button font-heading flex items-center justify-center rounded-full border border-red-400/40 bg-red-500/10 px-6 py-4 text-xs font-bold uppercase tracking-wide text-white backdrop-blur-md transition hover:scale-105 hover:bg-red-500/20 sm:text-sm"
                >
                  {t.howItWorks}
                </Link>

                <Link
                  href="/explore"
                  className="motion-button font-heading flex items-center justify-center rounded-full px-6 py-4 text-xs font-bold uppercase tracking-wide text-white shadow-[0_0_38px_rgba(226,34,39,0.48)] transition hover:scale-105 sm:text-sm"
                  style={{
                    background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
                  }}
                >
                  {t.explore}
                </Link>

                <Link
                  href="/about"
                  className="motion-button font-heading flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-6 py-4 text-xs font-bold uppercase tracking-wide text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/15 sm:text-sm"
                >
                  {t.aboutMe}
                </Link>

                <Link
                  href="/login"
                  className="motion-button font-heading flex items-center justify-center rounded-full border border-white/25 bg-white/5 px-6 py-4 text-xs font-bold uppercase tracking-wide text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/15 sm:text-sm"
                >
                  {t.signInUp}
                </Link>
              </div>

              <p className="mt-6 text-xs font-light text-gray-300 sm:mt-7 sm:text-sm">
                {t.note}
              </p>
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
              transform: translate(60px, -30px) scale(1.1);
            }
          }

          @keyframes homeOrbTwo {
            0%,
            100% {
              transform: translate(0, 0) scale(1);
            }
            50% {
              transform: translate(-50px, 40px) scale(1.08);
            }
          }

          @keyframes homeOrbThree {
            0%,
            100% {
              transform: translate(0, 0) scale(1);
            }
            50% {
              transform: translate(30px, -50px) scale(1.12);
            }
          }

          @keyframes homeFloatCard {
            0%,
            100% {
              transform: translateY(0) rotate(0deg);
            }
            50% {
              transform: translateY(-18px) rotate(1.5deg);
            }
          }

          @keyframes homeFloatPill {
            0%,
            100% {
              transform: translateY(0) scale(1);
            }
            50% {
              transform: translateY(-14px) scale(1.04);
            }
          }

          @keyframes homeImageDrift {
            0%,
            100% {
              transform: scale(1.05) translateX(0);
            }
            50% {
              transform: scale(1.09) translateX(-14px);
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
              filter: drop-shadow(0 0 30px rgba(226, 34, 39, 0.65));
            }
            50% {
              transform: scale(1.025);
              filter: drop-shadow(0 0 55px rgba(226, 34, 39, 1));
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

          .home-float-card {
            animation: homeFloatCard 5.5s ease-in-out infinite;
          }

          .home-float-pill {
            animation: homeFloatPill 4.8s ease-in-out infinite;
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