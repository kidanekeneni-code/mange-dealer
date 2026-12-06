import crypto from "crypto";
import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { getParam, isValidUuid } from "../utils/validation";
import {
  createNotification,
  notifyActiveAdmins,
} from "../services/notification.service";
import { recordAuditLog } from "../services/audit.service";
import {
  isMissingColumnError,
  isMissingRelationError,
  logSupabaseError,
} from "../utils/supabaseErrors";
import {
  normalizeSupportedLanguage,
  type SupportedLanguage,
} from "../utils/wantedMatching";
import {
  CHAT_MAX_IMAGE_MB,
  CHAT_MAX_VIDEO_MB,
  CHAT_MAX_VOICE_MB,
  classifyChatMime,
  normalizeBaseMime,
} from "../middleware/chatUploadMiddleware";

const CHAT_BUCKET_NAME = "listing-media";
const ONLINE_WINDOW_MS = 90 * 1000;
const TYPING_TTL_MS = 6 * 1000;

export type ChatMessageType = "text" | "image" | "video" | "voice" | "location";

type ChatMessageRow = {
  id: string;
  client_user_id: string;
  sender_user_id: string;
  sender_role: "client" | "admin";
  sender_name?: string | null;
  message: string;
  message_type?: ChatMessageType | null;
  media_url?: string | null;
  media_mime_type?: string | null;
  media_duration_sec?: number | null;
  location_lat?: number | null;
  location_lng?: number | null;
  location_label?: string | null;
  language?: string | null;
  is_read_by_admin?: boolean | null;
  is_read_by_client?: boolean | null;
  delivered_at?: string | null;
  seen_at?: string | null;
  created_at: string;
};

type ClientSummaryRow = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  preferred_language?: string | null;
  last_active_at?: string | null;
  appear_online?: boolean | null;
};

// Fast in-memory presence & typing cache (mirrored to Supabase for app_users presence)
type PresenceEntry = {
  lastActiveMs: number;
  role: "client" | "admin";
  appearOnline: boolean;
};

const presenceCache = new Map<string, PresenceEntry>();
const typingStateMap = new Map<string, number>();

function isTimestampOnline(
  iso: string | null | undefined,
  cachedMs: number | undefined,
): boolean {
  const now = Date.now();
  if (typeof cachedMs === "number") {
    if (cachedMs === 0) return false;
    if (now - cachedMs <= ONLINE_WINDOW_MS) return true;
  }
  if (!iso) return false;
  const parsed = Date.parse(iso);
  return Number.isFinite(parsed) && now - parsed <= ONLINE_WINDOW_MS;
}

function setTyping(
  clientUserId: string,
  role: "client" | "admin",
  isTyping: boolean,
): void {
  const key = `${clientUserId}:${role}`;
  if (isTyping) {
    typingStateMap.set(key, Date.now() + TYPING_TTL_MS);
  } else {
    typingStateMap.delete(key);
  }
}

function getIsTyping(clientUserId: string, role: "client" | "admin"): boolean {
  const key = `${clientUserId}:${role}`;
  const expiresAt = typingStateMap.get(key);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    typingStateMap.delete(key);
    return false;
  }
  return true;
}

function getChatStoragePrefix(): string {
  const base = (process.env.SUPABASE_URL ?? "").trim().replace(/\/+$/, "");
  if (!base) return "";
  return `${base}/storage/v1/object/public/${CHAT_BUCKET_NAME}/chat/`;
}

function isAllowedChatMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:") return false;
  const expectedPrefix = getChatStoragePrefix();
  if (!expectedPrefix) return false;
  return trimmed.startsWith(expectedPrefix);
}

type ParsedMessagePayload = {
  message: string;
  messageType: ChatMessageType;
  mediaUrl: string | null;
  mediaMimeType: string | null;
  mediaDurationSec: number | null;
  locationLat: number | null;
  locationLng: number | null;
  locationLabel: string | null;
  previewText: string;
};

