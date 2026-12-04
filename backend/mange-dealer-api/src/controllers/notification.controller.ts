import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { getParam, isValidUuid, parsePagination } from "../utils/validation";

/**
 * GET /api/notifications
 * Returns the authenticated user's own notifications (newest first) plus unreadCount.
 */
export const getNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const { page, limit, from, to } = parsePagination(
      req.query as Record<string, unknown>,
      20,
      50,
    );
    const unreadOnly = req.query.unreadOnly === "true";

    let listQuery = supabase
      .from("notifications")
      .select(
        "id, user_id, type, priority, title, message, action_href, is_read, read_at, created_at",
        { count: "exact" },
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (unreadOnly) {
      listQuery = listQuery.eq("is_read", false);
    }

    const [
      { data, error, count },
      { count: unreadCount, error: unreadError },
    ] = await Promise.all([
      listQuery,
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_read", false),
    ]);

    if (error || unreadError) {
      throw new ApiError(500, "Could not retrieve notifications.");
    }

    const total = count ?? 0;

    res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully.",
      data: data ?? [],
      unreadCount: unreadCount ?? 0,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  },
);

/**
 * PATCH /api/notifications/:id/read
 * Marks a single notification owned by the authenticated user as read.
 */
export const markNotificationRead = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const id = getParam(req.params.id);
    if (!isValidUuid(id)) {
      throw new ApiError(404, "Notification not found.");
    }

    const { data: existing, error: findError } = await supabase
      .from("notifications")
      .select("id, is_read, read_at")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (findError) {
      throw new ApiError(500, "Could not retrieve notification.");
    }

    if (!existing) {
      throw new ApiError(404, "Notification not found.");
    }

    const now = new Date().toISOString();
    const { data: updated, error: updateError } = await supabase
      .from("notifications")
      .update({
        is_read: true,
        read_at: existing.read_at ?? now,
      })
      .eq("id", id)
      .eq("user_id", userId)
      .select(
        "id, user_id, type, priority, title, message, action_href, is_read, read_at, created_at",
      )
      .single();

    if (updateError || !updated) {
      throw new ApiError(500, "Could not update notification.");
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: updated,
    });
  },
);

/**
 * PATCH /api/notifications/read-all
 * Marks all unread notifications for the authenticated user as read.
 */
export const markAllNotificationsRead = asyncHandler(
  async (_req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const now = new Date().toISOString();
    const { data, error } = await supabase
      .from("notifications")
      .update({
        is_read: true,
        read_at: now,
      })
      .eq("user_id", userId)
      .eq("is_read", false)
      .select("id");

    if (error) {
      throw new ApiError(500, "Could not mark notifications as read.");
    }

    res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      data: {
        updatedCount: data?.length ?? 0,
      },
    });
  },
);
