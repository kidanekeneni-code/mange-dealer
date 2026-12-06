"use client";

import { useEffect } from "react";
import { isApiConfigured, sendPresenceHeartbeatApi } from "../lib/api";
import { useAuthSession } from "../lib/auth";
import { recordDemoPresenceHeartbeat } from "../lib/chatPresence";

const HEARTBEAT_INTERVAL_MS = 30 * 1000;

export default function PresenceHeartbeat() {
  const session = useAuthSession();
  const userId = session.user?.id ?? "";
  const role = session.user?.role === "admin" ? "admin" : "client";
  const isAuthenticated = session.status === "authenticated" && Boolean(userId);
  const isDemoMode = session.isDemoMode;

  useEffect(() => {
    if (!isAuthenticated) return;

    function sendBeat(offline = false) {
      if (isDemoMode) {
        recordDemoPresenceHeartbeat(userId, role, offline);
        return;
      }
      if (!isApiConfigured()) return;
      void sendPresenceHeartbeatApi(offline).catch(() => {
        // Ignore transient network errors during background heartbeat
      });
    }

    if (document.visibilityState === "visible") {
      sendBeat(false);
    }

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        sendBeat(false);
      }
    }, HEARTBEAT_INTERVAL_MS);

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        sendBeat(false);
      }
    }

    function handlePageHide() {
      sendBeat(true);
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pagehide", handlePageHide);
    };
  }, [isAuthenticated, isDemoMode, userId, role]);

  return null;
}