function parseChatMessagePayload(
  body: Record<string, unknown> | undefined,
): ParsedMessagePayload {
  const rawType =
    typeof body?.messageType === "string"
      ? body.messageType.trim().toLowerCase()
      : "text";

  const validTypes: ChatMessageType[] = [
    "text",
    "image",
    "video",
    "voice",
    "location",
  ];
  const messageType: ChatMessageType = validTypes.includes(
    rawType as ChatMessageType,
  )
    ? (rawType as ChatMessageType)
    : "text";

  const rawMessage = typeof body?.message === "string" ? body.message.trim() : "";
  if (rawMessage.length > 2000) {
    throw new ApiError(400, "Message must be 2000 characters or fewer.");
  }

  if (messageType === "text") {
    if (!rawMessage) {
      throw new ApiError(400, "Message is required.");
    }
    return {
      message: rawMessage,
      messageType: "text",
      mediaUrl: null,
      mediaMimeType: null,
      mediaDurationSec: null,
      locationLat: null,
      locationLng: null,
      locationLabel: null,
      previewText: rawMessage,
    };
  }

  if (
    messageType === "image" ||
    messageType === "video" ||
    messageType === "voice"
  ) {
    const rawUrl =
      typeof body?.mediaUrl === "string" ? body.mediaUrl.trim() : "";
    if (!rawUrl || !isAllowedChatMediaUrl(rawUrl)) {
      throw new ApiError(400, "A valid uploaded chat media URL is required.");
    }

    const rawMime =
      typeof body?.mediaMimeType === "string"
        ? body.mediaMimeType.trim().slice(0, 80)
        : null;

    let durationSec: number | null = null;
    if (body?.mediaDurationSec !== undefined && body?.mediaDurationSec !== null) {
      const parsedDur = Number(body.mediaDurationSec);
      if (Number.isFinite(parsedDur) && parsedDur >= 0) {
        durationSec = Math.min(600, Math.round(parsedDur));
      }
    }

    const fallbackLabel =
      messageType === "image"
        ? "Photo"
        : messageType === "video"
          ? "Video"
          : "Voice message";

    return {
      message: rawMessage,
      messageType,
      mediaUrl: rawUrl,
      mediaMimeType: rawMime,
      mediaDurationSec: durationSec,
      locationLat: null,
      locationLng: null,
      locationLabel: null,
      previewText: rawMessage ? `${fallbackLabel}: ${rawMessage}` : fallbackLabel,
    };
  }

  // messageType === "location"
  const lat = Number(body?.locationLat);
  const lng = Number(body?.locationLng);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    lat < -90 ||
    lat > 90 ||
    lng < -180 ||
    lng > 180
  ) {
    throw new ApiError(400, "Valid latitude and longitude are required.");
  }

  const label =
    typeof body?.locationLabel === "string"
      ? body.locationLabel.trim().slice(0, 240)
      : "";

  return {
    message: rawMessage,
    messageType: "location",
    mediaUrl: null,
    mediaMimeType: null,
    mediaDurationSec: null,
    locationLat: Number(lat.toFixed(6)),
    locationLng: Number(lng.toFixed(6)),
    locationLabel: label || `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
    previewText: label ? `Location: ${label}` : "Shared location",
  };
}

function buildChatReplyNotificationCopy(
  replyMessage: string,
  language: SupportedLanguage,
  isNewThread: boolean,
): { title: string; message: string } {
  const snippet = replyMessage.trim().slice(0, 180);
  if (isNewThread) {
    if (language === "Afaan Oromo") {
      return {
        title: "Ergaa haaraa Mengistu irraa",
        message: `Mengistuun ergaa isiniif ergeera: "${snippet}"`,
      };
    }
    if (language === "አማርኛ") {
      return {
        title: "ከMengistu አዲስ መልዕክት",
        message: `Mengistu መልዕክት ልኮልዎታል፦ «${snippet}»`,
      };
    }
    return {
      title: "New message from Mengistu",
      message: `Mengistu sent you a message: "${snippet}"`,
    };
  }

  if (language === "Afaan Oromo") {
    return {
      title: "Deebii haaraa Mengistu irraa",
      message: `Mengistuun ergaa keessaniif deebiseera: "${snippet}"`,
    };
  }
  if (language === "አማርኛ") {
    return {
      title: "ከMengistu አዲስ መልስ",
      message: `Mengistu ለመልዕክትዎ መልስ ሰጥቷል፦ «${snippet}»`,
    };
  }
  return {
    title: "New reply from Mengistu",
    message: `Mengistu replied to your chat message: "${snippet}"`,
  };
}

async function computeAdminOnlineStatus(): Promise<boolean> {
  const { data: admins, error } = await supabase
    .from("app_users")
    .select("id, last_active_at, appear_online")
    .eq("role", "admin")
    .eq("is_active", true);

  if (error) {
    if (isMissingColumnError(error)) {
      // Fallback to in-memory presence cache until SQL migration runs
      for (const entry of presenceCache.values()) {
        if (
          entry.role === "admin" &&
          entry.appearOnline &&
          entry.lastActiveMs > 0 &&
          Date.now() - entry.lastActiveMs <= ONLINE_WINDOW_MS
        ) {
          return true;
        }
      }
      return false;
    }
    logSupabaseError("chat.presence.admin", error);
    return false;
  }

  for (const admin of (admins ?? []) as Array<{
    id: string;
    last_active_at?: string | null;
    appear_online?: boolean | null;
  }>) {
    const cached = presenceCache.get(admin.id);
    const appearOnline =
      cached !== undefined
        ? cached.appearOnline
        : admin.appear_online !== false;
    if (!appearOnline) continue;
    if (isTimestampOnline(admin.last_active_at, cached?.lastActiveMs)) {
      return true;
    }
  }
  return false;
}

function normalizeMessageRow(row: ChatMessageRow): ChatMessageRow {
  const messageType = row.message_type ?? "text";
  const isRead =
    row.sender_role === "client"
      ? Boolean(row.is_read_by_admin || row.seen_at)
      : Boolean(row.is_read_by_client || row.seen_at);
  return {
    ...row,
    message_type: messageType,
    delivered_at: row.delivered_at ?? (isRead ? row.created_at : null),
    seen_at: row.seen_at ?? (isRead ? row.created_at : null),
  };
}

/**
 * POST /api/chat/presence/heartbeat
 * Authenticated user heartbeat while tab is active (or { offline: true } on close/logout).
 */
export const recordPresenceHeartbeat = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    const role =
      res.locals.auth?.role === "admin" ? ("admin" as const) : ("client" as const);
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const markOffline = req.body?.offline === true;
    const existing = presenceCache.get(userId);
    const nowIso = new Date().toISOString();

    let appearOnline = existing?.appearOnline ?? true;
    if (!existing && role === "admin") {
      const { data: adminRow } = await supabase
        .from("app_users")
        .select("appear_online")
        .eq("id", userId)
        .maybeSingle();
      if (adminRow && typeof adminRow.appear_online === "boolean") {
        appearOnline = adminRow.appear_online;
      }
    }

    presenceCache.set(userId, {
      lastActiveMs: markOffline ? 0 : Date.now(),
      role,
      appearOnline,
    });

    if (markOffline) {
      // Clear any active typing indicator when leaving
      typingStateMap.delete(`${userId}:client`);
    }

    const { error } = await supabase
      .from("app_users")
      .update({ last_active_at: markOffline ? null : nowIso })
      .eq("id", userId);

    if (error && !isMissingColumnError(error)) {
      logSupabaseError("chat.presence.heartbeat", error);
    }

    res.status(200).json({
      success: true,
      data: {
        is_online: !markOffline && (role === "admin" ? appearOnline : true),
        ...(role === "admin" ? { appear_online: appearOnline } : {}),
      },
    });
  },
);

/**
 * GET /api/chat/presence/admin
 * Authenticated users check whether the dealer/admin is currently online.
 * Returns ONLY boolean is_online (no last-seen time, no location).
 */
export const getAdminPresence = asyncHandler(
  async (_req: Request, res: Response) => {
    const isOnline = await computeAdminOnlineStatus();
    res.status(200).json({
      success: true,
      data: { is_online: isOnline },
    });
  },
);

/**
 * GET /api/chat/presence/me
 * Admin only: returns the admin's current "Appear online" setting.
 */
export const getMyPresenceSettings = asyncHandler(
  async (_req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;
    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    let appearOnline = presenceCache.get(adminId)?.appearOnline ?? true;
    const { data, error } = await supabase
      .from("app_users")
      .select("appear_online, last_active_at")
      .eq("id", adminId)
      .maybeSingle();

    if (!error && data && typeof data.appear_online === "boolean") {
      appearOnline = data.appear_online;
      const existing = presenceCache.get(adminId);
      presenceCache.set(adminId, {
        lastActiveMs: existing?.lastActiveMs ?? Date.now(),
        role: "admin",
        appearOnline,
      });
    } else if (error && !isMissingColumnError(error)) {
      logSupabaseError("chat.presence.me", error);
    }

    res.status(200).json({
      success: true,
      data: {
        appear_online: appearOnline,
        is_online: appearOnline,
      },
    });
  },
);

/**
 * PATCH /api/chat/presence/visibility
 * Admin only: toggle "Appear online" on or off.
 */
export const updateAdminVisibility = asyncHandler(
  async (req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;
    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    if (typeof req.body?.appearOnline !== "boolean") {
      throw new ApiError(400, "appearOnline must be a boolean.");
    }

    const appearOnline = req.body.appearOnline;
    const nowIso = new Date().toISOString();

    presenceCache.set(adminId, {
      lastActiveMs: appearOnline ? Date.now() : 0,
      role: "admin",
      appearOnline,
    });

    const { error } = await supabase
      .from("app_users")
      .update({
        appear_online: appearOnline,
        last_active_at: appearOnline ? nowIso : null,
      })
      .eq("id", adminId);

    if (error && !isMissingColumnError(error)) {
      logSupabaseError("chat.presence.visibility", error);
      throw new ApiError(500, "Could not update online visibility.");
    }

    res.status(200).json({
      success: true,
      message: "Online visibility updated.",
      data: {
        appear_online: appearOnline,
        is_online: appearOnline,
      },
    });
  },
);

/**
 * POST /api/chat/typing
 * Authenticated user reports typing state for a chat thread.
 */
export const updateTypingStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    const role =
      res.locals.auth?.role === "admin" ? ("admin" as const) : ("client" as const);
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const isTyping = req.body?.isTyping === true;
    let targetClientId = userId;
    if (role === "admin") {
      const requestedId =
        typeof req.body?.clientUserId === "string"
          ? req.body.clientUserId.trim()
          : "";
      if (!isValidUuid(requestedId)) {
        throw new ApiError(400, "Valid clientUserId is required.");
      }
      targetClientId = requestedId;
    }

    setTyping(targetClientId, role, isTyping);

    res.status(200).json({
      success: true,
      data: { isTyping },
    });
  },
);

/**
 * POST /api/chat/messages/read
 * Marks incoming messages from the other party as seen/read.
 */
export const markChatThreadRead = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    const role =
      res.locals.auth?.role === "admin" ? ("admin" as const) : ("client" as const);
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const nowIso = new Date().toISOString();

    if (role === "client") {
      const { error } = await supabase
        .from("chat_messages")
        .update({
          is_read_by_client: true,
          delivered_at: nowIso,
          seen_at: nowIso,
        })
        .eq("client_user_id", userId)
        .eq("sender_role", "admin")
        .is("seen_at", null);

      if (error && !isMissingColumnError(error) && !isMissingRelationError(error)) {
        logSupabaseError("chat.read.client", error);
      }

      res.status(200).json({ success: true, seenAt: nowIso });
      return;
    }

    const clientId =
      typeof req.body?.clientUserId === "string"
        ? req.body.clientUserId.trim()
        : "";
    if (!isValidUuid(clientId)) {
      throw new ApiError(400, "Valid clientUserId is required.");
    }

    const { error } = await supabase
      .from("chat_messages")
      .update({
        is_read_by_admin: true,
        delivered_at: nowIso,
        seen_at: nowIso,
      })
      .eq("client_user_id", clientId)
      .eq("sender_role", "client")
      .or("is_read_by_admin.eq.false,seen_at.is.null");

    if (error && isMissingColumnError(error)) {
      await supabase
        .from("chat_messages")
        .update({ is_read_by_admin: true })
        .eq("client_user_id", clientId)
        .eq("sender_role", "client")
        .eq("is_read_by_admin", false);
    } else if (error && !isMissingRelationError(error)) {
      logSupabaseError("chat.read.admin", error);
    }

    res.status(200).json({ success: true, seenAt: nowIso });
  },
);

/**
 * POST /api/chat/media
 * Authenticated user uploads an image, short video, or voice recording to Supabase Storage.
 */
export const uploadChatMedia = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId || !isValidUuid(userId)) {
      throw new ApiError(401, "Authentication required.");
    }

    const file = req.file;
    if (!file) {
      throw new ApiError(400, "Please select a file to upload.");
    }

    const baseMime = normalizeBaseMime(file.mimetype);
    const mediaType = classifyChatMime(baseMime);
    if (!mediaType) {
      throw new ApiError(400, "Unsupported chat media file type.");
    }

    const maxMb =
      mediaType === "video"
        ? CHAT_MAX_VIDEO_MB
        : mediaType === "voice"
          ? CHAT_MAX_VOICE_MB
          : CHAT_MAX_IMAGE_MB;
    if (file.size > maxMb * 1024 * 1024) {
      throw new ApiError(400, `File is too large. Maximum allowed is ${maxMb} MB.`);
    }

    // Verify magic bytes so spoofed extensions/MIME types are rejected
    const { fileTypeFromBuffer } = await import("file-type");
    const detected = await fileTypeFromBuffer(file.buffer);

    const extByMime: Record<string, string> = {
      "image/jpeg": ".jpg",
      "image/png": ".png",
      "image/webp": ".webp",
      "video/mp4": ".mp4",
      "video/webm": ".webm",
      "video/quicktime": ".mov",
      "audio/webm": ".webm",
      "audio/ogg": ".ogg",
      "audio/mp4": ".m4a",
      "audio/x-m4a": ".m4a",
      "audio/mpeg": ".mp3",
      "audio/wav": ".wav",
      "audio/x-wav": ".wav",
      "audio/aac": ".aac",
    };

    if (mediaType === "image") {
      if (
        !detected ||
        !["image/jpeg", "image/png", "image/webp"].includes(detected.mime)
      ) {
        throw new ApiError(
          400,
          "Uploaded image content does not match an allowed image format.",
        );
      }
    } else if (mediaType === "video") {
      if (
        !detected ||
        ![
          "video/mp4",
          "video/webm",
          "video/quicktime",
          "video/x-matroska",
        ].includes(detected.mime)
      ) {
        throw new ApiError(
          400,
          "Uploaded video content does not match an allowed video format.",
        );
      }
    } else if (mediaType === "voice") {
      const allowedVoiceDetected = new Set([
        "audio/webm",
        "video/webm",
        "video/x-matroska",
        "audio/ogg",
        "application/ogg",
        "audio/mp4",
        "video/mp4",
        "audio/mpeg",
        "audio/vnd.wave",
        "audio/wav",
        "audio/aac",
        "audio/m4a",
      ]);
      if (!detected || !allowedVoiceDetected.has(detected.mime)) {
        throw new ApiError(
          400,
          "Uploaded voice recording does not match an allowed audio format.",
        );
      }
    }

    const extension = extByMime[baseMime] || `.${detected?.ext || "bin"}`;
    const storagePath = `chat/${userId}/${crypto.randomUUID()}${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(CHAT_BUCKET_NAME)
      .upload(storagePath, file.buffer, {
        contentType: baseMime,
        upsert: false,
      });

    if (uploadError) {
      logSupabaseError("chat.media.upload", uploadError);
      throw new ApiError(500, "Failed to upload chat media.");
    }

    const { data: publicUrlData } = supabase.storage
      .from(CHAT_BUCKET_NAME)
      .getPublicUrl(storagePath);

    res.status(201).json({
      success: true,
      message: "Chat media uploaded successfully.",
      data: {
        mediaType,
        mediaUrl: publicUrlData.publicUrl,
        mediaMimeType: baseMime,
        storagePath,
      },
    });
  },
);

