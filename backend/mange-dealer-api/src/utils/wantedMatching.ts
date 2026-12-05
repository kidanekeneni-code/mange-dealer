export type SupportedLanguage = "English" | "Afaan Oromo" | "አማርኛ";

export type WantedPropertyType = "house" | "apartment" | "land" | "car";
export type WantedListingType = "sale" | "rent";

export type WantedRequestMatchInput = {
  id?: string;
  user_id?: string | null;
  property_type: string;
  listing_type?: string | null;
  place?: string | null;
  budget?: number | string | null;
  bedrooms?: number | null;
  language?: string | null;
};

export type PublishListingMatchInput = {
  listingId: string;
  title: string;
  category: "real_estate" | "vehicle";
  listingType: "sale" | "rent";
  propertyType?: string | null;
  bedrooms?: number | null;
  price: number;
  currency: string;
  city: string;
  region?: string | null;
  address?: string | null;
};

export function normalizeSupportedLanguage(
  value: unknown,
): SupportedLanguage {
  if (typeof value !== "string") return "English";
  const trimmed = value.trim();
  if (trimmed === "English" || trimmed.toLowerCase() === "en") {
    return "English";
  }
  if (
    trimmed === "Afaan Oromo" ||
    trimmed === "Afaan Oromoo" ||
    trimmed.toLowerCase() === "om"
  ) {
    return "Afaan Oromo";
  }
  if (
    trimmed === "አማርኛ" ||
    trimmed.toLowerCase() === "am" ||
    trimmed.toLowerCase() === "amharic"
  ) {
    return "አማርኛ";
  }
  return "English";
}

export function normalizeListingTypeToWantedType(
  category: "real_estate" | "vehicle",
  propertyType?: string | null,
): WantedPropertyType | string {
  if (category === "vehicle") {
    return "car";
  }
  const normalized = (propertyType ?? "").trim().toLowerCase();
  if (normalized.includes("apartment") || normalized.includes("condo")) {
    return "apartment";
  }
  if (normalized.includes("land") || normalized.includes("plot")) {
    return "land";
  }
  if (
    normalized.includes("house") ||
    normalized.includes("villa") ||
    normalized.includes("home")
  ) {
    return "house";
  }
  return normalized || "house";
}

function buildPlaceCandidates(listing: PublishListingMatchInput): string[] {
  const rawParts = [listing.city, listing.region, listing.address]
    .map((part) => (typeof part === "string" ? part.trim().toLowerCase() : ""))
    .filter(Boolean);

  const candidates = new Set<string>(rawParts);
  if (listing.city?.trim() && listing.region?.trim()) {
    candidates.add(
      `${listing.city.trim().toLowerCase()}, ${listing.region.trim().toLowerCase()}`,
    );
    candidates.add(
      `${listing.region.trim().toLowerCase()}, ${listing.city.trim().toLowerCase()}`,
    );
  }
  return Array.from(candidates);
}

/**
 * Simple, deterministic wanted-request matching rules:
 * 1) Type must match (house | apartment | land | car) and sale/rent matches when set.
 * 2) Place must match (same city/place text, case-insensitive, or one contains the other);
 *    if no place was provided, fall back safely without filtering by place.
 * 3) If budget is provided (> 0), listing price must be <= budget;
 *    if no exact budget was given, fall back to matching type and place.
 * 4) If bedrooms were provided (> 0) AND type is house/apartment, require listing bedrooms >= wanted bedrooms;
 *    ignore bedrooms for land/car.
 */
export function doesWantedRequestMatchListing(
  wanted: WantedRequestMatchInput,
  listing: PublishListingMatchInput,
): boolean {
  const wantedType = (wanted.property_type ?? "").trim().toLowerCase();
  const listingTypeKey = normalizeListingTypeToWantedType(
    listing.category,
    listing.propertyType,
  );

  if (!wantedType || wantedType !== listingTypeKey) {
    return false;
  }

  const wantedListingType = (wanted.listing_type ?? "").trim().toLowerCase();
  if (
    (wantedListingType === "sale" || wantedListingType === "rent") &&
    wantedListingType !== listing.listingType
  ) {
    return false;
  }

  const wantedPlace = (wanted.place ?? "").trim().toLowerCase();
  if (wantedPlace) {
    const candidates = buildPlaceCandidates(listing);
    const placeMatches = candidates.some(
      (candidate) =>
        candidate === wantedPlace ||
        candidate.includes(wantedPlace) ||
        wantedPlace.includes(candidate),
    );
    if (!placeMatches) {
      return false;
    }
  }

  const rawBudget =
    wanted.budget !== null && wanted.budget !== undefined && wanted.budget !== ""
      ? Number(wanted.budget)
      : null;

  if (rawBudget !== null && Number.isFinite(rawBudget) && rawBudget > 0) {
    if (!Number.isFinite(listing.price) || listing.price > rawBudget) {
      return false;
    }
  }

  if (wantedType === "house" || wantedType === "apartment") {
    const wantedBedrooms =
      wanted.bedrooms !== null && wanted.bedrooms !== undefined
        ? Number(wanted.bedrooms)
        : null;

    if (
      wantedBedrooms !== null &&
      Number.isFinite(wantedBedrooms) &&
      wantedBedrooms > 0
    ) {
      const listingBedrooms =
        listing.bedrooms !== null && listing.bedrooms !== undefined
          ? Number(listing.bedrooms)
          : 0;
      if (listingBedrooms < wantedBedrooms) {
        return false;
      }
    }
  }

  return true;
}
