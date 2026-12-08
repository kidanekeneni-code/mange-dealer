"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuthSession } from "../lib/auth";
import { useTranslations } from "../lib/i18n";
import InstallAppButton from "./InstallAppButton";
import LanguageSwitcher from "./LanguageSwitcher";
import NotificationBell from "./NotificationBell";
import ThemeToggleButton from "./ThemeToggleButton";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

export default function PublicNavbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { t } = useTranslations();
  const session = useAuthSession();
  const isSignedIn =
    session.status === "authenticated" && Boolean(session.user);
  const accountHref =
    session.user?.role === "admin" ? "/admin" : "/dashboard";
  const accountLabel =
    session.user?.role === "admin" ? t.adminNav.adminPanel : t.nav.dashboard;

  const navLinks = [
    { label: t.nav.home, href: "/" },
    { label: t.nav.howItWorks, href: "/how-it-works" },
    { label: t.nav.explore, href: "/explore" },
    { label: t.nav.about, href: "/about" },
    { label: t.nav.contact, href: "/about/contact" },
  ];

  function isActive(href: string) {
    if (href === "/") {
      return pathname === "/";
    }
    if (href === "/about") {
      return (
        pathname === "/about" ||
        pathname.startsWith("/about/profile") ||
        pathname.startsWith("/about/services")
      );
    }
    return pathname.startsWith(href);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/15 bg-[#08080a]/90 px-4 py-3 text-white backdrop-blur-2xl sm:px-6 lg:px-10">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-3"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl py-0.5"
        >
          <div className="relative flex h-10 w-16 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.04] sm:h-11 sm:w-20">
            <Image
              src="/images/mengistu-logo-big.png"
              alt="Mengistu Dealer Platform logo"
              fill
              priority
              sizes="80px"
              className="object-contain p-1 drop-shadow-[0_0_14px_rgba(226,34,39,0.75)]"
            />
          </div>

          <span className="font-heading text-base font-black tracking-tight text-white sm:text-lg">
            Mengistu
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap shrink-0 rounded-full px-3.5 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-red-600/25 text-white underline decoration-red-400 underline-offset-8"
                    : "text-gray-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 lg:gap-2">
          <NotificationBell pill />

          <div className="hidden shrink-0 items-center gap-2 lg:flex">
            <ThemeToggleButton />
            <LanguageSwitcher id="nav-language-select" pill />
            <InstallAppButton variant="navbar" />

            <Link
              href={isSignedIn ? accountHref : "/login"}
              className="whitespace-nowrap shrink-0 rounded-full px-4 py-2.5 text-sm font-bold text-white shadow-[0_6px_20px_rgba(226,34,39,0.28)] transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {isSignedIn ? accountLabel : t.nav.signIn}
            </Link>
          </div>

          <div className="flex items-center gap-1.5 lg:hidden">
            <ThemeToggleButton compact />
            <LanguageSwitcher id="mobile-language-select" pill compact />

            <button
              type="button"
              aria-expanded={menuOpen}
              aria-controls="public-mobile-menu"
              onClick={() => setMenuOpen((value) => !value)}
              className="min-h-[40px] whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20 sm:px-3.5"
            >
              {menuOpen ? t.nav.close : t.nav.menu}
            </button>
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="public-mobile-menu"
          className="mx-auto mt-3 max-w-7xl rounded-2xl border border-white/15 bg-[#121318] p-3 shadow-[0_20px_60px_rgba(0,0,0,0.65)] lg:hidden"
        >
          <div className="grid gap-1.5">
            {navLinks.map((link) => {
              const active = isActive(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    active
                      ? "bg-red-600/25 text-white"
                      : "bg-white/5 text-gray-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="mt-1 empty:hidden">
              <InstallAppButton
                variant="mobileMenu"
                onAction={() => setMenuOpen(false)}
              />
            </div>

            <Link
              href={isSignedIn ? accountHref : "/login"}
              onClick={() => setMenuOpen(false)}
              className="mt-1.5 flex min-h-[44px] items-center justify-center rounded-xl px-4 py-2.5 text-center text-sm font-bold text-white"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {isSignedIn ? accountLabel : t.nav.signIn}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}