import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { supabase } from "../config/supabase";
import { env } from "../config/env";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { recordAuditLog } from "../services/audit.service";
import { notifyClientsOnNewListingPublish } from "../services/notification.service";
import { getSessionCookieToken } from "../utils/authCookie";
import { isMissingColumnError } from "../utils/supabaseErrors";

const allowedCategories = ["real_estate", "vehicle"];
const allowedListingTypes = ["sale", "rent"];
const MEDIA_BUCKET_NAME = "listing-media";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const allowedPropertyDetailFields = [
  "property_type",
  "bedrooms",
  "bathrooms",
  "area_sqm",
  "land_area_sqm",
  "furnished",
  "parking_spaces",
  "floor_number",
  "year_built",
  "amenities",
];

const allowedVehicleDetailFields = [
  "make",
  "model",
  "year",
  "trim",
  "mileage_km",
  "fuel_type",
  "transmission",
  "body_type",
  "condition",
  "color",
  "engine_capacity_cc",
  "drivetrain",
  "vin",
  "import_status",
];

type MediaRecord = {
  storage_path: string;
  sort_order?: number | null;
  created_at?: string | null;
  [key: string]: unknown;
};

function formatListingWithMediaUrls<T extends { listing_media?: unknown }>(
  listing: T,
) {
  const mediaList: MediaRecord[] = Array.isArray(listing.listing_media)
    ? [...(listing.listing_media as MediaRecord[])]
    : [];

  mediaList.sort((a, b) => {
    const orderDiff = (a.sort_order ?? 0) - (b.sort_order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.created_at ?? "").localeCompare(String(b.created_at ?? ""));
  });

  const mediaWithUrls = mediaList.map((item) => {
    const { data: publicUrlData } = supabase.storage
      .from(MEDIA_BUCKET_NAME)
      .getPublicUrl(item.storage_path);

    return {
      ...item,
      publicUrl: publicUrlData.publicUrl,
    };
  });

  return {
    ...listing,
    listing_media: mediaWithUrls,
  };
}

function getParamId(rawId: string | string[] | undefined): string {
  return Array.isArray(rawId) ? rawId[0] : (rawId ?? "");
}

async function isRequestFromActiveAdmin(req: Request): Promise<boolean> {
  const authorization = req.headers.authorization;
  let token: string | null = null;

  if (authorization && authorization.startsWith("Bearer ")) {
    token = authorization.slice("Bearer ".length).trim() || null;
  } else {
    token = getSessionCookieToken(req);
  }

  if (!token) {
    return false;
  }

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    return false;
  }

  if (typeof decoded === "string" || typeof decoded.sub !== "string") {
    return false;
  }

  const { data: user, error } = await supabase
    .from("app_users")
    .select("id, role, is_active")
    .eq("id", decoded.sub)
    .maybeSingle();

  if (error || !user) {
    return false;
  }

  return Boolean(user.is_active && user.role === "admin");
}

function createSlug(title: string) {
  const randomPart = Math.random().toString(36).substring(2, 8);

  const titlePart = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `${titlePart}-${randomPart}`;
}

