import type {
  Listing,
  ListingCategory,
  ListingMediaItem,
  ListingType,
} from "../data/listings";

export type ApiListingCategory = "real_estate" | "vehicle";
export type ApiListingType = "sale" | "rent";
export type ApiListingStatus =
  | "draft"
  | "published"
  | "reserved"
  | "sold"
  | "rented"
  | "archived";

export type ApiPropertyDetails = {
  listing_id: string;
  property_type: string;
  bedrooms?: number | null;
  bathrooms?: number | null;
  area_sqm?: number | null;
  land_area_sqm?: number | null;
  furnished?: boolean | null;
  parking_spaces?: number | null;
  floor_number?: number | null;
  year_built?: number | null;
  amenities?: string[] | null;
};

export type ApiVehicleDetails = {
  listing_id: string;
  make: string;
  model: string;
  year?: number | null;
  trim?: string | null;
  mileage_km?: number | null;
  fuel_type?: string | null;
  transmission?: string | null;
  body_type?: string | null;
  condition?: string | null;
  color?: string | null;
  engine_capacity_cc?: number | null;
  drivetrain?: string | null;
  vin?: string | null;
  import_status?: string | null;
};

export type ApiListingMedia = {
  id: string;
  listing_id: string;
  media_type: "image" | "video";
  storage_path: string;
  alt_text?: string | null;
  sort_order: number;
  is_cover: boolean;
  created_at: string;
  publicUrl?: string;
};

export type ApiListing = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: ApiListingCategory;
  listing_type: ApiListingType;
  price: number;
  currency: string;
  city: string;
  region?: string | null;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  status: ApiListingStatus;
  featured: boolean;
  created_by: string;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  property_details?: ApiPropertyDetails | ApiPropertyDetails[] | null;
  vehicle_details?: ApiVehicleDetails | ApiVehicleDetails[] | null;
  listing_media?: ApiListingMedia[];
};

export type ApiPagination = {
  page: number;
  limit: number;
  totalListings: number;
  totalPages: number;
};

export type ApiHealthResponse = {
  success: boolean;
  message: string;
  service: string;
  timestamp: string;
};

export type ApiListingsResponse = {
  success: boolean;
  message: string;
  data: ApiListing[];
  pagination: ApiPagination;
};

export type ApiListingResponse = {
  success: boolean;
  message: string;
  data: ApiListing;
};

export type ApiContactSettings = {
  phone?: string;
  whatsapp?: string;
  email?: string;
  telegram?: string;
  facebook?: string;
  instagram?: string;
  tiktok?: string;
  youtube?: string;
  office_location?: string;
  working_hours?: string;
  short_note?: string;
};

export type ApiContactSettingsResponse = {
  success: boolean;
  message: string;
  data: ApiContactSettings;
};

export type ApiSupportedLanguage = "English" | "Afaan Oromo" | "አማርኛ";

export type ApiUser = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  role: "client" | "admin";
  preferred_language?: ApiSupportedLanguage;
  created_at?: string;
};

export type ApiAuthResponse = {
  success: boolean;
  message: string;
  user: ApiUser;
};

export type ApiCurrentUserResponse = {
  success: boolean;
  user: ApiUser;
};

export type ApiSavedListingEntry = {
  id: string;
  listing_id: string;
  created_at: string;
  listing: ApiListing | null;
};

export type ApiSavedListingsResponse = {
  success: boolean;
  message: string;
  data: ApiSavedListingEntry[];
};

export type ApiRequestType =
  | "viewing"
  | "purchase"
  | "rent"
  | "enquiry"
  | "wanted";
export type ApiRequestStatus = "pending" | "approved" | "declined" | "completed";
export type ApiContactMethod = "phone" | "whatsapp" | "email" | "telegram";

export type ApiClientRequestListingSummary = {
  id: string;
  title: string;
  category: ApiListingCategory;
  listing_type: ApiListingType;
  price: number;
  currency: string;
  city: string;
  status: ApiListingStatus;
};

export type ApiClientRequest = {
  id: string;
  user_id?: string | null;
  listing_id?: string | null;
  wanted_request_id?: string | null;
  client_name: string;
  phone: string;
  email?: string | null;
  preferred_contact_method: ApiContactMethod;
  request_type: ApiRequestType;
  category?: string | null;
  location?: string | null;
  budget?: string | null;
  preferred_date?: string | null;
  preferred_time?: string | null;
  deadline?: string | null;
  message: string;
  status: ApiRequestStatus;
  admin_notes?: string | null;
  created_at: string;
  updated_at?: string;
  listings?: ApiClientRequestListingSummary | ApiClientRequestListingSummary[] | null;
};

export type ApiRequestsResponse = {
  success: boolean;
  message: string;
  data: ApiClientRequest[];
  pagination: {
    page: number;
    limit: number;
    totalRequests: number;
    totalPages: number;
  };
};

export type ApiRequestResponse = {
  success: boolean;
  message: string;
  data: ApiClientRequest;
};

export type ApiMeetingMode = "in_person" | "phone" | "video";
export type ApiMeetingStatus = "scheduled" | "completed" | "cancelled";

export type ApiMeetingListingSummary = {
  id: string;
  title: string;
  city: string;
  category: ApiListingCategory;
  listing_type: ApiListingType;
};

