"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type { ApiChatMessage } from "../lib/api";
import {
  buildOpenStreetMapUrl,
  formatChatLocalTime,
  formatClockDuration,
  isSafeMediaUrl,
} from "../lib/chatMedia";
import { useTranslations } from "../lib/i18n";
import { extraTranslations } from "../lib/i18nExtra";

const MINI_PIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 36" width="28" height="36" aria-hidden="true">
  <path d="M14 1C7.373 1 2 6.373 2 13c0 8.8 12 22 12 22s12-13.2 12-22C26 6.373 20.627 1 14 1z" fill="var(--theme-accent)" stroke="var(--theme-accent-deep)" stroke-width="2"/>
  <circle cx="14" cy="13" r="4.5" fill="#FFFFFF"/>
</svg>`;

function LocationMiniMap({
  lat,
  lng,
  compact,
}: {
  lat: number;
  lng: number;
  compact: boolean;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    let mapInstance: import("leaflet").Map | null = null;

    async function mount() {
      const el = containerRef.current;
      if (!el || typeof window === "undefined") return;
      try {
        const L = await import("leaflet");
        if (cancelled || !containerRef.current) return;

        const containerWithId = containerRef.current as HTMLDivElement & {
          _leaflet_id?: number;
        };
        if (containerWithId._leaflet_id) {
          delete containerWithId._leaflet_id;
          containerWithId.innerHTML = "";
        }

        const map = L.map(containerRef.current, {
          center: [lat, lng],
          zoom: 15,
          zoomControl: false,
          attributionControl: false,
          dragging: false,
          scrollWheelZoom: false,
          doubleClickZoom: false,
          boxZoom: false,
          keyboard: false,
          touchZoom: false,
        });

        mapInstance = map;

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
        }).addTo(map);

        const pinIcon = L.divIcon({
          className: "mengistu-map-pin",
          html: MINI_PIN_SVG,
          iconSize: [28, 36],
          iconAnchor: [14, 36],
        });

        L.marker([lat, lng], { icon: pinIcon, interactive: false }).addTo(map);

        requestAnimationFrame(() => {
          if (!cancelled) map.invalidateSize();
        });
      } catch {
        // Fallback renders clean coordinates & OSM link below
      }
    }

    void mount();

    return () => {
      cancelled = true;
      if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
      }
    };
  }, [lat, lng]);

  return (
    <div className="relative isolate z-0 overflow-hidden rounded-xl border border-white/15 bg-[#14161b]">
      <div
        ref={containerRef}
        className={`w-full ${compact ? "h-28" : "h-36"}`}
      />
      <span className="pointer-events-none absolute right-1.5 bottom-1 rounded bg-black/70 px-1.5 py-0.5 text-[9px] text-gray-300">
        © OpenStreetMap
      </span>
    </div>
  );
}

function VoicePlayer({
  src,
  initialDuration,
  isOwn,
  playLabel,
  pauseLabel,
}: {
  src: string;
  initialDuration?: number | null;
  isOwn: boolean;
  playLabel: string;
  pauseLabel: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(
    typeof initialDuration === "number" && Number.isFinite(initialDuration)
      ? initialDuration
      : 0,
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTime = () => setCurrentTime(audio.currentTime || 0);
    const handleMeta = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };
    const handleEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
    };
    const handlePause = () => setPlaying(false);
    const handlePlay = () => setPlaying(true);

    audio.addEventListener("timeupdate", handleTime);
    audio.addEventListener("loadedmetadata", handleMeta);
    audio.addEventListener("durationchange", handleMeta);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);

    return () => {
      audio.removeEventListener("timeupdate", handleTime);
      audio.removeEventListener("loadedmetadata", handleMeta);
      audio.removeEventListener("durationchange", handleMeta);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
    };
  }, []);

  async function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      try {
        await audio.play();
      } catch {
        setPlaying(false);
      }
    }
  }

  const progress =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="flex min-w-[195px] items-center gap-2.5 rounded-xl border border-white/15 bg-black/35 px-2.5 py-2">
      <audio ref={audioRef} src={src} preload="metadata" className="hidden" />
      <button
        type="button"
        onClick={togglePlay}
        aria-label={playing ? pauseLabel : playLabel}
        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
          isOwn
            ? "chat-bubble-own-btn hover:opacity-90"
            : "bg-[#E22227] text-white hover:bg-[#c81b20]"
        }`}
      >
        {playing ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4 translate-x-0.5" fill="currentColor">
            <polygon points="6,4 20,12 6,20" />
          </svg>
        )}
      </button>

      <div className="min-w-0 flex-1">
        <div
          role="slider"
          aria-label={playLabel}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          onClick={(e) => {
            const audio = audioRef.current;
            if (!audio || !duration) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(
              0,
              Math.min(1, (e.clientX - rect.left) / rect.width),
            );
            audio.currentTime = ratio * duration;
            setCurrentTime(audio.currentTime);
          }}
          onKeyDown={(e) => {
            const audio = audioRef.current;
            if (!audio || !duration) return;
            if (e.key === "ArrowRight") {
              audio.currentTime = Math.min(duration, audio.currentTime + 5);
            } else if (e.key === "ArrowLeft") {
              audio.currentTime = Math.max(0, audio.currentTime - 5);
            }
          }}
          className="h-1.5 w-full cursor-pointer overflow-hidden rounded-full bg-white/20"
        >
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${progress}%`,
              backgroundColor: isOwn
                ? "var(--theme-bubble-own-btn-bg)"
                : "var(--theme-accent)",
            }}
          />
        </div>
        <div className="mt-1 flex items-center justify-between text-[10px] text-white/75 tabular-nums">
          <span>{formatClockDuration(currentTime)}</span>
          <span>{formatClockDuration(duration)}</span>
        </div>
      </div>
    </div>
  );
}

function VideoPreview({
  src,
  playLabel,
  compact,
}: {
  src: string;
  playLabel: string;
  compact: boolean;
}) {
  const [activated, setActivated] = useState(false);

  if (activated) {
    return (
      <video
        src={src}
        controls
        autoPlay
        playsInline
        className={`w-full rounded-xl border border-white/15 bg-black object-contain ${
          compact ? "max-h-44" : "max-h-72"
        }`}
      />
    );
  }

  return (
    <button
      type="button"
      onClick={() => setActivated(true)}
      aria-label={playLabel}
      className="group relative block w-full overflow-hidden rounded-xl border border-white/15 bg-black text-left"
    >
      <video
        src={src}
        preload="metadata"
        muted
        playsInline
        className={`pointer-events-none w-full object-cover opacity-85 transition group-hover:opacity-100 ${
          compact ? "max-h-40" : "max-h-64"
        }`}
      />
      <span className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-black/35">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#E22227] text-white shadow-lg transition group-hover:scale-105">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5 translate-x-0.5"
            fill="currentColor"
            aria-hidden="true"
          >
            <polygon points="6,4 20,12 6,20" />
          </svg>
        </span>
        <span className="rounded-full bg-black/75 px-2.5 py-0.5 text-[10px] font-bold text-white">
          {playLabel}
        </span>
      </span>
    </button>
  );
}

export default function ChatMessageBubble({
  message,
  isOwn,
  senderLabel,
  compact = false,
}: {
  message: ApiChatMessage;
  isOwn: boolean;
  senderLabel: string;
  compact?: boolean;
}) {
  const { language } = useTranslations();
  const chatCopy = extraTranslations[language].chat;

  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    if (!lightboxOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [lightboxOpen]);

  const msgType = message.message_type ?? "text";
  const safeMediaUrl = isSafeMediaUrl(message.media_url)
    ? message.media_url
    : null;

  const hasValidLocation =
    msgType === "location" &&
    typeof message.location_lat === "number" &&
    typeof message.location_lng === "number" &&
    Number.isFinite(message.location_lat) &&
    Number.isFinite(message.location_lng);

  // Determine delivery / seen status for outgoing messages
  const isSeen = Boolean(
    message.seen_at ||
      (message.sender_role === "client"
        ? message.is_read_by_admin
        : message.is_read_by_client),
  );
  const isDelivered = Boolean(isSeen || message.delivered_at);
  const seenTimeLabel = message.seen_at
    ? formatChatLocalTime(message.seen_at)
    : "";

  const statusText = isSeen
    ? seenTimeLabel && !compact
      ? `${chatCopy.statusSeen} · ${seenTimeLabel}`
      : chatCopy.statusSeen
    : isDelivered
      ? chatCopy.statusDelivered
      : chatCopy.statusSent;

  const statusTooltip = isSeen
    ? seenTimeLabel
      ? `${chatCopy.seenAtPrefix} ${seenTimeLabel}`
      : chatCopy.statusSeen
    : isDelivered
      ? chatCopy.statusDelivered
      : chatCopy.statusSent;

  const timeText = formatChatLocalTime(message.created_at);

  return (
    <>
      <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
        <div
          className={`${compact ? "max-w-[88%]" : "max-w-[85%] sm:max-w-[75%]"} rounded-2xl ${
            compact ? "px-3 py-2" : "px-4 py-3"
          } ${
            isOwn
              ? "chat-bubble-own rounded-br-sm"
              : "rounded-bl-sm border border-white/12 bg-white/[0.08] text-gray-100"
          }`}
        >
          {/* Sender label */}
          <p
            className={`mb-1 text-[10px] font-bold uppercase tracking-wider ${
              isOwn ? "text-red-100/85" : "text-red-300"
            }`}
          >
            {senderLabel}
          </p>

          {/* Media / Location content */}
          {msgType === "image" && safeMediaUrl && (
            <div className="mb-1.5">
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group relative block w-full overflow-hidden rounded-xl border border-white/15 bg-black/30 text-left"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeMediaUrl}
                  alt={message.message || chatCopy.photoLabel}
                  loading="lazy"
                  className={`w-full object-cover transition group-hover:opacity-95 ${
                    compact ? "max-h-44" : "max-h-72"
                  }`}
                />
                <span className="absolute right-2 bottom-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                  {chatCopy.tapToEnlarge}
                </span>
              </button>
            </div>
          )}

          {msgType === "video" && safeMediaUrl && (
            <div className="mb-1.5">
              <VideoPreview
                src={safeMediaUrl}
                playLabel={chatCopy.playVideoLabel}
                compact={compact}
              />
            </div>
          )}

          {msgType === "voice" && safeMediaUrl && (
            <div className="mb-1.5">
              <VoicePlayer
                src={safeMediaUrl}
                initialDuration={message.media_duration_sec}
                isOwn={isOwn}
                playLabel={chatCopy.playVoiceLabel}
                pauseLabel={chatCopy.pauseVoiceLabel}
              />
            </div>
          )}

          {hasValidLocation &&
            typeof message.location_lat === "number" &&
            typeof message.location_lng === "number" && (
              <div className="mb-1.5 min-w-[210px] space-y-2">
                <LocationMiniMap
                  lat={message.location_lat}
                  lng={message.location_lng}
                  compact={compact}
                />
                <div className="rounded-xl border border-white/15 bg-black/30 px-2.5 py-2">
                  <p className="text-xs font-bold text-white">
                    {message.location_label || chatCopy.locationLabel}
                  </p>
                  <p className="mt-0.5 text-[10px] text-white/70 tabular-nums">
                    {message.location_lat.toFixed(5)},{" "}
                    {message.location_lng.toFixed(5)}
                  </p>
                  <a
                    href={buildOpenStreetMapUrl(
                      message.location_lat,
                      message.location_lng,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                      isOwn
                        ? "chat-bubble-own-btn hover:opacity-90"
                        : "border border-red-400/40 bg-red-500/20 text-red-200 hover:bg-red-500/30"
                    }`}
                  >
                    <span>{chatCopy.locationOpenOsmBtn}</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            )}

          {/* Text body or optional caption (avoid duplicating location_label) */}
          {message.message &&
            !(
              msgType === "location" &&
              message.location_label &&
              message.message.trim() === message.location_label.trim()
            ) && (
              <p
                className={`whitespace-pre-wrap break-words ${
                  compact ? "text-xs leading-5" : "text-sm leading-6"
                }`}
              >
                {message.message}
              </p>
            )}

          {/* Timestamp + Delivery / Seen status ticks */}
          <div
            className={`mt-1.5 flex items-center justify-end gap-1.5 text-[10px] tabular-nums ${
              isOwn ? "text-red-100/80" : "text-gray-400"
            }`}
          >
            <span>{timeText}</span>

            {isOwn && (
              <span
                title={statusTooltip}
                aria-label={statusTooltip}
                className={`inline-flex items-center gap-0.5 font-semibold ${
                  isSeen ? "text-emerald-200" : "text-white/75"
                }`}
              >
                {isDelivered ? (
                  <svg
                    viewBox="0 0 20 14"
                    className="h-3.5 w-4 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M1.5 7.5 5 11l6.5-8" />
                    <path d="M7.5 7.5 11 11l7.5-8" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 16 14"
                    className="h-3.5 w-3.5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M2 7.5 6 11l8-8" />
                  </svg>
                )}
                <span>{statusText}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Full-size Image Lightbox */}
      {lightboxOpen && safeMediaUrl && msgType === "image" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={chatCopy.photoLabel}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label={chatCopy.closeBtn}
            className="fixed top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-base font-bold text-white transition hover:bg-white/15"
          >
            ✕
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={safeMediaUrl}
            alt={message.message || chatCopy.photoLabel}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[94vw] rounded-2xl border border-white/15 object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
}