/**
 * GET /api/chat/messages
 * Returns the authenticated user's own help/contact chat messages (oldest first),
 * plus admin online & typing indicators, and updates delivery/seen receipts.
 */
export const getClientChatMessages = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const markSeen = req.query?.markSeen === "1" || req.query?.markSeen === "true";

    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("client_user_id", userId)
      .order("created_at", { ascending: true })
      .limit(200);

    if (error) {
      if (isMissingRelationError(error)) {
        const adminOnline = await computeAdminOnlineStatus();
        res.status(200).json({
          success: true,
          message: "Chat messages retrieved successfully.",
          data: [],
          awaitingReply: false,
          adminOnline,
          adminTyping: false,
        });
        return;
      }
      logSupabaseError("chat.client.list", error);
      throw new ApiError(500, "Could not load chat messages.");
    }

    let messages = ((data ?? []) as ChatMessageRow[]).map(normalizeMessageRow);
    const nowIso = new Date().toISOString();

    const hasUndeliveredAdmin = messages.some(
      (m) => m.sender_role === "admin" && !m.delivered_at,
    );
    const hasUnseenAdmin =
      markSeen &&
      messages.some(
        (m) => m.sender_role === "admin" && (!m.seen_at || !m.is_read_by_client),
      );

    if (hasUnseenAdmin) {
      const { error: seenErr } = await supabase
        .from("chat_messages")
        .update({
          is_read_by_client: true,
          delivered_at: nowIso,
          seen_at: nowIso,
        })
        .eq("client_user_id", userId)
        .eq("sender_role", "admin")
        .is("seen_at", null);
      if (!seenErr) {
        messages = messages.map((m) =>
          m.sender_role === "admin"
            ? {
                ...m,
                is_read_by_client: true,
                delivered_at: m.delivered_at ?? nowIso,
                seen_at: m.seen_at ?? nowIso,
              }
            : m,
        );
      } else if (!isMissingColumnError(seenErr)) {
        logSupabaseError("chat.client.mark_seen", seenErr);
      }
    } else if (hasUndeliveredAdmin) {
      const { error: delivErr } = await supabase
        .from("chat_messages")
        .update({ delivered_at: nowIso })
        .eq("client_user_id", userId)
        .eq("sender_role", "admin")
        .is("delivered_at", null);
      if (!delivErr) {
        messages = messages.map((m) =>
          m.sender_role === "admin"
            ? { ...m, delivered_at: m.delivered_at ?? nowIso }
            : m,
        );
      } else if (!isMissingColumnError(delivErr)) {
        logSupabaseError("chat.client.mark_delivered", delivErr);
      }
    }

    const awaitingReply =
      messages.length > 0 &&
      messages[messages.length - 1]?.sender_role === "client";

    const adminOnline = await computeAdminOnlineStatus();
    const adminTyping = getIsTyping(userId, "admin");

    res.status(200).json({
      success: true,
      message: "Chat messages retrieved successfully.",
      data: messages,
      awaitingReply,
      adminOnline,
      adminTyping,
    });
  },
);