export type ApiMeeting = {
  id: string;
  request_id?: string | null;
  user_id?: string | null;
  listing_id?: string | null;
  client_name: string;
  phone: string;
  meeting_type: string;
  mode: ApiMeetingMode;
  scheduled_date: string;
  scheduled_time: string;
  location: string;
  map_link?: string | null;
  deal_deadline?: string | null;
  note?: string | null;
  status: ApiMeetingStatus;
  created_at: string;
  updated_at?: string;
  listings?: ApiMeetingListingSummary | ApiMeetingListingSummary[] | null;
};

export type ApiMeetingsResponse = {
  success: boolean;
  message: string;
  data: ApiMeeting[];
  pagination: {
    page: number;
    limit: number;
    totalMeetings: number;
    totalPages: number;
  };
};

export type ApiMeetingResponse = {
  success: boolean;
  message: string;
  data: ApiMeeting;
};

export type ApiNotification = {
  id: string;
  user_id: string;
  type: string;
  priority: "low" | "medium" | "high";
  title: string;
  message: string;
  action_href?: string | null;
  is_read: boolean;
  read_at?: string | null;
  created_at: string;
};

export type ApiNotificationsResponse = {
  success: boolean;
  message: string;
  data: ApiNotification[];
  unreadCount: number;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type ApiErrorCode =
  | "offline"
  | "timeout"
  | "network"
  | "unconfigured"
  | "http";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: ApiErrorCode;

  constructor(
    status: number,
    message: string,
    code: ApiErrorCode = "http",
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

export function isOfflineError(error: unknown): boolean {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return true;
  }
  if (error instanceof ApiClientError) {
    return error.code === "offline" || error.code === "network";
  }
  return error instanceof TypeError;
}

export function isUnconfiguredError(error: unknown): boolean {
  return error instanceof ApiClientError && error.code === "unconfigured";
}

function normalizeConfiguredApiUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return raw.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

export function isApiConfigured(): boolean {
  return Boolean(normalizeConfiguredApiUrl());
}

export function getApiBaseUrl(): string {
  return normalizeConfiguredApiUrl();
}

function unwrapSingle<T>(value: T | T[] | null | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
}

function mapCategory(
  apiCategory: ApiListingCategory,
  propertyDetails: ApiPropertyDetails | null,
): ListingCategory {
  if (apiCategory === "vehicle") {
    return "Car";
  }

  const normalized = propertyDetails?.property_type?.toLowerCase().trim() ?? "";
  if (normalized.includes("apartment") || normalized.includes("condo")) {
    return "Apartment";
  }
  if (normalized.includes("land") || normalized.includes("plot")) {
    return "Land";
  }
  if (normalized.includes("hall") || normalized.includes("event")) {
    return "Hall";
  }
  if (normalized.includes("guest")) {
    return "Guest House";
  }
  return "House";
}

function mapStatus(status: ApiListingStatus): Listing["status"] {
  if (status === "reserved" || status === "sold" || status === "rented") {
    return "Booked";
  }
  if (status === "published") {
    return "Available";
  }
  return "New";
}

function formatPriceLabel(
  price: number,
  currency: string,
  listingType: ApiListingType,
): string {
  const formattedAmount = Number(price).toLocaleString();
  const prefix = currency === "USD" ? "$" : `${currency} `;
  return listingType === "rent"
    ? `${prefix}${formattedAmount} / month`
    : `${prefix}${formattedAmount}`;
}

export function mapApiListingToDisplayListing(item: ApiListing): Listing {
  const propertyDetails = unwrapSingle(item.property_details);
  const vehicleDetails = unwrapSingle(item.vehicle_details);
  const media = Array.isArray(item.listing_media) ? [...item.listing_media] : [];

  media.sort((a, b) => {
    if (a.is_cover && !b.is_cover) return -1;
    if (!a.is_cover && b.is_cover) return 1;
    const orderDiff = (a.sort_order ?? 0) - (b.sort_order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.created_at ?? "").localeCompare(String(b.created_at ?? ""));
  });

  const coverImage =
    media.find((m) => m.is_cover && m.media_type === "image" && m.publicUrl) ??
    media.find((m) => m.media_type === "image" && m.publicUrl);

  const gallery: ListingMediaItem[] = media
    .filter((m): m is ApiListingMedia & { publicUrl: string } =>
      Boolean(m.publicUrl && m.publicUrl.trim()),
    )
    .map((m) => ({
      id: m.id,
      url: m.publicUrl,
      alt: m.alt_text || item.title,
      type: m.media_type,
      isCover: m.is_cover,
    }));

  const locationParts = [item.city, item.region, item.address].filter(
    (part): part is string => Boolean(part && part.trim()),
  );

  const features: string[] = [];
  if (propertyDetails) {
    if (propertyDetails.bedrooms != null) {
      features.push(`${propertyDetails.bedrooms} Bedrooms`);
    }
    if (propertyDetails.bathrooms != null) {
      features.push(`${propertyDetails.bathrooms} Bathrooms`);
    }
    if (propertyDetails.area_sqm != null) {
      features.push(`${propertyDetails.area_sqm} sqm`);
    }
    if (propertyDetails.furnished) {
      features.push("Furnished");
    }
    if (propertyDetails.parking_spaces != null && propertyDetails.parking_spaces > 0) {
      features.push(`${propertyDetails.parking_spaces} Parking`);
    }
    if (Array.isArray(propertyDetails.amenities)) {
      features.push(...propertyDetails.amenities.filter(Boolean));
    }
  } else if (vehicleDetails) {
    features.push(`${vehicleDetails.make} ${vehicleDetails.model}`.trim());
    if (vehicleDetails.year != null) {
      features.push(String(vehicleDetails.year));
    }
    if (vehicleDetails.transmission) {
      features.push(vehicleDetails.transmission);
    }
    if (vehicleDetails.fuel_type) {
      features.push(vehicleDetails.fuel_type);
    }
    if (vehicleDetails.mileage_km != null) {
      features.push(`${vehicleDetails.mileage_km.toLocaleString()} km`);
    }
  }

  const displayType: ListingType = item.listing_type === "rent" ? "Rent" : "Sale";
  const shortDescription =
    item.description.length > 140
      ? `${item.description.slice(0, 137).trimEnd()}...`
      : item.description;

  return {
    id: item.id,
    title: item.title,
    category: mapCategory(item.category, propertyDetails),
    type: displayType,
    location: locationParts.join(", ") || item.city,
    price: Number(item.price),
    priceLabel: formatPriceLabel(
      Number(item.price),
      item.currency || "ETB",
      item.listing_type,
    ),
    status: mapStatus(item.status),
    shortDescription,
    description: item.description,
    features: features.length > 0 ? features : [displayType],
    imageUrl: coverImage?.publicUrl || "/images/mengistu-logo-big.png",
    imageAlt: coverImage?.alt_text || item.title,
    latitude:
      typeof item.latitude === "number" && Number.isFinite(item.latitude)
        ? item.latitude
        : null,
    longitude:
      typeof item.longitude === "number" && Number.isFinite(item.longitude)
        ? item.longitude
        : null,
    gallery:
      gallery.length > 0
        ? gallery
        : [
            {
              id: `${item.id}-cover`,
              url: coverImage?.publicUrl || "/images/mengistu-logo-big.png",
              alt: coverImage?.alt_text || item.title,
              type: "image",
              isCover: true,
            },
          ],
  };
}

type ApiFetchOptions = Omit<RequestInit, "headers"> & {
  headers?: HeadersInit;
  onRetry?: (attempt: number, maxRetries: number) => void;
};

const GET_RETRY_DELAYS_MS = [1000, 2000, 4000] as const;
const TRANSIENT_HTTP_STATUSES = new Set([502, 503, 504]);

function isRetryableGetError(err: unknown): boolean {
  if (!(err instanceof ApiClientError)) {
    return false;
  }
  if (err.code === "network" || err.code === "timeout") {
    return true;
  }
  return err.code === "http" && TRANSIENT_HTTP_STATUSES.has(err.status);
}

function waitForRetryDelay(
  delayMs: number,
  signal?: AbortSignal | null,
): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(
      signal.reason ??
        new DOMException("The operation was aborted.", "AbortError"),
    );
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(
        signal?.reason ??
          new DOMException("The operation was aborted.", "AbortError"),
      );
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, delayMs);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

