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

    const { status, adminNotes } = req.body ?? {};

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
      .select("id, user_id, listing_id, request_type, status")
      .eq("id", id)
      .maybeSingle();

    if (findError) {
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
      throw new ApiError(500, "Could not update request status.");
    }

    if (existing.user_id) {
      await createNotification({
        userId: existing.user_id,
        type: "request",
        priority: status === "approved" ? "high" : "medium",
        title: `Request ${status}`,
        message: `Your ${existing.request_type} request status was updated to ${status}.`,
        actionHref: "/dashboard/requests",
      });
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
      },
      req,
    });

    res.status(200).json({
      success: true,
      message: `Request status changed to ${status} successfully.`,
      data: updated,
    });
  },
);
