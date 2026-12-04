import { isSupabaseConfigured, supabase } from "../config/supabase";
import {
  extractMissingColumnName,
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

const OPTIONAL_NOTIFICATION_COLUMNS = new Set(["priority", "action_href"]);

async function insertNotificationRows(
  rows: Record<string, unknown>[],
  context: string,
): Promise<void> {
  let workingRows = rows.map((row) => ({ ...row }));

  for (let attempt = 0; attempt <= OPTIONAL_NOTIFICATION_COLUMNS.size; attempt += 1) {
    const { error } = await supabase.from("notifications").insert(workingRows);
    if (!error) {
      return;
    }

    const missingCol = extractMissingColumnName(error);
    if (missingCol && OPTIONAL_NOTIFICATION_COLUMNS.has(missingCol)) {
      workingRows = workingRows.map((row) => {
        const copy = { ...row };
        delete copy[missingCol];
        return copy;
      });
      continue;
    }

    logSupabaseError(context, error);
    return;
  }
}

export async function createNotification(
  input: CreateNotificationInput,
): Promise<void> {
  if (!isSupabaseConfigured()) {
    return;
  }

  await insertNotificationRows(
    [
      {
        user_id: input.userId,
        type: input.type,
        priority: input.priority ?? "medium",
        title: input.title,
        message: input.message,
        action_href: input.actionHref ?? null,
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
      type: input.type,
      priority: input.priority ?? "medium",
      title: input.title,
      message: input.message,
      action_href: input.actionHref ?? null,
    }));

  if (rows.length === 0) {
    return;
  }

  await insertNotificationRows(rows, "notifications.notify_admins");
}

