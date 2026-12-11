"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { isApiConfigured, updatePreferredLanguageApi } from "../lib/api";
import {
  SUPPORTED_LANGUAGES,
  useTranslations,
  type Language,
} from "../lib/i18n";
import ThemePicker from "./ThemePicker";

type LanguageSwitcherProps = {
  id?: string;
  compact?: boolean;
  pill?: boolean;
  align?: "left" | "right";
};

const SHORT_LABELS: Record<Language, string> = {
  English: "EN",
  "Afaan Oromo": "OM",
  አማርኛ: "አማ",
};

export default function LanguageSwitcher({
  id,
  compact = false,
  pill = false,
  align = "right",
}: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useTranslations();
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingFocusIndexRef = useRef<number | null>(null);

  const closeMenu = useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const handleTriggerClick = useCallback(
    (event: ReactMouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      setOpen((prev) => !prev);
    },
    [],
  );

  const handleTriggerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!open) {
          pendingFocusIndexRef.current = 0;
          setOpen(true);
        } else {
          optionRefs.current[0]?.focus();
        }
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        const lastIdx = SUPPORTED_LANGUAGES.length - 1;
        if (!open) {
          pendingFocusIndexRef.current = lastIdx;
          setOpen(true);
        } else {
          optionRefs.current[lastIdx]?.focus();
        }
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        closeMenu(true);
      }
    },
    [open, closeMenu],
  );

  useEffect(() => {
    if (!open) return;

    if (pendingFocusIndexRef.current !== null) {
      const idx = pendingFocusIndexRef.current;
      pendingFocusIndexRef.current = null;
      optionRefs.current[idx]?.focus();
    }

    const handleOutsidePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (wrapperRef.current && target && !wrapperRef.current.contains(target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      }
    };

    document.addEventListener("mousedown", handleOutsidePointerDown);
    document.addEventListener("touchstart", handleOutsidePointerDown, {
      passive: true,
    });
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handleOutsidePointerDown);
      document.removeEventListener("touchstart", handleOutsidePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closeMenu]);

  function handleSelect(
    next: Language,
    event: ReactMouseEvent<HTMLButtonElement>,
  ) {
    event.stopPropagation();
    setLanguage(next);
    closeMenu(true);
    if (isApiConfigured()) {
      updatePreferredLanguageApi(next).catch(() => {
        // Ignore when guest or offline
      });
    }
  }

  function handleOptionKeyDown(
    index: number,
    event: ReactKeyboardEvent<HTMLButtonElement>,
  ) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIdx = (index + 1) % SUPPORTED_LANGUAGES.length;
      optionRefs.current[nextIdx]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prevIdx =
        (index - 1 + SUPPORTED_LANGUAGES.length) % SUPPORTED_LANGUAGES.length;
      optionRefs.current[prevIdx]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      optionRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      optionRefs.current[SUPPORTED_LANGUAGES.length - 1]?.focus();
    } else if (event.key === "Tab") {
      closeMenu(false);
    }
  }

  return (
    <div ref={wrapperRef} className="relative inline-block text-left">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={t.nav.languageLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        className={`inline-flex cursor-pointer items-center justify-center gap-1.5 border border-white/20 bg-white/10 font-semibold text-white backdrop-blur transition hover:border-red-400/60 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 ${
          pill ? "rounded-full" : "rounded-xl"
        } ${
          compact
            ? "min-h-[40px] px-2.5 py-1.5 text-xs"
            : "min-h-[40px] px-3.5 py-2 text-xs sm:px-4 sm:text-sm"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-3.5 w-3.5 shrink-0 text-red-400"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
        <span className="whitespace-nowrap">
          {compact ? SHORT_LABELS[language] : language}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          className={`h-3.5 w-3.5 shrink-0 text-gray-300 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t.nav.languageLabel}
          onClick={(event) => event.stopPropagation()}
          className={`absolute top-full z-[90] mt-2 max-h-[min(78dvh,560px)] w-[min(calc(100vw-1.5rem),268px)] overflow-y-auto rounded-2xl border border-white/20 bg-[#121318] p-2 shadow-[0_20px_60px_rgba(0,0,0,0.85)] ${
            align === "left" ? "left-0" : "right-0"
          }`}
        >
          <div className="space-y-0.5">
            {SUPPORTED_LANGUAGES.map((lang, idx) => {
              const active = lang === language;
              return (
                <button
                  key={lang}
                  ref={(el) => {
                    optionRefs.current[idx] = el;
                  }}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={(event) => handleSelect(lang, event)}
                  onKeyDown={(event) => handleOptionKeyDown(idx, event)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-left text-xs font-bold transition sm:text-sm ${
                    active
                      ? "bg-[#E22227]/25 text-white"
                      : "text-gray-200 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span>{lang}</span>
                  {active && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-[#E22227]"
                      style={{ backgroundColor: "var(--theme-accent)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div
            className="mt-2 border-t pt-2"
            style={{ borderColor: "var(--theme-border-subtle)" }}
          >
            <ThemePicker compact />
          </div>
        </div>
      )}
    </div>
  );
}
