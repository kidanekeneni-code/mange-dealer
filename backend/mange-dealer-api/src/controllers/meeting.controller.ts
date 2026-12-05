import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import {
  getParam,
  isFutureDateTime,
  isFutureOrTodayDate,
  isValidUuid,
  parsePagination,
} from "../utils/validation";
import {
  createNotification,
  notifyActiveAdmins,
} from "../services/notification.service";
import { recordAuditLog } from "../services/audit.service";
import {
  extractMissingColumnName,
  logSupabaseError,
} from "../utils/supabaseErrors";

const ALLOWED_MEETING_MODES = ["in_person", "phone", "video"] as const;
const ALLOWED_MEETING_STATUSES = [
  "scheduled",
  "completed",
  "cancelled",
] as const;

const ALLOWED_STATUS_TRANSITIONS: Record<string, string[]> = {
  scheduled: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function normalizeMeetingRow<T extends Record<string, unknown>>(row: T): T {
  const normalizedStatus =
    typeof row.status === "string" && row.status.trim()
      ? row.status.trim().toLowerCase()
      : "scheduled";
  return {
    ...row,
    status: normalizedStatus,
  };
}

export const getMeetings = asyncHandler(async (req: Request, res: Response) => {
  const userId = res.locals.auth?.userId;
  const userRole = res.locals.auth?.role;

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
    20,
    200,
  );
  const statusFilter =
    typeof req.query.status === "string"
      ? req.query.status.trim().toLowerCase()
      : undefined;

  if (
    statusFilter &&
    !(ALLOWED_MEETING_STATUSES as readonly string[]).includes(statusFilter)
  ) {
    throw new ApiError(
      400,
      "Invalid status filter. Allowed values: scheduled, completed, cancelled.",
    );
  }

  let query = supabase
    .from("meetings")
    .select(
      `
        *,
        listings (
          id,
          title,
          city,
          category,
          listing_type
        )
      `,
      { count: "exact" },
    )
    .order("scheduled_date", { ascending: true })
    .order("scheduled_time", { ascending: true })
    .range(from, to);

  if (userRole !== "admin") {
    query = query.eq("user_id", userId);
  }

  if (statusFilter) {
    query = query.ilike("status", statusFilter);
  }

  const { data, error, count } = await query;

  if (error) {
    logSupabaseError("meetings.list", error);
    throw new ApiError(500, "Could not retrieve meetings.");
  }

  res.status(200).json({
    success: true,
    message: "Meetings retrieved successfully.",
    data: (data ?? []).map((row) =>
      normalizeMeetingRow(row as Record<string, unknown>),
    ),
    pagination: {
      page,
      limit,
      totalMeetings: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
});

export const createMeeting = asyncHandler(
  async (req: Request, res: Response) => {
    const actorId = res.locals.auth?.userId;
    const actorRole = res.locals.auth?.role;

    if (!actorId) {
      throw new ApiError(401, "Authentication required.");
    }

    const {
      requestId,
      listingId,
      userId: targetUserId,
      date,
      time,
      location,
      mode,
      meetingType,
      mapLink,
      dealDeadline,
      note,
      clientName,
      phone,
    } = req.body ?? {};

    if (!requestId && !listingId) {
      throw new ApiError(
        400,
        "At least one of requestId or listingId is required.",
      );
    }

    if (requestId !== undefined && requestId !== null && !isValidUuid(requestId)) {
      throw new ApiError(400, "requestId must be a valid UUID.");
    }

    if (listingId !== undefined && listingId !== null && !isValidUuid(listingId)) {
      throw new ApiError(400, "listingId must be a valid UUID.");
    }

    if (
      targetUserId !== undefined &&
      targetUserId !== null &&
      !isValidUuid(targetUserId)
    ) {
      throw new ApiError(400, "userId must be a valid UUID.");
    }

    if (typeof date !== "string" || typeof time !== "string") {
      throw new ApiError(
        400,
        "date (YYYY-MM-DD) and time (HH:MM) are required.",
      );
    }

    if (!isFutureDateTime(date, time)) {
      throw new ApiError(
        400,
        "Meeting date and time must be valid and in the future.",
      );
    }

    const resolvedMode =
      typeof mode === "string" && mode.trim()
        ? mode.trim().toLowerCase()
        : "in_person";

    if (!(ALLOWED_MEETING_MODES as readonly string[]).includes(resolvedMode)) {
      throw new ApiError(
        400,
        "mode must be one of: in_person, phone, video.",
      );
    }

    const cleanLocation =
      typeof location === "string" ? location.trim() : "";

    if (resolvedMode === "in_person" && !cleanLocation) {
      throw new ApiError(
        400,
        "Location is required for an in_person meeting.",
      );
    }

    if (mapLink !== undefined && mapLink !== null && mapLink !== "") {
      if (typeof mapLink !== "string" || !isSafeHttpUrl(mapLink.trim())) {
        throw new ApiError(
          400,
          "mapLink must be a valid http or https URL.",
        );
      }
    }

    if (
      dealDeadline !== undefined &&
      dealDeadline !== null &&
      dealDeadline !== ""
    ) {
      if (
        typeof dealDeadline !== "string" ||
        !isFutureOrTodayDate(dealDeadline)
      ) {
        throw new ApiError(
          400,
          "dealDeadline must be a valid YYYY-MM-DD date that is not in the past.",
        );
      }
    }

    let resolvedListingId: string | null = listingId ?? null;
    let resolvedUserId: string = actorId;
    let resolvedClientName =
      typeof clientName === "string" ? clientName.trim() : "";
    let resolvedPhone = typeof phone === "string" ? phone.trim() : "";

    if (requestId) {
      const { data: requestRow, error: requestError } = await supabase
        .from("client_requests")
        .select("id, user_id, listing_id, client_name, phone")
        .eq("id", requestId)
        .maybeSingle();

      if (requestError) {
        throw new ApiError(500, "Could not verify the linked request.");
      }

      if (!requestRow) {
        throw new ApiError(404, "Linked request not found.");
      }

      if (actorRole !== "admin" && requestRow.user_id !== actorId) {
        throw new ApiError(
          403,
          "You cannot schedule a meeting for another client's request.",
        );
      }

      if (
        resolvedListingId &&
        requestRow.listing_id &&
        resolvedListingId !== requestRow.listing_id
      ) {
        throw new ApiError(
          400,
          "listingId does not match the listing linked to requestId.",
        );
      }

      resolvedListingId = resolvedListingId ?? requestRow.listing_id ?? null;
      if (requestRow.user_id) {
        resolvedUserId = requestRow.user_id;
      }
      if (!resolvedClientName && requestRow.client_name) {
        resolvedClientName = requestRow.client_name;
      }
      if (!resolvedPhone && requestRow.phone) {
        resolvedPhone = requestRow.phone;
      }
    }

    if (actorRole === "admin" && targetUserId && !requestId) {
      resolvedUserId = targetUserId;
    }

    if (resolvedListingId) {
      const { data: listing, error: listingError } = await supabase
        .from("listings")
        .select("id, status")
        .eq("id", resolvedListingId)
        .maybeSingle();

      if (listingError) {
        throw new ApiError(500, "Could not verify the linked listing.");
      }

      if (!listing || (actorRole !== "admin" && listing.status !== "published")) {
        throw new ApiError(404, "Linked listing not found.");
      }
    }

    if (!resolvedClientName || !resolvedPhone) {
      const { data: user } = await supabase
        .from("app_users")
        .select("full_name, phone")
        .eq("id", resolvedUserId)
        .maybeSingle();

      if (!resolvedClientName && user?.full_name) {
        resolvedClientName = user.full_name;
      }
      if (!resolvedPhone && user?.phone) {
        resolvedPhone = user.phone;
      }
    }

    if (!resolvedClientName || !resolvedPhone) {
      throw new ApiError(
        400,
        "Client name and phone number are required to schedule a meeting.",
      );
    }

    const finalLocation =
      cleanLocation ||
      (resolvedMode === "phone" ? "Phone Call" : "Video Call");

    const finalMeetingType =
      typeof meetingType === "string" && meetingType.trim()
        ? meetingType.trim()
        : resolvedMode === "phone"
          ? "Phone Call"
          : resolvedMode === "video"
            ? "Video Call"
            : "Viewing Appointment";

    const { data: created, error: insertError } = await supabase
      .from("meetings")
      .insert({
        request_id: requestId ?? null,
        user_id: resolvedUserId,
        listing_id: resolvedListingId,
        client_name: resolvedClientName,
        phone: resolvedPhone,
        meeting_type: finalMeetingType,
        mode: resolvedMode,
        scheduled_date: date,
        scheduled_time: time,
        location: finalLocation,
        map_link:
          typeof mapLink === "string" && mapLink.trim() ? mapLink.trim() : null,
        deal_deadline: dealDeadline || null,
        note: typeof note === "string" && note.trim() ? note.trim() : null,
        status: "scheduled",
        created_by: actorId,
      })
      .select("*")
      .single();

    if (insertError || !created) {
      throw new ApiError(500, "Could not schedule meeting.");
    }

    if (actorRole === "admin") {
      if (resolvedUserId && resolvedUserId !== actorId) {
        await createNotification({
          userId: resolvedUserId,
          type: "meeting",
          priority: "high",
          title: "Meeting scheduled",
          message: `Your ${finalMeetingType} is scheduled for ${date} at ${time} (${finalLocation}).`,
          actionHref: "/dashboard",
        });
      }

      await recordAuditLog({
        actorId,
        action: "meeting.created",
        entityType: "meeting",
        entityId: created.id,
        details: {
          scheduledDate: date,
          scheduledTime: time,
          mode: resolvedMode,
          listingId: resolvedListingId,
          requestId: requestId ?? null,
        },
        req,
      });
    } else {
      await notifyActiveAdmins({
        type: "meeting",
        priority: "high",
        title: "New meeting scheduled",
        message: `${resolvedClientName} scheduled a ${finalMeetingType} for ${date} at ${time}.`,
        actionHref: "/admin/schedule",
        excludeUserId: actorId,
      });
    }

    res.status(201).json({
      success: true,
      message: "Meeting scheduled successfully.",
      data: created,
    });
  },
);

export const rescheduleMeeting = asyncHandler(
  async (req: Request, res: Response) => {
    const actorId = res.locals.auth?.userId;
    const actorRole = res.locals.auth?.role;

    if (!actorId) {
      throw new ApiError(401, "Authentication required.");
    }

    const id = getParam(req.params.id);

    if (!isValidUuid(id)) {
      throw new ApiError(404, "Meeting not found.");
    }

    const { data: existing, error: findError } = await supabase
      .from("meetings")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (findError) {
      throw new ApiError(500, "Could not retrieve meeting.");
    }

    if (!existing) {
      throw new ApiError(404, "Meeting not found.");
    }

    const isOwner = existing.user_id === actorId;
    if (actorRole !== "admin" && !isOwner) {
      throw new ApiError(403, "Access denied.");
    }

    if (existing.status !== "scheduled") {
      throw new ApiError(
        400,
        `Cannot reschedule a meeting with status ${existing.status}.`,
      );
    }

    const { date, time, location, mode, mapLink, note, dealDeadline } =
      req.body ?? {};

    const nextDate = date !== undefined ? date : existing.scheduled_date;
    const nextTime = time !== undefined ? time : existing.scheduled_time;

    if (typeof nextDate !== "string" || typeof nextTime !== "string") {
      throw new ApiError(400, "date and time must be valid strings.");
    }

    if (date !== undefined || time !== undefined) {
      if (!isFutureDateTime(nextDate, nextTime)) {
        throw new ApiError(
          400,
          "Rescheduled meeting date and time must be valid and in the future.",
        );
      }
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (date !== undefined) updates.scheduled_date = nextDate;
    if (time !== undefined) updates.scheduled_time = nextTime;

    if (mode !== undefined) {
      if (
        typeof mode !== "string" ||
        !(ALLOWED_MEETING_MODES as readonly string[]).includes(
          mode.trim().toLowerCase(),
        )
      ) {
        throw new ApiError(
          400,
          "mode must be one of: in_person, phone, video.",
        );
      }
      updates.mode = mode.trim().toLowerCase();
    }

    if (location !== undefined) {
      if (typeof location !== "string" || !location.trim()) {
        throw new ApiError(400, "Location cannot be empty.");
      }
      updates.location = location.trim();
    }

    if (mapLink !== undefined) {
      if (mapLink === null || mapLink === "") {
        updates.map_link = null;
      } else if (typeof mapLink !== "string" || !isSafeHttpUrl(mapLink.trim())) {
        throw new ApiError(
          400,
          "mapLink must be a valid http or https URL.",
        );
      } else {
        updates.map_link = mapLink.trim();
      }
    }

    if (dealDeadline !== undefined) {
      if (dealDeadline === null || dealDeadline === "") {
        updates.deal_deadline = null;
      } else if (
        typeof dealDeadline !== "string" ||
        !isFutureOrTodayDate(dealDeadline)
      ) {
        throw new ApiError(
          400,
          "dealDeadline must be a valid YYYY-MM-DD date that is not in the past.",
        );
      } else {
        updates.deal_deadline = dealDeadline;
      }
    }

    if (note !== undefined) {
      if (note !== null && typeof note !== "string") {
        throw new ApiError(400, "note must be a string or null.");
      }
      updates.note = typeof note === "string" ? note.trim() || null : null;
    }

    if (Object.keys(updates).length <= 1) {
      throw new ApiError(400, "Provide at least one field to update.");
    }

    const { data: updated, error: updateError } = await supabase
      .from("meetings")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (updateError || !updated) {
      throw new ApiError(500, "Could not reschedule meeting.");
    }

    if (actorRole === "admin") {
      if (existing.user_id && existing.user_id !== actorId) {
        await createNotification({
          userId: existing.user_id,
          type: "meeting",
          priority: "high",
          title: "Meeting rescheduled",
          message: `Your meeting was updated to ${updated.scheduled_date} at ${updated.scheduled_time} (${updated.location}).`,
          actionHref: "/dashboard",
        });
      }

      await recordAuditLog({
        actorId,
        action: "meeting.rescheduled",
        entityType: "meeting",
        entityId: id,
        details: {
          previousDate: existing.scheduled_date,
          previousTime: existing.scheduled_time,
          newDate: updated.scheduled_date,
          newTime: updated.scheduled_time,
        },
        req,
      });
    } else {
      await notifyActiveAdmins({
        type: "meeting",
        priority: "medium",
        title: "Meeting rescheduled by client",
        message: `${existing.client_name} updated their meeting to ${updated.scheduled_date} at ${updated.scheduled_time}.`,
        actionHref: "/admin/schedule",
        excludeUserId: actorId,
      });
    }

    res.status(200).json({
      success: true,
      message: "Meeting updated successfully.",
      data: updated,
    });
  },
);

async function resolveClientUserIdForMeeting(
  meetingRow: Record<string, unknown>,
  adminId: string,
): Promise<string | null> {
  const directUserId =
    typeof meetingRow.user_id === "string" && isValidUuid(meetingRow.user_id)
      ? meetingRow.user_id
      : null;

  if (directUserId && directUserId !== adminId) {
    return directUserId;
  }

  const requestId =
    typeof meetingRow.request_id === "string" && isValidUuid(meetingRow.request_id)
      ? meetingRow.request_id
      : null;

  if (requestId) {
    const { data: linkedRequest } = await supabase
      .from("client_requests")
      .select("user_id, email")
      .eq("id", requestId)
      .maybeSingle();

    if (linkedRequest?.user_id && linkedRequest.user_id !== adminId) {
      return linkedRequest.user_id;
    }

    if (typeof linkedRequest?.email === "string" && linkedRequest.email.trim()) {
      const { data: matchedUser } = await supabase
        .from("app_users")
        .select("id")
        .ilike("email", linkedRequest.email.trim().toLowerCase())
        .maybeSingle();

      if (matchedUser?.id && matchedUser.id !== adminId) {
        return matchedUser.id;
      }
    }
  }

  return directUserId;
}

export const updateMeetingStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const actorId = res.locals.auth?.userId;
    const actorRole = res.locals.auth?.role;

    if (!actorId) {
      throw new ApiError(401, "Authentication required.");
    }

    const id = getParam(req.params.id);

    if (!isValidUuid(id)) {
      throw new ApiError(404, "Meeting not found.");
    }

    const { status } = req.body ?? {};

    const normalizedNextStatus =
      typeof status === "string" ? status.trim().toLowerCase() : "";

    if (
      !(ALLOWED_MEETING_STATUSES as readonly string[]).includes(
        normalizedNextStatus,
      )
    ) {
      throw new ApiError(
        400,
        "Invalid status. Allowed values: scheduled, completed, cancelled.",
      );
    }

    const { data: existing, error: findError } = await supabase
      .from("meetings")
      .select("id, request_id, user_id, client_name, scheduled_date, scheduled_time, status")
      .eq("id", id)
      .maybeSingle();

    if (findError) {
      logSupabaseError("meetings.find_for_status", findError);
      throw new ApiError(500, "Could not retrieve meeting.");
    }

    if (!existing) {
      throw new ApiError(404, "Meeting not found.");
    }

    const isOwner = existing.user_id === actorId;
    if (actorRole !== "admin" && !isOwner) {
      throw new ApiError(403, "Access denied.");
    }

    if (normalizedNextStatus === "completed" && actorRole !== "admin") {
      throw new ApiError(
        403,
        "Only administrators can mark a meeting as completed.",
      );
    }

    const existingStatus =
      typeof existing.status === "string" && existing.status.trim()
        ? existing.status.trim().toLowerCase()
        : "scheduled";
    const allowedNext = ALLOWED_STATUS_TRANSITIONS[existingStatus] ?? [];
    if (!allowedNext.includes(normalizedNextStatus)) {
      throw new ApiError(
        400,
        `Cannot change meeting status from ${existingStatus} to ${normalizedNextStatus}.`,
      );
    }

    const statusUpdates: Record<string, unknown> = {
      status: normalizedNextStatus,
      updated_at: new Date().toISOString(),
    };

    let { data: updated, error: updateError } = await supabase
      .from("meetings")
      .update(statusUpdates)
      .eq("id", id)
      .select("*")
      .single();

    if (updateError && extractMissingColumnName(updateError) === "updated_at") {
      delete statusUpdates.updated_at;
      const retry = await supabase
        .from("meetings")
        .update(statusUpdates)
        .eq("id", id)
        .select("*")
        .single();
      updated = retry.data;
      updateError = retry.error;
    }

    if (updateError || !updated) {
      logSupabaseError("meetings.update_status", updateError);
      throw new ApiError(500, "Could not update meeting status.");
    }

    if (actorRole === "admin") {
      const targetUserId = await resolveClientUserIdForMeeting(
        existing as Record<string, unknown>,
        actorId,
      );
      if (targetUserId && targetUserId !== actorId) {
        await createNotification({
          userId: targetUserId,
          type: "meeting",
          priority: "high",
          title: `Meeting ${status}`,
          message: `Your meeting on ${existing.scheduled_date} at ${existing.scheduled_time} was marked as ${status}.`,
          actionHref: "/dashboard/meetings",
        });
      }

      await recordAuditLog({
        actorId,
        action: "meeting.status_changed",
        entityType: "meeting",
        entityId: id,
        details: {
          previousStatus: existing.status,
          newStatus: status,
        },
        req,
      });
    } else {
      await notifyActiveAdmins({
        type: "meeting",
        priority: "medium",
        title: `Meeting ${status} by client`,
        message: `${existing.client_name} marked the meeting on ${existing.scheduled_date} at ${existing.scheduled_time} as ${status}.`,
        actionHref: "/admin/meetings",
        excludeUserId: actorId,
      });
    }

    res.status(200).json({
      success: true,
      message: `Meeting status changed to ${status} successfully.`,
      data: updated,
    });
  },
);

const ALLOWED_REPLY_DECISIONS = ["approve", "reject"] as const;
const ALLOWED_REPLY_LANGUAGES = ["English", "አማርኛ", "Afaan Oromo"] as const;

/**
 * POST /api/meetings/:id/reply
 * Admin guided reply flow for meetings: cancels scheduled meetings on reject,
 * keeps scheduled meetings on approve, and ALWAYS creates an in-app notification
 * for the client in the admin's chosen language with decision, listing, and reason.
 */
export const replyToMeeting = asyncHandler(
  async (req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;

    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    const id = getParam(req.params.id);

    if (!isValidUuid(id)) {
      throw new ApiError(404, "Meeting not found.");
    }

    const {
      decision,
      language,
      reason,
      listingTitle,
      notificationTitle,
      notificationMessage,
    } = req.body ?? {};

    if (
      typeof decision !== "string" ||
      !(ALLOWED_REPLY_DECISIONS as readonly string[]).includes(decision)
    ) {
      throw new ApiError(400, "decision must be either 'approve' or 'reject'.");
    }

    const resolvedLanguage =
      typeof language === "string" &&
      (ALLOWED_REPLY_LANGUAGES as readonly string[]).includes(language)
        ? language
        : "English";

    if (
      typeof notificationTitle !== "string" ||
      !notificationTitle.trim() ||
      notificationTitle.trim().length > 200
    ) {
      throw new ApiError(
        400,
        "notificationTitle is required and must be at most 200 characters.",
      );
    }

    if (
      typeof notificationMessage !== "string" ||
      !notificationMessage.trim() ||
      notificationMessage.trim().length > 2000
    ) {
      throw new ApiError(
        400,
        "notificationMessage is required and must be at most 2000 characters.",
      );
    }

    const { data: existing, error: findError } = await supabase
      .from("meetings")
      .select("id, request_id, user_id, listing_id, client_name, scheduled_date, scheduled_time, status")
      .eq("id", id)
      .maybeSingle();

    if (findError) {
      logSupabaseError("meetings.reply.find", findError);
      throw new ApiError(500, "Could not retrieve meeting.");
    }

    if (!existing) {
      throw new ApiError(404, "Meeting not found.");
    }

    const existingStatus =
      typeof existing.status === "string" && existing.status.trim()
        ? existing.status.trim().toLowerCase()
        : "scheduled";
    const targetReplyStatus =
      decision === "reject" && existingStatus === "scheduled"
        ? "cancelled"
        : decision === "approve" && existingStatus === "cancelled"
          ? "scheduled"
          : null;

    let updatedRecord: Record<string, unknown> = normalizeMeetingRow(
      existing as Record<string, unknown>,
    );
    let statusUpdated = false;

    if (targetReplyStatus) {
      const replyUpdates: Record<string, unknown> = {
        status: targetReplyStatus,
        updated_at: new Date().toISOString(),
      };

      let { data: updated, error: updateError } = await supabase
        .from("meetings")
        .update(replyUpdates)
        .eq("id", id)
        .select("*")
        .single();

      if (
        updateError &&
        extractMissingColumnName(updateError) === "updated_at"
      ) {
        delete replyUpdates.updated_at;
        const retry = await supabase
          .from("meetings")
          .update(replyUpdates)
          .eq("id", id)
          .select("*")
          .single();
        updated = retry.data;
        updateError = retry.error;
      }

      if (updateError || !updated) {
        logSupabaseError("meetings.reply.update", updateError);
        throw new ApiError(500, "Could not update meeting status.");
      }

      updatedRecord = normalizeMeetingRow(updated as Record<string, unknown>);
      statusUpdated = true;
    }

    const targetUserId = await resolveClientUserIdForMeeting(
      existing as Record<string, unknown>,
      adminId,
    );

    let notificationCreated = false;
    let notificationError: string | undefined;

    if (targetUserId && targetUserId !== adminId) {
      const notifResult = await createNotification({
        userId: targetUserId,
        type: "meeting",
        priority: "high",
        title: notificationTitle.trim().slice(0, 200),
        message: notificationMessage.trim().slice(0, 2000),
        actionHref: "/dashboard/meetings",
      });
      notificationCreated = notifResult.created;
      notificationError = notifResult.error;
    } else {
      notificationError = "No linked client user account found for this meeting.";
    }

    await recordAuditLog({
      actorId: adminId,
      action: "meeting.replied",
      entityType: "meeting",
      entityId: id,
      details: {
        decision,
        language: resolvedLanguage,
        reason: typeof reason === "string" ? reason.trim().slice(0, 200) : null,
        listingId: existing.listing_id,
        listingTitle:
          typeof listingTitle === "string" ? listingTitle.trim().slice(0, 200) : null,
        previousStatus: existingStatus,
        statusUpdated,
        newStatus: statusUpdated ? targetReplyStatus : existingStatus,
        notificationCreated,
      },
      req,
    });

    res.status(200).json({
      success: true,
      message: "Meeting reply saved successfully.",
      data: updatedRecord,
      statusUpdated,
      notificationCreated,
      ...(notificationError ? { notificationError } : {}),
    });
  },
);