/**
 * POST /api/chat/messages
 * Authenticated client sends a text, image, video, voice, or location message to the dealer.
 */
export const sendClientChatMessage = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const parsed = parseChatMessagePayload(req.body);
    const cleanLanguage = normalizeSupportedLanguage(req.body?.language);

    const { data: user, error: userError } = await supabase
      .from("app_users")
      .select("id, full_name, is_active")
      .eq("id", userId)
      .maybeSingle();

    if (userError || !user || !user.is_active) {
      throw new ApiError(401, "Account not found or inactive.");
    }

    // Best-effort sync of user's preferred language and active timestamp
    const nowIso = new Date().toISOString();
    presenceCache.set(userId, {
      lastActiveMs: Date.now(),
      role: "client",
      appearOnline: true,
    });
    setTyping(userId, "client", false);

    const { error: langErr } = await supabase
      .from("app_users")
      .update({ preferred_language: cleanLanguage, last_active_at: nowIso })
      .eq("id", userId);
    if (langErr && isMissingColumnError(langErr)) {
      await supabase
        .from("app_users")
        .update({ preferred_language: cleanLanguage })
        .eq("id", userId);
    }

    const fullPayload = {
      client_user_id: userId,
      sender_user_id: userId,
      sender_role: "client" as const,
      sender_name: user.full_name,
      message: parsed.message,
      message_type: parsed.messageType,
      media_url: parsed.mediaUrl,
      media_mime_type: parsed.mediaMimeType,
      media_duration_sec: parsed.mediaDurationSec,
      location_lat: parsed.locationLat,
      location_lng: parsed.locationLng,
      location_label: parsed.locationLabel,
      language: cleanLanguage,
      is_read_by_admin: false,
      is_read_by_client: true,
    };

    let { data: created, error: insertError } = await supabase
      .from("chat_messages")
      .insert(fullPayload)
      .select("*")
      .single();

    if (insertError && isMissingColumnError(insertError)) {
      if (parsed.messageType !== "text") {
        throw new ApiError(
          503,
          "Database migration required for media/location chat messages.",
        );
      }
      const fallback = await supabase
        .from("chat_messages")
        .insert({
          client_user_id: userId,
          sender_user_id: userId,
          sender_role: "client",
          sender_name: user.full_name,
          message: parsed.message,
          language: cleanLanguage,
          is_read_by_admin: false,
        })
        .select("*")
        .single();
      created = fallback.data;
      insertError = fallback.error;
    }

    if (insertError || !created) {
      if (isMissingRelationError(insertError)) {
        logSupabaseError("chat.send.missing_table", insertError);
        throw new ApiError(503, "Chat storage is temporarily unavailable.");
      }
      logSupabaseError("chat.send", insertError);
      throw new ApiError(500, "Could not send your message.");
    }

    await notifyActiveAdmins({
      type: "chat_message",
      priority: "high",
      title: `New chat message from ${user.full_name}`,
      message: parsed.previewText.slice(0, 200),
      actionHref: "/admin#chat-messages",
    });

    await recordAuditLog({
      actorId: userId,
      action: "chat_message.sent",
      entityType: "chat_message",
      entityId: String(created.id),
      details: {
        clientUserId: userId,
        language: cleanLanguage,
        messageType: parsed.messageType,
      },
      req,
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully.",
      data: normalizeMessageRow(created as ChatMessageRow),
    });
  },
);

