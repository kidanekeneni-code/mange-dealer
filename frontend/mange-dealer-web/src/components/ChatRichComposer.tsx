"use client";

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import {
  uploadChatMediaApi,
  type ApiRichChatPayload,
} from "../lib/api";
import {
  CHAT_IMAGE_MAX_BYTES,
  CHAT_VIDEO_MAX_BYTES,
  CHAT_VOICE_MAX_BYTES,
  CHAT_VOICE_MAX_SECONDS,
  compressChatImage,
  fileToDemoMediaUrl,
  formatClockDuration,
} from "../lib/chatMedia";
import { useTranslations } from "../lib/i18n";
import { extraTranslations } from "../lib/i18nExtra";
import ChatLocationPickerModal from "./ChatLocationPickerModal";

type ChatRichComposerProps = {
  onSendMessage: (payload: ApiRichChatPayload) => Promise<void>;
  onTypingChange?: (isTyping: boolean) => void;
  placeholder: string;
  sendLabel: string;
  sendingLabel: string;
  sending?: boolean;
  disabled?: boolean;
  compact?: boolean;
  isDemo?: boolean;
};

type RecordedVoiceState = {
  blob: Blob;
  mimeType: string;
  durationSec: number;
  previewUrl: string;
};

function pickSupportedAudioMime(): string {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
    "audio/ogg",
  ];
  for (const mime of candidates) {
    if (
      typeof MediaRecorder.isTypeSupported === "function" &&
      MediaRecorder.isTypeSupported(mime)
    ) {
      return mime;
    }
  }
  return "";
}

