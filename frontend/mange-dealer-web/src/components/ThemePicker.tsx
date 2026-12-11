"use client";

import type { MouseEvent as ReactMouseEvent } from "react";
import { useExtraTranslations } from "../lib/i18nExtra";
import { THEMES, type ThemeId, useTheme } from "../lib/theme";

type ThemePickerProps = {
  compact?: boolean;
  testId?: string;
  onSelect?: (themeId: ThemeId) => void;
};

export default function ThemePicker({
  compact = false,
  testId = "theme-picker",
  onSelect,
}: ThemePickerProps) {
  const [activeTheme, setTheme] = useTheme();
  const { extra } = useExtraTranslations();
  const copy = extra.themePicker;

  function handleSelect(
    nextId: ThemeId,
    event: ReactMouseEvent<HTMLButtonElement>,
  ) {
    event.stopPropagation();
    setTheme(nextId);
    onSelect?.(nextId);
  }

  return (
    <div
      data-testid={testId}
      className={compact ? "space-y-1.5" : "space-y-2.5"}
    >
      <div className="flex items-center justify-between gap-2 px-1">
        <p
          className="text-[11px] font-black uppercase tracking-[0.2em]"
          style={{ color: "var(--theme-accent)" }}
        >
          {copy.heading}
        </p>
        {!compact && (
          <p
            className="text-xs font-medium"
            style={{ color: "var(--theme-text-muted)" }}
          >
            {copy.subtitle}
          </p>
        )}
      </div>

      <div className={compact ? "grid gap-1" : "grid gap-2 sm:grid-cols-2"}>
        {THEMES.map((item) => {
          const isActive = item.id === activeTheme;

          return (
            <button
              key={item.id}
              type="button"
              data-testid={`theme-option-${item.id}`}
              aria-pressed={isActive}
              onClick={(event) => handleSelect(item.id, event)}
              className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left transition"
              style={{
                backgroundColor: isActive
                  ? "var(--theme-accent-soft-strong)"
                  : "var(--theme-card-bg)",
                border: isActive
                  ? "1px solid var(--theme-accent)"
                  : "1px solid var(--theme-border-subtle)",
                color: "var(--theme-text-primary)",
              }}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="flex shrink-0 items-center -space-x-1"
                >
                  {item.swatches.slice(0, 5).map((hex, idx) => (
                    <span
                      key={`${item.id}-${hex}-${idx}`}
                      className="h-3.5 w-3.5 rounded-full border border-black/25 ring-1 ring-white/25"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </span>

                <span className="truncate text-xs font-bold leading-tight">
                  {item.name}
                </span>
              </span>

              <span className="flex shrink-0 items-center gap-1.5">
                {(item.isDefault || item.isLight) && (
                  <span
                    className="text-[10px] font-semibold uppercase tracking-wider"
                    style={{ color: "var(--theme-text-muted)" }}
                  >
                    {item.isDefault ? copy.defaultTag : copy.lightTag}
                  </span>
                )}
                {isActive && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4 shrink-0"
                    style={{ color: "var(--theme-accent)" }}
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
