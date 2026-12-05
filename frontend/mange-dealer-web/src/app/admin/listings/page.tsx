"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import AdminAuthGuard, {
  useAdminAuth,
} from "../../../components/AdminAuthGuard";
import AdminNavbar from "../../../components/AdminNavbar";
import {
  DEMO_ADMIN_LISTINGS_KEY,
  DEMO_ADMIN_WANTED_KEY,
  doesDemoWantedMatchListing,
  initialDemoAdminListings,
  initialDemoWantedRequests,
  loadAdminDemoData,
  saveAdminDemoData,
} from "../../../data/adminDemo";
import {
  DEMO_NOTIFICATIONS_STORAGE_KEY,
  initialDemoNotifications,
  loadDemoItems,
  saveDemoItems,
} from "../../../data/clientDemo";
import type { ApiNotification } from "../../../lib/api";
import {
  createListingApi,
  deleteListingMediaApi,
  getAdminListings,
  getListingMediaApi,
  reorderListingMediaApi,
  setListingCoverApi,
  updateListingApi,
  updateListingStatusApi,
  uploadListingMediaApi,
  type ApiListing,
  type ApiListingCategory,
  type ApiListingMedia,
  type ApiListingStatus,
  type ApiListingType,
  type ApiPropertyDetails,
  type ApiVehicleDetails,
} from "../../../lib/api";
import {
  getFriendlyErrorMessage,
  type FriendlyErrorContext,
} from "../../../lib/friendlyError";
import { useTranslations } from "../../../lib/i18n";
import { useExtraTranslations } from "../../../lib/i18nExtra";

const colors = {
  brightRed: "#E22227",
  mainRed: "#C7080C",
  darkRed: "#6C0102",
};

const MAX_IMAGES = 20;
const MAX_VIDEOS = 5;
const MAX_IMAGE_MB = 5;
const MAX_VIDEO_MB = 50;
const ALLOWED_IMAGE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_MIMES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
]);

function unwrapOne<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

function buildDemoPublishNotification(
  targetListing: ApiListing,
  matched: boolean,
): ApiNotification {
  const placeText = [targetListing.city, targetListing.region]
    .filter((p): p is string => Boolean(p && p.trim()))
    .join(", ");
  const priceText = `${targetListing.currency || "ETB"} ${Number(targetListing.price).toLocaleString()}${
    targetListing.listing_type === "rent" ? " / month" : ""
  }`;
  return {
    id: `demo-cnotif-pub-${targetListing.id}`,
    user_id: "demo-preview-client",
    type: matched ? "wanted_match" : "new_listing",
    priority: matched ? "high" : "medium",
    title: matched
      ? `Match found: ${targetListing.title}`
      : `New property listed: ${targetListing.title}`,
    message: matched
      ? `Good news! A listing matching your request was published: ${targetListing.title} in ${placeText} for ${priceText}.`
      : `A new listing is now available: ${targetListing.title} in ${placeText} for ${priceText}.`,
    action_href: `/listings/${targetListing.id}`,
    is_read: false,
    read_at: null,
    created_at: new Date().toISOString(),
  };
}

function getAllowedNextStatuses(listing: ApiListing): ApiListingStatus[] {
  const transitions: Record<ApiListingStatus, ApiListingStatus[]> = {
    draft: ["published", "archived"],
    published: ["reserved", "sold", "rented", "archived"],
    reserved: ["published", "sold", "rented", "archived"],
    sold: ["archived"],
    rented: ["archived"],
    archived: ["draft"],
  };

  return (transitions[listing.status] ?? []).filter((next) => {
    if (next === "sold" && listing.listing_type !== "sale") return false;
    if (
      next === "rented" &&
      (listing.category !== "real_estate" || listing.listing_type !== "rent")
    ) {
      return false;
    }
    return true;
  });
}

function statusPillTone(status: ApiListingStatus): string {
  switch (status) {
    case "published":
      return "border-emerald-400/35 bg-emerald-500/15 text-emerald-200";
    case "reserved":
      return "border-amber-400/35 bg-amber-500/15 text-amber-200";
    case "sold":
    case "rented":
      return "border-sky-400/35 bg-sky-500/15 text-sky-200";
    case "archived":
      return "border-white/15 bg-white/10 text-gray-400";
    default:
      return "border-purple-400/35 bg-purple-500/15 text-purple-200";
  }
}

type ListingFormState = {
  editingId: string | null;
  title: string;
  description: string;
  category: ApiListingCategory;
  listingType: ApiListingType;
  price: string;
  currency: string;
  city: string;
  region: string;
  address: string;
  featured: boolean;
  // Real estate details
  propertyType: string;
  bedrooms: string;
  bathrooms: string;
  areaSqm: string;
  furnished: boolean;
  parkingSpaces: string;
  // Vehicle details
  make: string;
  model: string;
  year: string;
  mileageKm: string;
  fuelType: string;
  transmission: string;
  condition: string;
};

const emptyForm: ListingFormState = {
  editingId: null,
  title: "",
  description: "",
  category: "real_estate",
  listingType: "sale",
  price: "",
  currency: "USD",
  city: "Addis Ababa",
  region: "",
  address: "",
  featured: false,
  propertyType: "Apartment",
  bedrooms: "",
  bathrooms: "",
  areaSqm: "",
  furnished: false,
  parkingSpaces: "",
  make: "",
  model: "",
  year: "",
  mileageKm: "",
  fuelType: "Petrol",
  transmission: "Automatic",
  condition: "Used",
};