export const createListing = asyncHandler(
  async (req: Request, res: Response) => {
    const {
      title,
      description,
      category,
      listingType,
      price,
      currency,
      city,
      region,
      address,
      latitude,
      longitude,
      propertyDetails,
      vehicleDetails,
    } = req.body ?? {};

    const adminId = res.locals.auth?.userId;

    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    // Validate common listing fields
    if (
      typeof title !== "string" ||
      title.trim().length < 3 ||
      title.trim().length > 150
    ) {
      throw new ApiError(400, "Title must contain 3 to 150 characters.");
    }

    if (typeof description !== "string" || description.trim().length < 10) {
      throw new ApiError(
        400,
        "Description must contain at least 10 characters.",
      );
    }

    if (!allowedCategories.includes(category)) {
      throw new ApiError(400, "Invalid listing category.");
    }

    if (!allowedListingTypes.includes(listingType)) {
      throw new ApiError(400, "Listing type must be sale or rent.");
    }

    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      throw new ApiError(400, "Price must be a valid non-negative number.");
    }

    if (typeof city !== "string" || !city.trim() || city.trim().length > 120) {
      throw new ApiError(400, "City is required and must be 120 characters or fewer.");
    }

    if (
      currency !== undefined &&
      (typeof currency !== "string" ||
        !currency.trim() ||
        currency.trim().length > 10)
    ) {
      throw new ApiError(400, "Currency must be a short valid code (e.g. ETB, USD).");
    }

    if (
      region !== undefined &&
      region !== null &&
      (typeof region !== "string" || region.trim().length > 120)
    ) {
      throw new ApiError(400, "Region must be a string of 120 characters or fewer.");
    }

    if (
      address !== undefined &&
      address !== null &&
      (typeof address !== "string" || address.trim().length > 300)
    ) {
      throw new ApiError(400, "Address must be a string of 300 characters or fewer.");
    }

    if (
      latitude !== undefined &&
      latitude !== null &&
      (typeof latitude !== "number" || latitude < -90 || latitude > 90)
    ) {
      throw new ApiError(400, "Latitude must be between -90 and 90.");
    }

    if (
      longitude !== undefined &&
      longitude !== null &&
      (typeof longitude !== "number" || longitude < -180 || longitude > 180)
    ) {
      throw new ApiError(400, "Longitude must be between -180 and 180.");
    }

    if (category === "vehicle" && listingType !== "sale") {
      throw new ApiError(400, "Vehicles can only be listed for sale.");
    }

    // Validate category-specific details
    if (category === "real_estate") {
      if (
        !propertyDetails ||
        typeof propertyDetails !== "object" ||
        Array.isArray(propertyDetails) ||
        typeof propertyDetails.property_type !== "string" ||
        !propertyDetails.property_type.trim()
      ) {
        throw new ApiError(
          400,
          "Property details and property_type are required.",
        );
      }

      if (
        Object.keys(propertyDetails).some(
          (field) => !allowedPropertyDetailFields.includes(field),
        )
      ) {
        throw new ApiError(400, "Invalid property detail fields.");
      }

      if (vehicleDetails !== undefined) {
        throw new ApiError(
          400,
          "Vehicle details are not allowed for a property listing.",
        );
      }
    }

    if (category === "vehicle") {
      if (
        !vehicleDetails ||
        typeof vehicleDetails !== "object" ||
        Array.isArray(vehicleDetails) ||
        typeof vehicleDetails.make !== "string" ||
        !vehicleDetails.make.trim() ||
        typeof vehicleDetails.model !== "string" ||
        !vehicleDetails.model.trim()
      ) {
        throw new ApiError(
          400,
          "Vehicle details, make, and model are required.",
        );
      }

      if (
        Object.keys(vehicleDetails).some(
          (field) => !allowedVehicleDetailFields.includes(field),
        )
      ) {
        throw new ApiError(400, "Invalid vehicle detail fields.");
      }

      if (propertyDetails !== undefined) {
        throw new ApiError(
          400,
          "Property details are not allowed for a vehicle listing.",
        );
      }
    }

    // Create the main listing
    const listingPayload = {
      title: title.trim(),
      slug: createSlug(title),
      description: description.trim(),
      category,
      listing_type: listingType,
      price,
      currency: currency || "ETB",
      city: city.trim(),
      region: region || null,
      address: address || null,
      latitude: latitude ?? null,
      longitude: longitude ?? null,
      status: "draft",
      featured: false,
      created_by: adminId,
    };

    const { data: listing, error: listingError } = await supabase
      .from("listings")
      .insert(listingPayload)
      .select()
      .single();

    if (listingError || !listing) {
      if (listingError) {
        console.error("Create listing database error:", listingError.message);
      }
      throw new ApiError(500, "Could not create listing.");
    }

    // Create the matching category-specific details
    const detailsPayload =
      category === "real_estate"
        ? {
            listing_id: listing.id,
            ...propertyDetails,
          }
        : {
            listing_id: listing.id,
            ...vehicleDetails,
          };

    const detailsTable =
      category === "real_estate" ? "property_details" : "vehicle_details";

    const { error: detailsError } = await supabase
      .from(detailsTable)
      .insert(detailsPayload);

    if (detailsError) {
      // Roll back the main listing if details could not be created
      const { error: rollbackError } = await supabase
        .from("listings")
        .delete()
        .eq("id", listing.id);

      if (rollbackError) {
        throw new ApiError(
          500,
          "Listing details failed to save, and automatic cleanup also failed. Check the database.",
        );
      }

      console.error("Create listing details error:", detailsError.message);
      throw new ApiError(
        400,
        "Listing details could not be saved. Verify the detail fields and try again.",
      );
    }

    res.status(201).json({
      success: true,
      message: "Listing created successfully as a draft.",
      data: {
        listing,
        details: detailsPayload,
      },
    });
  },
);

