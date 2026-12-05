import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import {
  isMissingRelationError,
  logSupabaseError,
} from "../utils/supabaseErrors";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/**
 * GET /api/admin/notes
 * Admin only: returns the signed-in admin's personal notes (newest first).
 */
export const getAdminNotes = asyncHandler(
  async (_req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;
    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.setHeader("Pragma", "no-cache");

    const { data, error } = await supabase
      .from("admin_notes")
      .select("id, admin_id, content, note_date, created_at")
      .eq("admin_id", adminId)
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      logSupabaseError("admin_notes.list", error);
      if (isMissingRelationError(error)) {
        throw new ApiError(503, "Admin notes storage is not ready yet.");
      }
      throw new ApiError(500, "Could not load admin notes.");
    }

    res.status(200).json({
      success: true,
      message: "Admin notes retrieved successfully.",
      data: data ?? [],
    });
  },
);

/**
 * POST /api/admin/notes
 * Admin only: creates a short personal note for today.
 */
export const createAdminNote = asyncHandler(
  async (req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;
    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    const rawContent =
      typeof req.body?.content === "string" ? req.body.content.trim() : "";
    if (!rawContent) {
      throw new ApiError(400, "Note text is required.");
    }
    if (rawContent.length > 1000) {
      throw new ApiError(400, "Note text must be at most 1000 characters.");
    }

    const rawDate =
      typeof req.body?.noteDate === "string" ? req.body.noteDate.trim() : "";
    const noteDate = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : new Date().toISOString().slice(0, 10);

    const { data, error } = await supabase
      .from("admin_notes")
      .insert({
        admin_id: adminId,
        content: rawContent,
        note_date: noteDate,
      })
      .select("id, admin_id, content, note_date, created_at")
      .single();

    if (error || !data) {
      logSupabaseError("admin_notes.create", error);
      if (isMissingRelationError(error)) {
        throw new ApiError(503, "Admin notes storage is not ready yet.");
      }
      throw new ApiError(500, "Could not save admin note.");
    }

    res.status(201).json({
      success: true,
      message: "Admin note saved successfully.",
      data,
    });
  },
);

/**
 * DELETE /api/admin/notes/:id
 * Admin only: deletes a personal note owned by the signed-in admin.
 */
export const deleteAdminNote = asyncHandler(
  async (req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;
    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    const rawId = req.params.id;
    const id = typeof rawId === "string" ? rawId.trim() : "";
    if (!UUID_REGEX.test(id)) {
      throw new ApiError(400, "Invalid note ID.");
    }

    const { data: deleted, error } = await supabase
      .from("admin_notes")
      .delete()
      .eq("id", id)
      .eq("admin_id", adminId)
      .select("id")
      .maybeSingle();

    if (error) {
      logSupabaseError("admin_notes.delete", error);
      if (isMissingRelationError(error)) {
        throw new ApiError(503, "Admin notes storage is not ready yet.");
      }
      throw new ApiError(500, "Could not delete admin note.");
    }

    if (!deleted) {
      throw new ApiError(404, "Admin note not found.");
    }

    res.status(200).json({
      success: true,
      message: "Admin note deleted successfully.",
    });
  },
);
