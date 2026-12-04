export type PostgrestErrorLike = {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
};

/**
 * Logs Supabase/PostgREST errors cleanly on the server without ever exposing
 * raw database internals to API clients.
 */
export function logSupabaseError(
  context: string,
  error: PostgrestErrorLike | null | undefined,
): void {
  if (!error) return;
  console.error(`[supabase:${context}]`, {
    code: error.code ?? null,
    message: error.message ?? null,
    details: error.details ?? null,
    hint: error.hint ?? null,
  });
}

/**
 * Returns true when PostgREST or PostgreSQL reports a missing table/relation.
 */
export function isMissingRelationError(
  error: PostgrestErrorLike | null | undefined,
): boolean {
  if (!error) return false;
  if (error.code === "42P01" || error.code === "PGRST205") {
    return true;
  }
  const msg = String(error.message ?? "");
  return /could not find the table|relation .* does not exist/i.test(msg);
}

/**
 * Returns true when PostgREST or PostgreSQL reports a missing column.
 */
export function isMissingColumnError(
  error: PostgrestErrorLike | null | undefined,
): boolean {
  if (!error) return false;
  if (error.code === "42703" || error.code === "PGRST204") {
    return true;
  }
  const msg = String(error.message ?? "");
  return /could not find the ['"`][^'"`]+['"`] column|column .* does not exist/i.test(
    msg,
  );
}

/**
 * Extracts the missing column identifier from a PostgREST PGRST204 or
 * PostgreSQL 42703 error message, if present.
 */
export function extractMissingColumnName(
  error: PostgrestErrorLike | null | undefined,
): string | null {
  if (!error || !isMissingColumnError(error)) {
    return null;
  }

  const msg = String(error.message ?? "");

  // PostgREST schema cache format:
  // "Could not find the 'preferred_contact_method' column of 'client_requests' in the schema cache"
  const pgrstMatch = msg.match(
    /Could not find the ['"]([a-zA-Z0-9_]+)['"] column/i,
  );
  if (pgrstMatch?.[1]) {
    return pgrstMatch[1];
  }

  // PostgreSQL format:
  // column "preferred_contact_method" of relation "client_requests" does not exist
  // OR column client_requests.preferred_contact_method does not exist
  const pgQuoted = msg.match(/column\s+"([a-zA-Z0-9_]+)"/i);
  if (pgQuoted?.[1]) {
    return pgQuoted[1];
  }

  const pgQualified = msg.match(
    /column\s+[a-zA-Z0-9_]+\.([a-zA-Z0-9_]+)\s+does not exist/i,
  );
  if (pgQualified?.[1]) {
    return pgQualified[1];
  }

  return null;
}

/**
 * Extracts the column name from a PostgreSQL 23502 NOT NULL violation error,
 * e.g. `null value in column "notification_type" of relation "notifications" violates not-null constraint`.
 */
export function extractNotNullColumnName(
  error: PostgrestErrorLike | null | undefined,
): string | null {
  if (!error) return null;
  const msg = String(error.message ?? "");
  if (error.code !== "23502" && !/violates not-null constraint/i.test(msg)) {
    return null;
  }
  const match = msg.match(/null value in column\s+"([a-zA-Z0-9_]+)"/i);
  return match?.[1] ?? null;
}

/**
 * Returns true when PostgreSQL reports a CHECK constraint violation (23514).
 */
export function isCheckConstraintError(
  error: PostgrestErrorLike | null | undefined,
): boolean {
  if (!error) return false;
  if (error.code === "23514") return true;
  const msg = String(error.message ?? "");
  return /violates check constraint/i.test(msg);
}

