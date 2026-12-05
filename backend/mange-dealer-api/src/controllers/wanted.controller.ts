import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { isValidCalendarDate, parsePagination } from "../utils/validation";
import { notifyActiveAdmins } from "../services/notification.service";
import { recordAuditLog } from "../services/audit.service";
import {
  extractMissingColumnName,
  extractNotNullColumnName,
  isCheckConstraintError,
  isMissingColumnError,
  isMissingRelationError,
  logSupabaseError,
} from "../utils/supabaseErrors";
import { normalizeSupportedLanguage } from "../utils/wantedMatching";
import { formatDeadlineOption } from "../utils/deadlineLabel";

const CANONICAL_PROPERTY_TYPES = new Set(["house", "apartment", "land", "car"]);
const CANONICAL_LISTING_TYPES = new Set(["sale", "rent"]);

const OPTIONAL_CLIENT_REQUEST_COLUMNS = new Set([
  "email",
  "preferred_contact_method",
  "category",
  "location",
  "budget",
  "preferred_date",
  "preferred_time",
  "deadline",
  "wanted_request_id",
  "admin_notes",
]);

function formatPropertyTypeDisplay(rawType: string): string {
  const lower = rawType.trim().toLowerCase();
  switch (lower) {
    case "house":
      return "House";
    case "apartment":
      return "Apartment";
    case "land":
      return "Land";
    case "car":
      return "Car";
    default:
      return rawType.trim();
  }
}

function formatListingTypeDisplay(rawType: string): string {
  const lower = rawType.trim().toLowerCase();
  if (lower === "sale") return "Sale";
  if (lower === "rent") return "Rent";
  return rawType.trim();
}

function formatDetailsDisplay(
  bedrooms: number | null,
  detailsText: string | null,
): string | null {
  if (bedrooms !== null) {
    if (detailsText === "5+") {
      return "5+ bedrooms";
    }
    return `${bedrooms} bedroom${bedrooms === 1 ? "" : "s"}`;
  }
  if (!detailsText) return null;
  if (detailsText.trim().toLowerCase() === "not_important") {
    return "Not important";
  }
  return detailsText.trim();
}

function buildClientRequestSummaryMessage(params: {
  typeTitle: string;
  saleRentLabel: string;
  place: string;
  budgetDisplay: string;
  detailsDisplay: string | null;
  deadlineDate: string | null;
  formattedDeadlineOption: string | null;
  note: string;
}): string {
  const lines: string[] = [
    `Wanted: ${params.typeTitle} (${params.saleRentLabel})`,
  ];
  if (params.place) {
    lines.push(`Place: ${params.place}`);
  }
  if (params.budgetDisplay) {
    lines.push(`Budget: ${params.budgetDisplay}`);
  }
  if (params.detailsDisplay) {
    lines.push(`Details: ${params.detailsDisplay}`);
  }
  if (params.deadlineDate) {
    lines.push(`Deadline: ${params.deadlineDate}`);
  } else if (params.formattedDeadlineOption) {
    lines.push(`Deadline: ${params.formattedDeadlineOption}`);
  }
  if (params.note) {
    lines.push(`Note: ${params.note}`);
  }
  return lines.join("\n").slice(0, 2000);
}

