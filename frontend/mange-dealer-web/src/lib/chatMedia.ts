import type { ApiChatMessage } from "./api";

export const CHAT_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const CHAT_VIDEO_MAX_BYTES = 15 * 1024 * 1024;
export const CHAT_VOICE_MAX_BYTES = 5 * 1024 * 1024;
export const CHAT_VOICE_MAX_SECONDS = 180;

const IMAGE_MAX_DIMENSION = 1280;
const IMAGE_JPEG_QUALITY = 0.78;

export function formatChatLocalTime(iso: string): string {
  if (!iso) return "";
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso.slice(0, 10);

  const now = new Date();
  const isSameDay =
    dt.getFullYear() === now.getFullYear() &&
    dt.getMonth() === now.getMonth() &&
    dt.getDate() === now.getDate();

  const timePart = dt.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (isSameDay) {
    return timePart;
  }

  const datePart = dt.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  return `${datePart} · ${timePart}`;
}

export function formatClockDuration(totalSeconds: number | null | undefined): string {
  if (
    typeof totalSeconds !== "number" ||
    !Number.isFinite(totalSeconds) ||
    totalSeconds < 0
  ) {
    return "0:00";
  }
  const secs = Math.round(totalSeconds);
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

export function getChatMessagePreviewText(
  msg: ApiChatMessage | null | undefined,
  labels: {
    photoLabel: string;
    videoLabel: string;
    voiceLabel: string;
    locationLabel: string;
    noPreview: string;
  },
): string {
  if (!msg) return labels.noPreview;
  const kind = msg.message_type ?? "text";
  if (kind === "image") {
    return msg.message ? `${labels.photoLabel}: ${msg.message}` : labels.photoLabel;
  }
  if (kind === "video") {
    return msg.message ? `${labels.videoLabel}: ${msg.message}` : labels.videoLabel;
  }
  if (kind === "voice") {
    const dur =
      typeof msg.media_duration_sec === "number"
        ? ` (${formatClockDuration(msg.media_duration_sec)})`
        : "";
    return `${labels.voiceLabel}${dur}`;
  }
  if (kind === "location") {
    return msg.location_label
      ? `${labels.locationLabel}: ${msg.location_label}`
      : labels.locationLabel;
  }
  return msg.message || labels.noPreview;
}

/**
 * Compresses images client-side before upload to protect Supabase Free 1 GB storage.
 * Resizes largest side to <= 1280px and encodes as JPEG 0.78 when smaller.
 */
export async function compressChatImage(file: File): Promise<File> {
  if (typeof window === "undefined" || !file.type.startsWith("image/")) {
    return file;
  }

  try {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result ?? ""));
      reader.onerror = () => reject(new Error("read failed"));
      reader.readAsDataURL(file);
    });

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode failed"));
      el.src = dataUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;
    if (!width || !height) return file;

    const scale = Math.min(
      1,
      IMAGE_MAX_DIMENSION / Math.max(width, height),
    );
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", IMAGE_JPEG_QUALITY),
    );

    if (!blob) return file;
    if (blob.size >= file.size && file.size <= CHAT_IMAGE_MAX_BYTES) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "photo";
    return new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}

export async function fileToDemoMediaUrl(file: File | Blob): Promise<string> {
  // Keep localStorage small: store <= 900 KB as data URL, larger blobs as session object URL
  if (file.size <= 900 * 1024) {
    try {
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(new Error("read failed"));
        reader.readAsDataURL(file);
      });
    } catch {
      return URL.createObjectURL(file);
    }
  }
  return URL.createObjectURL(file);
}

export function isSafeMediaUrl(url: string | null | undefined): url is string {
  if (!url || typeof url !== "string") return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("data:video/") ||
    trimmed.startsWith("data:audio/")
  );
}

export function buildOpenStreetMapUrl(lat: number, lng: number): string {
  const safeLat = encodeURIComponent(String(lat));
  const safeLng = encodeURIComponent(String(lng));
  return `https://www.openstreetmap.org/?mlat=${safeLat}&mlon=${safeLng}#map=16/${safeLat}/${safeLng}`;
}
