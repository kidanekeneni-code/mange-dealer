import { useSyncExternalStore } from "react";

export const SAVED_LISTINGS_STORAGE_KEY = "mengistuSavedListings";
export const SAVED_LISTINGS_CHANGE_EVENT = "mengistu:saved-listings-changed";

const EMPTY_RAW_SNAPSHOT = "[]";

export function readBrowserSavedListingIds(): string[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(SAVED_LISTINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

export function writeBrowserSavedListingIds(ids: string[]): string[] {
  const unique = Array.from(new Set(ids));
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(
        SAVED_LISTINGS_STORAGE_KEY,
        JSON.stringify(unique),
      );
      window.dispatchEvent(new Event(SAVED_LISTINGS_CHANGE_EVENT));
    } catch {
      // Ignore storage quota errors
    }
  }
  return unique;
}

function subscribeBrowserSavedListings(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === SAVED_LISTINGS_STORAGE_KEY) {
      onStoreChange();
    }
  };

  window.addEventListener(SAVED_LISTINGS_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(SAVED_LISTINGS_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", handleStorage);
  };
}

function getClientRawSnapshot(): string {
  if (typeof window === "undefined") {
    return EMPTY_RAW_SNAPSHOT;
  }

  try {
    return (
      window.localStorage.getItem(SAVED_LISTINGS_STORAGE_KEY) ??
      EMPTY_RAW_SNAPSHOT
    );
  } catch {
    return EMPTY_RAW_SNAPSHOT;
  }
}

function getServerRawSnapshot(): string {
  return EMPTY_RAW_SNAPSHOT;
}

export function useBrowserSavedListingIds(): string[] {
  const raw = useSyncExternalStore(
    subscribeBrowserSavedListings,
    getClientRawSnapshot,
    getServerRawSnapshot,
  );

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}
