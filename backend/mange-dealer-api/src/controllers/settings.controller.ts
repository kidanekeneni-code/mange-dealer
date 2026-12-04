import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { recordAuditLog } from "../services/audit.service";
import {
  isMissingColumnError,
  logSupabaseError,
} from "../utils/supabaseErrors";

const CONTACT_FIELD_KEYS = [
  "phone",
  "whatsapp",
  "email",
  "telegram",
  "facebook",
  "instagram",
  "tiktok",
  "youtube",
  "office_location",
  "working_hours",
  "short_note",
] as const;

type ContactFieldKey = (typeof CONTACT_FIELD_KEYS)[number];

const DEFAULT_PUBLISHED_FIELDS: ContactFieldKey[] = [
  "phone",
  "whatsapp",
  "email",
  "office_location",
  "working_hours",
];

const FIELD_ALIAS_MAP: Record<string, ContactFieldKey> = {
  phone: "phone",
  whatsapp: "whatsapp",
  email: "email",
  telegram: "telegram",
  facebook: "facebook",
  instagram: "instagram",
  tiktok: "tiktok",
  youtube: "youtube",
  office_location: "office_location",
  officeLocation: "office_location",
  office_address: "office_location",
  officeAddress: "office_location",
  working_hours: "working_hours",
  workingHours: "working_hours",
  hours: "working_hours",
  short_note: "short_note",
  shortNote: "short_note",
};

const URL_SOCIAL_FIELDS = new Set<ContactFieldKey>([
  "facebook",
  "instagram",
  "tiktok",
  "youtube",
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DANGEROUS_SCHEME_REGEX = /^\s*(javascript|data|vbscript):/i;

function normalizeContactFieldName(raw: unknown): ContactFieldKey | null {
  if (typeof raw !== "string") return null;
  return FIELD_ALIAS_MAP[raw.trim()] ?? null;
}

function validateContactFieldValue(
  field: ContactFieldKey,
  value: unknown,
): string | null {
  if (value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new ApiError(400, `Field ${field} must be a string or null.`);
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const maxLen =
    field === "short_note" ? 500 : field === "office_location" ? 300 : 200;
  if (trimmed.length > maxLen) {
    throw new ApiError(
      400,
      `Field ${field} must be at most ${maxLen} characters.`,
    );
  }

  if (DANGEROUS_SCHEME_REGEX.test(trimmed)) {
    throw new ApiError(400, `Field ${field} contains a disallowed URL scheme.`);
  }

  if (field === "email" && !EMAIL_REGEX.test(trimmed)) {
    throw new ApiError(400, "Please provide a valid contact email address.");
  }

  if (URL_SOCIAL_FIELDS.has(field) && /^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        throw new ApiError(400, `Field ${field} must use http or https.`);
      }
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError(400, `Field ${field} must be a valid URL.`);
    }
  }

  return trimmed;
}

/**
 * GET /api/settings/contact
 * Public endpoint: returns ONLY fields that the admin has explicitly published.
 */
export const getPublicContactSettings = asyncHandler(
  async (_req: Request, res: Response) => {
    let { data: row, error } = await supabase
      .from("contact_settings")
      .select(
        "phone, whatsapp, email, telegram, facebook, instagram, tiktok, youtube, office_location, working_hours, short_note, published_fields, updated_at",
      )
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error && isMissingColumnError(error)) {
      logSupabaseError("contact_settings.public.schema_fallback", error);
      const fallbackRes = await supabase
        .from("contact_settings")
        .select("*")
        .limit(1)
        .maybeSingle();
      row = fallbackRes.data as typeof row;
      error = fallbackRes.error;
    }

    if (error) {
      logSupabaseError("contact_settings.public", error);
      throw new ApiError(500, "Could not retrieve contact settings.");
    }

    if (!row) {
      res.status(200).json({
        success: true,
        message: "Contact settings retrieved successfully.",
        data: {},
      });
      return;
    }

    const publishedSet = new Set<ContactFieldKey>(
      Array.isArray(row.published_fields)
        ? (row.published_fields
            .map((entry: unknown) => normalizeContactFieldName(entry))
            .filter(Boolean) as ContactFieldKey[])
        : DEFAULT_PUBLISHED_FIELDS,
    );

    const publicPayload: Record<string, string | null> = {};

    for (const key of CONTACT_FIELD_KEYS) {
      if (publishedSet.has(key)) {
        const value = row[key];
        if (typeof value === "string" && value.trim()) {
          publicPayload[key] = value.trim();
        }
      }
    }

    res.status(200).json({
      success: true,
      message: "Contact settings retrieved successfully.",
      data: publicPayload,
    });
  },
);

