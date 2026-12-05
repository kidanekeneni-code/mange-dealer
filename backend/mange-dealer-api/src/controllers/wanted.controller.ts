import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { isValidCalendarDate, parsePagination } from "../utils/validation";
import { notifyActiveAdmins } from "../services/notification.service";
import { recordAuditLog } from "../services/audit.service";
import {
  isMissingColumnError,
  isMissingRelationError,
  logSupabaseError,
} from "../utils/supabaseErrors";
import { normalizeSupportedLanguage } from "../utils/wantedMatching";
import { formatDeadlineOption } from "../utils/deadlineLabel";

const CANONICAL_PROPERTY_TYPES = new Set(["house", "apartment", "land", "car"]);
const CANONICAL_LISTING_TYPES = new Set(["sale", "rent"]);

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

    if (insertError || !created) {
      if (isMissingRelationError(insertError)) {
        logSupabaseError("wanted_requests.create.missing_table", insertError);
        throw new ApiError(
          503,
          "Wanted requests storage is temporarily unavailable.",
        );
      }
      logSupabaseError("wanted_requests.create", insertError);
      throw new ApiError(500, "Could not save your request.");
    }

    const typeTitle = formatPropertyTypeDisplay(cleanPropertyType);
    const saleRentLabel = formatListingTypeDisplay(cleanListingType);
    const placePart = cleanPlace ? ` in ${cleanPlace}` : "";
    const budgetDisplay =
      cleanBudgetText ??
      (cleanBudget !== null ? `ETB ${cleanBudget.toLocaleString("en-US")}` : "");
    const budgetPart = budgetDisplay ? ` (${budgetDisplay})` : "";
    const bedroomPart =
      cleanBedrooms !== null
        ? ` • ${cleanBedrooms} bed`
        : cleanDetailsText
          ? ` • ${cleanDetailsText}`
          : "";
    const formattedDeadlineOption = formatDeadlineOption(cleanDeadlineOption);
    const deadlinePart = cleanDeadlineDate
      ? ` • By ${cleanDeadlineDate}`
      : formattedDeadlineOption
        ? ` • ${formattedDeadlineOption}`
        : "";
    const messageSnippet = cleanMessage ? `: "${cleanMessage.slice(0, 140)}"` : "";

    await notifyActiveAdmins({
      type: "wanted_request",
      priority: "high",
      title: `New wanted request: ${typeTitle} (${saleRentLabel})`,
      message: `${user.full_name} is looking for a ${typeTitle} (${saleRentLabel})${placePart}${budgetPart}${bedroomPart}${deadlinePart}${messageSnippet}`,
      actionHref: "/admin",
    });

    await recordAuditLog({
      actorId: userId,
      action: "wanted_request.created",
      entityType: "wanted_request",
      entityId: created.id,
      details: {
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
      data: created,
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
