import type { Request } from "express";
import { isSupabaseConfigured, supabase } from "../config/supabase";

const SENSITIVE_KEY_PATTERN =
  /password|secret|token|authorization|cookie|api[-_]?key|private[-_]?key|hash/i;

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
 * Automatically strips any sensitive keys (secrets, tokens, passwords) before writing.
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

  const { error } = await supabase.from("audit_logs").insert({
    actor_id: input.actorId,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    metadata: safeDetails,
    ip_address: ipAddress,
    user_agent: userAgent,
  });

  if (error) {
    console.error("[audit] Failed to record audit log:", error.message);
  }
}