function listingToForm(item: ApiListing): ListingFormState {
  const prop = unwrapOne<ApiPropertyDetails>(item.property_details);
  const veh = unwrapOne<ApiVehicleDetails>(item.vehicle_details);
  return {
    editingId: item.id,
    title: item.title,
    description: item.description,
    category: item.category,
    listingType: item.category === "vehicle" ? "sale" : item.listing_type,
    price: String(item.price),
    currency: item.currency || "USD",
    city: item.city,
    region: item.region ?? "",
    address: item.address ?? "",
    featured: Boolean(item.featured),
    propertyType: prop?.property_type ?? "Apartment",
    bedrooms: prop?.bedrooms != null ? String(prop.bedrooms) : "",
    bathrooms: prop?.bathrooms != null ? String(prop.bathrooms) : "",
    areaSqm: prop?.area_sqm != null ? String(prop.area_sqm) : "",
    furnished: Boolean(prop?.furnished),
    parkingSpaces:
      prop?.parking_spaces != null ? String(prop.parking_spaces) : "",
    make: veh?.make ?? "",
    model: veh?.model ?? "",
    year: veh?.year != null ? String(veh.year) : "",
    mileageKm: veh?.mileage_km != null ? String(veh.mileage_km) : "",
    fuelType: veh?.fuel_type ?? "Petrol",
    transmission: veh?.transmission ?? "Automatic",
    condition: veh?.condition ?? "Used",
  };
}

type BannerMessageKey =
  | "listingTitleRange"
  | "listingDescTooShort"
  | "listingPriceInvalid"
  | "listingCityRequired"
  | "listingVehiclesSaleOnly"
  | "listingPropertyTypeRequired"
  | "listingVehicleMakeModelRequired"
  | "listingUpdatedDemo"
  | "listingCreatedDemo"
  | "listingUpdatedSuccess"
  | "listingCreatedSuccess"
  | "listingStatusUpdatedDemo"
  | "listingStatusUpdatedSuccess";

type MediaMessageKey =
  | "unsupportedFileType"
  | "imageTooLarge"
  | "videoTooLarge"
  | "maxImagesReached"
  | "maxVideosReached"
  | "mediaUploadPreviewOnly"
  | "mediaUploadedSuccess"
  | "coverUpdatedDemo"
  | "coverUpdatedSuccess"
  | "mediaOrderSaved"
  | "mediaRemovedDemo"
  | "mediaDeletedSuccess";

