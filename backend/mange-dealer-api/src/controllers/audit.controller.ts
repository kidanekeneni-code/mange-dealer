import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { isValidUuid, parsePagination } from "../utils/validation";
import {
  isMissingColumnError,
  isMissingRelationError,
  logSupabaseError,
} from "../utils/supabaseErrors";

function isMissingRelationshipError(
  error: { code?: string | null; message?: string | null } | null | undefined,
): boolean {
  if (!error) return false;
  if (error.code === "PGRST200" || error.code === "PGRST201") return true;
  const msg = String(error.message ?? "");
  return /could not find a relationship|more than one relationship/i.test(msg);
}

/**
 * GET /api/admin/audit-logs
 * Admin only: paginated audit log viewer filterable by action, entityType/entity, entityId, actorId.
 *
 * Note: Fetches audit_logs rows directly (without PostgREST relationship embedding)
 * and resolves actor profiles via a separate batched query on app_users. This prevents
 * PGRST201 ambiguous-relationship errors when live tables carry both `actor_id` and
 * legacy `actor_user_id` foreign keys, and cleanly handles mixed schemas (`bigint` vs
 * `uuid` id, `metadata` vs `details` jsonb).
 */
export const getAuditLogs = asyncHandler(
  async (req: Request, res: Response) => {
    res.setHeader(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, proxy-revalidate",
    );
    res.setHeader("Pragma", "no-cache");

    const { page, limit, from, to } = parsePagination(
      req.query as Record<string, unknown>,
      25,
      100,
    );

    const action =
      typeof req.query.action === "string" ? req.query.action.trim() : "";
    const entityTypeRaw =
      typeof req.query.entityType === "string"
        ? req.query.entityType.trim()
        : typeof req.query.entity === "string"
          ? req.query.entity.trim()
          : "";
    const entityId =
      typeof req.query.entityId === "string" ? req.query.entityId.trim() : "";
    const actorId =
      typeof req.query.actorId === "string" ? req.query.actorId.trim() : "";

    if (entityId && !isValidUuid(entityId)) {
      throw new ApiError(400, "entityId filter must be a valid UUID.");
    }

    if (actorId && !isValidUuid(actorId)) {
      throw new ApiError(400, "actorId filter must be a valid UUID.");
    }

    const buildQuery = (actorColumn: "actor_id" | "actor_user_id" | null) => {
      let q = supabase
        .from("audit_logs")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);

      if (action) q = q.eq("action", action);
      if (entityTypeRaw) q = q.eq("entity_type", entityTypeRaw);
      if (entityId) q = q.eq("entity_id", entityId);
      if (actorColumn && actorId) q = q.eq(actorColumn, actorId);
      return q;
    };

    let result = await buildQuery(actorId ? "actor_id" : null);
    let rawRows: Record<string, unknown>[] =
      (result.data as Record<string, unknown>[] | null) ?? [];
    let count = result.count ?? 0;
    let queryError = result.error;

    // Defensive fallback if actor_id column does not exist yet on an unmigrated DB
    if (
      queryError &&
      actorId &&
      (isMissingColumnError(queryError) ||
        isMissingRelationshipError(queryError))
    ) {
      logSupabaseError("audit_logs.list.actor_fallback", queryError);
      const legacyActorRes = await buildQuery("actor_user_id");

      if (!legacyActorRes.error) {
        result = legacyActorRes;
        rawRows =
          (legacyActorRes.data as Record<string, unknown>[] | null) ?? [];
        count = legacyActorRes.count ?? 0;
        queryError = null;
      } else if (isMissingColumnError(legacyActorRes.error)) {
        rawRows = [];
        count = 0;
        queryError = null;
      } else {
        queryError = legacyActorRes.error;
      }
    }

    if (queryError) {
      logSupabaseError("audit_logs.list", queryError);
      if (isMissingRelationError(queryError)) {
        throw new ApiError(503, "Audit log storage is not ready yet.");
      }
      throw new ApiError(500, "Could not retrieve audit logs.");
    }

    const resolveEffectiveActorId = (
      row: Record<string, unknown>,
    ): string | null => {
      if (typeof row.actor_id === "string" && isValidUuid(row.actor_id)) {
        return row.actor_id;
      }
      if (
        typeof row.actor_user_id === "string" &&
        isValidUuid(row.actor_user_id)
      ) {
        return row.actor_user_id;
      }
      return null;
    };

    const actorIds = Array.from(
      new Set(
        rawRows
          .map((row) => resolveEffectiveActorId(row))
          .filter((val): val is string => Boolean(val)),
      ),
    );

    const userMap = new Map<
      string,
      { id: string; full_name: string; email: string; role: string }
    >();

    if (actorIds.length > 0) {
      const { data: users, error: usersError } = await supabase
        .from("app_users")
        .select("id, full_name, email, role")
        .in("id", actorIds);

      if (usersError) {
        logSupabaseError("audit_logs.list.actors", usersError);
      } else {
        for (const u of users ?? []) {
          userMap.set(String(u.id), {
            id: String(u.id),
            full_name: String(u.full_name ?? ""),
            email: String(u.email ?? ""),
            role: String(u.role ?? "client"),
          });
        }
      }
    }

    const rows = rawRows.map((row) => {
      const aid = resolveEffectiveActorId(row);
      const rawDetails =
        row.details &&
        typeof row.details === "object" &&
        !Array.isArray(row.details)
          ? (row.details as Record<string, unknown>)
          : {};
      const rawMetadata =
        row.metadata &&
        typeof row.metadata === "object" &&
        !Array.isArray(row.metadata)
          ? (row.metadata as Record<string, unknown>)
          : {};
      const mergedMetadata = { ...rawDetails, ...rawMetadata };

      return {
        id:
          row.id !== null && row.id !== undefined ? String(row.id) : "",
        actor_id: aid,
        action: typeof row.action === "string" ? row.action : "",
        entity_type:
          typeof row.entity_type === "string" ? row.entity_type : "",
        entity_id:
          row.entity_id !== null && row.entity_id !== undefined
            ? String(row.entity_id)
            : null,
        metadata: mergedMetadata,
        ip_address:
          typeof row.ip_address === "string" ? row.ip_address : null,
        user_agent:
          typeof row.user_agent === "string" ? row.user_agent : null,
        created_at:
          typeof row.created_at === "string"
            ? row.created_at
            : new Date().toISOString(),
        app_users: aid ? (userMap.get(aid) ?? null) : null,
      };
    });

    res.status(200).json({
      success: true,
      message: "Audit logs retrieved successfully.",
      data: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  },
);
