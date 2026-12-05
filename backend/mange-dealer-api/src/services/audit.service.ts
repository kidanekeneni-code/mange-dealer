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
  "actor_user_id",
  "ip_address",
  "user_agent",
  "metadata",
  "details",
  "entity_id",
]);

const unsupportedAuditColumns = new Set<string>();

function normalizeIpForStorage(rawIp: string | undefined): string | null {
  if (!rawIp || typeof rawIp !== "string") return null;
  const first = rawIp.split(",")[0]?.trim() ?? "";
  if (!first) return null;
  const withoutZone = first.split("%")[0]?.trim() ?? "";
  // Strip IPv4 port suffix like 1.2.3.4:5678
  const ipv4PortMatch = withoutZone.match(/^(\d{1,3}(?:\.\d{1,3}){3}):\d+$/);
  const candidate = ipv4PortMatch ? ipv4PortMatch[1] : withoutZone;
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(candidate)) {
    return candidate;
  }
  if (/^[0-9a-fA-F:]+$/.test(candidate) && candidate.includes(":")) {
    return candidate;
  }
  return null;
}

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
 * Populates both `actor_id` and legacy `actor_user_id` (plus `metadata` and legacy `details`)
 * so both old and new readers see consistent records, strips sensitive keys, and
 * degrades gracefully if an environment lacks optional columns.
 */
export async function recordAuditLog(input: RecordAuditLogInput): Promise<void> {
  if (!isSupabaseConfigured()) {
    return;
  }

  const safeDetails = input.details
    ? (sanitizeMetadata(input.details) as Record<string, unknown>)
    : {};

  const ipAddress = normalizeIpForStorage(input.req?.ip);
  const userAgent =
    typeof input.req?.headers["user-agent"] === "string"
      ? input.req.headers["user-agent"].slice(0, 300)
      : null;

  const insertPayload: Record<string, unknown> = {
    actor_id: input.actorId,
    actor_user_id: input.actorId,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    metadata: safeDetails,
    details: safeDetails,
    ip_address: ipAddress,
    user_agent: userAgent,
  };

  for (const col of unsupportedAuditColumns) {
    delete insertPayload[col];
  }

  for (
    let attempt = 0;
    attempt <= OPTIONAL_AUDIT_INSERT_COLUMNS.size + 1;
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
      unsupportedAuditColumns.add(missingCol);
      delete insertPayload[missingCol];
      continue;
    }

    if (
      error.code === "22P02" &&
      /inet/i.test(String(error.message ?? "")) &&
      insertPayload.ip_address !== null
    ) {
      insertPayload.ip_address = null;
      continue;
    }

    logSupabaseError("audit.insert", error);
    return;
  }
}