async function executeSingleFetch<T>(
  url: string,
  init: Omit<RequestInit, "headers" | "signal">,
  headers: Headers,
  timeoutMs: number,
  callerSignal?: AbortSignal | null,
): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new ApiClientError(
      0,
      "You are offline. Please check your internet connection and try again.",
      "offline",
    );
  }

  const controller = new AbortController();
  let timedOut = false;

  const onCallerAbort = () => {
    controller.abort(callerSignal?.reason);
  };

  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort(callerSignal.reason);
    } else {
      callerSignal.addEventListener("abort", onCallerAbort, { once: true });
    }
  }

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      cache: init.cache ?? "no-store",
      signal: controller.signal,
      credentials: "include",
      headers,
    });
  } catch (err: unknown) {
    if (callerSignal?.aborted) {
      throw err;
    }
    if (timedOut) {
      throw new ApiClientError(
        408,
        "This is taking too long. Please check your internet connection and try again.",
        "timeout",
      );
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      throw new ApiClientError(
        0,
        "You are offline. Please check your internet connection and try again.",
        "offline",
      );
    }
    throw new ApiClientError(
      0,
      "We could not connect right now. Please check your internet connection and try again.",
      "network",
    );
  } finally {
    clearTimeout(timeoutId);
    if (callerSignal) {
      callerSignal.removeEventListener("abort", onCallerAbort);
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const payload = isJson ? await response.json().catch(() => null) : null;

  if (!response.ok) {
    const rawMessage =
      payload &&
      typeof payload === "object" &&
      "message" in payload &&
      typeof payload.message === "string"
        ? payload.message
        : "";
    const safeMessage =
      response.status >= 500 || !rawMessage
        ? "Something went wrong. Please try again."
        : rawMessage;

    throw new ApiClientError(response.status, safeMessage, "http");
  }

  return payload as T;
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) {
    throw new ApiClientError(
      503,
      "Live preview connection is not active.",
      "unconfigured",
    );
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new ApiClientError(
      0,
      "You are offline. Please check your internet connection and try again.",
      "offline",
    );
  }

  const {
    headers: customHeaders,
    signal: callerSignal,
    onRetry,
    ...init
  } = options;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;

  const headers = new Headers(customHeaders);
  headers.set("Accept", "application/json");

  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const method = (init.method ?? "GET").toUpperCase();
  const isSafeGet = method === "GET" && init.body == null;
  const timeoutMs =
    init.body instanceof FormData ? 45000 : isSafeGet ? 30000 : 15000;
  const maxRetries = isSafeGet ? GET_RETRY_DELAYS_MS.length : 0;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    if (callerSignal?.aborted) {
      throw (
        callerSignal.reason ??
        new DOMException("The operation was aborted.", "AbortError")
      );
    }

    try {
      return await executeSingleFetch<T>(
        url,
        init,
        headers,
        timeoutMs,
        callerSignal,
      );
    } catch (err: unknown) {
      if (callerSignal?.aborted) {
        throw err;
      }
      if (attempt < maxRetries && isSafeGet && isRetryableGetError(err)) {
        const nextRetryNumber = attempt + 1;
        onRetry?.(nextRetryNumber, maxRetries);
        await waitForRetryDelay(GET_RETRY_DELAYS_MS[attempt], callerSignal);
        continue;
      }
      throw err;
    }
  }

  throw new ApiClientError(
    0,
    "We could not connect right now. Please check your internet connection and try again.",
    "network",
  );
}