function AdminListingsContent() {
  const { user, isDemoMode } = useAdminAuth();
  const { language, t } = useTranslations();
  const { extra } = useExtraTranslations();
  const copy = extra.admin;

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"all" | ApiListingStatus>("all");
  const [reloadTick, setReloadTick] = useState(0);

  const [form, setForm] = useState<ListingFormState>(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyStatusId, setBusyStatusId] = useState<string | null>(null);
  const [bannerState, setBannerState] = useState<
    | { kind: "success" | "error"; key: BannerMessageKey }
    | { kind: "error"; error: unknown; context: FriendlyErrorContext }
    | null
  >(null);

  // Media manager drawer state
  const [mediaListing, setMediaListing] = useState<ApiListing | null>(null);
  const [mediaItems, setMediaItems] = useState<ApiListingMedia[]>([]);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [mediaAltText, setMediaAltText] = useState("");
  const [mediaFeedbackState, setMediaFeedbackState] = useState<
    | { kind: "success" | "error"; key: MediaMessageKey }
    | { kind: "error"; error: unknown; context: FriendlyErrorContext }
    | null
  >(null);

  const requestKey = `${isDemoMode ? "demo" : user.id}:${page}:${reloadTick}`;
  const [listState, setListState] = useState<{
    key: string;
    items: ApiListing[];
    totalPages: number;
    totalListings: number;
    rawError: unknown | null;
  }>({ key: "", items: [], totalPages: 1, totalListings: 0, rawError: null });

  useEffect(() => {
    const controller = new AbortController();

    if (isDemoMode) {
      Promise.resolve().then(() => {
        if (controller.signal.aborted) return;
        const demoItems = loadAdminDemoData(
          DEMO_ADMIN_LISTINGS_KEY,
          initialDemoAdminListings,
        );
        setListState({
          key: requestKey,
          items: demoItems,
          totalPages: 1,
          totalListings: demoItems.length,
          rawError: null,
        });
      });
      return () => controller.abort();
    }

    getAdminListings({ page, limit: 15, signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setListState({
          key: requestKey,
          items: res.data,
          totalPages: Math.max(1, res.pagination?.totalPages ?? 1),
          totalListings: res.pagination?.totalListings ?? res.data.length,
          rawError: null,
        });
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setListState({
          key: requestKey,
          items: [],
          totalPages: 1,
          totalListings: 0,
          rawError: err,
        });
      });

    return () => controller.abort();
  }, [isDemoMode, page, requestKey]);

  const filteredListings = useMemo(() => {
    if (statusFilter === "all") return listState.items;
    return listState.items.filter((item) => item.status === statusFilter);
  }, [listState.items, statusFilter]);

  const loading = listState.key !== requestKey;
  const listError = listState.rawError
    ? getFriendlyErrorMessage(listState.rawError, language, "loadListings")
    : null;
  const banner = bannerState
    ? "key" in bannerState
      ? { kind: bannerState.kind, text: extra.messages[bannerState.key] }
      : {
          kind: "error" as const,
          text: getFriendlyErrorMessage(
            bannerState.error,
            language,
            bannerState.context,
          ),
        }
    : null;
  const mediaFeedback = mediaFeedbackState
    ? "key" in mediaFeedbackState
      ? {
          kind: mediaFeedbackState.kind,
          text: extra.messages[mediaFeedbackState.key],
        }
      : {
          kind: "error" as const,
          text: getFriendlyErrorMessage(
            mediaFeedbackState.error,
            language,
            mediaFeedbackState.context,
          ),
        }
    : null;

  function openCreateForm() {
    setBannerState(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEditForm(item: ApiListing) {
    setBannerState(null);
    setForm(listingToForm(item));
    setShowForm(true);
  }

  async function handleSaveListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBannerState(null);

    const trimmedTitle = form.title.trim();
    const trimmedDesc = form.description.trim();
    const trimmedCity = form.city.trim();
    const numericPrice = Number(form.price);

    if (trimmedTitle.length < 3 || trimmedTitle.length > 150) {
      setBannerState({
        kind: "error",
        key: "listingTitleRange",
      });
      return;
    }
    if (trimmedDesc.length < 10) {
      setBannerState({
        kind: "error",
        key: "listingDescTooShort",
      });
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setBannerState({
        kind: "error",
        key: "listingPriceInvalid",
      });
      return;
    }
    if (!trimmedCity) {
      setBannerState({ kind: "error", key: "listingCityRequired" });
      return;
    }

    // Enforce vehicle-no-rentals rule explicitly on client before submit
    if (form.category === "vehicle" && form.listingType !== "sale") {
      setBannerState({
        kind: "error",
        key: "listingVehiclesSaleOnly",
      });
      return;
    }

    if (form.category === "real_estate" && !form.propertyType.trim()) {
      setBannerState({ kind: "error", key: "listingPropertyTypeRequired" });
      return;
    }

    if (
      form.category === "vehicle" &&
      (!form.make.trim() || !form.model.trim())
    ) {
      setBannerState({
        kind: "error",
        key: "listingVehicleMakeModelRequired",
      });
      return;
    }

    const effectiveListingType: ApiListingType =
      form.category === "vehicle" ? "sale" : form.listingType;

    const propertyDetails =
      form.category === "real_estate"
        ? {
            property_type: form.propertyType.trim(),
            bedrooms: form.bedrooms ? Number(form.bedrooms) : null,
            bathrooms: form.bathrooms ? Number(form.bathrooms) : null,
            area_sqm: form.areaSqm ? Number(form.areaSqm) : null,
            furnished: form.furnished,
            parking_spaces: form.parkingSpaces
              ? Number(form.parkingSpaces)
              : null,
          }
        : undefined;

    const vehicleDetails =
      form.category === "vehicle"
        ? {
            make: form.make.trim(),
            model: form.model.trim(),
            year: form.year ? Number(form.year) : null,
            mileage_km: form.mileageKm ? Number(form.mileageKm) : null,
            fuel_type: form.fuelType.trim() || null,
            transmission: form.transmission.trim() || null,
            condition: form.condition.trim() || null,
          }
        : undefined;

    setSaving(true);

    if (isDemoMode) {
      const current = loadAdminDemoData(
        DEMO_ADMIN_LISTINGS_KEY,
        initialDemoAdminListings,
      );
      if (form.editingId) {
        const updated = current.map((item) =>
          item.id === form.editingId
            ? {
                ...item,
                title: trimmedTitle,
                description: trimmedDesc,
                listing_type: effectiveListingType,
                price: numericPrice,
                currency: form.currency || "USD",
                city: trimmedCity,
                region: form.region.trim() || null,
                address: form.address.trim() || null,
                featured: form.featured,
                updated_at: new Date().toISOString(),
                property_details: propertyDetails
                  ? { listing_id: item.id, ...propertyDetails }
                  : item.property_details,
                vehicle_details: vehicleDetails
                  ? { listing_id: item.id, ...vehicleDetails }
                  : item.vehicle_details,
              }
            : item,
        );
        saveAdminDemoData(DEMO_ADMIN_LISTINGS_KEY, updated);
        setBannerState({
          kind: "success",
          key: "listingUpdatedDemo",
        });
      } else {
        const newId = `demo-lst-${Date.now()}`;
        const created: ApiListing = {
          id: newId,
          title: trimmedTitle,
          slug: `${trimmedTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
          description: trimmedDesc,
          category: form.category,
          listing_type: effectiveListingType,
          price: numericPrice,
          currency: form.currency || "USD",
          city: trimmedCity,
          region: form.region.trim() || null,
          address: form.address.trim() || null,
          status: "draft",
          featured: false,
          created_by: "demo-preview-admin",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          property_details: propertyDetails
            ? { listing_id: newId, ...propertyDetails }
            : null,
          vehicle_details: vehicleDetails
            ? { listing_id: newId, ...vehicleDetails }
            : null,
          listing_media: [],
        };
        saveAdminDemoData(DEMO_ADMIN_LISTINGS_KEY, [created, ...current]);
        setBannerState({
          kind: "success",
          key: "listingCreatedDemo",
        });
      }
      setShowForm(false);
      setForm(emptyForm);
      setReloadTick((n) => n + 1);
      setSaving(false);
      return;
    }

    try {
      if (form.editingId) {
        await updateListingApi(form.editingId, {
          title: trimmedTitle,
          description: trimmedDesc,
          listingType: effectiveListingType,
          price: numericPrice,
          currency: form.currency || "ETB",
          city: trimmedCity,
          region: form.region.trim() || null,
          address: form.address.trim() || null,
          featured: form.featured,
          propertyDetails,
          vehicleDetails,
        });
        setBannerState({ kind: "success", key: "listingUpdatedSuccess" });
      } else {
        await createListingApi({
          title: trimmedTitle,
          description: trimmedDesc,
          category: form.category,
          listingType: effectiveListingType,
          price: numericPrice,
          currency: form.currency || "ETB",
          city: trimmedCity,
          region: form.region.trim() || null,
          address: form.address.trim() || null,
          propertyDetails,
          vehicleDetails,
        });
        setBannerState({
          kind: "success",
          key: "listingCreatedSuccess",
        });
      }
      setShowForm(false);
      setForm(emptyForm);
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setBannerState({
        kind: "error",
        error: err,
        context: "saveListing",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(
    listing: ApiListing,
    nextStatus: ApiListingStatus,
  ) {
    setBannerState(null);
    setBusyStatusId(listing.id);

    if (isDemoMode) {
      const current = loadAdminDemoData(
        DEMO_ADMIN_LISTINGS_KEY,
        initialDemoAdminListings,
      );
      const targetListing = current.find((item) => item.id === listing.id);
      const shouldNotifyDemoPublish =
        nextStatus === "published" && Boolean(targetListing) && !targetListing?.published_at;

      const updated = current.map((item) =>
        item.id === listing.id
          ? {
              ...item,
              status: nextStatus,
              published_at:
                nextStatus === "published" && !item.published_at
                  ? new Date().toISOString()
                  : item.published_at,
            }
          : item,
      );
      saveAdminDemoData(DEMO_ADMIN_LISTINGS_KEY, updated);

      if (shouldNotifyDemoPublish && targetListing) {
        const wantedList = loadAdminDemoData(
          DEMO_ADMIN_WANTED_KEY,
          initialDemoWantedRequests,
        );
        const matched = wantedList.some(
          (w) => w.status === "open" && doesDemoWantedMatchListing(w, targetListing),
        );
        const existingClientNotifs = loadDemoItems<ApiNotification>(
          DEMO_NOTIFICATIONS_STORAGE_KEY,
          initialDemoNotifications,
        );
        const demoNotif = buildDemoPublishNotification(targetListing, matched);
        const deduped = existingClientNotifs.filter((n) => n.id !== demoNotif.id);
        saveDemoItems(DEMO_NOTIFICATIONS_STORAGE_KEY, [demoNotif, ...deduped]);
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("mengistu:notifications-changed"));
        }
      }

      setBannerState({
        kind: "success",
        key: "listingStatusUpdatedDemo",
      });
      setReloadTick((n) => n + 1);
      setBusyStatusId(null);
      return;
    }

    try {
      await updateListingStatusApi(listing.id, nextStatus);
      setBannerState({
        kind: "success",
        key: "listingStatusUpdatedSuccess",
      });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setBannerState({
        kind: "error",
        error: err,
        context: "updateStatus",
      });
    } finally {
      setBusyStatusId(null);
    }
  }

  async function openMediaManager(listing: ApiListing) {
    setMediaListing(listing);
    setMediaFeedbackState(null);
    setMediaAltText("");

    if (isDemoMode) {
      const sorted = [...(listing.listing_media ?? [])].sort(
        (a, b) => a.sort_order - b.sort_order,
      );
      setMediaItems(sorted);
      return;
    }

    setMediaLoading(true);
    try {
      const res = await getListingMediaApi(listing.id);
      setMediaItems(res.data);
    } catch (err: unknown) {
      setMediaFeedbackState({
        kind: "error",
        error: err,
        context: "loadListing",
      });
      setMediaItems([]);
    } finally {
      setMediaLoading(false);
    }
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !mediaListing) return;

    setMediaFeedbackState(null);

    const isImage = ALLOWED_IMAGE_MIMES.has(file.type);
    const isVideo = ALLOWED_VIDEO_MIMES.has(file.type);

    if (!isImage && !isVideo) {
      setMediaFeedbackState({
        kind: "error",
        key: "unsupportedFileType",
      });
      return;
    }

    const maxBytes = (isImage ? MAX_IMAGE_MB : MAX_VIDEO_MB) * 1024 * 1024;
    if (file.size > maxBytes) {
      setMediaFeedbackState({
        kind: "error",
        key: isImage ? "imageTooLarge" : "videoTooLarge",
      });
      return;
    }

    const currentImageCount = mediaItems.filter(
      (m) => m.media_type === "image",
    ).length;
    const currentVideoCount = mediaItems.filter(
      (m) => m.media_type === "video",
    ).length;

    if (isImage && currentImageCount >= MAX_IMAGES) {
      setMediaFeedbackState({
        kind: "error",
        key: "maxImagesReached",
      });
      return;
    }

    if (isVideo && currentVideoCount >= MAX_VIDEOS) {
      setMediaFeedbackState({
        kind: "error",
        key: "maxVideosReached",
      });
      return;
    }

    if (isDemoMode) {
      setMediaFeedbackState({
        kind: "error",
        key: "mediaUploadPreviewOnly",
      });
      return;
    }

    setMediaBusy(true);
    try {
      const res = await uploadListingMediaApi(
        mediaListing.id,
        file,
        mediaAltText,
      );
      setMediaItems((prev) => [...prev, res.data]);
      setMediaAltText("");
      setMediaFeedbackState({ kind: "success", key: "mediaUploadedSuccess" });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setMediaFeedbackState({
        kind: "error",
        error: err,
        context: "uploadMedia",
      });
    } finally {
      setMediaBusy(false);
    }
  }

  async function handleSetCover(mediaId: string) {
    if (!mediaListing) return;
    setMediaFeedbackState(null);

    if (isDemoMode) {
      const updatedMedia = mediaItems.map((m) => ({
        ...m,
        is_cover: m.id === mediaId,
      }));
      setMediaItems(updatedMedia);
      const current = loadAdminDemoData(
        DEMO_ADMIN_LISTINGS_KEY,
        initialDemoAdminListings,
      );
      saveAdminDemoData(
        DEMO_ADMIN_LISTINGS_KEY,
        current.map((l) =>
          l.id === mediaListing.id ? { ...l, listing_media: updatedMedia } : l,
        ),
      );
      setMediaFeedbackState({
        kind: "success",
        key: "coverUpdatedDemo",
      });
      setReloadTick((n) => n + 1);
      return;
    }

    setMediaBusy(true);
    try {
      await setListingCoverApi(mediaListing.id, mediaId);
      setMediaItems((prev) =>
        prev.map((m) => ({ ...m, is_cover: m.id === mediaId })),
      );
      setMediaFeedbackState({
        kind: "success",
        key: "coverUpdatedSuccess",
      });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setMediaFeedbackState({
        kind: "error",
        error: err,
        context: "setCover",
      });
    } finally {
      setMediaBusy(false);
    }
  }

  async function handleMoveMedia(index: number, direction: -1 | 1) {
    if (!mediaListing) return;
    const target = index + direction;
    if (target < 0 || target >= mediaItems.length) return;

    const reordered = [...mediaItems];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    const normalized = reordered.map((item, idx) => ({
      ...item,
      sort_order: idx,
    }));

    setMediaFeedbackState(null);

    if (isDemoMode) {
      setMediaItems(normalized);
      const current = loadAdminDemoData(
        DEMO_ADMIN_LISTINGS_KEY,
        initialDemoAdminListings,
      );
      saveAdminDemoData(
        DEMO_ADMIN_LISTINGS_KEY,
        current.map((l) =>
          l.id === mediaListing.id ? { ...l, listing_media: normalized } : l,
        ),
      );
      setReloadTick((n) => n + 1);
      return;
    }

    setMediaBusy(true);
    try {
      await reorderListingMediaApi(
        mediaListing.id,
        normalized.map((m) => m.id),
      );
      setMediaItems(normalized);
      setMediaFeedbackState({ kind: "success", key: "mediaOrderSaved" });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setMediaFeedbackState({
        kind: "error",
        error: err,
        context: "reorderMedia",
      });
    } finally {
      setMediaBusy(false);
    }
  }

  async function handleDeleteMedia(mediaId: string) {
    if (!mediaListing) return;
    setMediaFeedbackState(null);

    if (isDemoMode) {
      const remaining = mediaItems.filter((m) => m.id !== mediaId);
      setMediaItems(remaining);
      const current = loadAdminDemoData(
        DEMO_ADMIN_LISTINGS_KEY,
        initialDemoAdminListings,
      );
      saveAdminDemoData(
        DEMO_ADMIN_LISTINGS_KEY,
        current.map((l) =>
          l.id === mediaListing.id ? { ...l, listing_media: remaining } : l,
        ),
      );
      setMediaFeedbackState({
        kind: "success",
        key: "mediaRemovedDemo",
      });
      setReloadTick((n) => n + 1);
      return;
    }

    setMediaBusy(true);
    try {
      await deleteListingMediaApi(mediaListing.id, mediaId);
      setMediaItems((prev) => prev.filter((m) => m.id !== mediaId));
      setMediaFeedbackState({ kind: "success", key: "mediaDeletedSuccess" });
      setReloadTick((n) => n + 1);
    } catch (err: unknown) {
      setMediaFeedbackState({
        kind: "error",
        error: err,
        context: "deleteMedia",
      });
    } finally {
      setMediaBusy(false);
    }
  }

  const imageCount = mediaItems.filter((m) => m.media_type === "image").length;
  const videoCount = mediaItems.filter((m) => m.media_type === "video").length;

  return (
    <main className="min-h-screen bg-[#08080a] text-white">
      <AdminNavbar />

      <section className="relative overflow-hidden px-5 py-10 sm:px-8 md:px-10 md:py-14">
        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(circle at 16% 22%, rgba(226,34,39,0.2), transparent 30%),
              radial-gradient(circle at 88% 18%, rgba(199,8,12,0.16), transparent 28%),
              linear-gradient(135deg, #08080a 0%, #171b22 56%, #350203 100%)
            `,
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-xs font-black uppercase tracking-[0.3em] sm:text-sm"
                style={{ color: colors.brightRed }}
              >
                {copy.listingsEyebrow}
              </p>
              <h1 className="font-heading mt-3 text-3xl font-black leading-tight sm:text-5xl">
                {copy.listingsHeading}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-300 sm:text-base">
                {copy.listingsSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={openCreateForm}
              className="rounded-xl px-5 py-3 text-sm font-black text-white shadow-[0_0_24px_rgba(226,34,39,0.3)] transition hover:brightness-110"
              style={{
                background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.mainRed})`,
              }}
            >
              {copy.createListingBtn}
            </button>
          </div>

          {banner && (
            <div
              role={banner.kind === "error" ? "alert" : "status"}
              className={`mt-6 rounded-2xl border px-5 py-3.5 text-sm ${
                banner.kind === "error"
                  ? "border-red-400/40 bg-red-500/15 text-red-100"
                  : "border-emerald-400/35 bg-emerald-500/15 text-emerald-100"
              }`}
            >
              {banner.text}
            </div>
          )}

          {/* Create / Edit Listing Form */}
          {showForm && (
            <section className="mt-7 rounded-2xl border border-red-400/30 bg-[#12141b]/95 p-6 shadow-2xl sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-heading text-2xl font-black">
                  {form.editingId ? copy.editListingHeading : copy.createDraftHeading}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setForm(emptyForm);
                  }}
                  className="rounded-xl border border-white/15 px-3.5 py-2 text-xs font-bold text-gray-300 hover:bg-white/10"
                >
                  {copy.closeBtn}
                </button>
              </div>

              <form onSubmit={handleSaveListing} className="mt-6 space-y-5">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label
                      htmlFor="lst-title"
                      className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                    >
                      {copy.titleLabel}
                    </label>
                    <input
                      id="lst-title"
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) =>
                        setForm({ ...form, title: e.target.value })
                      }
                      placeholder="3-Bedroom Apartment in Bole"
                      className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="lst-category"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                      >
                        {copy.categoryLabel}
                      </label>
                      <select
                        id="lst-category"
                        disabled={Boolean(form.editingId)}
                        value={form.category}
                        onChange={(e) => {
                          const nextCategory = e.target
                            .value as ApiListingCategory;
                          setForm({
                            ...form,
                            category: nextCategory,
                            listingType:
                              nextCategory === "vehicle"
                                ? "sale"
                                : form.listingType,
                          });
                        }}
                        className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-3 py-3 text-sm text-white outline-none focus:border-red-400 disabled:opacity-60"
                      >
                        <option value="real_estate" className="bg-[#171b22]">
                          {copy.realEstate}
                        </option>
                        <option value="vehicle" className="bg-[#171b22]">
                          {copy.vehicle}
                        </option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="lst-type"
                        className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                      >
                        {copy.listingTypeLabel}
                      </label>
                      <select
                        id="lst-type"
                        disabled={form.category === "vehicle"}
                        value={
                          form.category === "vehicle" ? "sale" : form.listingType
                        }
                        onChange={(e) =>
                          setForm({
                            ...form,
                            listingType: e.target.value as ApiListingType,
                          })
                        }
                        className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-3 py-3 text-sm text-white outline-none focus:border-red-400 disabled:opacity-60"
                      >
                        <option value="sale" className="bg-[#171b22]">
                          {copy.sale}
                        </option>
                        {form.category !== "vehicle" && (
                          <option value="rent" className="bg-[#171b22]">
                            {copy.rent}
                          </option>
                        )}
                      </select>
                    </div>
                  </div>
                </div>

                {form.category === "vehicle" && (
                  <p className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-100">
                    <strong>{copy.vehiclePolicyTitle}</strong> {copy.vehiclePolicyBody}
                  </p>
                )}

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <label
                      htmlFor="lst-price"
                      className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                    >
                      {copy.priceLabel}
                    </label>
                    <input
                      id="lst-price"
                      type="number"
                      min="0"
                      step="any"
                      required
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                      className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lst-currency"
                      className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                    >
                      {copy.currencyLabel}
                    </label>
                    <select
                      id="lst-currency"
                      value={form.currency}
                      onChange={(e) =>
                        setForm({ ...form, currency: e.target.value })
                      }
                      className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                    >
                      <option value="ETB" className="bg-[#171b22]">
                        ETB
                      </option>
                      <option value="USD" className="bg-[#171b22]">
                        USD
                      </option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="lst-city"
                      className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                    >
                      {copy.cityLabel}
                    </label>
                    <input
                      id="lst-city"
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) =>
                        setForm({ ...form, city: e.target.value })
                      }
                      className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="lst-region"
                      className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                    >
                      {copy.regionLabel}
                    </label>
                    <input
                      id="lst-region"
                      type="text"
                      value={form.region}
                      onChange={(e) =>
                        setForm({ ...form, region: e.target.value })
                      }
                      placeholder="Bole, CMC, Kazanchis..."
                      className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="lst-address"
                    className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                  >
                    {copy.addressLabel}
                  </label>
                  <input
                    id="lst-address"
                    type="text"
                    value={form.address}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                    className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lst-desc"
                    className="block text-xs font-bold uppercase tracking-wider text-gray-300"
                  >
                    {copy.descriptionLabel}
                  </label>
                  <textarea
                    id="lst-desc"
                    rows={3}
                    required
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    className="mt-2 w-full rounded-xl border border-white/15 bg-black/45 px-4 py-3 text-sm text-white outline-none focus:border-red-400"
                  />
                </div>

                {form.category === "real_estate" ? (
                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <p className="text-xs font-black uppercase tracking-wider text-red-200">
                      {copy.realEstateDetails}
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                      <div>
                        <label
                          htmlFor="prop-type"
                          className="block text-xs text-gray-300"
                        >
                          {copy.propertyTypeLabel}
                        </label>
                        <select
                          id="prop-type"
                          value={form.propertyType}
                          onChange={(e) =>
                            setForm({ ...form, propertyType: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                        >
                          <option value="House" className="bg-[#171b22]">
                            House
                          </option>
                          <option value="Apartment" className="bg-[#171b22]">
                            Apartment
                          </option>
                          <option value="Land" className="bg-[#171b22]">
                            Land
                          </option>
                          <option value="Hall" className="bg-[#171b22]">
                            Hall
                          </option>
                          <option value="Guest House" className="bg-[#171b22]">
                            Guest House
                          </option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="prop-beds"
                          className="block text-xs text-gray-300"
                        >
                          {copy.bedroomsLabel}
                        </label>
                        <input
                          id="prop-beds"
                          type="number"
                          min="0"
                          value={form.bedrooms}
                          onChange={(e) =>
                            setForm({ ...form, bedrooms: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="prop-baths"
                          className="block text-xs text-gray-300"
                        >
                          {copy.bathroomsLabel}
                        </label>
                        <input
                          id="prop-baths"
                          type="number"
                          min="0"
                          value={form.bathrooms}
                          onChange={(e) =>
                            setForm({ ...form, bathrooms: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="prop-area"
                          className="block text-xs text-gray-300"
                        >
                          {copy.areaLabel}
                        </label>
                        <input
                          id="prop-area"
                          type="number"
                          min="0"
                          value={form.areaSqm}
                          onChange={(e) =>
                            setForm({ ...form, areaSqm: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div className="flex items-end pb-1.5">
                        <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-200">
                          <input
                            type="checkbox"
                            checked={form.furnished}
                            onChange={(e) =>
                              setForm({ ...form, furnished: e.target.checked })
                            }
                            className="h-4 w-4 accent-[#E22227]"
                          />
                          {copy.furnishedLabel}
                        </label>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-white/10 bg-black/30 p-4">
                    <p className="text-xs font-black uppercase tracking-wider text-red-200">
                      {copy.vehicleDetails}
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <label
                          htmlFor="veh-make"
                          className="block text-xs text-gray-300"
                        >
                          {copy.makeLabel}
                        </label>
                        <input
                          id="veh-make"
                          type="text"
                          required
                          value={form.make}
                          onChange={(e) =>
                            setForm({ ...form, make: e.target.value })
                          }
                          placeholder="Toyota"
                          className="mt-1 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="veh-model"
                          className="block text-xs text-gray-300"
                        >
                          {copy.modelLabel}
                        </label>
                        <input
                          id="veh-model"
                          type="text"
                          required
                          value={form.model}
                          onChange={(e) =>
                            setForm({ ...form, model: e.target.value })
                          }
                          placeholder="Land Cruiser Prado"
                          className="mt-1 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="veh-year"
                          className="block text-xs text-gray-300"
                        >
                          {copy.yearLabel}
                        </label>
                        <input
                          id="veh-year"
                          type="number"
                          value={form.year}
                          onChange={(e) =>
                            setForm({ ...form, year: e.target.value })
                          }
                          placeholder="2021"
                          className="mt-1 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="veh-km"
                          className="block text-xs text-gray-300"
                        >
                          {copy.mileageLabel}
                        </label>
                        <input
                          id="veh-km"
                          type="number"
                          min="0"
                          value={form.mileageKm}
                          onChange={(e) =>
                            setForm({ ...form, mileageKm: e.target.value })
                          }
                          className="mt-1 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {form.editingId && (
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-gray-200">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) =>
                        setForm({ ...form, featured: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#E22227]"
                    />
                    {copy.markFeatured}
                  </label>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl px-6 py-3 text-sm font-black text-white disabled:opacity-50"
                    style={{
                      background: `linear-gradient(135deg, ${colors.brightRed}, ${colors.darkRed})`,
                    }}
                  >
                    {saving
                      ? extra.client.saving
                      : form.editingId
                        ? copy.saveChanges
                        : copy.createDraftBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setForm(emptyForm);
                    }}
                    className="rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-gray-300 hover:bg-white/10"
                  >
                    {t.common.cancel}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* Media Management Panel */}
          {mediaListing && (
            <section className="mt-7 rounded-2xl border border-red-400/35 bg-[#12141b]/95 p-6 shadow-2xl sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.25em] text-red-300">
                    {copy.mediaManagerEyebrow}
                  </p>
                  <h2 className="font-heading mt-1 text-2xl font-black">
                    {mediaListing.title}
                  </h2>
                  <p className="mt-1.5 text-xs text-gray-300">
                    <strong className="text-white">
                      {imageCount}/{MAX_IMAGES}
                    </strong>{" "}
                    (JPEG/PNG/WebP, max {MAX_IMAGE_MB} MB) •{" "}
                    <strong className="text-white">
                      {videoCount}/{MAX_VIDEOS}
                    </strong>{" "}
                    (MP4/WebM/MOV, max {MAX_VIDEO_MB} MB)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMediaListing(null)}
                  className="rounded-xl border border-white/15 px-3.5 py-2 text-xs font-bold text-gray-300 hover:bg-white/10"
                >
                  {copy.closeMediaPanel}
                </button>
              </div>

              {mediaFeedback && (
                <div
                  role={mediaFeedback.kind === "error" ? "alert" : "status"}
                  className={`mt-4 rounded-xl border px-4 py-3 text-xs ${
                    mediaFeedback.kind === "error"
                      ? "border-red-400/40 bg-red-500/15 text-red-100"
                      : "border-emerald-400/35 bg-emerald-500/15 text-emerald-100"
                  }`}
                >
                  {mediaFeedback.text}
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-end gap-3 rounded-xl border border-white/10 bg-black/30 p-4">
                <div className="min-w-[200px] flex-1">
                  <label
                    htmlFor="media-alt"
                    className="block text-xs font-bold text-gray-300"
                  >
                    {copy.altTextLabel}
                  </label>
                  <input
                    id="media-alt"
                    type="text"
                    value={mediaAltText}
                    onChange={(e) => setMediaAltText(e.target.value)}
                    placeholder={copy.altTextPlaceholder}
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-xs text-white outline-none focus:border-red-400"
                  />
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#E22227] px-4 py-2.5 text-xs font-black text-white transition hover:bg-[#C7080C]">
                  <span>{mediaBusy ? copy.workingBtn : copy.uploadMediaBtn}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"
                    disabled={mediaBusy}
                    onChange={handleFileUpload}
                    className="sr-only"
                  />
                </label>
              </div>

              {mediaLoading ? (
                <p className="mt-5 text-sm text-gray-300">{copy.loadingMedia}</p>
              ) : mediaItems.length === 0 ? (
                <p className="mt-5 rounded-xl border border-white/10 bg-black/25 p-5 text-center text-sm text-gray-400">
                  {copy.noMediaYet}
                </p>
              ) : (
                <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {mediaItems.map((media, idx) => (
                    <li
                      key={media.id}
                      className={`overflow-hidden rounded-xl border bg-black/35 ${
                        media.is_cover
                          ? "border-red-400/70"
                          : "border-white/10"
                      }`}
                    >
                      <div className="relative flex h-40 items-center justify-center bg-black">
                        {media.media_type === "video" ? (
                          <div className="px-4 text-center text-xs text-gray-300">
                            <p className="font-black uppercase text-red-300">
                              Video
                            </p>
                            <p className="mt-1 truncate">{media.storage_path}</p>
                          </div>
                        ) : media.publicUrl ? (
                          <img
                            src={media.publicUrl}
                            alt={media.alt_text || mediaListing.title}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-xs text-gray-400">Image</span>
                        )}

                        <div className="absolute left-2.5 top-2.5 flex gap-1.5">
                          <span className="rounded bg-black/75 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                            #{idx + 1} • {media.media_type}
                          </span>
                          {media.is_cover && (
                            <span className="rounded bg-[#E22227] px-2 py-0.5 text-[10px] font-black uppercase text-white">
                              {copy.coverBadge}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 p-3">
                        <button
                          type="button"
                          disabled={mediaBusy || idx === 0}
                          onClick={() => handleMoveMedia(idx, -1)}
                          className="rounded-lg border border-white/15 px-2 py-1 text-[11px] font-bold text-gray-200 hover:bg-white/10 disabled:opacity-35"
                        >
                          {copy.moveLeft}
                        </button>
                        <button
                          type="button"
                          disabled={mediaBusy || idx === mediaItems.length - 1}
                          onClick={() => handleMoveMedia(idx, 1)}
                          className="rounded-lg border border-white/15 px-2 py-1 text-[11px] font-bold text-gray-200 hover:bg-white/10 disabled:opacity-35"
                        >
                          {copy.moveRight}
                        </button>
                        {media.media_type === "image" && !media.is_cover && (
                          <button
                            type="button"
                            disabled={mediaBusy}
                            onClick={() => handleSetCover(media.id)}
                            className="rounded-lg border border-red-400/40 bg-red-500/20 px-2.5 py-1 text-[11px] font-black text-red-100 hover:bg-red-500/35 disabled:opacity-40"
                          >
                            {copy.setCover}
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={mediaBusy}
                          onClick={() => handleDeleteMedia(media.id)}
                          className="ml-auto rounded-lg border border-red-400/30 px-2 py-1 text-[11px] font-bold text-red-300 hover:bg-red-500/20 disabled:opacity-40"
                        >
                          {copy.deleteBtn}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Status filter bar */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  "all",
                  "draft",
                  "published",
                  "reserved",
                  "sold",
                  "rented",
                  "archived",
                ] as const
              ).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold capitalize transition ${
                    statusFilter === st
                      ? "border-red-400 bg-red-500/20 text-white"
                      : "border-white/10 bg-white/[0.04] text-gray-300 hover:bg-white/10"
                  }`}
                >
                  {copy.listingStatuses[st] ?? st}
                </button>
              ))}
            </div>

            <span className="text-xs font-bold text-gray-400 tabular-nums">
              {listState.totalListings} {copy.totalListingsLabel}
            </span>
          </div>

          {listError && (
            <div
              role="alert"
              className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-400/35 bg-red-500/15 p-5"
            >
              <p className="text-sm text-red-100">{listError}</p>
              <button
                type="button"
                onClick={() => setReloadTick((n) => n + 1)}
                className="rounded-xl border border-red-300/40 bg-red-500/20 px-4 py-2 text-xs font-black uppercase text-white"
              >
                {t.common.retry}
              </button>
            </div>
          )}

          {loading ? (
            <div className="mt-7 space-y-4">
              <div className="h-28 animate-pulse rounded-2xl bg-white/[0.05]" />
              <div className="h-28 animate-pulse rounded-2xl bg-white/[0.05]" />
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.05] p-10 text-center">
              <p className="font-heading text-xl font-black">
                {copy.noListingsFound}
                {statusFilter !== "all"
                  ? ` (${copy.listingStatuses[statusFilter] ?? statusFilter})`
                  : ""}
              </p>
            </div>
          ) : (
            <div className="mt-7 space-y-4">
              {filteredListings.map((item) => {
                const nextStatuses = getAllowedNextStatuses(item);
                const mediaCount = item.listing_media?.length ?? 0;

                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 backdrop-blur-xl"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md border px-2.5 py-0.5 text-[11px] font-black uppercase ${statusPillTone(item.status)}`}
                          >
                            {copy.listingStatuses[item.status] ?? item.status}
                          </span>
                          <span className="rounded-md border border-white/15 bg-black/35 px-2.5 py-0.5 text-[11px] font-bold uppercase text-gray-200">
                            {item.category === "vehicle"
                              ? `${copy.vehicle} • ${copy.sale}`
                              : `${copy.realEstate} • ${item.listing_type === "rent" ? copy.rent : copy.sale}`}
                          </span>
                          {item.featured && (
                            <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-black text-amber-200">
                              {copy.featuredBadge}
                            </span>
                          )}
                        </div>
                        <h3 className="font-heading mt-2 text-xl font-black text-white">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm font-bold text-red-300 tabular-nums">
                          {item.currency} {Number(item.price).toLocaleString()}
                          {item.listing_type === "rent" ? ` ${copy.perMonth}` : ""} •{" "}
                          <span className="font-normal text-gray-300">
                            {item.city}
                            {item.region ? `, ${item.region}` : ""} •{" "}
                            {mediaCount} {copy.mediaItemsLabel}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/listings/${item.id}`}
                          className="rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-bold text-gray-200 hover:bg-white/15 hover:text-white"
                        >
                          {copy.publicViewBtn}
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditForm(item)}
                          className="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/20"
                        >
                          {copy.editBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => openMediaManager(item)}
                          className="rounded-xl border border-red-400/35 bg-red-500/15 px-3.5 py-2 text-xs font-black text-red-100 hover:bg-red-500/30"
                        >
                          {copy.mediaBtn} ({mediaCount})
                        </button>
                      </div>
                    </div>

                    {nextStatuses.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                          {copy.changeStatusLabel}
                        </span>
                        {nextStatuses.map((nextSt) => (
                          <button
                            key={nextSt}
                            type="button"
                            disabled={busyStatusId === item.id}
                            onClick={() => handleStatusChange(item, nextSt)}
                            className="rounded-lg border border-white/15 bg-black/35 px-3 py-1.5 text-xs font-bold capitalize text-gray-100 transition hover:border-red-400/60 hover:bg-red-500/20 disabled:opacity-40"
                          >
                            → {copy.listingStatuses[nextSt] ?? nextSt}
                          </button>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {listState.totalPages > 1 && (
            <div className="mt-7 flex items-center justify-center gap-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
              >
                ← {t.common.previous}
              </button>
              <span className="text-xs font-bold text-gray-300 tabular-nums">
                {copy.pageOf} {page} {copy.ofWord} {listState.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= listState.totalPages}
                onClick={() =>
                  setPage((p) => Math.min(listState.totalPages, p + 1))
                }
                className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
              >
                {t.common.next} →
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function AdminListingsPage() {
  return (
    <AdminAuthGuard>
      <AdminListingsContent />
    </AdminAuthGuard>
  );
}