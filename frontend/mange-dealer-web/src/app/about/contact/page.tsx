"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AboutVideoBackground from "../../../components/AboutVideoBackground";
import LocationMap from "../../../components/LocationMap";
import PublicNavbar from "../../../components/PublicNavbar";
import {
  getPublicContactSettings,
  isApiConfigured,
  isOfflineError,
  type ApiContactSettings,
} from "../../../lib/api";
import { getFriendlyErrorMessage } from "../../../lib/friendlyError";
import { useTranslations } from "../../../lib/i18n";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

const FALLBACK_CONTACT_SETTINGS: ApiContactSettings = {
  phone: "+251 9XX XXX XXX",
  whatsapp: "+251 9XX XXX XXX",
  email: "mengistu@example.com",
  office_location: "Addis Ababa, Ethiopia",
  working_hours: "Mon – Sat, 8:30 AM – 6:00 PM EAT",
  short_note:
    "Exact office or viewing meeting location is confirmed directly after reviewing your request.",
};

type ContactLoadState =
  | {
      status: "loading";
      settings: ApiContactSettings;
      rawError: unknown;
      isFallback: boolean;
    }
  | {
      status: "live";
      settings: ApiContactSettings;
      rawError: null;
      isFallback: false;
    }
  | {
      status: "fallback";
      settings: ApiContactSettings;
      rawError: unknown;
      isFallback: true;
    };

function getInitialContactState(): ContactLoadState {
  if (!isApiConfigured()) {
    return {
      status: "fallback",
      settings: FALLBACK_CONTACT_SETTINGS,
      rawError: null,
      isFallback: true,
    };
  }

  return {
    status: "loading",
    settings: {},
    rawError: null,
    isFallback: false,
  };
}

