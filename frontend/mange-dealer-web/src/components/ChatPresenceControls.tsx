"use client";

import { useEffect, useState } from "react";
import {
  getAdminMyPresenceApi,
  isApiConfigured,
  setAdminAppearOnlineApi,
} from "../lib/api";
import { useAuthSession } from "../lib/auth";
import {
  getDemoAdminAppearOnline,
  PRESENCE_CHANGE_EVENT,
  setDemoAdminAppearOnline,
} from "../lib/chatPresence";
import { useTranslations } from "../lib/i18n";
import { extraTranslations } from "../lib/i18nExtra";

export function OnlineStatusBadge({
  online,
  compact = false,
  className = "",
}: {
  online: boolean;
  compact?: boolean;
  className?: string;
}) {
  const { language } = useTranslations();
  const chatCopy = extraTranslations[language].chat;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${
        compact
          ? "px-2 py-0.5 text-[10px] leading-tight"
          : "px-2.5 py-0.5 text-[11px] leading-tight"
      } ${
        online
          ? "border-emerald-400/35 bg-emerald-500/15 text-emerald-200"
          : "border-white/15 bg-white/[0.06] text-gray-400"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`shrink-0 rounded-full ${
          compact ? "h-1.5 w-1.5" : "h-2 w-2"
        } ${
          online
            ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
            : "bg-gray-500"
        }`}
      />
      <span>{online ? chatCopy.onlineLabel : chatCopy.offlineLabel}</span>
    </span>
  );
}

export function AdminOnlineToggle({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  const session = useAuthSession();
  const { language } = useTranslations();
  const chatCopy = extraTranslations[language].chat;

  const [appearOnline, setAppearOnline] = useState<boolean>(true);
  const [loaded, setLoaded] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  const isAdmin =
    session.status === "authenticated" && session.user?.role === "admin";
  const isDemoMode = session.isDemoMode;

  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;

    const loadState = async () => {
      if (isDemoMode || !isApiConfigured()) {
        if (!cancelled) {
          setAppearOnline(getDemoAdminAppearOnline());
          setLoaded(true);
        }
        return;
      }
      try {
        const res = await getAdminMyPresenceApi();
        if (!cancelled) {
          setAppearOnline(Boolean(res.data?.appear_online ?? true));
          setLoaded(true);
        }
      } catch {
        if (!cancelled) {
          setLoaded(true);
        }
      }
    };

    void Promise.resolve().then(loadState);

    const handleSync = () => {
      if (isDemoMode) {
        setAppearOnline(getDemoAdminAppearOnline());
      } else {
        void loadState();
      }
    };

    window.addEventListener(PRESENCE_CHANGE_EVENT, handleSync);
    return () => {
      cancelled = true;
      window.removeEventListener(PRESENCE_CHANGE_EVENT, handleSync);
    };
  }, [isAdmin, isDemoMode]);

  if (!isAdmin) return null;

  async function handleToggle() {
    if (saving) return;
    const nextValue = !appearOnline;
    setAppearOnline(nextValue);

    if (isDemoMode) {
      setDemoAdminAppearOnline(nextValue);
      return;
    }

    setSaving(true);
    try {
      const res = await setAdminAppearOnlineApi(nextValue);
      setAppearOnline(Boolean(res.data?.appear_online ?? nextValue));
      window.dispatchEvent(new Event(PRESENCE_CHANGE_EVENT));
    } catch {
      // Revert on error
      setAppearOnline(!nextValue);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className={`inline-flex items-center gap-2.5 rounded-2xl border border-white/15 bg-black/50 ${
        compact ? "px-3 py-1.5" : "px-3.5 py-2"
      } ${className}`}
      title={
        appearOnline
          ? chatCopy.appearOnlineOnHint
          : chatCopy.appearOnlineOffHint
      }
    >
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${
              appearOnline
                ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]"
                : "bg-gray-500"
            }`}
          />
          <span
            className={`font-bold text-white ${
              compact ? "text-xs" : "text-xs sm:text-sm"
            }`}
          >
            {chatCopy.appearOnlineLabel}
          </span>
        </div>
        {!compact && (
          <p className="mt-0.5 text-[11px] text-gray-400">
            {appearOnline
              ? chatCopy.appearOnlineOnHint
              : chatCopy.appearOnlineOffHint}
          </p>
        )}
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={appearOnline}
        aria-label={chatCopy.appearOnlineLabel}
        disabled={!loaded || saving}
        onClick={handleToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition focus:outline-none focus:ring-2 focus:ring-[#E22227]/60 disabled:opacity-60 ${
          appearOnline
            ? "border-emerald-400/50 bg-emerald-500/35"
            : "border-white/20 bg-white/10"
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-4 w-4 transform rounded-full transition ${
            appearOnline
              ? "translate-x-5 bg-emerald-300"
              : "translate-x-1 bg-gray-400"
          }`}
        />
      </button>
    </div>
  );
}