/**
 * PATCH /api/settings/contact
 * Admin only: updates single-row contact settings and which fields are published publicly.
 */
export const updateContactSettings = asyncHandler(
  async (req: Request, res: Response) => {
    const adminId = res.locals.auth?.userId;
    if (!adminId) {
      throw new ApiError(401, "Authentication required.");
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      throw new ApiError(400, "Request body must be a JSON object.");
    }

    const body = req.body as Record<string, unknown>;
    const updates: Record<string, unknown> = {};
    const updatedFields: string[] = [];

    for (const [rawKey, rawValue] of Object.entries(body)) {
      if (rawKey === "published_fields" || rawKey === "publishedFields") {
        if (!Array.isArray(rawValue)) {
          throw new ApiError(
            400,
            "publishedFields must be an array of contact field names.",
          );
        }

        const normalized: ContactFieldKey[] = [];
        for (const item of rawValue) {
          const mapped = normalizeContactFieldName(item);
          if (!mapped) {
            throw new ApiError(
              400,
              `Unsupported field name in publishedFields: ${String(item)}.`,
            );
          }
          if (!normalized.includes(mapped)) {
            normalized.push(mapped);
          }
        }

        updates.published_fields = normalized;
        updatedFields.push("published_fields");
        continue;
      }

      const canonicalKey = normalizeContactFieldName(rawKey);
      if (!canonicalKey) {
        throw new ApiError(400, `Unknown contact settings field: ${rawKey}.`);
      }

      updates[canonicalKey] = validateContactFieldValue(canonicalKey, rawValue);
      if (!updatedFields.includes(canonicalKey)) {
        updatedFields.push(canonicalKey);
      }
    }

    if (updatedFields.length === 0) {
      throw new ApiError(400, "Provide at least one contact field to update.");
    }

    updates.updated_by = adminId;
    updates.updated_at = new Date().toISOString();

    const { data: existing, error: findError } = await supabase
      .from("contact_settings")
      .select("id")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (findError) {
      throw new ApiError(500, "Could not check existing contact settings.");
    }

    let savedRecord;
    if (existing) {
      const { data, error } = await supabase
        .from("contact_settings")
        .update(updates)
        .eq("id", existing.id)
        .select(
          "id, phone, whatsapp, email, telegram, facebook, instagram, tiktok, youtube, office_location, working_hours, short_note, published_fields, updated_by, created_at, updated_at",
        )
        .single();

      if (error || !data) {
        throw new ApiError(500, "Could not update contact settings.");
      }
      savedRecord = data;
    } else {
      const insertPayload = {
        published_fields: DEFAULT_PUBLISHED_FIELDS,
        ...updates,
      };

      const { data, error } = await supabase
        .from("contact_settings")
        .insert(insertPayload)
        .select(
          "id, phone, whatsapp, email, telegram, facebook, instagram, tiktok, youtube, office_location, working_hours, short_note, published_fields, updated_by, created_at, updated_at",
        )
        .single();

      if (error || !data) {
        throw new ApiError(500, "Could not create contact settings.");
      }
      savedRecord = data;
    }

    await recordAuditLog({
      actorId: adminId,
      action: "contact_settings.updated",
      entityType: "contact_settings",
      entityId: savedRecord.id,
      details: {
        updatedFields,
        publishedFields: savedRecord.published_fields,
      },
      req,
    });

    res.status(200).json({
      success: true,
      message: "Contact settings updated successfully.",
      data: savedRecord,
    });
  },
);