export const getPublicListings = asyncHandler(
  async (req: Request, res: Response) => {
    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
    const limit = Math.min(
      200,
      Math.max(1, Math.floor(Number(req.query.limit) || 12)),
    );

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from("listings")
      .select(
        `
          *,
          property_details (*),
          vehicle_details (*),
          listing_media (*)
        `,
        { count: "exact" },
      )
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new ApiError(500, "Could not retrieve listings.");
    }

    const formattedListings = (data ?? []).map((item) =>
      formatListingWithMediaUrls(item),
    );

    res.status(200).json({
      success: true,
      message: "Listings retrieved successfully.",
      data: formattedListings,
      pagination: {
        page,
        limit,
        totalListings: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
      },
    });
  },
);

export const getListingById = asyncHandler(
  async (req: Request, res: Response) => {
    const id = getParamId(req.params.id);

    if (!id || !UUID_REGEX.test(id)) {
      throw new ApiError(404, "Listing not found.");
    }

    const isAdmin = await isRequestFromActiveAdmin(req);

    let query = supabase
      .from("listings")
      .select(
        `
          *,
          property_details (*),
          vehicle_details (*),
          listing_media (*)
        `,
      )
      .eq("id", id);

    if (!isAdmin) {
      query = query.eq("status", "published");
    }

    const { data: listing, error } = await query.maybeSingle();

    if (error) {
      throw new ApiError(500, "Could not retrieve listing.");
    }

    if (!listing) {
      throw new ApiError(404, "Listing not found.");
    }

    res.status(200).json({
      success: true,
      message: "Listing retrieved successfully.",
      data: formatListingWithMediaUrls(listing),
    });
  },
);

export const getAdminListings = asyncHandler(
  async (req: Request, res: Response) => {
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.setHeader("Pragma", "no-cache");

    const page = Math.max(1, Math.floor(Number(req.query.page) || 1));
    const limit = Math.min(
      200,
      Math.max(1, Math.floor(Number(req.query.limit) || 12)),
    );

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from("listings")
      .select(
        `
          *,
          property_details (*),
          vehicle_details (*),
          listing_media (*)
        `,
        { count: "exact" },
      )
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      throw new ApiError(500, "Could not retrieve admin listings.");
    }

    const formattedListings = (data ?? []).map((item) =>
      formatListingWithMediaUrls(item),
    );

    res.status(200).json({
      success: true,
      message: "Admin listings retrieved successfully.",
      data: formattedListings,
      pagination: {
        page,
        limit,
        totalListings: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
      },
    });
  },
);

