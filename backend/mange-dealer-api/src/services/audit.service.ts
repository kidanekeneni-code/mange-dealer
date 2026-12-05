import type { Request } from "express";
import { isSupabaseConfigured, supabase } from "../config/supabase";
import {
  extractMissingColumnName,
  isMissingRelationError,
  logSupabaseError,
} from "../utils/supabaseErrors";

const SENSITIVE_KEY_PATTERN =
  /password|secret|token|authorization|cookie|api[-_]?key|private[-_]?key|hash/i;

const OPTIONAL_AUDIT_INSERT_COLUMNS = new Set([
  "actor_id",
  "ip_address",
  "user_agent",
  "metadata",
  "entity_id",
]);

function sanitizeMetadata(value: unknown, depth = 0): unknown {
  if (depth > 4) {
    return "[truncated]";
  }

  if (value === null || value === undefined) {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeMetadata(item, depth + 1));
  }

  if (typeof value === "object") {
    const cleaned: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(
      value as Record<string, unknown>,
    )) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        continue;
      }
      cleaned[key] = sanitizeMetadata(entry, depth + 1);
    }
    return cleaned;
  }

  return value;
}

export type RecordAuditLogInput = {
  actorId: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, unknown>;
  req?: Request;
};

/**
 * Persists an administrative audit event into audit_logs.
 * Automatically strips any sensitive keys (secrets, tokens, passwords) before writing
 * and degrades gracefully if an older live table lacks optional columns.
 */
export async function recordAuditLog(input: RecordAuditLogInput): Promise<void> {
  if (!isSupabaseConfigured()) {
    return;
  }

  const safeDetails = input.details
    ? (sanitizeMetadata(input.details) as Record<string, unknown>)
    : {};

  const ipAddress = input.req?.ip || null;
  const userAgent =
    typeof input.req?.headers["user-agent"] === "string"
      ? input.req.headers["user-agent"].slice(0, 300)
      : null;

  const insertPayload: Record<string, unknown> = {
    actor_id: input.actorId,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    metadata: safeDetails,
    ip_address: ipAddress,
    user_agent: userAgent,
  };

  for (
    let attempt = 0;
    attempt <= OPTIONAL_AUDIT_INSERT_COLUMNS.size;
    attempt += 1
  ) {
    const { error } = await supabase.from("audit_logs").insert(insertPayload);

    if (!error) {
      return;
    }

    if (isMissingRelationError(error)) {
      logSupabaseError("audit.insert.missing_table", error);
      return;
    }

    const missingCol = extractMissingColumnName(error);
    if (
      missingCol &&
      OPTIONAL_AUDIT_INSERT_COLUMNS.has(missingCol) &&
      Object.prototype.hasOwnProperty.call(insertPayload, missingCol)
    ) {
      console.warn(
        `[supabase:audit.insert] Live audit_logs table is missing column "${missingCol}". Retrying without it — run database/migrate_live_supabase.sql to sync schema.`,
      );
      delete insertPayload[missingCol];
      continue;
    }

    logSupabaseError("audit.insert", error);
    return;
  }
}
