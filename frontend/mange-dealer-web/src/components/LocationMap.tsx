"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "../lib/i18n";

type LocationMapProps = {
  address: string;
  title?: string;
  heading?: string;
  latitude?: number | null;
  longitude?: number | null;
  mapLink?: string | null;
  compact?: boolean;
};

const ADDIS_ABABA_CENTER = {
  lat: 9.0192,
  lng: 38.7525,
};

function isValidCoordinatePair(
  lat: number | null | undefined,
  lng: number | null | undefined,
): lat is number {
  return (
    typeof lat === "number" &&
    typeof lng === "number" &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function extractCoordsFromMapLink(
  mapLink: string | null | undefined,
): { lat: number; lng: number } | null {
  if (!mapLink || typeof mapLink !== "string") return null;

  try {
    const url = new URL(mapLink.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;

    // OpenStreetMap ?mlat=..&mlon=..
    const mlat = url.searchParams.get("mlat");
    const mlon = url.searchParams.get("mlon");
    if (mlat && mlon) {
      const lat = Number(mlat);
      const lng = Number(mlon);
      if (isValidCoordinatePair(lat, lng)) {
        return { lat, lng };
      }
    }

    // OpenStreetMap #map=zoom/lat/lon
    const hashMatch = url.hash.match(
      /#map=\d+(?:\.\d+)?\/(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)/,
    );
    if (hashMatch) {
      const lat = Number(hashMatch[1]);
      const lng = Number(hashMatch[2]);
      if (isValidCoordinatePair(lat, lng)) {
        return { lat, lng };
      }
    }

    // Generic coordinate query (?q=lat,lng or ?query=lat,lng)
    const q = url.searchParams.get("q") || url.searchParams.get("query");
    if (q) {
      const pair = q
        .trim()
        .match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
      if (pair) {
        const lat = Number(pair[1]);
        const lng = Number(pair[2]);
        if (isValidCoordinatePair(lat, lng)) {
          return { lat, lng };
        }
      }
    }
  } catch {
    return null;
  }

  return null;
}

const PIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 42" width="32" height="42" aria-hidden="true">
  <path d="M16 1C8.268 1 2 7.268 2 15c0 10.2 14 25.5 14 25.5S30 25.2 30 15C30 7.268 23.732 1 16 1z" fill="var(--theme-accent)" stroke="var(--theme-accent-deep)" stroke-width="2"/>
  <circle cx="16" cy="15" r="5.5" fill="#FFFFFF"/>
</svg>`;

export default function LocationMap({
  address,
  title,
  heading,
  latitude,
  longitude,
  mapLink,
  compact = false,
}: LocationMapProps) {
  const { t } = useTranslations();
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const [mapState, setMapState] = useState<"loading" | "ready" | "error">(
    "loading",
  );

  const directValid = isValidCoordinatePair(latitude, longitude);
  const linkCoords = !directValid ? extractCoordsFromMapLink(mapLink) : null;

  const resolvedLat =
    directValid && typeof latitude === "number"
      ? latitude
      : linkCoords
        ? linkCoords.lat
        : null;
  const resolvedLng =
    directValid && typeof longitude === "number"
      ? longitude
      : linkCoords
        ? linkCoords.lng
        : null;

  const hasCoords = isValidCoordinatePair(resolvedLat, resolvedLng);

  const centerLat = hasCoords ? resolvedLat : ADDIS_ABABA_CENTER.lat;
  const centerLng =
    hasCoords && typeof resolvedLng === "number"
      ? resolvedLng
      : ADDIS_ABABA_CENTER.lng;
  const initialZoom = hasCoords ? 15 : 12;

  const openStreetMapUrl =
    hasCoords && typeof resolvedLng === "number"
      ? `https://www.openstreetmap.org/?mlat=${encodeURIComponent(
          String(resolvedLat),
        )}&mlon=${encodeURIComponent(String(resolvedLng))}#map=15/${encodeURIComponent(
          String(resolvedLat),
        )}/${encodeURIComponent(String(resolvedLng))}`
      : `https://www.openstreetmap.org/search?query=${encodeURIComponent(
          address || "Addis Ababa, Ethiopia",
        )}`;

  useEffect(() => {
    let cancelled = false;
    let mapInstance: import("leaflet").Map | null = null;

    async function initMap() {
      const container = mapContainerRef.current;
      if (!container || typeof window === "undefined") return;

      try {
        const L = await import("leaflet");
        if (cancelled || !mapContainerRef.current) return;

        // Ensure clean mount under React Strict Mode re-mounts
        const containerWithId = mapContainerRef.current as HTMLDivElement & {
          _leaflet_id?: number;
        };
        if (containerWithId._leaflet_id) {
          delete containerWithId._leaflet_id;
          containerWithId.innerHTML = "";
        }

        const map = L.map(mapContainerRef.current, {
          center: [centerLat, centerLng],
          zoom: initialZoom,
          zoomControl: true,
          scrollWheelZoom: false,
          dragging: true,
          touchZoom: true,
          doubleClickZoom: true,
        });

        mapInstance = map;

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map);

        const pinIcon = L.divIcon({
          className: "mengistu-map-pin",
          html: PIN_SVG,
          iconSize: [32, 42],
          iconAnchor: [16, 42],
          popupAnchor: [0, -38],
        });

        const marker = L.marker([centerLat, centerLng], {
          icon: pinIcon,
          title: title || address || "Addis Ababa",
        }).addTo(map);

        const popupEl = document.createElement("div");
        popupEl.style.fontFamily = "inherit";
        popupEl.style.lineHeight = "1.4";

        if (title) {
          const titleNode = document.createElement("strong");
          titleNode.textContent = title;
          titleNode.style.display = "block";
          titleNode.style.marginBottom = "2px";
          popupEl.appendChild(titleNode);
        }

        const addrNode = document.createElement("span");
        addrNode.textContent = address || "Addis Ababa, Ethiopia";
        popupEl.appendChild(addrNode);

        marker.bindPopup(popupEl);

        requestAnimationFrame(() => {
          if (!cancelled) {
            map.invalidateSize();
          }
        });

        if (!cancelled) {
          setMapState("ready");
        }
      } catch {
        if (!cancelled) {
          setMapState("error");
        }
      }
    }

    initMap();

    return () => {
      cancelled = true;
      if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
      }
    };
  }, [centerLat, centerLng, initialZoom, title, address]);

  const mapHeightClass = compact
    ? "h-[200px] sm:h-[220px]"
    : "h-[260px] sm:h-[320px]";

  return (
    <div
      className={
        compact
          ? "mt-4 rounded-2xl border border-white/12 bg-black/35 p-4"
          : "rounded-3xl border border-white/12 bg-white/[0.05] p-6 sm:p-7"
      }
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-400">
            {heading || t.common.locationMapHeading}
          </p>
          <p
            className={
              compact
                ? "font-heading mt-1 text-sm font-black text-white sm:text-base"
                : "font-heading mt-1.5 text-lg font-black text-white sm:text-xl"
            }
          >
            {address}
          </p>
          {hasCoords && typeof resolvedLng === "number" && (
            <p className="mt-1 text-xs text-gray-400 tabular-nums">
              {resolvedLat.toFixed(5)}, {resolvedLng.toFixed(5)}
            </p>
          )}
        </div>

        <a
          href={openStreetMapUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] shrink-0 items-center justify-center rounded-full border border-red-400/40 bg-red-500/15 px-3.5 py-2 text-xs font-bold text-red-200 transition hover:bg-red-500/25 sm:px-4 sm:text-sm"
        >
          {t.common.openInOpenStreetMap} ↗
        </a>
      </div>

      {mapState === "error" ? (
        <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-black/35 p-5">
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-red-300"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white">{address}</p>
              <p className="mt-1 text-xs leading-5 text-gray-300">
                {t.common.mapLoadFailedNote}
              </p>
            </div>
          </div>
        </div>
      ) : hasCoords ? (
        <div className="relative isolate z-0 mt-4 overflow-hidden rounded-2xl border border-white/15">
          <div
            ref={mapContainerRef}
            aria-label={t.common.mapInteractiveNote}
            className={`mengistu-leaflet-map w-full bg-[#14161b] ${mapHeightClass}`}
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_240px]">
          <div className="relative isolate z-0 overflow-hidden rounded-2xl border border-white/15">
            <div
              ref={mapContainerRef}
              aria-label={t.common.mapInteractiveNote}
              className={`mengistu-leaflet-map w-full bg-[#14161b] ${mapHeightClass}`}
            />
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-black/40 p-4">
            <div className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E22227]/20 text-red-300"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white break-words">
                  {address}
                </p>
                <p className="mt-1.5 text-xs leading-5 text-gray-300">
                  {t.common.mapNoCoordsNote}
                </p>
              </div>
            </div>
            <p className="mt-3 border-t border-white/10 pt-2.5 text-[11px] font-semibold text-gray-400">
              {t.common.mapInteractiveNote}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