function buildSafeHref(kind: string, rawValue: string): string | null {
  const value = rawValue.trim();
  if (!value || /^\s*(javascript|data|vbscript):/i.test(value)) {
    return null;
  }

  if (kind === "phone") {
    const cleaned = value.replace(/[^+\d]/g, "");
    return cleaned.length >= 6 ? `tel:${cleaned}` : null;
  }

  if (kind === "whatsapp") {
    if (/^https?:\/\//i.test(value)) return value;
    const digits = value.replace(/\D/g, "");
    return digits.length >= 6 ? `https://wa.me/${digits}` : null;
  }

  if (kind === "email") {
    return `mailto:${value}`;
  }

  if (kind === "telegram") {
    if (/^https?:\/\//i.test(value)) return value;
    const handle = value.replace(/^@/, "");
    return handle ? `https://t.me/${encodeURIComponent(handle)}` : null;
  }

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  return null;
}

export default function AboutContactPage() {
  const { language, t } = useTranslations();
  const copy = t.aboutContact;

  const [loadState, setLoadState] = useState<ContactLoadState>(
    getInitialContactState,
  );
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!isApiConfigured()) {
      return;
    }

    const controller = new AbortController();

    getPublicContactSettings(controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;

        setLoadState({
          status: "live",
          settings: response.data ?? {},
          rawError: null,
          isFallback: false,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;

        setLoadState({
          status: "fallback",
          settings: FALLBACK_CONTACT_SETTINGS,
          rawError: err,
          isFallback: true,
        });
      });

    return () => {
      controller.abort();
    };
  }, [retryCount]);

  function handleRetry() {
    if (!isApiConfigured()) return;
    setLoadState({
      status: "loading",
      settings: {},
      rawError: null,
      isFallback: false,
    });
    setRetryCount((prev) => prev + 1);
  }

  const s = loadState.settings;

  const directChannels = [
    s.phone
      ? {
          key: "phone",
          label: copy.channelLabels.phone,
          value: s.phone,
          href: buildSafeHref("phone", s.phone),
          description: copy.channelDescriptions.phone,
        }
      : null,
    s.whatsapp
      ? {
          key: "whatsapp",
          label: copy.channelLabels.whatsapp,
          value: s.whatsapp,
          href: buildSafeHref("whatsapp", s.whatsapp),
          description: copy.channelDescriptions.whatsapp,
        }
      : null,
    s.email
      ? {
          key: "email",
          label: copy.channelLabels.email,
          value: s.email,
          href: buildSafeHref("email", s.email),
          description: copy.channelDescriptions.email,
        }
      : null,
    s.telegram
      ? {
          key: "telegram",
          label: copy.channelLabels.telegram,
          value: s.telegram,
          href: buildSafeHref("telegram", s.telegram),
          description: copy.channelDescriptions.telegram,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const socialChannels = [
    s.facebook ? { name: "Facebook", value: s.facebook } : null,
    s.instagram ? { name: "Instagram", value: s.instagram } : null,
    s.tiktok ? { name: "TikTok", value: s.tiktok } : null,
    s.youtube ? { name: "YouTube", value: s.youtube } : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  const hasOfficeInfo = Boolean(
    s.office_location || s.working_hours || s.short_note,
  );
  const hasAnyPublishedField =
    directChannels.length > 0 || socialChannels.length > 0 || hasOfficeInfo;

  return (
    <main
      data-explicit-theme="true"
      className="min-h-screen overflow-x-clip bg-[#08080a] text-white"
    >
      <PublicNavbar />

      <section className="relative overflow-hidden px-4 py-10 sm:px-6 md:px-10 md:py-14">
        <AboutVideoBackground />

        <div className="relative z-10 mx-auto max-w-7xl">
          <Link
            href="/about"
            className="mb-8 inline-flex min-h-[44px] items-center rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            ← {copy.backToAbout}
          </Link>

          <div className="mb-10 grid gap-4 md:grid-cols-[0.85fr_1fr] md:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.22em] text-red-400 sm:text-sm">
                {copy.eyebrow}
              </p>

              <h1 className="font-heading mt-3 text-balance text-[clamp(2rem,4.5vw,3.5rem)] font-black leading-[1.1] tracking-tight text-white">
                {copy.heading}
              </h1>
            </div>

            <p className="text-sm leading-7 text-gray-200 sm:text-base">
              {copy.intro}
            </p>
          </div>

          {loadState.isFallback && (
            <div
              role="status"
              className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-400/35 bg-amber-950/50 px-5 py-4 text-sm text-amber-100 sm:flex-row sm:items-center sm:justify-between"
            >
              <p>
                {loadState.rawError
                  ? isOfflineError(loadState.rawError)
                    ? getFriendlyErrorMessage(
                        loadState.rawError,
                        language,
                        "loadContact",
                      )
                    : `${copy.fallbackWithErrorPrefix}.`
                  : copy.fallbackNoApi}
              </p>

              {isApiConfigured() && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="min-h-[40px] shrink-0 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white transition hover:bg-white/20"
                >
                  {copy.retryButton}
                </button>
              )}
            </div>
          )}

          {loadState.status === "loading" ? (
            <div
              aria-busy="true"
              aria-label={copy.loadingLabel}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            >
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="h-44 animate-pulse rounded-3xl border border-white/10 bg-white/[0.06]"
                />
              ))}
            </div>
          ) : !hasAnyPublishedField ? (
            <div className="rounded-3xl border border-white/15 bg-black/50 p-8 text-center backdrop-blur-xl">
              <h2 className="font-heading text-2xl font-black text-white">
                {copy.emptyHeading}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-200 sm:text-base">
                {copy.emptyBody}
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {directChannels.length > 0 && (
                <div>
                  <h2 className="font-heading mb-4 text-xl font-black text-white sm:text-2xl">
                    {copy.directChannelsHeading}
                  </h2>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {directChannels.map((channel) => {
                      const cardClasses =
                        "flex flex-col justify-between rounded-2xl border border-white/15 bg-black/50 p-5 backdrop-blur-xl transition hover:border-red-400/50 hover:bg-white/[0.08]";

                      const inner = (
                        <>
                          <div>
                            <p className="text-xs font-bold tracking-wider text-red-400">
                              {channel.label}
                            </p>
                            <p className="mt-2 break-words text-lg font-black text-white">
                              {channel.value}
                            </p>
                            <p className="mt-2 text-xs leading-5 text-gray-200 sm:text-sm">
                              {channel.description}
                            </p>
                          </div>
                          {channel.href && (
                            <p className="mt-4 text-xs font-bold text-red-300">
                              {t.common.open} →
                            </p>
                          )}
                        </>
                      );

                      if (channel.href) {
                        const isExternal = channel.href.startsWith("http");
                        return (
                          <a
                            key={channel.key}
                            href={channel.href}
                            target={isExternal ? "_blank" : undefined}
                            rel={isExternal ? "noopener noreferrer" : undefined}
                            className={cardClasses}
                          >
                            {inner}
                          </a>
                        );
                      }

                      return (
                        <div key={channel.key} className={cardClasses}>
                          {inner}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {socialChannels.length > 0 && (
                <div className="rounded-3xl border border-red-400/25 bg-red-950/35 p-6 backdrop-blur-xl">
                  <h2 className="font-heading text-xl font-black text-white sm:text-2xl">
                    {copy.socialHeading}
                  </h2>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {socialChannels.map((social) => {
                      const href = buildSafeHref("social", social.value);
                      if (href) {
                        return (
                          <a
                            key={social.name}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm transition hover:bg-white/10"
                          >
                            <span className="font-bold text-white">
                              {social.name}
                            </span>
                            <span className="truncate text-xs text-gray-200">
                              {social.value}
                            </span>
                          </a>
                        );
                      }

                      return (
                        <div
                          key={social.name}
                          className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-white/15 bg-black/40 px-4 py-3 text-sm"
                        >
                          <span className="font-bold text-white">
                            {social.name}
                          </span>
                          <span className="truncate text-xs text-gray-200">
                            {social.value}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {hasOfficeInfo && (
                <div className="rounded-3xl border border-white/15 bg-black/50 p-6 backdrop-blur-xl">
                  <h2 className="font-heading text-xl font-black text-white sm:text-2xl">
                    {copy.officeHeading}
                  </h2>

                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    {s.office_location && (
                      <div>
                        <p className="text-xs font-bold tracking-wider text-red-400">
                          {copy.officeLocationLabel}
                        </p>
                        <p className="mt-1.5 text-lg font-bold text-white">
                          {s.office_location}
                        </p>
                      </div>
                    )}

                    {s.working_hours && (
                      <div>
                        <p className="text-xs font-bold tracking-wider text-red-400">
                          {copy.hoursLabel}
                        </p>
                        <p className="mt-1.5 text-lg font-bold text-white">
                          {s.working_hours}
                        </p>
                      </div>
                    )}
                  </div>

                  {s.short_note && (
                    <p className="mt-4 text-sm leading-6 text-gray-200">
                      {s.short_note}
                    </p>
                  )}
                </div>
              )}

              {s.office_location && (
                <LocationMap
                  heading={t.common.officeMapHeading}
                  title="Mengistu Personal Dealer Office"
                  address={s.office_location}
                />
              )}
            </div>
          )}

          <div className="mt-8 text-center">
            <Link
              href="/login?mode=signup"
              className="inline-flex min-h-[48px] items-center justify-center rounded-full px-8 py-3 text-sm font-bold text-white shadow-[0_8px_28px_rgba(226,34,39,0.32)] transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {copy.ctaButton}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}