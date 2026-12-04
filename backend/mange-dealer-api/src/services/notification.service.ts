import { isSupabaseConfigured, supabase } from "../config/supabase";

export type NotificationPriority = "low" | "medium" | "high";

export type CreateNotificationInput = {
  userId: string;
  type: string;
  priority?: NotificationPriority;
  title: string;
  message: string;
  actionHref?: string | null;
};

export async function createNotification(
  input: CreateNotificationInput,
): Promise<void> {
  if (!isSupabaseConfigured()) {
    return;
  }

  const { error } = await supabase.from("notifications").insert({
    user_id: input.userId,
    type: input.type,
    priority: input.priority ?? "medium",
    title: input.title,
    message: input.message,
    action_href: input.actionHref ?? null,
  });

  if (error) {
    console.error("[notifications] Failed to create notification:", error.message);
  }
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
      console.error("[notifications] Failed to look up admins:", error.message);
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

  const { error: insertError } = await supabase
    .from("notifications")
    .insert(rows);

  if (insertError) {
    console.error(
      "[notifications] Failed to notify admins:",
      insertError.message,
    );
  }
}
