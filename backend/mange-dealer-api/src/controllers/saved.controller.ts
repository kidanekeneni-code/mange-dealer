import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { getParam, isValidUuid } from "../utils/validation";
import {
  isMissingColumnError,
  logSupabaseError,
} from "../utils/supabaseErrors";

const MEDIA_BUCKET_NAME = "listing-media";

type MediaRecord = {
  storage_path: string;
  sort_order?: number | null;
  created_at?: string | null;
  [key: string]: unknown;
};

function attachMediaUrls(listing: Record<string, unknown> | null) {
  if (!listing) return null;

  const mediaList: MediaRecord[] = Array.isArray(listing.listing_media)
    ? [...(listing.listing_media as MediaRecord[])]
    : [];

  mediaList.sort((a, b) => {
    const orderDiff = (a.sort_order ?? 0) - (b.sort_order ?? 0);
    if (orderDiff !== 0) return orderDiff;
    return String(a.created_at ?? "").localeCompare(String(b.created_at ?? ""));
  });

  const mediaWithUrls = mediaList.map((item) => {
    const { data } = supabase.storage
      .from(MEDIA_BUCKET_NAME)
      .getPublicUrl(item.storage_path);

    return {
      ...item,
      publicUrl: data.publicUrl,
    };
  });

  return {
    ...listing,
    listing_media: mediaWithUrls,
  };
}

export const getSavedListings = asyncHandler(
  async (_req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;

    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    let { data, error } = await supabase
      .from("saved_listings")
      .select(
        `
          id,
          listing_id,
          created_at,
          listings (
            *,
            property_details (*),
            vehicle_details (*),
            listing_media (*)
          )
        `,
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error && isMissingColumnError(error)) {
      logSupabaseError("saved.list.schema_fallback", error);
      const fallbackRes = await supabase
        .from("saved_listings")
        .select(
          `
            *,
            listings (
              *,
              property_details (*),
              vehicle_details (*),
              listing_media (*)
            )
          `,
        )
        .eq("user_id", userId);
      data = fallbackRes.data as typeof data;
      error = fallbackRes.error;
    }

    if (error) {
      logSupabaseError("saved.list", error);
      throw new ApiError(500, "Could not retrieve saved listings.");
    }

    const formatted = (data ?? []).map((entry) => {
      const joined = Array.isArray(entry.listings)
        ? (entry.listings[0] ?? null)
        : (entry.listings ?? null);

      return {
        id: entry.id,
        listing_id: entry.listing_id,
        created_at: entry.created_at,
        listing: attachMediaUrls(joined as Record<string, unknown> | null),
      };
    });

    res.status(200).json({
      success: true,
      message: "Saved listings retrieved successfully.",
      data: formatted,
    });
  },
);

export const saveListing = asyncHandler(async (req: Request, res: Response) => {
  const userId = res.locals.auth?.userId;
  const userRole = res.locals.auth?.role;

  if (!userId) {
    throw new ApiError(401, "Authentication required.");
  }

  const { listingId } = req.body ?? {};

  if (!isValidUuid(listingId)) {
    throw new ApiError(400, "A valid listingId UUID is required.");
  }

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("id, status, created_by")
    .eq("id", listingId)
    .maybeSingle();

  if (listingError) {
    throw new ApiError(500, "Could not verify the listing.");
  }

  if (!listing || (userRole !== "admin" && listing.status !== "published")) {
    throw new ApiError(404, "Listing not found.");
  }

  if (listing.created_by === userId) {
    throw new ApiError(400, "You cannot save your own listing.");
  }

  const { data: saved, error: saveError } = await supabase
    .from("saved_listings")
    .insert({
      user_id: userId,
      listing_id: listingId,
    })
    .select("id, user_id, listing_id, created_at")
    .single();

  if (saveError) {
    if (saveError.code === "23505") {
      throw new ApiError(409, "Listing is already saved.");
    }

    logSupabaseError("saved.create", saveError);
    throw new ApiError(500, "Could not save listing.");
  }

  res.status(201).json({
    success: true,
    message: "Listing saved successfully.",
    data: saved,
  });
});

export const unsaveListing = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;

    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const listingId = getParam(req.params.listingId);

    if (!isValidUuid(listingId)) {
      throw new ApiError(404, "Saved listing not found.");
    }

    const { data: deleted, error } = await supabase
      .from("saved_listings")
      .delete()
      .eq("user_id", userId)
      .eq("listing_id", listingId)
      .select("id, listing_id")
      .maybeSingle();

    if (error) {
      logSupabaseError("saved.delete", error);
      throw new ApiError(500, "Could not remove saved listing.");
    }

    if (!deleted) {
      throw new ApiError(404, "Saved listing not found.");
    }

    res.status(200).json({
      success: true,
      message: "Listing removed from saved list.",
      data: deleted,
    });
  },
);
