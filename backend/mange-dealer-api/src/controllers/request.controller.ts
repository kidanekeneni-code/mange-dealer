import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import {
  getParam,
  isFutureOrTodayDate,
  isValidTime,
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

const OPTIONAL_REQUEST_INSERT_COLUMNS = new Set([
  "email",
  "preferred_contact_method",
  "category",
  "location",
  "budget",
  "preferred_date",
  "preferred_time",
  "deadline",
  "admin_notes",
]);

const ALLOWED_REQUEST_TYPES = ["viewing", "purchase", "rent", "enquiry"] as const;
const ALLOWED_REQUEST_STATUSES = [
  "pending",
  "approved",
  "declined",
  "completed",
] as const;
const ALLOWED_CONTACT_METHODS = [
  "phone",
  "whatsapp",
  "email",
  "telegram",
] as const;

const ALLOWED_STATUS_TRANSITIONS: Record<string, string[]> = {
  pending: ["approved", "declined"],
  approved: ["completed", "declined"],
  declined: [],
  completed: [],
};

export const getRequests = asyncHandler(async (req: Request, res: Response) => {
  const userId = res.locals.auth?.userId;
  const userRole = res.locals.auth?.role;

  if (!userId) {
    throw new ApiError(401, "Authentication required.");
  }

  const { page, limit, from, to } = parsePagination(req.query);
  const statusFilter =
    typeof req.query.status === "string" ? req.query.status.trim() : undefined;

  if (
    statusFilter &&
    !(ALLOWED_REQUEST_STATUSES as readonly string[]).includes(statusFilter)
  ) {
    throw new ApiError(
      400,
      "Invalid status filter. Allowed values: pending, approved, declined, completed.",
    );
  }

  let query = supabase
    .from("client_requests")
    .select(
      `
        *,
        listings (
          id,
          title,
          category,
          listing_type,
          price,
          currency,
          city,
          status
        )
      `,
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (userRole !== "admin") {
    query = query.eq("user_id", userId);
  }

  if (statusFilter) {
    query = query.eq("status", statusFilter);
  }

  const { data, error, count } = await query;

  if (error) {
    logSupabaseError("requests.list", error);
    throw new ApiError(500, "Could not retrieve client requests.");
  }

  res.status(200).json({
    success: true,
    message: "Client requests retrieved successfully.",
    data: data ?? [],
    pagination: {
      page,
      limit,
      totalRequests: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
});

export const createRequest = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    const userRole = res.locals.auth?.role;

    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const {
      listingId,
      requestType,
      message,
      preferredDate,
      preferredTime,
      preferredContactMethod,
      phone,
      budget,
      location,
    } = req.body ?? {};

    if (!isValidUuid(listingId)) {
      throw new ApiError(400, "A valid listingId UUID is required.");
    }

    if (
      typeof requestType !== "string" ||
      !(ALLOWED_REQUEST_TYPES as readonly string[]).includes(requestType)
    ) {
      throw new ApiError(
        400,
        "requestType must be one of: viewing, purchase, rent, enquiry.",
      );
    }

    if (
      typeof message !== "string" ||
      message.trim().length < 5 ||
      message.trim().length > 2000
    ) {
      throw new ApiError(
        400,
        "Message must contain between 5 and 2000 characters.",
      );
    }

    if (preferredDate !== undefined && preferredDate !== null && preferredDate !== "") {
      if (
        typeof preferredDate !== "string" ||
        !isFutureOrTodayDate(preferredDate)
      ) {
        throw new ApiError(
          400,
          "preferredDate must be a valid YYYY-MM-DD date that is not in the past.",
        );
      }
    }

    if (preferredTime !== undefined && preferredTime !== null && preferredTime !== "") {
      if (typeof preferredTime !== "string" || !isValidTime(preferredTime)) {
        throw new ApiError(
          400,
          "preferredTime must be a valid HH:MM (24-hour) time.",
        );
      }
    }

    const contactMethod =
      typeof preferredContactMethod === "string" &&
      preferredContactMethod.trim()
        ? preferredContactMethod.trim().toLowerCase()
        : "phone";

    if (!(ALLOWED_CONTACT_METHODS as readonly string[]).includes(contactMethod)) {
      throw new ApiError(
        400,
        "preferredContactMethod must be one of: phone, whatsapp, email, telegram.",
      );
    }

    const { data: listing, error: listingError } = await supabase
      .from("listings")
      .select("id, title, category, listing_type, status")
      .eq("id", listingId)
      .maybeSingle();

    if (listingError) {
      throw new ApiError(500, "Could not verify the listing.");
    }

    if (!listing || (userRole !== "admin" && listing.status !== "published")) {
      throw new ApiError(404, "Listing not found.");
    }

    if (
      requestType === "rent" &&
      (listing.category === "vehicle" || listing.listing_type !== "rent")
    ) {
      throw new ApiError(
        400,
        "Rent requests can only be submitted for real estate rental listings.",
      );
    }

    if (requestType === "purchase" && listing.listing_type !== "sale") {
      throw new ApiError(
        400,
        "Purchase requests can only be submitted for sale listings.",
      );
    }

    const { data: user, error: userError } = await supabase
      .from("app_users")
      .select("id, full_name, email, phone")
      .eq("id", userId)
      .maybeSingle();

    if (userError || !user) {
      throw new ApiError(500, "Could not load your account details.");
    }

    const resolvedPhone =
      typeof phone === "string" && phone.trim()
        ? phone.trim()
        : (user.phone ?? "");

    if (!resolvedPhone) {
      throw new ApiError(
        400,
        "A contact phone number is required on your profile or request.",
      );
    }

    const insertPayload: Record<string, unknown> = {
      user_id: userId,
      listing_id: listing.id,
      client_name: user.full_name,
      phone: resolvedPhone,
      email: user.email,
      preferred_contact_method: contactMethod,
      request_type: requestType,
      category: listing.category,
      location:
        typeof location === "string" && location.trim()
          ? location.trim()
          : null,
      budget:
        typeof budget === "string" && budget.trim() ? budget.trim() : null,
      preferred_date: preferredDate || null,
      preferred_time: preferredTime || null,
      message: message.trim(),
      status: "pending",
    };

    let created: Record<string, unknown> | null = null;
    let insertError: {
      code?: string | null;
      message?: string | null;
      details?: string | null;
      hint?: string | null;
    } | null = null;

    for (let attempt = 0; attempt <= OPTIONAL_REQUEST_INSERT_COLUMNS.size; attempt += 1) {
      const result = await supabase
        .from("client_requests")
        .insert(insertPayload)
        .select("*")
        .single();

      created = (result.data as Record<string, unknown> | null) ?? null;
      insertError = result.error;

      if (!insertError && created) {
        break;
      }

      const missingCol = extractMissingColumnName(insertError);
      if (
        missingCol &&
        OPTIONAL_REQUEST_INSERT_COLUMNS.has(missingCol) &&
        Object.prototype.hasOwnProperty.call(insertPayload, missingCol)
      ) {
        console.warn(
          `[supabase:requests.create] Live client_requests table is missing optional column "${missingCol}". Retrying without it — run database/migrate_live_supabase.sql to sync schema.`,
        );
        delete insertPayload[missingCol];
        continue;
      }

      break;
    }

    if (insertError || !created) {
      logSupabaseError("requests.create", insertError);
      throw new ApiError(500, "Could not submit your request.");
    }

    await notifyActiveAdmins({
      type: "request",
      priority: "high",
      title: `New ${requestType} request`,
      message: `${user.full_name} submitted a ${requestType} request for "${listing.title}".`,
      actionHref: `/admin/requests`,
      excludeUserId: userId,
    });

    res.status(201).json({
      success: true,
      message: "Request submitted successfully.",
      data: created,
    });
  },
);

export const getRequestById = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    const userRole = res.locals.auth?.role;

    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const id = getParam(req.params.id);

    if (!isValidUuid(id)) {
      throw new ApiError(404, "Request not found.");
    }

    const { data: requestRow, error } = await supabase
      .from("client_requests")
      .select(
        `
          *,
          listings (
            id,
            title,
            category,
            listing_type,
            price,
            currency,
            city,
            status
          )
        `,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) {
      throw new ApiError(500, "Could not retrieve request.");
    }

    if (!requestRow) {
      throw new ApiError(404, "Request not found.");
    }

    if (userRole !== "admin" && requestRow.user_id !== userId) {
      throw new ApiError(403, "Access denied.");
    }

    res.status(200).json({
      success: true,
      message: "Request retrieved successfully.",
      data: requestRow,
    });
  },
);

async function resolveClientUserIdForRequest(
  requestRow: Record<string, unknown>,
  adminId: string,
): Promise<string | null> {
  const directUserId =
    typeof requestRow.user_id === "string" && isValidUuid(requestRow.user_id)
      ? requestRow.user_id
      : null;

  if (directUserId && directUserId !== adminId) {
    return directUserId;
  }

  const candidateEmails = [requestRow.email, requestRow.client_email]
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .map((v) => v.trim().toLowerCase());

  for (const email of candidateEmails) {
    const { data: matchedUser } = await supabase
      .from("app_users")
      .select("id, role")
      .ilike("email", email)
      .maybeSingle();

    if (matchedUser?.id && matchedUser.id !== adminId) {
      return matchedUser.id;
    }
  }

  return directUserId;
}

function extractListingTitle(
  listingsField: unknown,
  fallbackTitle?: string,
): string {
  const row = Array.isArray(listingsField)
    ? (listingsField[0] as Record<string, unknown> | undefined)
    : (listingsField as Record<string, unknown> | null | undefined);
  if (row && typeof row.title === "string" && row.title.trim()) {
    return row.title.trim();
  }
  if (typeof fallbackTitle === "string" && fallbackTitle.trim()) {
    return fallbackTitle.trim();
  }
  return "your requested listing";
}

export const updateRequestStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;

    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    const id = getParam(req.params.id);

    if (!isValidUuid(id)) {
      throw new ApiError(404, "Request not found.");
    }

    const {
      status,
      adminNotes,
      notificationTitle,
      notificationMessage,
    } = req.body ?? {};

    if (
      typeof status !== "string" ||
      !(ALLOWED_REQUEST_STATUSES as readonly string[]).includes(status)
    ) {
      throw new ApiError(
        400,
        "Invalid status. Allowed values: pending, approved, declined, completed.",
      );
    }

    const { data: existing, error: findError } = await supabase
      .from("client_requests")
      .select(
        `
          *,
          listings (
            id,
            title
          )
        `,
      )
      .eq("id", id)
      .maybeSingle();

    if (findError) {
      logSupabaseError("requests.find_for_status", findError);
      throw new ApiError(500, "Could not retrieve request.");
    }

    if (!existing) {
      throw new ApiError(404, "Request not found.");
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[existing.status] ?? [];

    if (!allowedNext.includes(status)) {
      throw new ApiError(
        400,
        `Cannot change request status from ${existing.status} to ${status}.`,
      );
    }

    const updates: Record<string, unknown> = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (adminNotes !== undefined) {
      if (adminNotes !== null && typeof adminNotes !== "string") {
        throw new ApiError(400, "adminNotes must be a string or null.");
      }
      updates.admin_notes =
        typeof adminNotes === "string" ? adminNotes.trim() || null : null;
    }

    const { data: updated, error: updateError } = await supabase
      .from("client_requests")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (updateError || !updated) {
      logSupabaseError("requests.update_status", updateError);
      throw new ApiError(500, "Could not update request status.");
    }

    const targetUserId = await resolveClientUserIdForRequest(
      existing as Record<string, unknown>,
      adminId,
    );
    const listingTitle = extractListingTitle(
      (existing as Record<string, unknown>).listings,
    );

    const customTitle =
      typeof notificationTitle === "string" && notificationTitle.trim()
        ? notificationTitle.trim().slice(0, 200)
        : `Request ${status}`;
    const customMessage =
      typeof notificationMessage === "string" && notificationMessage.trim()
        ? notificationMessage.trim().slice(0, 2000)
        : `Your ${existing.request_type} request for "${listingTitle}" was ${status}.`;

    let notificationCreated = false;
    if (targetUserId) {
      const notifResult = await createNotification({
        userId: targetUserId,
        type: "request",
        priority: status === "approved" || status === "declined" ? "high" : "medium",
        title: customTitle,
        message: customMessage,
        actionHref: "/dashboard/requests",
      });
      notificationCreated = notifResult.created;
    }

    await recordAuditLog({
      actorId: adminId,
      action: "request.status_changed",
      entityType: "client_request",
      entityId: id,
      details: {
        previousStatus: existing.status,
        newStatus: status,
        listingId: existing.listing_id,
        notificationCreated,
      },
      req,
    });

    res.status(200).json({
      success: true,
      message: `Request status changed to ${status} successfully.`,
      data: updated,
      notificationCreated,
    });
  },
);

