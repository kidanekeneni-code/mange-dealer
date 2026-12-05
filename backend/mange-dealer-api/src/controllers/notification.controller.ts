import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { getParam, isValidUuid, parsePagination } from "../utils/validation";
import {
  isMissingColumnError,
  logSupabaseError,
} from "../utils/supabaseErrors";
import { replaceRawDeadlineCodesInText } from "../utils/deadlineLabel";

function normalizeNotificationRow(row: Record<string, unknown>) {
  const rawPriority = row.priority;
  const priority =
    rawPriority === "low" || rawPriority === "medium" || rawPriority === "high"
      ? rawPriority
      : "medium";

  const rowType = typeof row.type === "string" ? row.type.trim() : "";
  const legacyType =
    typeof row.notification_type === "string"
      ? row.notification_type.trim()
      : "";
  const rawType =
    rowType && rowType !== "system"
      ? rowType
      : legacyType || rowType || "system";

  const rawMessage =
    typeof row.message === "string" && row.message.trim()
      ? row.message
      : typeof row.body === "string" && row.body.trim()
        ? row.body
        : typeof row.content === "string"
          ? row.content
          : "";

  const rawTitle =
    typeof row.title === "string" && row.title.trim()
      ? row.title
      : typeof row.subject === "string"
        ? row.subject
        : "";

  const rawHref =
    typeof row.action_href === "string" && row.action_href.trim()
      ? row.action_href.trim()
      : typeof row.link === "string" && row.link.trim()
        ? row.link.trim()
        : typeof row.url === "string" && row.url.trim()
          ? row.url.trim()
          : null;

  const safeActionHref =
    (rawType === "wanted_request" || rawType === "request") &&
    (!rawHref || rawHref === "/admin" || rawHref === "/admin/notifications")
      ? "/admin/requests"
      : rawHref === "/admin/schedule"
        ? "/admin/meetings"
        : rawHref;

  const rawCreatedAt =
    typeof row.created_at === "string" && row.created_at.trim()
      ? row.created_at
      : typeof row.created === "string" && row.created.trim()
        ? row.created
        : new Date().toISOString();

  return {
    id: String(row.id ?? ""),
    user_id: String(row.user_id ?? ""),
    type: rawType,
    priority,
    title: replaceRawDeadlineCodesInText(rawTitle),
    message: replaceRawDeadlineCodesInText(rawMessage),
    action_href: safeActionHref,
    is_read: Boolean(row.is_read),
    read_at: typeof row.read_at === "string" ? row.read_at : null,
    created_at: rawCreatedAt,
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

    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.setHeader("Pragma", "no-cache");

    const { page, limit, from, to } = parsePagination(
      req.query as Record<string, unknown>,
      50,
      200,
    );
    const unreadOnly = req.query.unreadOnly === "true";

    let listQuery = supabase
      .from("notifications")
      .select("*", { count: "exact" })
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (unreadOnly) {
      listQuery = listQuery.or("is_read.eq.false,is_read.is.null");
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
        .or("is_read.eq.false,is_read.is.null"),
    ]);

    // Fallback if live notifications table lacks is_read or created_at
    if (error && isMissingColumnError(error)) {
      logSupabaseError("notifications.list.schema_fallback", error);
      let fallbackRes = await supabase
        .from("notifications")
        .select("*", { count: "exact" })
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .range(from, to);

      if (fallbackRes.error && isMissingColumnError(fallbackRes.error)) {
        fallbackRes = await supabase
          .from("notifications")
          .select("*", { count: "exact" })
          .eq("user_id", userId)
          .range(from, to);
      }

      const rawRows = (fallbackRes.data ?? []) as Record<string, unknown>[];
      const filteredRows = unreadOnly
        ? rawRows.filter((row) => !Boolean(row.is_read))
        : rawRows;

      data = filteredRows;
      error = fallbackRes.error;
      count = unreadOnly ? filteredRows.length : fallbackRes.count;
    }

    if (unreadError && isMissingColumnError(unreadError)) {
      logSupabaseError("notifications.unread.schema_fallback", unreadError);
      unreadCount = (data ?? []).filter(
        (row) => !Boolean((row as Record<string, unknown>).is_read),
      ).length;
      unreadError = null;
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
      .or("is_read.eq.false,is_read.is.null")
      .select("id");

    if (error && isMissingColumnError(error)) {
      logSupabaseError("notifications.read_all.schema_fallback", error);
      const fallbackRes = await supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .or("is_read.eq.false,is_read.is.null")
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
      .or("is_read.eq.false,is_read.is.null");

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


