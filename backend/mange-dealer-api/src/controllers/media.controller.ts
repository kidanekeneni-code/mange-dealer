import { Request, Response } from "express";
import crypto from "crypto";

import { supabase } from "../config/supabase";
import { env } from "../config/env";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";

const BUCKET_NAME = "listing-media";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getParam(raw: string | string[] | undefined): string {
  return Array.isArray(raw) ? raw[0] : (raw ?? "");
}

const allowedImageTypes: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const allowedVideoTypes: Record<string, string> = {
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

export const uploadListingMedia = asyncHandler(
  async (req: Request, res: Response) => {
    const listingId = getParam(req.params.id);
    const file = req.file;

    if (!listingId || !UUID_REGEX.test(listingId)) {
      throw new ApiError(404, "Listing not found.");
    }

    if (!file) {
      throw new ApiError(400, "Please select a file to upload.");
    }

    const { data: listing, error: listingError } = await supabase
      .from("listings")
      .select("id")
      .eq("id", listingId)
      .maybeSingle();

    if (listingError) {
      throw new ApiError(500, "Could not verify the listing.");
    }

    if (!listing) {
      throw new ApiError(404, "Listing not found.");
    }

    const isImage = Boolean(allowedImageTypes[file.mimetype]);
    const isVideo = Boolean(allowedVideoTypes[file.mimetype]);

    if (!isImage && !isVideo) {
      throw new ApiError(400, "Unsupported file type.");
    }

    const maxSizeMb = isImage ? env.maxImageSizeMb : env.maxVideoSizeMb;

    const maxSizeBytes = maxSizeMb * 1024 * 1024;

    if (file.size > maxSizeBytes) {
      throw new ApiError(
        400,
        `File is too large. Maximum allowed size is ${maxSizeMb} MB.`,
      );
    }

    const { fileTypeFromBuffer } = await import("file-type");

    const detectedType = await fileTypeFromBuffer(file.buffer);

    if (!detectedType || detectedType.mime !== file.mimetype) {
      throw new ApiError(
        400,
        "The uploaded file content does not match its declared file type.",
      );
    }
    // Check existing media count for this listing
    const { data: existingMedia, error: countError } = await supabase
      .from("listing_media")
      .select("media_type")
      .eq("listing_id", listingId);

    if (countError) {
      throw new ApiError(500, "Could not check existing listing media.");
    }

    const imageCount = existingMedia.filter(
      (item) => item.media_type === "image",
    ).length;

    const videoCount = existingMedia.filter(
      (item) => item.media_type === "video",
    ).length;

    if (isImage && imageCount >= env.maxImagesPerListing) {
      throw new ApiError(
        400,
        `This listing already has the maximum of ${env.maxImagesPerListing} images.`,
      );
    }

    if (isVideo && videoCount >= env.maxVideosPerListing) {
      throw new ApiError(
        400,
        `This listing already has the maximum of ${env.maxVideosPerListing} videos.`,
      );
    }
    const mediaType = isImage ? "image" : "video";

    const extension = isImage
      ? allowedImageTypes[file.mimetype]
      : allowedVideoTypes[file.mimetype];

    const uniqueFileName = `${crypto.randomUUID()}${extension}`;

    const storagePath = `${listingId}/${uniqueFileName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, file.buffer, {
        contentType: file.mimetype,
        upsert: false,
      });

    if (uploadError) {
      throw new ApiError(500, "Failed to upload media to storage.");
    }

    const { data: existingCover, error: coverError } = await supabase
      .from("listing_media")
      .select("id")
      .eq("listing_id", listingId)
      .eq("is_cover", true)
      .maybeSingle();

    if (coverError) {
      await supabase.storage.from(BUCKET_NAME).remove([storagePath]);
      throw new ApiError(500, "Could not check the listing cover image.");
    }

    const shouldBeCover = !existingCover && mediaType === "image";

    const { data: media, error: databaseError } = await supabase
      .from("listing_media")
      .insert({
        listing_id: listingId,
        media_type: mediaType,
        storage_path: storagePath,
        alt_text: req.body.altText || null,
        sort_order: existingMedia.length,
        is_cover: shouldBeCover,
      })
      .select()
      .single();

    if (databaseError) {
      await supabase.storage.from(BUCKET_NAME).remove([storagePath]);

      throw new ApiError(
        500,
        "Failed to save media information. The upload was rolled back.",
      );
    }

    const { data: publicUrlData } = supabase.storage
      .from(BUCKET_NAME)
      .getPublicUrl(storagePath);

    res.status(201).json({
      success: true,
      message: "Media uploaded successfully.",
      data: {
        ...media,
        publicUrl: publicUrlData.publicUrl,
      },
    });
  },
);

export const getListingMedia = asyncHandler(
  async (req: Request, res: Response) => {
    const listingId = getParam(req.params.id);

    if (!listingId || !UUID_REGEX.test(listingId)) {
      throw new ApiError(404, "Listing not found.");
    }

    const { data: listing, error: listingError } = await supabase
      .from("listings")
      .select("id")
      .eq("id", listingId)
      .maybeSingle();

    if (listingError) {
      throw new ApiError(500, "Could not verify the listing.");
    }

    if (!listing) {
      throw new ApiError(404, "Listing not found.");
    }

    const { data: media, error: mediaError } = await supabase
      .from("listing_media")
      .select("*")
      .eq("listing_id", listingId)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (mediaError) {
      throw new ApiError(500, "Could not retrieve listing media.");
    }

    const mediaWithUrls = media.map((item) => {
      const { data } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(item.storage_path);

      return {
        ...item,
        publicUrl: data.publicUrl,
      };
    });

    res.status(200).json({
      success: true,
      count: mediaWithUrls.length,
      data: mediaWithUrls,
    });
  },
);

export const deleteListingMedia = asyncHandler(
  async (req: Request, res: Response) => {
    const listingId = getParam(req.params.id);
    const mediaId = getParam(req.params.mediaId);

    if (!listingId || !UUID_REGEX.test(listingId)) {
      throw new ApiError(404, "Listing not found.");
    }

    if (!mediaId || !UUID_REGEX.test(mediaId)) {
      throw new ApiError(404, "Media not found for this listing.");
    }

    const { data: media, error: mediaError } = await supabase
      .from("listing_media")
      .select("*")
      .eq("id", mediaId)
      .eq("listing_id", listingId)
      .maybeSingle();

    if (mediaError) {
      throw new ApiError(500, "Could not retrieve media information.");
    }

    if (!media) {
      throw new ApiError(404, "Media not found for this listing.");
    }

    const { error: storageError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([media.storage_path]);

    if (storageError) {
      throw new ApiError(500, "Could not delete media from storage.");
    }

    const { error: deleteError } = await supabase
      .from("listing_media")
      .delete()
      .eq("id", mediaId)
      .eq("listing_id", listingId);

    if (deleteError) {
      throw new ApiError(500, "Could not delete media information.");
    }

    res.status(200).json({
      success: true,
      message: "Media deleted successfully.",
    });
  },
);

export const setListingCover = asyncHandler(
  async (req: Request, res: Response) => {
    const listingId = getParam(req.params.id);
    const mediaId = getParam(req.params.mediaId);

    if (!listingId || !UUID_REGEX.test(listingId)) {
      throw new ApiError(404, "Listing not found.");
    }

    if (!mediaId || !UUID_REGEX.test(mediaId)) {
      throw new ApiError(404, "Media not found for this listing.");
    }

    const { data: updatedMedia, error } = await supabase.rpc(
      "set_listing_cover",
      {
        p_listing_id: listingId,
        p_media_id: mediaId,
      },
    );

    if (error) {
      console.error("SET COVER RPC ERROR:", error);
      if (error.message.includes("MEDIA_NOT_FOUND")) {
        throw new ApiError(404, "Media not found for this listing.");
      }

      if (error.message.includes("ONLY_IMAGES_CAN_BE_COVER")) {
        throw new ApiError(400, "Only images can be used as cover images.");
      }

      throw new ApiError(500, "Could not update the cover image.");
    }

    res.status(200).json({
      success: true,
      message: "Cover image updated successfully.",
      data: updatedMedia,
    });
  },
);

export const reorderListingMedia = asyncHandler(
  async (req: Request, res: Response) => {
    const listingId = getParam(req.params.id);
    const { mediaIds } = req.body;

    if (!listingId || !UUID_REGEX.test(listingId)) {
      throw new ApiError(404, "Listing not found.");
    }

    if (!Array.isArray(mediaIds) || mediaIds.length === 0) {
      throw new ApiError(400, "Please provide an array of media IDs.");
    }

    if (
      mediaIds.some(
        (id: unknown) => typeof id !== "string" || !UUID_REGEX.test(id),
      ) ||
      new Set(mediaIds).size !== mediaIds.length
    ) {
      throw new ApiError(400, "Media IDs must be unique valid UUID strings.");
    }

    const { data: listing, error: listingError } = await supabase
      .from("listings")
      .select("id")
      .eq("id", listingId)
      .maybeSingle();

    if (listingError) {
      throw new ApiError(500, "Could not verify the listing.");
    }

    if (!listing) {
      throw new ApiError(404, "Listing not found.");
    }

    const { data: existingMedia, error: fetchError } = await supabase
      .from("listing_media")
      .select("id")
      .eq("listing_id", listingId);

    if (fetchError) {
      throw new ApiError(500, "Could not retrieve listing media.");
    }

    const existingIds = new Set(existingMedia.map((item) => item.id));

    if (
      mediaIds.length !== existingIds.size ||
      mediaIds.some((id: string) => !existingIds.has(id))
    ) {
      throw new ApiError(
        400,
        "Provide every media ID belonging to this listing exactly once.",
      );
    }

    for (const [index, mediaId] of mediaIds.entries()) {
      const { error: updateError } = await supabase
        .from("listing_media")
        .update({ sort_order: index })
        .eq("id", mediaId)
        .eq("listing_id", listingId);

      if (updateError) {
        throw new ApiError(500, "Could not update media order.");
      }
    }

    res.status(200).json({
      success: true,
      message: "Listing media reordered successfully.",
    });
  },
);
