"use client";

import { getOfflineMessage } from "../lib/friendlyError";
import { useLanguage } from "../lib/language";
import { useOnlineStatus } from "../lib/useOnlineStatus";

export default function OfflineBanner() {
  const isOnline = useOnlineStatus();
  const [language] = useLanguage();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="sticky top-0 z-[100] border-b border-amber-400/40 bg-amber-950/95 px-4 py-2.5 text-center text-xs font-bold text-amber-100 backdrop-blur-md sm:px-6 sm:text-sm"
    >
      {getOfflineMessage(language)}
    </div>
  );
}