async function insertLinkedClientRequest(params: {
  userId: string;
  wantedRequestId: string | null;
  clientName: string;
  phone: string;
  email: string;
  preferredContactMethod: "phone" | "email";
  category: string;
  location: string | null;
  budget: string | null;
  deadline: string | null;
  message: string;
}): Promise<Record<string, unknown>> {
  const payload: Record<string, unknown> = {
    user_id: params.userId,
    listing_id: null,
    wanted_request_id: params.wantedRequestId,
    client_name: params.clientName,
    phone: params.phone,
    email: params.email,
    preferred_contact_method: params.preferredContactMethod,
    request_type: "wanted",
    category: params.category,
    location: params.location,
    budget: params.budget,
    deadline: params.deadline,
    message: params.message,
    status: "pending",
  };

  let createdRow: Record<string, unknown> | null = null;
  let lastError: {
    code?: string | null;
    message?: string | null;
    details?: string | null;
    hint?: string | null;
  } | null = null;

  for (let attempt = 0; attempt <= OPTIONAL_CLIENT_REQUEST_COLUMNS.size + 4; attempt += 1) {
    const result = await supabase
      .from("client_requests")
      .insert(payload)
      .select("*")
      .single();

    createdRow = (result.data as Record<string, unknown> | null) ?? null;
    lastError = result.error;

    if (!lastError && createdRow) {
      return createdRow;
    }

    // 1) Missing optional column on an older live table -> strip & retry
    const missingCol = extractMissingColumnName(lastError);
    if (
      missingCol &&
      OPTIONAL_CLIENT_REQUEST_COLUMNS.has(missingCol) &&
      Object.prototype.hasOwnProperty.call(payload, missingCol)
    ) {
      console.warn(
        `[supabase:wanted_requests.client_request] Live client_requests table is missing optional column "${missingCol}". Retrying without it.`,
      );
      delete payload[missingCol];
      continue;
    }

    // 2) Legacy NOT NULL column on an older live client_requests table (23502)
    const notNullCol = extractNotNullColumnName(lastError);
    if (notNullCol) {
      const lower = notNullCol.toLowerCase();
      if (lower === "client_email" && !payload.client_email) {
        payload.client_email = params.email;
        continue;
      }
      if (lower === "client_phone" && !payload.client_phone) {
        payload.client_phone = params.phone;
        continue;
      }
    }

    // 3) Live DB check constraint hasn't been migrated yet to allow request_type = 'wanted'
    if (
      isCheckConstraintError(lastError) &&
      payload.request_type === "wanted" &&
      String(lastError?.message ?? "").toLowerCase().includes("request_type")
    ) {
      console.warn(
        `[supabase:wanted_requests.client_request] Live client_requests check constraint does not yet allow "wanted". Retrying with "enquiry" — run database/migrate_live_supabase.sql to enable "wanted".`,
      );
      payload.request_type = "enquiry";
      continue;
    }

    break;
  }

  logSupabaseError("wanted_requests.client_request_insert", lastError);
  throw new ApiError(500, "Could not save your request.");
}

