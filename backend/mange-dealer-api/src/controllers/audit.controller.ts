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
  if (error.code === "PGRST200") return true;
  const msg = String(error.message ?? "");
  return /could not find a relationship/i.test(msg);
}

/**
 * GET /api/admin/audit-logs
 * Admin only: paginated audit log viewer filterable by action, entityType/entity, entityId, actorId.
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

    const buildPrimaryQuery = () => {
      let q = supabase
        .from("audit_logs")
        .select(
          `
            id,
            actor_id,
            action,
            entity_type,
            entity_id,
            metadata,
            ip_address,
            user_agent,
            created_at,
            app_users (
              id,
              full_name,
              email,
              role
            )
          `,
          { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range(from, to);

      if (action) q = q.eq("action", action);
      if (entityTypeRaw) q = q.eq("entity_type", entityTypeRaw);
      if (entityId) q = q.eq("entity_id", entityId);
      if (actorId) q = q.eq("actor_id", actorId);
      return q;
    };

    const primaryRes = await buildPrimaryQuery();
    let rows: Record<string, unknown>[] =
      (primaryRes.data as Record<string, unknown>[] | null) ?? [];
    let count = primaryRes.count ?? 0;
    let queryError = primaryRes.error;

    if (
      queryError &&
      (isMissingRelationshipError(queryError) ||
        isMissingColumnError(queryError))
    ) {
      logSupabaseError("audit_logs.list.schema_fallback", queryError);

      let fallbackQuery = supabase
        .from("audit_logs")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);

      if (action) fallbackQuery = fallbackQuery.eq("action", action);
      if (entityTypeRaw)
        fallbackQuery = fallbackQuery.eq("entity_type", entityTypeRaw);
      if (entityId) fallbackQuery = fallbackQuery.eq("entity_id", entityId);
      if (actorId) fallbackQuery = fallbackQuery.eq("actor_id", actorId);

      const fallbackRes = await fallbackQuery;

      // If live table is missing actor_id and caller passed actorId
      if (fallbackRes.error && isMissingColumnError(fallbackRes.error) && actorId) {
        queryError = null;
        count = 0;
        rows = [];
      } else if (fallbackRes.error) {
        queryError = fallbackRes.error;
      } else {
        queryError = null;
        count = fallbackRes.count ?? 0;
        const rawRows =
          (fallbackRes.data as Record<string, unknown>[] | null) ?? [];

        const actorIds = Array.from(
          new Set(
            rawRows
              .map((row) =>
                typeof row.actor_id === "string" && isValidUuid(row.actor_id)
                  ? row.actor_id
                  : null,
              )
              .filter((val): val is string => Boolean(val)),
          ),
        );

        const userMap = new Map<
          string,
          { id: string; full_name: string; email: string; role: string }
        >();

        if (actorIds.length > 0) {
          const { data: users } = await supabase
            .from("app_users")
            .select("id, full_name, email, role")
            .in("id", actorIds);
          for (const u of users ?? []) {
            userMap.set(String(u.id), {
              id: String(u.id),
              full_name: String(u.full_name ?? ""),
              email: String(u.email ?? ""),
              role: String(u.role ?? "client"),
            });
          }
        }

        rows = rawRows.map((row) => {
          const aid =
            typeof row.actor_id === "string" ? row.actor_id : null;
          return {
            id: row.id,
            actor_id: aid,
            action: row.action ?? "",
            entity_type: row.entity_type ?? "",
            entity_id: row.entity_id ?? null,
            metadata:
              row.metadata && typeof row.metadata === "object"
                ? row.metadata
                : {},
            ip_address:
              typeof row.ip_address === "string" ? row.ip_address : null,
            user_agent:
              typeof row.user_agent === "string" ? row.user_agent : null,
            created_at: row.created_at ?? new Date().toISOString(),
            app_users: aid ? userMap.get(aid) ?? null : null,
          };
        });
      }
    }

    if (queryError) {
      logSupabaseError("audit_logs.list", queryError);
      if (isMissingRelationError(queryError)) {
        throw new ApiError(503, "Audit log storage is not ready yet.");
      }
      throw new ApiError(500, "Could not retrieve audit logs.");
    }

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