/**
 * GET /api/chat/admin/conversations
 * Admin only: returns all client chat conversations grouped by client, newest first,
 * with each client's live online status and typing indicator.
 */
export const getAdminChatConversations = asyncHandler(
  async (_req: Request, res: Response) => {
    const { data: rawMessages, error } = await supabase
      .from("chat_messages")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1000);

    if (error) {
      if (isMissingRelationError(error)) {
        res.status(200).json({
          success: true,
          message: "Chat conversations retrieved successfully.",
          data: [],
        });
        return;
      }
      logSupabaseError("chat.admin.conversations", error);
      throw new ApiError(500, "Could not load chat conversations.");
    }

    let rows = ((rawMessages ?? []) as ChatMessageRow[]).map(normalizeMessageRow);
    if (rows.length === 0) {
      res.status(200).json({
        success: true,
        message: "Chat conversations retrieved successfully.",
        data: [],
      });
      return;
    }

    // Mark undelivered client messages as delivered now that admin fetched the inbox
    const nowIso = new Date().toISOString();
    const undeliveredClientIds = rows
      .filter((r) => r.sender_role === "client" && !r.delivered_at)
      .map((r) => r.id);

    if (undeliveredClientIds.length > 0) {
      const { error: delivErr } = await supabase
        .from("chat_messages")
        .update({ delivered_at: nowIso })
        .in("id", undeliveredClientIds);
      if (!delivErr) {
        const idSet = new Set(undeliveredClientIds);
        rows = rows.map((r) =>
          idSet.has(r.id) ? { ...r, delivered_at: nowIso } : r,
        );
      } else if (!isMissingColumnError(delivErr)) {
        logSupabaseError("chat.admin.mark_delivered", delivErr);
      }
    }

    const clientIds = Array.from(
      new Set(rows.map((row) => row.client_user_id).filter(Boolean)),
    );

    const clientMap = new Map<string, ClientSummaryRow>();
    if (clientIds.length > 0) {
      let { data: users, error: usersErr } = await supabase
        .from("app_users")
        .select("id, full_name, email, phone, preferred_language, last_active_at")
        .in("id", clientIds);

      if (usersErr && isMissingColumnError(usersErr)) {
        const fallbackUsers = await supabase
          .from("app_users")
          .select("id, full_name, email, phone")
          .in("id", clientIds);
        users = (fallbackUsers.data ?? []).map((u) => ({
          ...u,
          preferred_language: "English",
          last_active_at: null,
        }));
        usersErr = fallbackUsers.error;
      }

      if (usersErr) {
        logSupabaseError("chat.admin.lookup_clients", usersErr);
      } else {
        for (const u of (users ?? []) as ClientSummaryRow[]) {
          clientMap.set(u.id, u);
        }
      }
    }

    const grouped = new Map<string, ChatMessageRow[]>();
    for (const row of rows) {
      const list = grouped.get(row.client_user_id) ?? [];
      list.push(row);
      grouped.set(row.client_user_id, list);
    }

    const conversations = Array.from(grouped.entries()).map(
      ([clientUserId, threadRows]) => {
        const sortedAsc = [...threadRows].sort((a, b) =>
          a.created_at.localeCompare(b.created_at),
        );
        const latest = sortedAsc[sortedAsc.length - 1];
        const rawClient = clientMap.get(clientUserId);
        const cachedPresence = presenceCache.get(clientUserId);
        const isOnline = isTimestampOnline(
          rawClient?.last_active_at,
          cachedPresence?.lastActiveMs,
        );

        const client = {
          id: clientUserId,
          full_name:
            rawClient?.full_name ||
            sortedAsc.find((m) => m.sender_role === "client")?.sender_name ||
            "Client",
          email: rawClient?.email || "",
          phone: rawClient?.phone ?? null,
          preferred_language: normalizeSupportedLanguage(
            rawClient?.preferred_language,
          ),
          is_online: isOnline,
        };
        const unreadCount = sortedAsc.filter(
          (m) => m.sender_role === "client" && !m.is_read_by_admin,
        ).length;

        return {
          client_user_id: clientUserId,
          client,
          messages: sortedAsc,
          last_message_at: latest?.created_at ?? new Date().toISOString(),
          awaiting_reply: latest?.sender_role === "client",
          unread_count: unreadCount,
          client_typing: getIsTyping(clientUserId, "client"),
        };
      },
    );

    conversations.sort((a, b) =>
      b.last_message_at.localeCompare(a.last_message_at),
    );

    res.status(200).json({
      success: true,
      message: "Chat conversations retrieved successfully.",
      data: conversations,
    });
  },
);

