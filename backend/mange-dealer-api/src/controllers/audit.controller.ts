import { Request, Response } from "express";
import { supabase } from "../config/supabase";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { isValidUuid, parsePagination } from "../utils/validation";

/**
 * GET /api/admin/audit-logs
 * Admin only: paginated audit log viewer filterable by action, entityType/entity, entityId, actorId.
 */
export const getAuditLogs = asyncHandler(
  async (req: Request, res: Response) => {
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

    let query = supabase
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

    if (action) {
      query = query.eq("action", action);
    }

    if (entityTypeRaw) {
      query = query.eq("entity_type", entityTypeRaw);
    }

    if (entityId) {
      query = query.eq("entity_id", entityId);
    }

    if (actorId) {
      query = query.eq("actor_id", actorId);
    }

    const { data, error, count } = await query;

    if (error) {
      throw new ApiError(500, "Could not retrieve audit logs.");
    }

    const total = count ?? 0;

    res.status(200).json({
      success: true,
      message: "Audit logs retrieved successfully.",
      data: data ?? [],
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  },
);