export const createWantedRequest = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      throw new ApiError(401, "Authentication required.");
    }

    const {
      propertyType,
      listingType,
      place,
      budget,
      budgetText,
      bedrooms,
      detailsText,
      deadlineDate,
      deadlineOption,
      message,
      language,
    } = req.body ?? {};

    if (typeof propertyType !== "string" || !propertyType.trim()) {
      throw new ApiError(400, "Property or vehicle type is required.");
    }
    const trimmedPropertyType = propertyType.trim();
    if (trimmedPropertyType.length > 120) {
      throw new ApiError(400, "Type must be 120 characters or fewer.");
    }
    const cleanPropertyType = CANONICAL_PROPERTY_TYPES.has(
      trimmedPropertyType.toLowerCase(),
    )
      ? trimmedPropertyType.toLowerCase()
      : trimmedPropertyType;

    let cleanListingType = "sale";
    if (typeof listingType === "string" && listingType.trim()) {
      const trimmedListingType = listingType.trim();
      if (trimmedListingType.length > 120) {
        throw new ApiError(400, "Sale or rent choice must be 120 characters or fewer.");
      }
      cleanListingType = CANONICAL_LISTING_TYPES.has(trimmedListingType.toLowerCase())
        ? trimmedListingType.toLowerCase()
        : trimmedListingType;
    }

    const cleanPlace = typeof place === "string" ? place.trim() : "";
    if (cleanPlace.length > 120) {
      throw new ApiError(400, "Place must be 120 characters or fewer.");
    }

    let cleanBudget: number | null = null;
    if (budget !== undefined && budget !== null && budget !== "") {
      const numericBudget = Number(budget);
      if (!Number.isFinite(numericBudget) || numericBudget < 0) {
        throw new ApiError(400, "Budget must be a valid non-negative number.");
      }
      cleanBudget = numericBudget;
    }

    let cleanBudgetText: string | null = null;
    if (typeof budgetText === "string" && budgetText.trim()) {
      const trimmed = budgetText.trim();
      if (trimmed.length > 160) {
        throw new ApiError(400, "Budget note must be 160 characters or fewer.");
      }
      cleanBudgetText = trimmed;
    }

    let cleanBedrooms: number | null = null;
    if (bedrooms !== undefined && bedrooms !== null && bedrooms !== "") {
      const numericBedrooms = Number(bedrooms);
      if (
        !Number.isInteger(numericBedrooms) ||
        numericBedrooms < 0 ||
        numericBedrooms > 50
      ) {
        throw new ApiError(
          400,
          "Bedrooms must be a whole number between 0 and 50.",
        );
      }
      cleanBedrooms = numericBedrooms;
    }

    let cleanDetailsText: string | null = null;
    if (typeof detailsText === "string" && detailsText.trim()) {
      const trimmed = detailsText.trim();
      if (trimmed.length > 200) {
        throw new ApiError(400, "Details must be 200 characters or fewer.");
      }
      cleanDetailsText = trimmed;
    }

    let cleanDeadlineDate: string | null = null;
    if (deadlineDate !== undefined && deadlineDate !== null && deadlineDate !== "") {
      if (typeof deadlineDate !== "string" || !isValidCalendarDate(deadlineDate.trim())) {
        throw new ApiError(400, "Deadline date must be a valid YYYY-MM-DD date.");
      }
      cleanDeadlineDate = deadlineDate.trim();
    }

    let cleanDeadlineOption: string | null = null;
    if (
      !cleanDeadlineDate &&
      typeof deadlineOption === "string" &&
      deadlineOption.trim()
    ) {
      const trimmed = deadlineOption.trim();
      if (trimmed.length > 160) {
        throw new ApiError(400, "Deadline note must be 160 characters or fewer.");
      }
      cleanDeadlineOption = trimmed;
    }

    let cleanMessage = "";
    if (message !== undefined && message !== null) {
      if (typeof message !== "string") {
        throw new ApiError(400, "Message must be valid text.");
      }
      cleanMessage = message.trim();
      if (cleanMessage.length > 2000) {
        throw new ApiError(400, "Message must be 2000 characters or fewer.");
      }
    }

    const cleanLanguage = normalizeSupportedLanguage(language);

    const { data: user, error: userError } = await supabase
      .from("app_users")
      .select("id, full_name, email, phone")
      .eq("id", userId)
      .maybeSingle();

    if (userError || !user) {
      throw new ApiError(500, "Could not load your account details.");
    }

    // Best-effort sync of user's preferred notification language
    const { error: langUpdateErr } = await supabase
      .from("app_users")
      .update({ preferred_language: cleanLanguage })
      .eq("id", userId);

    if (langUpdateErr && !isMissingColumnError(langUpdateErr)) {
      logSupabaseError("wanted_requests.sync_user_language", langUpdateErr);
    }

    const baseInsert = {
      user_id: userId,
      property_type: cleanPropertyType,
      listing_type: cleanListingType,
      place: cleanPlace,
      budget: cleanBudget,
      bedrooms: cleanBedrooms,
      message: cleanMessage,
      language: cleanLanguage,
      client_name: user.full_name,
      client_email: user.email,
      client_phone: user.phone ?? null,
      status: "open",
    };

    const extendedInsert = {
      ...baseInsert,
      budget_text: cleanBudgetText,
      details_text: cleanDetailsText,
      deadline_date: cleanDeadlineDate,
      deadline_option: cleanDeadlineOption,
    };

    let { data: created, error: insertError } = await supabase
      .from("wanted_requests")
      .insert(extendedInsert)
      .select()
      .single();

    if (insertError && isMissingColumnError(insertError)) {
      const retry = await supabase
        .from("wanted_requests")
        .insert(baseInsert)
        .select()
        .single();
      created = retry.data;
      insertError = retry.error;
    }

    if (insertError && !isMissingRelationError(insertError)) {
      logSupabaseError("wanted_requests.create", insertError);
      throw new ApiError(500, "Could not save your request.");
    }
    if (insertError && isMissingRelationError(insertError)) {
      logSupabaseError("wanted_requests.create.missing_table", insertError);
      created = null;
    }

    const typeTitle = formatPropertyTypeDisplay(cleanPropertyType);
    const saleRentLabel = formatListingTypeDisplay(cleanListingType);
    const placePart = cleanPlace ? ` in ${cleanPlace}` : "";
    const budgetDisplay =
      cleanBudgetText ??
      (cleanBudget !== null ? `ETB ${cleanBudget.toLocaleString("en-US")}` : "");
    const budgetPart = budgetDisplay ? ` (${budgetDisplay})` : "";
    const detailsDisplay = formatDetailsDisplay(cleanBedrooms, cleanDetailsText);
    const bedroomPart = detailsDisplay ? ` • ${detailsDisplay}` : "";
    const formattedDeadlineOption = formatDeadlineOption(cleanDeadlineOption);
    const deadlinePart = cleanDeadlineDate
      ? ` • By ${cleanDeadlineDate}`
      : formattedDeadlineOption
        ? ` • ${formattedDeadlineOption}`
        : "";
    const messageSnippet = cleanMessage ? `: "${cleanMessage.slice(0, 140)}"` : "";

    const resolvedPhone =
      typeof user.phone === "string" && user.phone.trim()
        ? user.phone.trim()
        : "Not provided";
    const preferredContactMethod =
      typeof user.phone === "string" && user.phone.trim() ? "phone" : "email";
    const clientRequestMessage = buildClientRequestSummaryMessage({
      typeTitle,
      saleRentLabel,
      place: cleanPlace,
      budgetDisplay,
      detailsDisplay,
      deadlineDate: cleanDeadlineDate,
      formattedDeadlineOption,
      note: cleanMessage,
    });

    const clientRequestRow = await insertLinkedClientRequest({
      userId,
      wantedRequestId:
        created && typeof created.id === "string" ? created.id : null,
      clientName: user.full_name,
      phone: resolvedPhone,
      email: user.email,
      preferredContactMethod,
      category: `${typeTitle} (${saleRentLabel})`,
      location: cleanPlace || null,
      budget: budgetDisplay || null,
      deadline: cleanDeadlineDate,
      message: clientRequestMessage,
    });

    await notifyActiveAdmins({
      type: "wanted_request",
      priority: "high",
      title: `New wanted request: ${typeTitle} (${saleRentLabel})`,
      message: `${user.full_name} is looking for a ${typeTitle} (${saleRentLabel})${placePart}${budgetPart}${bedroomPart}${deadlinePart}${messageSnippet}`,
      actionHref:
        typeof clientRequestRow.id === "string" && clientRequestRow.id
          ? `/admin/requests/${clientRequestRow.id}`
          : "/admin/requests",
      excludeUserId: userId,
    });

    await recordAuditLog({
      actorId: userId,
      action: "wanted_request.created",
      entityType: "wanted_request",
      entityId:
        created && typeof created.id === "string"
          ? created.id
          : typeof clientRequestRow.id === "string"
            ? clientRequestRow.id
            : null,
      details: {
        clientRequestId:
          typeof clientRequestRow.id === "string" ? clientRequestRow.id : null,
        propertyType: cleanPropertyType,
        listingType: cleanListingType,
        place: cleanPlace || null,
        budget: cleanBudget,
        budgetText: cleanBudgetText,
        bedrooms: cleanBedrooms,
        detailsText: cleanDetailsText,
        deadlineDate: cleanDeadlineDate,
        deadlineOption: cleanDeadlineOption,
      },
      req,
    });

    res.status(201).json({
      success: true,
      message: "Wanted request submitted successfully.",
      data: created ?? clientRequestRow,
      clientRequest: clientRequestRow,
    });
  },
);

export const getAdminWantedRequests = asyncHandler(
  async (req: Request, res: Response) => {
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.setHeader("Pragma", "no-cache");

    const { page, limit, from, to } = parsePagination(req.query, 50, 200);

    const { data, error, count } = await supabase
      .from("wanted_requests")
      .select(
        `
          *,
          app_users (
            id,
            full_name,
            email,
            phone
          )
        `,
        { count: "exact" },
      )
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      if (isMissingRelationError(error)) {
        res.status(200).json({
          success: true,
          message: "Wanted requests retrieved successfully.",
          data: [],
          pagination: {
            page,
            limit,
            totalWantedRequests: 0,
            totalPages: 0,
          },
        });
        return;
      }

      logSupabaseError("wanted_requests.admin_list", error);
      throw new ApiError(500, "Could not retrieve wanted requests.");
    }

    res.status(200).json({
      success: true,
      message: "Wanted requests retrieved successfully.",
      data: data ?? [],
      pagination: {
        page,
        limit,
        totalWantedRequests: count ?? 0,
        totalPages: Math.ceil((count ?? 0) / limit),
      },
    });
  },
);