/**
 * GET /api/chat/admin/clients & GET /api/admin/clients
 * Admin only: returns all registered client accounts with boolean is_online status.
 */
export const getAdminAllClients = asyncHandler(
  async (_req: Request, res: Response) => {
    let { data, error } = await supabase
      .from("app_users")
      .select(
        "id, full_name, email, phone, role, preferred_language, is_active, last_active_at, created_at",
      )
      .eq("role", "client")
      .order("created_at", { ascending: false })
      .limit(500);

    if (error && isMissingColumnError(error)) {
      const fallback = await supabase
        .from("app_users")
        .select("id, full_name, email, phone, role, is_active, created_at")
        .eq("role", "client")
        .order("created_at", { ascending: false })
        .limit(500);
      data = (fallback.data ?? []).map((u) => ({
        ...u,
        preferred_language: "English",
        last_active_at: null,
      }));
      error = fallback.error;
    }

    if (error) {
      logSupabaseError("chat.admin.list_clients", error);
      throw new ApiError(500, "Could not load client accounts.");
    }

    res.status(200).json({
      success: true,
      message: "Client accounts retrieved successfully.",
      data: (data ?? []).map((client) => {
        const cached = presenceCache.get(client.id);
        return {
          id: client.id,
          full_name: client.full_name,
          email: client.email,
          phone: client.phone ?? null,
          role: client.role,
          preferred_language: normalizeSupportedLanguage(
            client.preferred_language,
          ),
          is_active: client.is_active !== false,
          is_online: isTimestampOnline(
            client.last_active_at,
            cached?.lastActiveMs,
          ),
          created_at: client.created_at,
        };
      }),
    });
  },
);

