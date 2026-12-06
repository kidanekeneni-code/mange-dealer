"use client";

import { useEffect, useState } from "react";
import { useExtraTranslations } from "../lib/i18nExtra";
import { usePWAInstall } from "../lib/pwaInstall";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
};

type InstallAppButtonProps = {
  variant?: "hero" | "navbar" | "mobileMenu";
  onAction?: () => void;
};

export default function InstallAppButton({
  variant = "hero",
  onAction,
}: InstallAppButtonProps) {
  const { isReady, isInstallable, isInstalled, platform, install } =
    usePWAInstall();
  const { extra } = useExtraTranslations();
  const copy = extra.pwa;
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setShowGuide(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showGuide]);

  // Wait for client hydration and hide whenever already installed / running in standalone mode
  if (!isReady || isInstalled) {
    return null;
  }

  async function handleClick() {
    if (isInstallable) {
      await install();
      onAction?.();
      return;
    }
    setShowGuide(true);
  }

  const guideContent =
    platform === "ios"
      ? {
          title: copy.iosModalTitle,
          subtitle: copy.iosModalSubtitle,
          steps: [copy.iosStep1, copy.iosStep2, copy.iosStep3],
        }
      : platform === "android"
        ? {
            title: copy.androidModalTitle,
            subtitle: copy.androidModalSubtitle,
            steps: [copy.androidStep1, copy.androidStep2, copy.androidStep3],
          }
        : {
            title: copy.desktopModalTitle,
            subtitle: copy.desktopModalSubtitle,
            steps: [copy.desktopStep1, copy.desktopStep2, copy.desktopStep3],
          };

  const buttonClassName =
    variant === "navbar"
      ? "inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-bold text-white shadow-[0_6px_18px_rgba(226,34,39,0.3)] transition hover:brightness-110 sm:text-sm"
      : variant === "mobileMenu"
        ? "flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-center text-sm font-bold text-white shadow-[0_6px_20px_rgba(226,34,39,0.28)] transition hover:brightness-110"
        : "motion-button font-heading inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 text-center text-xs font-bold tracking-wide text-white shadow-[0_8px_28px_rgba(226,34,39,0.38)] transition hover:brightness-110 sm:px-6 sm:py-3 sm:text-sm";

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={buttonClassName}
        style={{
          background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          className="h-4 w-4 shrink-0"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3"
          />
        </svg>
        <span>{copy.installApp}</span>
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-modal-title"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-red-400/35 bg-[#111216] p-6 text-left text-white shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <h2
                id="pwa-install-modal-title"
                className="font-heading text-lg font-black text-white"
              >
                {guideContent.title}
              </h2>
              <button
                type="button"
                aria-label={copy.close}
                onClick={() => setShowGuide(false)}
                className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-bold text-gray-300 transition hover:bg-white/15 hover:text-white"
              >
                ✕
              </button>
            </div>

            <p className="mt-2 text-xs leading-5 text-gray-300 sm:text-sm">
              {guideContent.subtitle}
            </p>

            <ol className="mt-4 space-y-2.5 text-xs text-gray-100 sm:text-sm">
              {guideContent.steps.map((step, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-black/40 p-3"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C7080C] text-[11px] font-black text-white">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={() => {
                setShowGuide(false);
                onAction?.();
              }}
              className="mt-5 w-full cursor-pointer rounded-xl px-4 py-2.5 text-center text-sm font-black text-white transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {copy.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