export default function ChatRichComposer({
  onSendMessage,
  onTypingChange,
  placeholder,
  sendLabel,
  sendingLabel,
  sending = false,
  disabled = false,
  compact = false,
  isDemo = false,
}: ChatRichComposerProps) {
  const { language } = useTranslations();
  const chatCopy = extraTranslations[language].chat;

  const [draft, setDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [locationOpen, setLocationOpen] = useState(false);

  // Voice recording state
  const [recording, setRecording] = useState(false);
  const [recordingSec, setRecordingSec] = useState(0);
  const [recordedVoice, setRecordedVoice] = useState<RecordedVoiceState | null>(
    null,
  );

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const recordTimerRef = useRef<number | null>(null);
  const recordStartedAtRef = useRef<number>(0);
  const autoSendOnStopRef = useRef<boolean>(false);
  const cancelledRecordingRef = useRef<boolean>(false);

  // Typing throttle refs
  const lastTypingSentAtRef = useRef<number>(0);
  const typingStopTimerRef = useRef<number | null>(null);
  const isTypingActiveRef = useRef<boolean>(false);

  const busy = sending || uploading || disabled;

  // Cleanup timers, streams, and object URLs on unmount
  useEffect(() => {
    return () => {
      if (recordTimerRef.current !== null) {
        window.clearInterval(recordTimerRef.current);
      }
      if (typingStopTimerRef.current !== null) {
        window.clearTimeout(typingStopTimerRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    const url = recordedVoice?.previewUrl;
    return () => {
      if (url && url.startsWith("blob:")) {
        URL.revokeObjectURL(url);
      }
    };
  }, [recordedVoice]);

  function notifyTyping(active: boolean) {
    if (!onTypingChange) return;
    const now = Date.now();
    if (active) {
      if (!isTypingActiveRef.current || now - lastTypingSentAtRef.current >= 2500) {
        isTypingActiveRef.current = true;
        lastTypingSentAtRef.current = now;
        onTypingChange(true);
      }
      if (typingStopTimerRef.current !== null) {
        window.clearTimeout(typingStopTimerRef.current);
      }
      typingStopTimerRef.current = window.setTimeout(() => {
        if (isTypingActiveRef.current) {
          isTypingActiveRef.current = false;
          onTypingChange(false);
        }
      }, 3500);
    } else {
      if (typingStopTimerRef.current !== null) {
        window.clearTimeout(typingStopTimerRef.current);
        typingStopTimerRef.current = null;
      }
      if (isTypingActiveRef.current) {
        isTypingActiveRef.current = false;
        onTypingChange(false);
      }
    }
  }

  async function handleTextSubmit(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setComposerError(null);
    notifyTyping(false);
    try {
      await onSendMessage({
        messageType: "text",
        message: text,
      });
      setDraft("");
    } catch {
      // Parent displays send error
    }
  }

  async function handleImagePicked(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setComposerError(null);
    if (!file.type.startsWith("image/")) {
      setComposerError(chatCopy.unsupportedMedia);
      return;
    }

    setUploading(true);
    notifyTyping(false);
    try {
      const compressed = await compressChatImage(file);
      if (compressed.size > CHAT_IMAGE_MAX_BYTES) {
        setComposerError(chatCopy.imageTooLarge);
        return;
      }

      const caption = draft.trim();
      if (isDemo) {
        const demoUrl = await fileToDemoMediaUrl(compressed);
        await onSendMessage({
          messageType: "image",
          mediaUrl: demoUrl,
          mediaMimeType: compressed.type || "image/jpeg",
          message: caption,
        });
      } else {
        const uploaded = await uploadChatMediaApi(
          compressed,
          compressed.name || "photo.jpg",
        );
        await onSendMessage({
          messageType: "image",
          mediaUrl: uploaded.data.mediaUrl,
          mediaMimeType: uploaded.data.mediaMimeType,
          message: caption,
        });
      }
      if (caption) setDraft("");
    } catch (err) {
      setComposerError(
        err instanceof Error ? err.message : chatCopy.unsupportedMedia,
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleVideoPicked(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setComposerError(null);
    if (!file.type.startsWith("video/")) {
      setComposerError(chatCopy.unsupportedMedia);
      return;
    }
    if (file.size > CHAT_VIDEO_MAX_BYTES) {
      setComposerError(chatCopy.videoTooLarge);
      return;
    }

    setUploading(true);
    notifyTyping(false);
    try {
      const caption = draft.trim();
      if (isDemo) {
        const demoUrl = await fileToDemoMediaUrl(file);
        await onSendMessage({
          messageType: "video",
          mediaUrl: demoUrl,
          mediaMimeType: file.type || "video/mp4",
          message: caption,
        });
      } else {
        const uploaded = await uploadChatMediaApi(
          file,
          file.name || "video.mp4",
        );
        await onSendMessage({
          messageType: "video",
          mediaUrl: uploaded.data.mediaUrl,
          mediaMimeType: uploaded.data.mediaMimeType,
          message: caption,
        });
      }
      if (caption) setDraft("");
    } catch (err) {
      setComposerError(
        err instanceof Error ? err.message : chatCopy.unsupportedMedia,
      );
    } finally {
      setUploading(false);
    }
  }

  function stopStreamTracks() {
    if (recordTimerRef.current !== null) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  async function sendVoiceBlob(blob: Blob, mimeType: string, durationSec: number) {
    if (blob.size > CHAT_VOICE_MAX_BYTES) {
      setComposerError(chatCopy.voiceTooLarge);
      return;
    }

    setUploading(true);
    setComposerError(null);
    try {
      const ext = mimeType.includes("mp4")
        ? "m4a"
        : mimeType.includes("ogg")
          ? "ogg"
          : "webm";

      if (isDemo) {
        const demoUrl = await fileToDemoMediaUrl(blob);
        await onSendMessage({
          messageType: "voice",
          mediaUrl: demoUrl,
          mediaMimeType: mimeType || "audio/webm",
          mediaDurationSec: Math.max(1, Math.round(durationSec)),
        });
      } else {
        const uploaded = await uploadChatMediaApi(blob, `voice.${ext}`);
        await onSendMessage({
          messageType: "voice",
          mediaUrl: uploaded.data.mediaUrl,
          mediaMimeType: uploaded.data.mediaMimeType,
          mediaDurationSec: Math.max(1, Math.round(durationSec)),
        });
      }
      setRecordedVoice(null);
    } catch (err) {
      setComposerError(
        err instanceof Error ? err.message : chatCopy.unsupportedMedia,
      );
    } finally {
      setUploading(false);
    }
  }

  async function startVoiceRecording() {
    if (busy || recording) return;
    setComposerError(null);

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setComposerError(chatCopy.micPermissionError);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const preferredMime = pickSupportedAudioMime();
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      cancelledRecordingRef.current = false;
      autoSendOnStopRef.current = false;
      recordStartedAtRef.current = Date.now();

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stopStreamTracks();
        setRecording(false);
        const elapsed = Math.max(
          1,
          Math.round((Date.now() - recordStartedAtRef.current) / 1000),
        );
        if (cancelledRecordingRef.current) {
          audioChunksRef.current = [];
          return;
        }
        const finalMime =
          recorder.mimeType || preferredMime || "audio/webm";
        const blob = new Blob(audioChunksRef.current, { type: finalMime });
        audioChunksRef.current = [];
        if (blob.size === 0) return;

        if (autoSendOnStopRef.current) {
          void sendVoiceBlob(blob, finalMime, elapsed);
        } else {
          setRecordedVoice({
            blob,
            mimeType: finalMime,
            durationSec: elapsed,
            previewUrl: URL.createObjectURL(blob),
          });
        }
      };

      recorder.start(250);
      setRecordedVoice(null);
      setRecordingSec(0);
      setRecording(true);
      notifyTyping(false);

      recordTimerRef.current = window.setInterval(() => {
        const secs = Math.floor(
          (Date.now() - recordStartedAtRef.current) / 1000,
        );
        setRecordingSec(secs);
        if (secs >= CHAT_VOICE_MAX_SECONDS) {
          if (
            mediaRecorderRef.current &&
            mediaRecorderRef.current.state === "recording"
          ) {
            mediaRecorderRef.current.stop();
          }
        }
      }, 500);
    } catch {
      stopStreamTracks();
      setComposerError(chatCopy.micPermissionError);
    }
  }

  function stopVoiceRecording(sendImmediately: boolean) {
    autoSendOnStopRef.current = sendImmediately;
    cancelledRecordingRef.current = false;
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      stopStreamTracks();
      setRecording(false);
    }
  }

  function cancelVoiceRecording() {
    cancelledRecordingRef.current = true;
    autoSendOnStopRef.current = false;
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === "recording"
    ) {
      mediaRecorderRef.current.stop();
    } else {
      stopStreamTracks();
      setRecording(false);
    }
    setRecordedVoice(null);
    setRecordingSec(0);
  }

  async function handleSendLocation(loc: {
    lat: number;
    lng: number;
    label: string;
  }) {
    setComposerError(null);
    notifyTyping(false);
    await onSendMessage({
      messageType: "location",
      locationLat: loc.lat,
      locationLng: loc.lng,
      locationLabel: loc.label || chatCopy.locationLabel,
      message: loc.label || chatCopy.locationLabel,
    });
    setLocationOpen(false);
  }

  return (
    <div className="space-y-2">
      {/* Hidden native file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        onChange={handleImagePicked}
        className="hidden"
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        onChange={handleVideoPicked}
        className="hidden"
      />

      {composerError && (
        <p className="rounded-xl border border-amber-400/35 bg-amber-500/15 px-3 py-1.5 text-[11px] font-medium text-amber-200">
          {composerError}
        </p>
      )}

      {uploading && (
        <p className="flex items-center gap-2 text-[11px] font-semibold text-red-300">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#E22227]" />
          <span>{chatCopy.uploadingMedia}</span>
        </p>
      )}

      {/* Voice Recording Bar */}
      {recording ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-red-400/40 bg-red-500/15 px-3 py-2">
          <div className="flex items-center gap-2 text-xs font-bold text-red-200">
            <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#E22227]" />
            <span>{chatCopy.recordingLabel}</span>
            <span className="tabular-nums text-white">
              {formatClockDuration(recordingSec)} /{" "}
              {formatClockDuration(CHAT_VOICE_MAX_SECONDS)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={cancelVoiceRecording}
              className="rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] font-bold text-gray-200 transition hover:bg-white/10"
            >
              {chatCopy.cancelRecordingBtn}
            </button>
            <button
              type="button"
              onClick={() => stopVoiceRecording(false)}
              className="rounded-full border border-white/20 bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-white/20"
            >
              {chatCopy.stopRecordingBtn}
            </button>
            <button
              type="button"
              onClick={() => stopVoiceRecording(true)}
              className="rounded-full bg-[#E22227] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#c81b20]"
            >
              {chatCopy.sendVoiceBtn}
            </button>
          </div>
        </div>
      ) : recordedVoice ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-3 py-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <audio
              src={recordedVoice.previewUrl}
              controls
              className="h-8 max-w-full flex-1"
            />
            <span className="shrink-0 text-[11px] font-semibold text-gray-300 tabular-nums">
              {formatClockDuration(recordedVoice.durationSec)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={cancelVoiceRecording}
              disabled={busy}
              className="rounded-full border border-white/15 bg-black/50 px-2.5 py-1 text-[11px] font-bold text-gray-200 transition hover:bg-white/10 disabled:opacity-50"
            >
              {chatCopy.cancelRecordingBtn}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                void sendVoiceBlob(
                  recordedVoice.blob,
                  recordedVoice.mimeType,
                  recordedVoice.durationSec,
                )
              }
              className="rounded-full bg-[#E22227] px-3 py-1 text-[11px] font-bold text-white transition hover:bg-[#c81b20] disabled:opacity-50"
            >
              {busy ? sendingLabel : chatCopy.sendVoiceBtn}
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Attachment action buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => imageInputRef.current?.click()}
              title={chatCopy.attachImageBtn}
              aria-label={chatCopy.attachImageBtn}
              className={`inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] font-semibold text-gray-200 transition hover:border-red-400/40 hover:bg-white/[0.1] hover:text-white disabled:opacity-50 ${
                compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-red-300"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <circle cx="8.5" cy="10" r="1.5" />
                <path d="m21 15-5-5L5 19" />
              </svg>
              <span>{chatCopy.photoLabel}</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => videoInputRef.current?.click()}
              title={chatCopy.attachVideoBtn}
              aria-label={chatCopy.attachVideoBtn}
              className={`inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] font-semibold text-gray-200 transition hover:border-red-400/40 hover:bg-white/[0.1] hover:text-white disabled:opacity-50 ${
                compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-red-300"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="2" y="6" width="14" height="12" rx="2" />
                <path d="m16 10 6-3v10l-6-3z" />
              </svg>
              <span>{chatCopy.videoLabel}</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => void startVoiceRecording()}
              title={chatCopy.recordVoiceBtn}
              aria-label={chatCopy.recordVoiceBtn}
              className={`inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] font-semibold text-gray-200 transition hover:border-red-400/40 hover:bg-white/[0.1] hover:text-white disabled:opacity-50 ${
                compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-red-300"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="9" y="2" width="6" height="12" rx="3" />
                <path d="M5 10a7 7 0 0 0 14 0" />
                <line x1="12" y1="17" x2="12" y2="22" />
              </svg>
              <span>{chatCopy.voiceLabel}</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() => setLocationOpen(true)}
              title={chatCopy.shareLocationBtn}
              aria-label={chatCopy.shareLocationBtn}
              className={`inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] font-semibold text-gray-200 transition hover:border-red-400/40 hover:bg-white/[0.1] hover:text-white disabled:opacity-50 ${
                compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
              }`}
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5 text-red-300"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>{chatCopy.locationLabel}</span>
            </button>
          </div>

          {/* Text input + Send button */}
          <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (e.target.value.trim().length > 0) {
                  notifyTyping(true);
                } else {
                  notifyTyping(false);
                }
              }}
              onBlur={() => notifyTyping(false)}
              placeholder={placeholder}
              maxLength={2000}
              disabled={busy}
              className={`min-w-0 flex-1 border border-white/15 bg-black/60 text-white placeholder-gray-500 outline-none focus:border-[#E22227]/60 disabled:opacity-60 ${
                compact
                  ? "rounded-full px-3.5 py-2 text-xs"
                  : "rounded-2xl px-4 py-3 text-sm"
              }`}
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className={`shrink-0 font-bold text-white transition bg-[#E22227] hover:bg-[#c81b20] disabled:opacity-50 ${
                compact
                  ? "rounded-full px-4 py-2 text-xs"
                  : "rounded-2xl px-5 py-3 text-sm"
              }`}
            >
              {sending ? sendingLabel : sendLabel}
            </button>
          </form>
        </>
      )}

      {/* Location Picker Modal */}
      <ChatLocationPickerModal
        open={locationOpen}
        onClose={() => setLocationOpen(false)}
        onSendLocation={handleSendLocation}
        sending={sending}
      />
    </div>
  );
}