/**
 * GET /api/chat/admin/conversations/:clientId
 * Admin only: loads a specific client's summary (with is_online) + chronological chat thread,
 * marks client messages seen/read, and returns clientTyping status.
 */
export const getAdminClientChatThread = asyncHandler(
  async (req: Request, res: Response) => {
    const clientId = getParam(req.params.clientId);
    if (!isValidUuid(clientId)) {
      throw new ApiError(404, "Client not found.");
    }

    let { data: clientUser, error: clientError } = await supabase
      .from("app_users")
      .select("id, full_name, email, phone, preferred_language, last_active_at")
      .eq("id", clientId)
      .maybeSingle();

    if (clientError && isMissingColumnError(clientError)) {
      const fallback = await supabase
        .from("app_users")
        .select("id, full_name, email, phone")
        .eq("id", clientId)
        .maybeSingle();
      clientUser = fallback.data
        ? { ...fallback.data, preferred_language: "English", last_active_at: null }
        : null;
      clientError = fallback.error;
    }

    if (clientError) {
      logSupabaseError("chat.admin.thread_client_lookup", clientError);
      throw new ApiError(500, "Could not load client details.");
    }

    if (!clientUser) {
      throw new ApiError(404, "Client account not found.");
    }

    const { data: rawMessages, error: msgError } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("client_user_id", clientId)
      .order("created_at", { ascending: true })
      .limit(200);

    if (msgError && !isMissingRelationError(msgError)) {
      logSupabaseError("chat.admin.thread_messages", msgError);
      throw new ApiError(500, "Could not load chat messages.");
    }

    let messages = ((rawMessages ?? []) as ChatMessageRow[]).map(
      normalizeMessageRow,
    );
    const nowIso = new Date().toISOString();

    if (
      messages.some(
        (m) => m.sender_role === "client" && (!m.is_read_by_admin || !m.seen_at),
      )
    ) {
      const { error: seenErr } = await supabase
        .from("chat_messages")
        .update({
          is_read_by_admin: true,
          delivered_at: nowIso,
          seen_at: nowIso,
        })
        .eq("client_user_id", clientId)
        .eq("sender_role", "client")
        .or("is_read_by_admin.eq.false,seen_at.is.null");

      if (seenErr && isMissingColumnError(seenErr)) {
        await supabase
          .from("chat_messages")
          .update({ is_read_by_admin: true })
          .eq("client_user_id", clientId)
          .eq("is_read_by_admin", false);
      }

      messages = messages.map((m) =>
        m.sender_role === "client"
          ? {
              ...m,
              is_read_by_admin: true,
              delivered_at: m.delivered_at ?? nowIso,
              seen_at: m.seen_at ?? nowIso,
            }
          : m,
      );
    }

    const cached = presenceCache.get(clientId);
    const isOnline = isTimestampOnline(
      clientUser.last_active_at,
      cached?.lastActiveMs,
    );

    res.status(200).json({
      success: true,
      message: "Chat thread retrieved successfully.",
      data: {
        client: {
          id: clientUser.id,
          full_name: clientUser.full_name,
          email: clientUser.email,
          phone: clientUser.phone ?? null,
          preferred_language: normalizeSupportedLanguage(
            clientUser.preferred_language,
          ),
          is_online: isOnline,
        },
        messages,
        clientTyping: getIsTyping(clientId, "client"),
      },
    });
  },
);

