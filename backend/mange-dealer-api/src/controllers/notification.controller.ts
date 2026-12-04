import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { getParam, isValidUuid, parsePagination } from "../utils/validation";
import {
  isMissingColumnError,
  logSupabaseError,
} from "../utils/supabaseErrors";

function normalizeNotificationRow(row: Record<string, unknown>) {
  const rawPriority = row.priority;
  const priority =
    rawPriority === "low" || rawPriority === "medium" || rawPriority === "high"
      ? rawPriority
      : "medium";

  const rawType =
    typeof row.type === "string" && row.type.trim()
      ? row.type
      : typeof row.notification_type === "string" && row.notification_type.trim()
        ? row.notification_type
        : "system";

  const rawMessage =
    typeof row.message === "string" && row.message.trim()
      ? row.message
      : typeof row.body === "string"
        ? row.body
        : "";

  return {
    id: String(row.id ?? ""),
    user_id: String(row.user_id ?? ""),
    type: rawType,
    priority,
    title: typeof row.title === "string" ? row.title : "",
    message: rawMessage,
    action_href:
      typeof row.action_href === "string" ? row.action_href : null,
    is_read: Boolean(row.is_read),
    read_at: typeof row.read_at === "string" ? row.read_at : null,
    created_at:
      typeof row.created_at === "string"
        ? row.created_at
        : new Date().toISOString(),
  };
}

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

    let [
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

    // Fallback when live Supabase notifications table lacks optional Phase 3 columns (priority/action_href/read_at)
    if (error && isMissingColumnError(error)) {
      logSupabaseError("notifications.list.schema_fallback", error);
      let fallbackQuery = supabase
        .from("notifications")
        .select("*", { count: "exact" })
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (unreadOnly && !isMissingColumnError(unreadError)) {
        fallbackQuery = fallbackQuery.eq("is_read", false);
      }

      const fallbackRes = await fallbackQuery;
      data = (fallbackRes.data ?? []).map((row) =>
        normalizeNotificationRow(row as Record<string, unknown>),
      );
      error = fallbackRes.error;
      count = fallbackRes.count;

      if (unreadError && isMissingColumnError(unreadError)) {
        unreadCount = (data ?? []).filter((item) => !item.is_read).length;
        unreadError = null;
      }
    }

    if (error || unreadError) {
      logSupabaseError("notifications.list", error ?? unreadError);
      throw new ApiError(500, "Could not retrieve notifications.");
    }

    const total = count ?? 0;

    res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully.",
      data: (data ?? []).map((row) =>
        normalizeNotificationRow(row as Record<string, unknown>),
      ),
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

    let { data: existing, error: findError } = await supabase
      .from("notifications")
      .select("id, is_read, read_at")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (findError && isMissingColumnError(findError)) {
      const fallbackFind = await supabase
        .from("notifications")
        .select("*")
        .eq("id", id)
        .eq("user_id", userId)
        .maybeSingle();
      existing = fallbackFind.data
        ? {
            id: String((fallbackFind.data as Record<string, unknown>).id),
            is_read: Boolean(
              (fallbackFind.data as Record<string, unknown>).is_read,
            ),
            read_at:
              typeof (fallbackFind.data as Record<string, unknown>).read_at ===
              "string"
                ? ((fallbackFind.data as Record<string, unknown>)
                    .read_at as string)
                : null,
          }
        : null;
      findError = fallbackFind.error;
    }

    if (findError) {
      logSupabaseError("notifications.find", findError);
      throw new ApiError(500, "Could not retrieve notification.");
    }

    if (!existing) {
      throw new ApiError(404, "Notification not found.");
    }

    const now = new Date().toISOString();
    let { data: updated, error: updateError } = await supabase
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

    if (updateError && isMissingColumnError(updateError)) {
      logSupabaseError("notifications.mark_read.schema_fallback", updateError);
      const fallbackUpdate = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", id)
        .eq("user_id", userId)
        .select("*")
        .single();
      updated = fallbackUpdate.data
        ? normalizeNotificationRow(
            fallbackUpdate.data as Record<string, unknown>,
          )
        : null;
      updateError = fallbackUpdate.error;
    }

    if (updateError || !updated) {
      logSupabaseError("notifications.mark_read", updateError);
      throw new ApiError(500, "Could not update notification.");
    }

    res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      data: normalizeNotificationRow(updated as Record<string, unknown>),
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
    let { data, error } = await supabase
      .from("notifications")
      .update({
        is_read: true,
        read_at: now,
      })
      .eq("user_id", userId)
      .eq("is_read", false)
      .select("id");

    if (error && isMissingColumnError(error)) {
      logSupabaseError("notifications.read_all.schema_fallback", error);
      const fallbackRes = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .eq("is_read", false)
        .select("id");
      data = fallbackRes.data;
      error = fallbackRes.error;
    }

    if (error) {
      logSupabaseError("notifications.read_all", error);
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

/**
 * DELETE /api/notifications/:id
 * Deletes a single notification owned strictly by the authenticated user.
 */
export const deleteNotification = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const id = getParam(req.params.id);
    if (!isValidUuid(id)) {
      throw new ApiError(404, "Notification not found.");
    }

    const { data: deleted, error: deleteError } = await supabase
      .from("notifications")
      .delete()
      .eq("id", id)
      .eq("user_id", userId)
      .select("id")
      .maybeSingle();

    if (deleteError) {
      logSupabaseError("notifications.delete_one", deleteError);
      throw new ApiError(500, "Could not delete notification.");
    }

    if (!deleted) {
      throw new ApiError(404, "Notification not found.");
    }

    const { count: unreadCount, error: countError } = await supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (countError && !isMissingColumnError(countError)) {
      logSupabaseError("notifications.delete_one.unread_count", countError);
    }

    res.status(200).json({
      success: true,
      message: "Notification deleted.",
      data: {
        id: deleted.id,
        unreadCount: unreadCount ?? 0,
      },
    });
  },
);

/**
 * DELETE /api/notifications
 * Deletes ALL notifications owned strictly by the authenticated user.
 */
export const clearAllNotifications = asyncHandler(
  async (_req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const { data: deleted, error: deleteError } = await supabase
      .from("notifications")
      .delete()
      .eq("user_id", userId)
      .select("id");

    if (deleteError) {
      logSupabaseError("notifications.clear_all", deleteError);
      throw new ApiError(500, "Could not clear notifications.");
    }

    res.status(200).json({
      success: true,
      message: "All notifications cleared.",
      data: {
        deletedCount: deleted?.length ?? 0,
        unreadCount: 0,
      },
    });
  },
);