const ALLOWED_REPLY_DECISIONS = ["approve", "reject"] as const;
const ALLOWED_REPLY_LANGUAGES = ["English", "አማርኛ", "Afaan Oromo"] as const;

/**
 * POST /api/requests/:id/reply
 * Admin guided reply flow: updates request status (when transition is valid),
 * saves admin notes, and ALWAYS creates an in-app notification for the client
 * in the admin's chosen language with decision, listing, and reason.
 */
export const replyToRequest = asyncHandler(
  async (req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;

    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    const id = getParam(req.params.id);

    if (!isValidUuid(id)) {
      throw new ApiError(404, "Request not found.");
    }

    const {
      decision,
      language,
      reason,
      listingTitle: bodyListingTitle,
      notificationTitle,
      notificationMessage,
      adminNotes,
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

    if (
      adminNotes !== undefined &&
      adminNotes !== null &&
      (typeof adminNotes !== "string" || adminNotes.length > 1000)
    ) {
      throw new ApiError(400, "adminNotes must be a string up to 1000 characters.");
    }

    const { data: existing, error: findError } = await supabase
      .from("client_requests")
      .select(
        `
          *,
          listings (
            id,
            title
          )
        `,
      )
      .eq("id", id)
      .maybeSingle();

    if (findError) {
      logSupabaseError("requests.reply.find", findError);
      throw new ApiError(500, "Could not retrieve request.");
    }

    if (!existing) {
      throw new ApiError(404, "Request not found.");
    }

    const nextStatus = decision === "approve" ? "approved" : "declined";
    const allowedNext = ALLOWED_STATUS_TRANSITIONS[existing.status] ?? [];
    const canTransition = allowedNext.includes(nextStatus);

    let updatedRecord: Record<string, unknown> = existing as Record<string, unknown>;
    let statusUpdated = false;

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (canTransition) {
      updates.status = nextStatus;
    }

    if (adminNotes !== undefined) {
      updates.admin_notes =
        typeof adminNotes === "string" ? adminNotes.trim() || null : null;
    }

    if (canTransition || adminNotes !== undefined) {
      const { data: updated, error: updateError } = await supabase
        .from("client_requests")
        .update(updates)
        .eq("id", id)
        .select("*")
        .single();

      if (updateError || !updated) {
        logSupabaseError("requests.reply.update", updateError);
        throw new ApiError(500, "Could not save reply status.");
      }

      updatedRecord = updated as Record<string, unknown>;
      statusUpdated = canTransition;
    }

    const targetUserId = await resolveClientUserIdForRequest(
      existing as Record<string, unknown>,
      adminId,
    );
    const listingTitle = extractListingTitle(
      (existing as Record<string, unknown>).listings,
      typeof bodyListingTitle === "string" ? bodyListingTitle : undefined,
    );

    let notificationCreated = false;
    let notificationError: string | undefined;

    if (targetUserId) {
      const notifResult = await createNotification({
        userId: targetUserId,
        type: "request",
        priority: "high",
        title: notificationTitle.trim().slice(0, 200),
        message: notificationMessage.trim().slice(0, 2000),
        actionHref: "/dashboard/requests",
      });
      notificationCreated = notifResult.created;
      notificationError = notifResult.error;
    } else {
      notificationError = "No linked client user account found for this request.";
    }

    await recordAuditLog({
      actorId: adminId,
      action: "request.replied",
      entityType: "client_request",
      entityId: id,
      details: {
        decision,
        language: resolvedLanguage,
        reason: typeof reason === "string" ? reason.trim().slice(0, 200) : null,
        listingId: existing.listing_id,
        listingTitle,
        statusUpdated,
        newStatus: statusUpdated ? nextStatus : existing.status,
        notificationCreated,
      },
      req,
    });

    res.status(200).json({
      success: true,
      message: "Reply saved successfully.",
      data: updatedRecord,
      statusUpdated,
      notificationCreated,
      ...(notificationError ? { notificationError } : {}),
    });
  },
);