export const updateListing = asyncHandler(
  async (req: Request, res: Response) => {
    const id = getParamId(req.params.id);

    if (!id || !UUID_REGEX.test(id)) {
      throw new ApiError(404, "Listing not found.");
    }

    // Find the listing first
    const { data: existingListing, error: findError } = await supabase
      .from("listings")
      .select("id, category, status")
      .eq("id", id)
      .maybeSingle();

    if (findError) {
      throw new ApiError(500, "Could not find the listing.");
    }

    if (!existingListing) {
      throw new ApiError(404, "Listing not found.");
    }

    const {
      title,
      description,
      listingType,
      price,
      currency,
      city,
      region,
      address,
      latitude,
      longitude,
      featured,
      propertyDetails,
      vehicleDetails,
      category,
      status,
      created_by,
      id: bodyId,
    } = req.body ?? {};

    // Category and status are managed by separate operations
    if (
      category !== undefined ||
      status !== undefined ||
      created_by !== undefined ||
      bodyId !== undefined
    ) {
      throw new ApiError(
        400,
        "Category, status, ID, and creator cannot be changed through this endpoint.",
      );
    }

    // Prepare only the common fields that were supplied
    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (title !== undefined) {
      if (
        typeof title !== "string" ||
        title.trim().length < 3 ||
        title.trim().length > 150
      ) {
        throw new ApiError(400, "Title must contain 3 to 150 characters.");
      }

      updates.title = title.trim();
      updates.slug = createSlug(title);
    }

    if (description !== undefined) {
      if (typeof description !== "string" || description.trim().length < 10) {
        throw new ApiError(
          400,
          "Description must contain at least 10 characters.",
        );
      }

      updates.description = description.trim();
    }

    if (listingType !== undefined) {
      if (!allowedListingTypes.includes(listingType)) {
        throw new ApiError(400, "Listing type must be sale or rent.");
      }

      if (existingListing.category === "vehicle" && listingType !== "sale") {
        throw new ApiError(400, "Vehicles can only be listed for sale.");
      }

      if (existingListing.status === "sold" && listingType !== "sale") {
        throw new ApiError(
          400,
          "A sold listing cannot be changed to a rental listing.",
        );
      }

      if (existingListing.status === "rented" && listingType !== "rent") {
        throw new ApiError(
          400,
          "A rented listing cannot be changed to a sale listing.",
        );
      }

      updates.listing_type = listingType;
    }

    if (price !== undefined) {
      if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
        throw new ApiError(400, "Price must be a valid non-negative number.");
      }

      updates.price = price;
    }

    if (currency !== undefined) {
      if (
        typeof currency !== "string" ||
        !currency.trim() ||
        currency.trim().length > 10
      ) {
        throw new ApiError(400, "Currency must be a short valid string.");
      }

      updates.currency = currency.trim();
    }

    if (city !== undefined) {
      if (typeof city !== "string" || !city.trim() || city.trim().length > 120) {
        throw new ApiError(400, "City cannot be empty and must be 120 characters or fewer.");
      }

      updates.city = city.trim();
    }

    if (region !== undefined) {
      if (
        region !== null &&
        (typeof region !== "string" || region.trim().length > 120)
      ) {
        throw new ApiError(400, "Region must be a string of 120 characters or fewer.");
      }
      updates.region = typeof region === "string" ? region.trim() || null : null;
    }

    if (address !== undefined) {
      if (
        address !== null &&
        (typeof address !== "string" || address.trim().length > 300)
      ) {
        throw new ApiError(400, "Address must be a string of 300 characters or fewer.");
      }
      updates.address =
        typeof address === "string" ? address.trim() || null : null;
    }

    if (latitude !== undefined) {
      if (
        latitude !== null &&
        (typeof latitude !== "number" || latitude < -90 || latitude > 90)
      ) {
        throw new ApiError(400, "Invalid latitude.");
      }

      updates.latitude = latitude;
    }

    if (longitude !== undefined) {
      if (
        longitude !== null &&
        (typeof longitude !== "number" || longitude < -180 || longitude > 180)
      ) {
        throw new ApiError(400, "Invalid longitude.");
      }

      updates.longitude = longitude;
    }

    if (featured !== undefined) {
      if (typeof featured !== "boolean") {
        throw new ApiError(400, "Featured must be true or false.");
      }

      updates.featured = featured;
    }

    // Check whether any common fields were supplied
    const hasCommonUpdates = Object.keys(updates).length > 1;

    // Update property-specific details
    if (propertyDetails !== undefined) {
      if (existingListing.category !== "real_estate") {
        throw new ApiError(
          400,
          "Property details cannot be added to a vehicle listing.",
        );
      }

      if (
        !propertyDetails ||
        typeof propertyDetails !== "object" ||
        Array.isArray(propertyDetails)
      ) {
        throw new ApiError(400, "Invalid property details.");
      }

      const allowedFields = [
        "property_type",
        "bedrooms",
        "bathrooms",
        "area_sqm",
        "land_area_sqm",
        "furnished",
        "parking_spaces",
        "floor_number",
        "year_built",
        "amenities",
      ];

      const suppliedFields = Object.keys(propertyDetails);

      if (
        suppliedFields.length === 0 ||
        suppliedFields.some((field) => !allowedFields.includes(field))
      ) {
        throw new ApiError(400, "Invalid property detail fields.");
      }

      if (
        propertyDetails.property_type !== undefined &&
        (typeof propertyDetails.property_type !== "string" ||
          !propertyDetails.property_type.trim())
      ) {
        throw new ApiError(400, "Invalid property type.");
      }

      const { data: updatedDetails, error: detailsError } = await supabase
        .from("property_details")
        .update(propertyDetails)
        .eq("listing_id", id)
        .select()
        .maybeSingle();

      if (detailsError) {
        throw new ApiError(400, "Could not update property details.");
      }

      if (!updatedDetails) {
        throw new ApiError(404, "Property details were not found.");
      }
    }

    // Update vehicle-specific details
    if (vehicleDetails !== undefined) {
      if (existingListing.category !== "vehicle") {
        throw new ApiError(
          400,
          "Vehicle details cannot be added to a property listing.",
        );
      }

      if (
        !vehicleDetails ||
        typeof vehicleDetails !== "object" ||
        Array.isArray(vehicleDetails)
      ) {
        throw new ApiError(400, "Invalid vehicle details.");
      }

      const allowedFields = [
        "make",
        "model",
        "year",
        "trim",
        "mileage_km",
        "fuel_type",
        "transmission",
        "body_type",
        "condition",
        "color",
        "engine_capacity_cc",
        "drivetrain",
        "vin",
        "import_status",
      ];

      const suppliedFields = Object.keys(vehicleDetails);

      if (
        suppliedFields.length === 0 ||
        suppliedFields.some((field) => !allowedFields.includes(field))
      ) {
        throw new ApiError(400, "Invalid vehicle detail fields.");
      }

      if (
        vehicleDetails.make !== undefined &&
        (typeof vehicleDetails.make !== "string" || !vehicleDetails.make.trim())
      ) {
        throw new ApiError(400, "Invalid vehicle make.");
      }

      if (
        vehicleDetails.model !== undefined &&
        (typeof vehicleDetails.model !== "string" ||
          !vehicleDetails.model.trim())
      ) {
        throw new ApiError(400, "Invalid vehicle model.");
      }

      const { data: updatedDetails, error: detailsError } = await supabase
        .from("vehicle_details")
        .update(vehicleDetails)
        .eq("listing_id", id)
        .select()
        .maybeSingle();

      if (detailsError) {
        throw new ApiError(400, "Could not update vehicle details.");
      }

      if (!updatedDetails) {
        throw new ApiError(404, "Vehicle details were not found.");
      }
    }

    if (
      !hasCommonUpdates &&
      propertyDetails === undefined &&
      vehicleDetails === undefined
    ) {
      throw new ApiError(400, "Provide at least one field to update.");
    }

    // Update the main listing if common fields were supplied
    let updatedListing = null;

    if (hasCommonUpdates) {
      const { data, error: updateError } = await supabase
        .from("listings")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (updateError) {
        throw new ApiError(400, "Could not update listing.");
      }

      updatedListing = data;
    } else {
      const { data, error: fetchError } = await supabase
        .from("listings")
        .select("*")
        .eq("id", id)
        .single();

      if (fetchError) {
        throw new ApiError(500, "Could not retrieve updated listing.");
      }

      updatedListing = data;
    }

    res.status(200).json({
      success: true,
      message: "Listing updated successfully.",
      data: updatedListing,
    });
  },
);

