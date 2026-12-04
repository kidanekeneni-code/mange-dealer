import { isSupabaseConfigured, supabase } from "../config/supabase";
import {
  extractMissingColumnName,
  extractNotNullColumnName,
  isCheckConstraintError,
  logSupabaseError,
} from "../utils/supabaseErrors";

export type NotificationPriority = "low" | "medium" | "high";

export type CreateNotificationInput = {
  userId: string;
  type: string;
  priority?: NotificationPriority;
  title: string;
  message: string;
  actionHref?: string | null;
};

export type CreateNotificationResult = {
  created: boolean;
  error?: string;
};

const OPTIONAL_NOTIFICATION_COLUMNS = new Set([
  "priority",
  "action_href",
  "is_read",
  "read_at",
  "notification_type",
  "body",
  "category",
  "content",
  "link",
  "url",
]);

function fillLegacyNotNullColumn(
  row: Record<string, unknown>,
  columnName: string,
): boolean {
  const lower = columnName.toLowerCase();

  if (lower === "notification_type" || lower === "category" || lower === "kind") {
    row[columnName] = typeof row.type === "string" && row.type ? row.type : "system";
    return true;
  }

  if (lower === "body" || lower === "content" || lower === "description") {
    row[columnName] = typeof row.message === "string" ? row.message : "";
    return true;
  }

  if (lower === "subject" || lower === "heading") {
    row[columnName] = typeof row.title === "string" ? row.title : "Notification";
    return true;
  }

  if (lower === "link" || lower === "url") {
    row[columnName] =
      typeof row.action_href === "string" && row.action_href
        ? row.action_href
        : "/dashboard";
    return true;
  }

  if (lower === "recipient_id" || lower === "target_user_id") {
    row[columnName] = row.user_id;
    return true;
  }

  if (lower === "status") {
    row[columnName] = "unread";
    return true;
  }

  return false;
}

async function insertNotificationRows(
  rows: Record<string, unknown>[],
  context: string,
): Promise<CreateNotificationResult> {
  let workingRows = rows.map((row) => ({ ...row }));
  let lastErrorMessage: string | undefined;

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const { error } = await supabase.from("notifications").insert(workingRows);
    if (!error) {
      return { created: true };
    }

    lastErrorMessage = error.message || "Could not insert notification.";

    // 1) Missing optional column on an older live Supabase table -> strip & retry
    const missingCol = extractMissingColumnName(error);
    if (
      missingCol &&
      OPTIONAL_NOTIFICATION_COLUMNS.has(missingCol) &&
      workingRows.some((row) =>
        Object.prototype.hasOwnProperty.call(row, missingCol),
      )
    ) {
      console.warn(
        `[supabase:${context}] Live notifications table is missing column "${missingCol}". Retrying without it.`,
      );
      workingRows = workingRows.map((row) => {
        const copy = { ...row };
        delete copy[missingCol];
        return copy;
      });
      continue;
    }

    // 2) Legacy NOT NULL column on an older live Supabase table (23502) -> populate & retry
    const notNullCol = extractNotNullColumnName(error);
    if (notNullCol) {
      let populated = false;
      workingRows = workingRows.map((row) => {
        const copy = { ...row };
        if (fillLegacyNotNullColumn(copy, notNullCol)) {
          populated = true;
        }
        return copy;
      });
      if (populated) {
        console.warn(
          `[supabase:${context}] Live notifications table requires legacy NOT NULL column "${notNullCol}". Retrying with mapped value.`,
        );
        continue;
      }
    }

    // 3) Legacy CHECK constraint violation (23514) on priority or type -> normalize & retry
    if (isCheckConstraintError(error)) {
      const msg = String(error.message ?? "").toLowerCase();
      if (
        msg.includes("priority") &&
        workingRows.some((row) =>
          Object.prototype.hasOwnProperty.call(row, "priority"),
        )
      ) {
        workingRows = workingRows.map((row) => {
          const copy = { ...row };
          delete copy.priority;
          return copy;
        });
        continue;
      }
      if (
        msg.includes("type") &&
        workingRows.some((row) => row.type !== "system")
      ) {
        workingRows = workingRows.map((row) => ({
          ...row,
          type: "system",
          ...(Object.prototype.hasOwnProperty.call(row, "notification_type")
            ? { notification_type: "system" }
            : {}),
        }));
        continue;
      }
    }

    logSupabaseError(context, error);
    return { created: false, error: lastErrorMessage };
  }

  return {
    created: false,
    error: lastErrorMessage ?? "Could not create notification.",
  };
}

export async function createNotification(
  input: CreateNotificationInput,
): Promise<CreateNotificationResult> {
  if (!isSupabaseConfigured()) {
    return { created: false, error: "Supabase is not configured." };
  }

  if (!input.userId || !input.title.trim() || !input.message.trim()) {
    return { created: false, error: "Notification recipient, title, and message are required." };
  }

  return insertNotificationRows(
    [
      {
        user_id: input.userId,
        type: input.type || "system",
        priority: input.priority ?? "medium",
        title: input.title.trim().slice(0, 200),
        message: input.message.trim().slice(0, 2000),
        action_href: input.actionHref ?? null,
        is_read: false,
      },
    ],
    "notifications.create",
  );
}

export async function notifyActiveAdmins(
  input: Omit<CreateNotificationInput, "userId"> & { excludeUserId?: string },
): Promise<void> {
  if (!isSupabaseConfigured()) {
    return;
  }

  const { data: admins, error } = await supabase
    .from("app_users")
    .select("id")
    .eq("role", "admin")
    .eq("is_active", true);

  if (error || !admins || admins.length === 0) {
    if (error) {
      logSupabaseError("notifications.lookup_admins", error);
    }
    return;
  }

  const rows = admins
    .filter((admin) => admin.id !== input.excludeUserId)
    .map((admin) => ({
      user_id: admin.id,
      type: input.type || "system",
      priority: input.priority ?? "medium",
      title: input.title.trim().slice(0, 200),
      message: input.message.trim().slice(0, 2000),
      action_href: input.actionHref ?? null,
      is_read: false,
    }));

  if (rows.length === 0) {
    return;
  }

  await insertNotificationRows(rows, "notifications.notify_admins");
}