export async function checkApiHealth(
  signal?: AbortSignal,
): Promise<ApiHealthResponse> {
  return apiFetch<ApiHealthResponse>("/api/health", {
    method: "GET",
    signal,
  });
}

export async function getListings(params?: {
  page?: number;
  limit?: number;
  signal?: AbortSignal;
  onRetry?: (attempt: number, maxRetries: number) => void;
}): Promise<ApiListingsResponse> {
  const search = new URLSearchParams();

  if (params?.page !== undefined) {
    search.set("page", String(params.page));
  }

  if (params?.limit !== undefined) {
    search.set("limit", String(params.limit));
  }

  const query = search.toString();
  const path = query ? `/api/listings?${query}` : "/api/listings";

  return apiFetch<ApiListingsResponse>(path, {
    method: "GET",
    signal: params?.signal,
    onRetry: params?.onRetry,
  });
}

export async function getListing(
  id: string,
  options?: {
    signal?: AbortSignal;
  },
): Promise<ApiListingResponse> {
  return apiFetch<ApiListingResponse>(
    `/api/listings/${encodeURIComponent(id)}`,
    {
      method: "GET",
      signal: options?.signal,
    },
  );
}

export async function getPublicContactSettings(
  signal?: AbortSignal,
): Promise<ApiContactSettingsResponse> {
  return apiFetch<ApiContactSettingsResponse>("/api/settings/contact", {
    method: "GET",
    signal,
  });
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<ApiAuthResponse> {
  return apiFetch<ApiAuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function registerUser(payload: {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  language?: ApiSupportedLanguage;
}): Promise<ApiAuthResponse> {
  return apiFetch<ApiAuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logoutUser(): Promise<{ success: boolean; message: string }> {
  return apiFetch<{ success: boolean; message: string }>("/api/auth/logout", {
    method: "POST",
  });
}

export async function forgotPasswordApi(payload: {
  email: string;
  language?: ApiSupportedLanguage;
}): Promise<{
  success: boolean;
  emailConfigured?: boolean;
  message: string;
}> {
  return apiFetch<{
    success: boolean;
    emailConfigured?: boolean;
    message: string;
  }>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function resetPasswordApi(payload: {
  token: string;
  password: string;
  confirmPassword: string;
}): Promise<{
  success: boolean;
  message: string;
}> {
  return apiFetch<{
    success: boolean;
    message: string;
  }>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getCurrentUser(
  signal?: AbortSignal,
): Promise<ApiCurrentUserResponse> {
  return apiFetch<ApiCurrentUserResponse>("/api/auth/me", {
    method: "GET",
    signal,
  });
}

export async function updatePreferredLanguageApi(
  language: ApiSupportedLanguage,
): Promise<{
  success: boolean;
  message: string;
  preferred_language: ApiSupportedLanguage;
}> {
  return apiFetch("/api/auth/language", {
    method: "PATCH",
    body: JSON.stringify({ language }),
  });
}

export async function getSavedListings(
  signal?: AbortSignal,
): Promise<ApiSavedListingsResponse> {
  return apiFetch<ApiSavedListingsResponse>("/api/saved", {
    method: "GET",
    signal,
  });
}

export async function saveListingApi(
  listingId: string,
): Promise<{ success: boolean; message: string; data: { id: string; listing_id: string } }> {
  return apiFetch("/api/saved", {
    method: "POST",
    body: JSON.stringify({ listingId }),
  });
}

export async function unsaveListingApi(
  listingId: string,
): Promise<{ success: boolean; message: string; data: { id: string; listing_id: string } }> {
  return apiFetch(`/api/saved/${encodeURIComponent(listingId)}`, {
    method: "DELETE",
  });
}

export async function getRequests(
  params?: { page?: number; limit?: number; status?: ApiRequestStatus; signal?: AbortSignal },
): Promise<ApiRequestsResponse> {
  const search = new URLSearchParams();
  if (params?.page !== undefined) search.set("page", String(params.page));
  if (params?.limit !== undefined) search.set("limit", String(params.limit));
  if (params?.status) search.set("status", params.status);
  const query = search.toString();
  return apiFetch<ApiRequestsResponse>(
    query ? `/api/requests?${query}` : "/api/requests",
    { method: "GET", signal: params?.signal },
  );
}

export async function createRequestApi(
  payload: {
    listingId: string;
    requestType: ApiRequestType;
    message: string;
    preferredDate?: string;
    preferredTime?: string;
    preferredContactMethod?: ApiContactMethod;
    phone?: string;
    budget?: string;
    location?: string;
  },
): Promise<ApiRequestResponse> {
  return apiFetch<ApiRequestResponse>("/api/requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getRequestById(
  id: string,
  signal?: AbortSignal,
): Promise<ApiRequestResponse> {
  return apiFetch<ApiRequestResponse>(
    `/api/requests/${encodeURIComponent(id)}`,
    { method: "GET", signal },
  );
}

export async function getMeetings(
  params?: { page?: number; limit?: number; status?: ApiMeetingStatus; signal?: AbortSignal },
): Promise<ApiMeetingsResponse> {
  const search = new URLSearchParams();
  if (params?.page !== undefined) search.set("page", String(params.page));
  if (params?.limit !== undefined) search.set("limit", String(params.limit));
  if (params?.status) search.set("status", params.status);
  const query = search.toString();
  return apiFetch<ApiMeetingsResponse>(
    query ? `/api/meetings?${query}` : "/api/meetings",
    { method: "GET", signal: params?.signal },
  );
}

export async function rescheduleMeetingApi(
  id: string,
  payload: {
    date?: string;
    time?: string;
    location?: string;
    mode?: ApiMeetingMode;
    note?: string;
  },
): Promise<ApiMeetingResponse> {
  return apiFetch<ApiMeetingResponse>(
    `/api/meetings/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export async function updateMeetingStatusApi(
  id: string,
  status: ApiMeetingStatus,
): Promise<ApiMeetingResponse> {
  return apiFetch<ApiMeetingResponse>(
    `/api/meetings/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}

export async function getNotifications(
  params?: { page?: number; limit?: number; unreadOnly?: boolean; signal?: AbortSignal },
): Promise<ApiNotificationsResponse> {
  const search = new URLSearchParams();
  if (params?.page !== undefined) search.set("page", String(params.page));
  if (params?.limit !== undefined) search.set("limit", String(params.limit));
  if (params?.unreadOnly) search.set("unreadOnly", "true");
  const query = search.toString();
  return apiFetch<ApiNotificationsResponse>(
    query ? `/api/notifications?${query}` : "/api/notifications",
    { method: "GET", cache: "no-store", signal: params?.signal },
  );
}

export async function markNotificationReadApi(
  id: string,
): Promise<{ success: boolean; message: string; data: ApiNotification }> {
  return apiFetch(`/api/notifications/${encodeURIComponent(id)}/read`, {
    method: "PATCH",
  });
}

export async function markAllNotificationsReadApi(): Promise<{
  success: boolean;
  message: string;
  data: { updatedCount: number };
}> {
  return apiFetch("/api/notifications/read-all", {
    method: "PATCH",
  });
}

export async function deleteNotificationApi(id: string): Promise<{
  success: boolean;
  message: string;
  data: { id: string; unreadCount: number };
}> {
  return apiFetch(`/api/notifications/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export async function clearAllNotificationsApi(): Promise<{
  success: boolean;
  message: string;
  data: { deletedCount: number; unreadCount: number };
}> {
  return apiFetch("/api/notifications", {
    method: "DELETE",
  });
}

// ============================================================================
// Admin API Endpoints (Phase 6)
// ============================================================================

export type ApiContactFieldKey =
  | "phone"
  | "whatsapp"
  | "email"
  | "telegram"
  | "facebook"
  | "instagram"
  | "tiktok"
  | "youtube"
  | "office_location"
  | "working_hours"
  | "short_note";

export type ApiAdminContactSettingsRecord = {
  id: string;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  telegram?: string | null;
  facebook?: string | null;
  instagram?: string | null;
  tiktok?: string | null;
  youtube?: string | null;
  office_location?: string | null;
  working_hours?: string | null;
  short_note?: string | null;
  published_fields: ApiContactFieldKey[];
  updated_by?: string | null;
  created_at?: string;
  updated_at?: string;
};

export type ApiCreateListingPayload = {
  title: string;
  description: string;
  category: ApiListingCategory;
  listingType: ApiListingType;
  price: number;
  currency?: string;
  city: string;
  region?: string | null;
  address?: string | null;
  propertyDetails?: {
    property_type: string;
    bedrooms?: number | null;
    bathrooms?: number | null;
    area_sqm?: number | null;
    land_area_sqm?: number | null;
    furnished?: boolean | null;
    parking_spaces?: number | null;
    floor_number?: number | null;
    year_built?: number | null;
    amenities?: string[] | null;
  };
  vehicleDetails?: {
    make: string;
    model: string;
    year?: number | null;
    trim?: string | null;
    mileage_km?: number | null;
    fuel_type?: string | null;
    transmission?: string | null;
    body_type?: string | null;
    condition?: string | null;
    color?: string | null;
    engine_capacity_cc?: number | null;
    drivetrain?: string | null;
    vin?: string | null;
    import_status?: string | null;
  };
};

export type ApiUpdateListingPayload = {
  title?: string;
  description?: string;
  listingType?: ApiListingType;
  price?: number;
  currency?: string;
  city?: string;
  region?: string | null;
  address?: string | null;
  featured?: boolean;
  propertyDetails?: ApiCreateListingPayload["propertyDetails"];
  vehicleDetails?: ApiCreateListingPayload["vehicleDetails"];
};

export type ApiAuditLogActor = {
  id: string;
  full_name: string;
  email: string;
  role: "client" | "admin";
};

export type ApiAuditLog = {
  id: string;
  actor_id?: string | null;
  action: string;
  entity_type: string;
  entity_id?: string | null;
  metadata?: Record<string, unknown> | null;
  ip_address?: string | null;
  user_agent?: string | null;
  created_at: string;
  app_users?: ApiAuditLogActor | ApiAuditLogActor[] | null;
};

export type ApiAuditLogsResponse = {
  success: boolean;
  message: string;
  data: ApiAuditLog[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export async function getAdminListings(
  params?: { page?: number; limit?: number; signal?: AbortSignal },
): Promise<ApiListingsResponse> {
  const search = new URLSearchParams();
  if (params?.page !== undefined) search.set("page", String(params.page));
  if (params?.limit !== undefined) search.set("limit", String(params.limit));
  const query = search.toString();
  return apiFetch<ApiListingsResponse>(
    query ? `/api/listings/admin?${query}` : "/api/listings/admin",
    { method: "GET", signal: params?.signal },
  );
}

export async function createListingApi(
  payload: ApiCreateListingPayload,
): Promise<{
  success: boolean;
  message: string;
  data: { listing: ApiListing; details: Record<string, unknown> };
}> {
  return apiFetch("/api/listings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateListingApi(
  id: string,
  payload: ApiUpdateListingPayload,
): Promise<ApiListingResponse> {
  return apiFetch<ApiListingResponse>(
    `/api/listings/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export async function updateListingStatusApi(
  id: string,
  status: ApiListingStatus,
): Promise<ApiListingResponse> {
  return apiFetch<ApiListingResponse>(
    `/api/listings/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
  );
}

export async function getListingMediaApi(
  listingId: string,
  signal?: AbortSignal,
): Promise<{ success: boolean; count: number; data: ApiListingMedia[] }> {
  return apiFetch(`/api/listings/${encodeURIComponent(listingId)}/media`, {
    method: "GET",
    signal,
  });
}

export async function uploadListingMediaApi(
  listingId: string,
  file: File,
  altText?: string,
): Promise<{ success: boolean; message: string; data: ApiListingMedia }> {
  const formData = new FormData();
  formData.append("file", file);
  if (altText && altText.trim()) {
    formData.append("altText", altText.trim());
  }
  return apiFetch(`/api/listings/${encodeURIComponent(listingId)}/media`, {
    method: "POST",
    body: formData,
  });
}

export async function reorderListingMediaApi(
  listingId: string,
  mediaIds: string[],
): Promise<{ success: boolean; message: string }> {
  return apiFetch(
    `/api/listings/${encodeURIComponent(listingId)}/media/reorder`,
    {
      method: "PATCH",
      body: JSON.stringify({ mediaIds }),
    },
  );
}

export async function setListingCoverApi(
  listingId: string,
  mediaId: string,
): Promise<{ success: boolean; message: string; data: ApiListingMedia }> {
  return apiFetch(
    `/api/listings/${encodeURIComponent(listingId)}/media/${encodeURIComponent(mediaId)}/cover`,
    {
      method: "PATCH",
    },
  );
}

export async function deleteListingMediaApi(
  listingId: string,
  mediaId: string,
): Promise<{ success: boolean; message: string }> {
  return apiFetch(
    `/api/listings/${encodeURIComponent(listingId)}/media/${encodeURIComponent(mediaId)}`,
    {
      method: "DELETE",
    },
  );
}

export async function updateRequestStatusApi(
  id: string,
  payload: {
    status: ApiRequestStatus;
    adminNotes?: string | null;
    notificationTitle?: string;
    notificationMessage?: string;
  },
): Promise<ApiRequestResponse & { notificationCreated?: boolean }> {
  return apiFetch<ApiRequestResponse & { notificationCreated?: boolean }>(
    `/api/requests/${encodeURIComponent(id)}/status`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
}

export type ApiAdminReplyPayload = {
  decision: "approve" | "reject";
  language: "English" | "አማርኛ" | "Afaan Oromo";
  reason?: string;
  listingTitle?: string;
  notificationTitle: string;
  notificationMessage: string;
  adminNotes?: string | null;
};

export async function replyToRequestApi(
  id: string,
  payload: ApiAdminReplyPayload,
): Promise<
  ApiRequestResponse & {
    statusUpdated: boolean;
    notificationCreated: boolean;
    notificationError?: string;
  }
> {
  return apiFetch(
    `/api/requests/${encodeURIComponent(id)}/reply`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function replyToMeetingApi(
  id: string,
  payload: Omit<ApiAdminReplyPayload, "adminNotes">,
): Promise<
  ApiMeetingResponse & {
    statusUpdated: boolean;
    notificationCreated: boolean;
    notificationError?: string;
  }
> {
  return apiFetch(
    `/api/meetings/${encodeURIComponent(id)}/reply`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function createMeetingApi(
  payload: {
    requestId?: string;
    listingId?: string;
    userId?: string;
    date: string;
    time: string;
    location: string;
    mode: ApiMeetingMode;
    meetingType?: string;
    mapLink?: string;
    dealDeadline?: string;
    note?: string;
    clientName?: string;
    phone?: string;
  },
): Promise<ApiMeetingResponse> {
  return apiFetch<ApiMeetingResponse>("/api/meetings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateContactSettingsApi(
  payload: Partial<Record<ApiContactFieldKey, string | null>> & {
    publishedFields?: ApiContactFieldKey[];
  },
): Promise<{
  success: boolean;
  message: string;
  data: ApiAdminContactSettingsRecord;
}> {
  return apiFetch("/api/settings/contact", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function getAuditLogsApi(
  params?: {
    page?: number;
    limit?: number;
    action?: string;
    entityType?: string;
    signal?: AbortSignal;
  },
): Promise<ApiAuditLogsResponse> {
  const search = new URLSearchParams();
  if (params?.page !== undefined) search.set("page", String(params.page));
  if (params?.limit !== undefined) search.set("limit", String(params.limit));
  if (params?.action?.trim()) search.set("action", params.action.trim());
  if (params?.entityType?.trim()) {
    search.set("entityType", params.entityType.trim());
  }
  const query = search.toString();
  return apiFetch<ApiAuditLogsResponse>(
    query ? `/api/admin/audit-logs?${query}` : "/api/admin/audit-logs",
    { method: "GET", signal: params?.signal },
  );
}

export type ApiAdminNote = {
  id: string;
  admin_id?: string;
  content: string;
  note_date: string;
  created_at: string;
};

export async function getAdminNotesApi(params?: {
  signal?: AbortSignal;
}): Promise<{ success: boolean; message: string; data: ApiAdminNote[] }> {
  return apiFetch("/api/admin/notes", {
    method: "GET",
    signal: params?.signal,
  });
}

export async function createAdminNoteApi(payload: {
  content: string;
  noteDate?: string;
}): Promise<{ success: boolean; message: string; data: ApiAdminNote }> {
  return apiFetch("/api/admin/notes", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminNoteApi(
  id: string,
): Promise<{ success: boolean; message: string }> {
  return apiFetch(`/api/admin/notes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export type ApiWantedPropertyType = "house" | "apartment" | "land" | "car";
export type ApiWantedStatus = "open" | "matched" | "closed";

export type ApiWantedUserSummary = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
};

export type ApiWantedRequest = {
  id: string;
  user_id?: string | null;
  property_type: string;
  listing_type: string;
  place: string;
  budget?: number | null;
  budget_text?: string | null;
  bedrooms?: number | null;
  details_text?: string | null;
  deadline_date?: string | null;
  deadline_option?: string | null;
  message: string;
  language: ApiSupportedLanguage;
  client_name?: string | null;
  client_email?: string | null;
  client_phone?: string | null;
  status: ApiWantedStatus;
  matched_listing_id?: string | null;
  matched_at?: string | null;
  created_at: string;
  updated_at?: string;
  app_users?: ApiWantedUserSummary | ApiWantedUserSummary[] | null;
};

export type ApiWantedRequestsResponse = {
  success: boolean;
  message: string;
  data: ApiWantedRequest[];
  pagination: {
    page: number;
    limit: number;
    totalWantedRequests: number;
    totalPages: number;
  };
};

export async function createWantedRequestApi(payload: {
  propertyType: string;
  listingType: string;
  place?: string;
  budget?: number | null;
  budgetText?: string | null;
  bedrooms?: number | null;
  detailsText?: string | null;
  deadlineDate?: string | null;
  deadlineOption?: string | null;
  message?: string;
  language: ApiSupportedLanguage;
}): Promise<{
  success: boolean;
  message: string;
  data: ApiWantedRequest;
}> {
  return apiFetch("/api/wanted-requests", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getAdminWantedRequestsApi(params?: {
  page?: number;
  limit?: number;
  signal?: AbortSignal;
}): Promise<ApiWantedRequestsResponse> {
  const search = new URLSearchParams();
  if (params?.page !== undefined) search.set("page", String(params.page));
  if (params?.limit !== undefined) search.set("limit", String(params.limit));
  const query = search.toString();
  return apiFetch<ApiWantedRequestsResponse>(
    query ? `/api/wanted-requests?${query}` : "/api/wanted-requests",
    { method: "GET", signal: params?.signal },
  );
}

// ============================================================================
// Help / Contact Chat API Endpoints
// ============================================================================

export type ApiChatMessageType =
  | "text"
  | "image"
  | "video"
  | "voice"
  | "location";

export type ApiChatMessage = {
  id: string;
  client_user_id: string;
  sender_user_id: string;
  sender_role: "client" | "admin";
  sender_name?: string | null;
  message: string;
  message_type?: ApiChatMessageType | null;
  media_url?: string | null;
  media_mime_type?: string | null;
  media_duration_sec?: number | null;
  location_lat?: number | null;
  location_lng?: number | null;
  location_label?: string | null;
  language?: ApiSupportedLanguage | string | null;
  is_read_by_admin?: boolean | null;
  is_read_by_client?: boolean | null;
  delivered_at?: string | null;
  seen_at?: string | null;
  created_at: string;
};

export type ApiChatConversation = {
  client_user_id: string;
  client: {
    id: string;
    full_name: string;
    email: string;
    phone?: string | null;
    preferred_language?: ApiSupportedLanguage | string | null;
    is_online?: boolean;
  };
  messages: ApiChatMessage[];
  last_message_at: string;
  awaiting_reply: boolean;
  unread_count: number;
  client_typing?: boolean;
};

export type ApiRichChatPayload = {
  message?: string;
  messageType?: ApiChatMessageType;
  mediaUrl?: string;
  mediaMimeType?: string;
  mediaDurationSec?: number;
  locationLat?: number;
  locationLng?: number;
  locationLabel?: string;
};

export async function getClientChatMessagesApi(params?: {
  signal?: AbortSignal;
  markSeen?: boolean;
}): Promise<{
  success: boolean;
  message: string;
  data: ApiChatMessage[];
  awaitingReply: boolean;
  adminOnline?: boolean;
  adminTyping?: boolean;
}> {
  const qs = params?.markSeen ? "?markSeen=1" : "";
  return apiFetch(`/api/chat/messages${qs}`, {
    method: "GET",
    cache: "no-store",
    signal: params?.signal,
  });
}

export async function sendClientChatMessageApi(
  payload: ApiRichChatPayload & {
    language: ApiSupportedLanguage;
  },
): Promise<{
  success: boolean;
  message: string;
  data: ApiChatMessage;
}> {
  return apiFetch("/api/chat/messages", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getAdminChatConversationsApi(params?: {
  signal?: AbortSignal;
}): Promise<{
  success: boolean;
  message: string;
  data: ApiChatConversation[];
}> {
  return apiFetch("/api/chat/admin/conversations", {
    method: "GET",
    cache: "no-store",
    signal: params?.signal,
  });
}

export type ApiAdminClient = {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  role: "client" | "admin";
  preferred_language?: ApiSupportedLanguage;
  is_active: boolean;
  is_online?: boolean;
  created_at: string;
};

export async function getAdminClientsApi(params?: {
  signal?: AbortSignal;
}): Promise<{
  success: boolean;
  message: string;
  data: ApiAdminClient[];
}> {
  return apiFetch("/api/admin/clients", {
    method: "GET",
    cache: "no-store",
    signal: params?.signal,
  });
}

export async function getAdminClientChatThreadApi(
  clientId: string,
  params?: { signal?: AbortSignal },
): Promise<{
  success: boolean;
  message: string;
  data: {
    client: ApiChatConversation["client"];
    messages: ApiChatMessage[];
    clientTyping?: boolean;
  };
}> {
  return apiFetch(
    `/api/chat/admin/conversations/${encodeURIComponent(clientId)}`,
    {
      method: "GET",
      cache: "no-store",
      signal: params?.signal,
    },
  );
}

export async function replyToClientChatApi(
  clientId: string,
  payload: ApiRichChatPayload,
): Promise<{
  success: boolean;
  message: string;
  data: ApiChatMessage;
}> {
  return apiFetch(
    `/api/chat/admin/conversations/${encodeURIComponent(clientId)}/reply`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
}

export async function sendPresenceHeartbeatApi(
  offline = false,
): Promise<{
  success: boolean;
  data: { is_online: boolean; appear_online?: boolean };
}> {
  return apiFetch("/api/chat/presence/heartbeat", {
    method: "POST",
    keepalive: offline,
    body: JSON.stringify({ offline }),
  });
}

export async function getAdminPresenceApi(params?: {
  signal?: AbortSignal;
}): Promise<{
  success: boolean;
  data: { is_online: boolean };
}> {
  return apiFetch("/api/chat/presence/admin", {
    method: "GET",
    cache: "no-store",
    signal: params?.signal,
  });
}

export async function getAdminMyPresenceApi(params?: {
  signal?: AbortSignal;
}): Promise<{
  success: boolean;
  data: { appear_online: boolean; is_online: boolean };
}> {
  return apiFetch("/api/chat/presence/me", {
    method: "GET",
    cache: "no-store",
    signal: params?.signal,
  });
}

export async function setAdminAppearOnlineApi(
  appearOnline: boolean,
): Promise<{
  success: boolean;
  message: string;
  data: { appear_online: boolean; is_online: boolean };
}> {
  return apiFetch("/api/chat/presence/visibility", {
    method: "PATCH",
    body: JSON.stringify({ appearOnline }),
  });
}

export async function sendChatTypingApi(payload: {
  isTyping: boolean;
  clientUserId?: string;
}): Promise<{ success: boolean; data: { isTyping: boolean } }> {
  return apiFetch("/api/chat/typing", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function markChatThreadReadApi(payload?: {
  clientUserId?: string;
}): Promise<{ success: boolean; seenAt?: string }> {
  return apiFetch("/api/chat/messages/read", {
    method: "POST",
    body: JSON.stringify(payload ?? {}),
  });
}

export async function uploadChatMediaApi(
  file: File | Blob,
  filename: string,
): Promise<{
  success: boolean;
  message: string;
  data: {
    mediaType: "image" | "video" | "voice";
    mediaUrl: string;
    mediaMimeType: string;
    storagePath: string;
  };
}> {
  const formData = new FormData();
  formData.append("file", file, filename);
  return apiFetch("/api/chat/media", {
    method: "POST",
    body: formData,
  });
}
