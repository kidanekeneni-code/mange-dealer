import type { ApiChatMessage } from "./api";

export const CHAT_CHANGE_EVENT = "mengistu:chat-changed";
const CLIENT_CHAT_LAST_READ_PREFIX = "mengistuClientChatLastRead:";

export function getClientChatLastReadMs(userId: string): number {
  if (typeof window === "undefined" || !userId) return 0;
  try {
    const raw = window.localStorage.getItem(
      `${CLIENT_CHAT_LAST_READ_PREFIX}${userId}`,
    );
    if (!raw) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function getClientUnreadChatCount(
  userId: string,
  messages: ApiChatMessage[],
): number {
  if (!userId || messages.length === 0) return 0;
  const lastReadMs = getClientChatLastReadMs(userId);

  let baselineMs = lastReadMs;
  if (baselineMs <= 0) {
    // If the user has not opened the dedicated chat page yet, treat any admin reply
    // sent after the client's most recent message as unread.
    for (const msg of messages) {
      if (msg.sender_role === "client") {
        const ts = Date.parse(msg.created_at);
        if (Number.isFinite(ts) && ts > baselineMs) {
          baselineMs = ts;
        }
      }
    }
  }

  let unread = 0;
  for (const msg of messages) {
    if (msg.sender_role !== "admin") continue;
    if (msg.is_read_by_client === true || Boolean(msg.seen_at)) continue;
    const ts = Date.parse(msg.created_at);
    if (!Number.isFinite(ts) || ts > baselineMs) {
      unread += 1;
    }
  }
  return unread;
}

export function markClientChatRead(userId: string, latestIso?: string): void {
  if (typeof window === "undefined" || !userId) return;
  const latestMs = latestIso ? Date.parse(latestIso) : 0;
  const watermark = Math.max(
    Date.now(),
    Number.isFinite(latestMs) ? latestMs : 0,
  );
  try {
    window.localStorage.setItem(
      `${CLIENT_CHAT_LAST_READ_PREFIX}${userId}`,
      String(watermark),
    );
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  window.dispatchEvent(new Event(CHAT_CHANGE_EVENT));
}