/**
 * POST /api/chat/admin/conversations/:clientId/reply
 * Admin only: sends a text, image, video, voice, or location reply to a client thread.
 */
export const replyToClientChat = asyncHandler(
  async (req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;
    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    const clientId = getParam(req.params.clientId);
    if (!isValidUuid(clientId)) {
      throw new ApiError(404, "Client conversation not found.");
    }

    const parsed = parseChatMessagePayload(req.body);

    let { data: clientUser, error: clientError } = await supabase
      .from("app_users")
      .select("id, full_name, preferred_language")
      .eq("id", clientId)
      .maybeSingle();

    if (clientError && isMissingColumnError(clientError)) {
      const fallback = await supabase
        .from("app_users")
        .select("id, full_name")
        .eq("id", clientId)
        .maybeSingle();
      clientUser = fallback.data
        ? { ...fallback.data, preferred_language: "English" }
        : null;
      clientError = fallback.error;
    }

    if (clientError) {
      logSupabaseError("chat.admin.reply_client_lookup", clientError);
      throw new ApiError(500, "Could not look up the client account.");
    }

    if (!clientUser) {
      throw new ApiError(404, "Client account not found.");
    }

    const { data: adminUser } = await supabase
      .from("app_users")
      .select("id, full_name")
      .eq("id", adminId)
      .maybeSingle();

    const clientLanguage = normalizeSupportedLanguage(
      clientUser.preferred_language,
    );

    const { count: priorCount } = await supabase
      .from("chat_messages")
      .select("id", { count: "exact", head: true })
      .eq("client_user_id", clientId);
    const isNewThread = (priorCount ?? 0) === 0;

    setTyping(clientId, "admin", false);

    const fullPayload = {
      client_user_id: clientId,
      sender_user_id: adminId,
      sender_role: "admin" as const,
      sender_name: adminUser?.full_name || "Mengistu",
      message: parsed.message,
      message_type: parsed.messageType,
      media_url: parsed.mediaUrl,
      media_mime_type: parsed.mediaMimeType,
      media_duration_sec: parsed.mediaDurationSec,
      location_lat: parsed.locationLat,
      location_lng: parsed.locationLng,
      location_label: parsed.locationLabel,
      language: clientLanguage,
      is_read_by_admin: true,
      is_read_by_client: false,
    };

    let { data: created, error: insertError } = await supabase
      .from("chat_messages")
      .insert(fullPayload)
      .select("*")
      .single();

    if (insertError && isMissingColumnError(insertError)) {
      if (parsed.messageType !== "text") {
        throw new ApiError(
          503,
          "Database migration required for media/location chat messages.",
        );
      }
      const fallback = await supabase
        .from("chat_messages")
        .insert({
          client_user_id: clientId,
          sender_user_id: adminId,
          sender_role: "admin",
          sender_name: adminUser?.full_name || "Mengistu",
          message: parsed.message,
          language: clientLanguage,
          is_read_by_admin: true,
        })
        .select("*")
        .single();
      created = fallback.data;
      insertError = fallback.error;
    }

    if (insertError || !created) {
      if (isMissingRelationError(insertError)) {
        throw new ApiError(503, "Chat storage is temporarily unavailable.");
      }
      logSupabaseError("chat.admin.reply_insert", insertError);
      throw new ApiError(500, "Could not send your message.");
    }

    // Mark client messages in this thread as seen/read by admin
    const nowIso = new Date().toISOString();
    const { error: seenErr } = await supabase
      .from("chat_messages")
      .update({
        is_read_by_admin: true,
        delivered_at: nowIso,
        seen_at: nowIso,
      })
      .eq("client_user_id", clientId)
      .eq("sender_role", "client")
      .or("is_read_by_admin.eq.false,seen_at.is.null");

    if (seenErr && isMissingColumnError(seenErr)) {
      await supabase
        .from("chat_messages")
        .update({ is_read_by_admin: true })
        .eq("client_user_id", clientId)
        .eq("is_read_by_admin", false);
    }

    // Notify client in their preferred language (best-effort)
    const copy = buildChatReplyNotificationCopy(
      parsed.previewText,
      clientLanguage,
      isNewThread,
    );
    await createNotification({
      userId: clientId,
      type: "chat_reply",
      priority: "medium",
      title: copy.title,
      message: copy.message,
      actionHref: "/dashboard?openChat=1",
    });

    await recordAuditLog({
      actorId: adminId,
      action: isNewThread
        ? "chat_message.admin_started"
        : "chat_message.admin_replied",
      entityType: "chat_message",
      entityId: String(created.id),
      details: {
        clientUserId: clientId,
        messageType: parsed.messageType,
      },
      req,
    });

    res.status(201).json({
      success: true,
      message: isNewThread
        ? "Message sent successfully."
        : "Reply sent successfully.",
      data: normalizeMessageRow(created as ChatMessageRow),
    });
  },
);