export const updateListingStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const id = getParamId(req.params.id);
    const { status } = req.body ?? {};

    if (!id || !UUID_REGEX.test(id)) {
      throw new ApiError(404, "Listing not found.");
    }

    const allowedStatuses = [
      "draft",
      "published",
      "reserved",
      "sold",
      "rented",
      "archived",
    ];

    if (typeof status !== "string" || !allowedStatuses.includes(status)) {
      throw new ApiError(400, "Invalid listing status.");
    }

    // Find the existing listing (with new_listing_notified fallback if migration not yet run)
    let hasNotifiedColumn = true;
    let listing: {
      id: string;
      title: string;
      category: string;
      listing_type: string;
      price: number;
      currency: string;
      city: string;
      region: string | null;
      address: string | null;
      status: string;
      published_at: string | null;
      new_listing_notified?: boolean | null;
    } | null = null;

    const { data: fullListing, error: fullFindError } = await supabase
      .from("listings")
      .select(
        "id, title, category, listing_type, price, currency, city, region, address, status, published_at, new_listing_notified",
      )
      .eq("id", id)
      .maybeSingle();

    if (fullFindError && isMissingColumnError(fullFindError)) {
      hasNotifiedColumn = false;
      const { data: fallbackListing, error: fallbackFindError } = await supabase
        .from("listings")
        .select(
          "id, title, category, listing_type, price, currency, city, region, address, status, published_at",
        )
        .eq("id", id)
        .maybeSingle();

      if (fallbackFindError) {
        throw new ApiError(500, "Could not retrieve listing.");
      }
      listing = fallbackListing;
    } else if (fullFindError) {
      throw new ApiError(500, "Could not retrieve listing.");
    } else {
      listing = fullListing;
    }

    if (!listing) {
      throw new ApiError(404, "Listing not found.");
    }

    // Define allowed status transitions
    const allowedTransitions: Record<string, string[]> = {
      draft: ["published", "archived"],
      published: ["reserved", "sold", "rented", "archived"],
      reserved: ["published", "sold", "rented", "archived"],
      sold: ["archived"],
      rented: ["archived"],
      archived: ["draft"],
    };

    const permittedStatuses = allowedTransitions[listing.status] || [];

    if (!permittedStatuses.includes(status)) {
      throw new ApiError(
        400,
        `Cannot change listing status from ${listing.status} to ${status}.`,
      );
    }

    // Validate sale and rental rules
    if (status === "sold" && listing.listing_type !== "sale") {
      throw new ApiError(400, "Only sale listings can be marked as sold.");
    }

    if (status === "rented") {
      if (
        listing.category !== "real_estate" ||
        listing.listing_type !== "rent"
      ) {
        throw new ApiError(
          400,
          "Only real estate rental listings can be marked as rented.",
        );
      }
    }

    const wasAlreadyNotified =
      Boolean(listing.new_listing_notified) || Boolean(listing.published_at);

    let shouldNotifyOnPublish = status === "published" && !wasAlreadyNotified;

    if (shouldNotifyOnPublish && !hasNotifiedColumn) {
      const { data: priorAudit } = await supabase
        .from("audit_logs")
        .select("id")
        .eq("action", "listing.new_published_notified")
        .eq("entity_type", "listing")
        .eq("entity_id", id)
        .limit(1)
        .maybeSingle();

      if (priorAudit) {
        shouldNotifyOnPublish = false;
      }
    }

    // Update the status
    const updates: Record<string, unknown> = {
      status,
      updated_at: new Date().toISOString(),
    };

    // Record the first publication time and one-time notification flag
    if (status === "published" && !listing.published_at) {
      updates.published_at = new Date().toISOString();
    }
    if (shouldNotifyOnPublish && hasNotifiedColumn) {
      updates.new_listing_notified = true;
    }

    let updateQuery = supabase
      .from("listings")
      .update(updates)
      .eq("id", id);

    // Atomic guard against concurrent duplicate publish notifications
    if (shouldNotifyOnPublish && hasNotifiedColumn) {
      updateQuery = updateQuery.eq("new_listing_notified", false);
    }

    const { data: updatedListing, error: updateError } = await updateQuery
      .select()
      .maybeSingle();

    if (updateError) {
      throw new ApiError(500, "Could not update listing status.");
    }

    if (!updatedListing) {
      // Another concurrent publish already flipped new_listing_notified -> re-apply without notifying
      const { data: retryListing, error: retryError } = await supabase
        .from("listings")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", id)
        .select()
        .single();

      if (retryError) {
        throw new ApiError(500, "Could not update listing status.");
      }

      res.status(200).json({
        success: true,
        message: `Listing status changed to ${status} successfully.`,
        data: retryListing,
      });
      return;
    }

    let notificationResult = { notifiedCount: 0, matchedClientCount: 0 };

    if (shouldNotifyOnPublish) {
      let propertyType: string | null = null;
      let bedrooms: number | null = null;

      if (listing.category === "real_estate") {
        const { data: propDetails } = await supabase
          .from("property_details")
          .select("property_type, bedrooms")
          .eq("listing_id", id)
          .maybeSingle();
        propertyType = propDetails?.property_type ?? null;
        bedrooms =
          typeof propDetails?.bedrooms === "number"
            ? propDetails.bedrooms
            : null;
      }

      notificationResult = await notifyClientsOnNewListingPublish({
        listingId: listing.id,
        title: listing.title,
        category: listing.category as "real_estate" | "vehicle",
        listingType: listing.listing_type as "sale" | "rent",
        propertyType,
        bedrooms,
        price: Number(listing.price),
        currency: listing.currency || "ETB",
        city: listing.city,
        region: listing.region,
        address: listing.address,
        excludeUserId: res.locals.auth?.userId ?? null,
      });

      await recordAuditLog({
        actorId: res.locals.auth?.userId ?? null,
        action: "listing.new_published_notified",
        entityType: "listing",
        entityId: id,
        details: {
          notifiedCount: notificationResult.notifiedCount,
          matchedClientCount: notificationResult.matchedClientCount,
        },
        req,
      });
    }

    await recordAuditLog({
      actorId: res.locals.auth?.userId ?? null,
      action: "listing.status_changed",
      entityType: "listing",
      entityId: id,
      details: {
        previousStatus: listing.status,
        newStatus: status,
      },
      req,
    });

    res.status(200).json({
      success: true,
      message: `Listing status changed to ${status} successfully.`,
      data: updatedListing,
      notifiedCount: notificationResult.notifiedCount,
      matchedClientCount: notificationResult.matchedClientCount,
    });
  },
);
