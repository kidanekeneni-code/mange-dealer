"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

const navLinks = [
  {
    label: "Dashboard",
    href: "/admin",
  },
  {
    label: "Listings",
    href: "/admin/listings",
  },
  {
    label: "Requests",
    href: "/admin/requests",
  },
  {
    label: "Contact Info",
    href: "/admin/contact",
  },
  {
    label: "Schedule",
    href: "/admin/schedule",
  },
];

export default function AdminNavbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") {
      return pathname === "/admin";
    }

    return pathname.startsWith(href);
  }

  function logoutAdminPreview() {
    sessionStorage.removeItem("mengistuAdminLoggedIn");
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-red-400/20 bg-black/45 px-5 py-4 text-white backdrop-blur-2xl sm:px-8 md:px-10">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="relative flex h-14 w-20 items-center justify-center overflow-visible rounded-2xl border border-red-400/20 bg-red-500/[0.06] shadow-[0_0_35px_rgba(226,34,39,0.35)] backdrop-blur-xl sm:h-16 sm:w-24">
            <Image
              src="/images/mengistu-logo-big.png"
              alt="Mengistu logo"
              fill
              priority
              className="object-contain p-1 drop-shadow-[0_0_22px_rgba(226,34,39,0.95)]"
            />
          </div>

          <div className="hidden sm:block">
            <p className="font-heading text-lg font-black leading-none">
              Admin Panel
            </p>
            <p className="mt-1 text-xs text-red-200/80">Mengistu Control</p>
          </div>
        </Link>

        <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 p-2 xl:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-5 py-3 text-sm font-bold transition ${
                  active
                    ? "bg-red-500/25 text-white"
                    : "text-gray-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-3 xl:flex">
          <Link
            href="/"
            className="rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
          >
            Public Site
          </Link>

          <button
            type="button"
            onClick={logoutAdminPreview}
            className="rounded-full px-6 py-3 text-sm font-black text-white shadow-[0_0_30px_rgba(226,34,39,0.35)] transition hover:scale-105"
            style={{
              background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
            }}
          >
            Logout
          </button>
        </div>

        <button
          onClick={() => setMenuOpen((value) => !value)}
          className="rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-black text-white backdrop-blur-xl transition hover:bg-white/20 xl:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </nav>

      {menuOpen && (
        <div className="mx-auto mt-4 max-w-7xl rounded-[2rem] border border-white/10 bg-white/[0.06] p-4 shadow-[0_20px_70px_rgba(0,0,0,0.45)] backdrop-blur-2xl xl:hidden">
          <div className="grid gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-2xl px-5 py-4 text-sm font-bold transition ${
                    active
                      ? "bg-red-500/25 text-white"
                      : "bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-2xl bg-white/5 px-5 py-4 text-sm font-bold text-gray-300 hover:bg-white/10 hover:text-white"
            >
              Public Site
            </Link>

            <button
              type="button"
              onClick={logoutAdminPreview}
              className="mt-2 rounded-2xl px-5 py-4 text-center text-sm font-black text-white"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}