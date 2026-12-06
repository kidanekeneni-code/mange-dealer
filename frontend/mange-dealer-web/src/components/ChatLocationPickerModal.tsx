"use client";

import "leaflet/dist/leaflet.css";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useTranslations } from "../lib/i18n";
import { extraTranslations } from "../lib/i18nExtra";

const ADDIS_ABABA_DEFAULT = {
  lat: 9.0192,
  lng: 38.7525,
};

const RED_PIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 42" width="32" height="42" aria-hidden="true">
  <path d="M16 1C8.268 1 2 7.268 2 15c0 10.2 14 25.5 14 25.5S30 25.2 30 15C30 7.268 23.732 1 16 1z" fill="#E22227" stroke="#6C0102" stroke-width="2"/>
  <circle cx="16" cy="15" r="5.5" fill="#FFFFFF"/>
</svg>`;

type NominatimResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
};

type ChatLocationPickerModalProps = {
  open: boolean;
  onClose: () => void;
  onSendLocation: (payload: {
    lat: number;
    lng: number;
    label: string;
  }) => Promise<void> | void;
  sending?: boolean;
};

export default function ChatLocationPickerModal({
  open,
  onClose,
  onSendLocation,
  sending = false,
}: ChatLocationPickerModalProps) {
  const { language } = useTranslations();
  const chatCopy = extraTranslations[language].chat;

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const markerRef = useRef<import("leaflet").Marker | null>(null);

  const [coords, setCoords] = useState<{ lat: number; lng: number }>(
    ADDIS_ABABA_DEFAULT,
  );
  const [placeLabel, setPlaceLabel] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<NominatimResult[]>([]);
  const [searchEmpty, setSearchEmpty] = useState(false);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState<string | null>(null);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !sending) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, sending]);

  // Initialize Leaflet map when modal opens
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let localMap: import("leaflet").Map | null = null;

    async function initMap() {
      const container = mapContainerRef.current;
      if (!container || typeof window === "undefined") return;

      try {
        const L = await import("leaflet");
        if (cancelled || !mapContainerRef.current) return;

        const containerWithId = mapContainerRef.current as HTMLDivElement & {
          _leaflet_id?: number;
        };
        if (containerWithId._leaflet_id) {
          delete containerWithId._leaflet_id;
          containerWithId.innerHTML = "";
        }

        const map = L.map(mapContainerRef.current, {
          center: [ADDIS_ABABA_DEFAULT.lat, ADDIS_ABABA_DEFAULT.lng],
          zoom: 13,
          zoomControl: true,
          scrollWheelZoom: true,
          dragging: true,
          touchZoom: true,
        });

        localMap = map;
        mapRef.current = map;

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map);

        const pinIcon = L.divIcon({
          className: "mengistu-map-pin",
          html: RED_PIN_SVG,
          iconSize: [32, 42],
          iconAnchor: [16, 42],
        });

        const marker = L.marker(
          [ADDIS_ABABA_DEFAULT.lat, ADDIS_ABABA_DEFAULT.lng],
          {
            icon: pinIcon,
            draggable: true,
          },
        ).addTo(map);

        markerRef.current = marker;

        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          setCoords({ lat: pos.lat, lng: pos.lng });
          setGeoError(null);
        });

        map.on("click", (ev: import("leaflet").LeafletMouseEvent) => {
          const { lat, lng } = ev.latlng;
          marker.setLatLng([lat, lng]);
          setCoords({ lat, lng });
          setGeoError(null);
        });

        requestAnimationFrame(() => {
          if (!cancelled) {
            map.invalidateSize();
          }
        });
      } catch {
        // Fallback: user can still submit selected coords or retry
      }
    }

    void initMap();

    return () => {
      cancelled = true;
      markerRef.current = null;
      mapRef.current = null;
      if (localMap) {
        localMap.remove();
        localMap = null;
      }
    };
  }, [open]);

  if (!open) return null;

  function movePinTo(lat: number, lng: number, zoom = 15) {
    setCoords({ lat, lng });
    setGeoError(null);
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    }
    if (mapRef.current) {
      mapRef.current.setView([lat, lng], zoom, { animate: true });
    }
  }

  async function handleSearchPlaces(e: FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q || searching) return;

    setSearching(true);
    setSearchEmpty(false);
    setGeoError(null);

    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
        q,
      )}`;
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
        },
      });
      if (!res.ok) {
        throw new Error("search failed");
      }
      const rows = (await res.json()) as NominatimResult[];
      const valid = Array.isArray(rows) ? rows : [];
      setSearchResults(valid);
      setSearchEmpty(valid.length === 0);
    } catch {
      setSearchResults([]);
      setSearchEmpty(true);
    } finally {
      setSearching(false);
    }
  }

  function handleSelectResult(item: NominatimResult) {
    const lat = Number(item.lat);
    const lng = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    movePinTo(lat, lng, 16);
    const shortName = item.display_name.split(",").slice(0, 2).join(", ").trim();
    setPlaceLabel(shortName || item.display_name.slice(0, 120));
    setSearchResults([]);
    setSearchEmpty(false);
  }

  function handleUseCurrentLocation() {
    if (locating) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGeoError(chatCopy.locationGeoError);
      return;
    }

    setLocating(true);
    setGeoError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        movePinTo(pos.coords.latitude, pos.coords.longitude, 16);
      },
      () => {
        setLocating(false);
        setGeoError(chatCopy.locationGeoError);
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 30000,
      },
    );
  }

  async function handleConfirmSend() {
    if (sending) return;
    await onSendLocation({
      lat: Number(coords.lat.toFixed(6)),
      lng: Number(coords.lng.toFixed(6)),
      label: placeLabel.trim(),
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={chatCopy.locationModalTitle}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !sending) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#0e1015] text-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 bg-[#14171f] px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h3 className="font-heading text-base font-black text-white sm:text-lg">
              {chatCopy.locationModalTitle}
            </h3>
            <p className="mt-0.5 text-xs text-gray-400">
              {chatCopy.locationModalSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            aria-label={chatCopy.closeBtn}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-gray-300 transition hover:bg-white/[0.14] hover:text-white disabled:opacity-50"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5">
          {/* Place search via OpenStreetMap Nominatim */}
          <form onSubmit={handleSearchPlaces} className="flex gap-2">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={chatCopy.locationSearchPlaceholder}
              className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-xs text-white placeholder-gray-500 outline-none focus:border-[#E22227]/60 sm:text-sm"
            />
            <button
              type="submit"
              disabled={searching || !searchQuery.trim()}
              className="shrink-0 rounded-xl border border-white/15 bg-white/[0.08] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-white/[0.16] disabled:opacity-50"
            >
              {searching ? chatCopy.locationSearching : chatCopy.locationSearchBtn}
            </button>
          </form>

          {searchResults.length > 0 && (
            <ul className="max-h-36 divide-y divide-white/10 overflow-y-auto rounded-xl border border-white/15 bg-black/70">
              {searchResults.map((item) => (
                <li key={item.place_id}>
                  <button
                    type="button"
                    onClick={() => handleSelectResult(item)}
                    className="w-full px-3 py-2 text-left text-xs text-gray-200 transition hover:bg-white/[0.08] hover:text-white"
                  >
                    {item.display_name}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {searchEmpty && (
            <p className="text-xs text-amber-300">{chatCopy.locationNoResults}</p>
          )}

          {/* Optional GPS button */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-400/35 bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-200 transition hover:bg-red-500/25 disabled:opacity-50"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-3.5 w-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
              </svg>
              <span>
                {locating
                  ? chatCopy.locationLocating
                  : chatCopy.locationUseCurrentBtn}
              </span>
            </button>

            <span className="text-[11px] font-medium text-gray-400 tabular-nums">
              {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </span>
          </div>

          {geoError && (
            <p className="rounded-xl border border-amber-400/30 bg-amber-500/15 px-3 py-2 text-xs text-amber-200">
              {geoError}
            </p>
          )}

          {/* Interactive OpenStreetMap / Leaflet Map */}
          <div className="relative isolate z-0 overflow-hidden rounded-2xl border border-white/15">
            <div
              ref={mapContainerRef}
              aria-label={chatCopy.locationTapMapHint}
              className="mengistu-leaflet-map h-[220px] w-full bg-[#14161b] sm:h-[260px]"
            />
          </div>
          <p className="text-[11px] text-gray-400">
            {chatCopy.locationTapMapHint}
          </p>

          {/* Optional Place Label */}
          <div>
            <label className="mb-1 block text-xs font-bold text-gray-300">
              {chatCopy.locationPlaceNameLabel}
            </label>
            <input
              type="text"
              maxLength={200}
              value={placeLabel}
              onChange={(e) => setPlaceLabel(e.target.value)}
              placeholder={chatCopy.locationPlaceNamePlaceholder}
              className="w-full rounded-xl border border-white/15 bg-black/60 px-3 py-2 text-xs text-white placeholder-gray-500 outline-none focus:border-[#E22227]/60 sm:text-sm"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-white/10 bg-[#14171f] px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={onClose}
            disabled={sending}
            className="rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-xs font-bold text-gray-200 transition hover:bg-white/[0.14] disabled:opacity-50"
          >
            {chatCopy.cancelRecordingBtn}
          </button>
          <button
            type="button"
            onClick={handleConfirmSend}
            disabled={sending}
            className="rounded-full bg-[#E22227] px-5 py-2 text-xs font-bold text-white transition hover:bg-[#c81b20] disabled:opacity-50"
          >
            {sending ? chatCopy.sendingBtn : chatCopy.locationSendBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
