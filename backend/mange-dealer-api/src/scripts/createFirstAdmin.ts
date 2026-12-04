import bcrypt from "bcryptjs";
import { isSupabaseConfigured, supabase } from "../config/supabase";

/**
 * First Administrator Bootstrap Script (CLI only — never stores or invents a password).
 *
 * Usage (once Supabase credentials and schema.sql are applied):
 *   ADMIN_EMAIL="owner@example.com" \
 *   ADMIN_PASSWORD="<chosen-strong-password>" \
 *   ADMIN_FULL_NAME="Mengistu" \
 *   npm run create-admin --workspace=backend/mange-dealer-api
 *
 * Behavior:
 * - Refuses to run without an operator-supplied ADMIN_EMAIL and ADMIN_PASSWORD (min 12 chars).
 * - Checks app_users first; if an active admin already exists with a different email,
 *   aborts safely rather than silently creating extra admins.
 * - If ADMIN_EMAIL already exists in app_users, promotes that row to role = 'admin' (and activates it).
 * - Otherwise inserts a new app_users row with role = 'admin' and bcrypt (cost 12) password_hash.
 */
async function main(): Promise<void> {
  if (!isSupabaseConfigured()) {
    console.error(
      "[create-admin] SUPABASE_URL and SUPABASE_SECRET_KEY must be set before creating the first admin.",
    );
    process.exit(1);
  }

  const rawEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "";
  const rawPassword = process.env.ADMIN_PASSWORD ?? "";
  const rawFullName = process.env.ADMIN_FULL_NAME?.trim() || "Mengistu";
  const rawPhone = process.env.ADMIN_PHONE?.trim() || null;

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!rawEmail || !emailRegex.test(rawEmail)) {
    console.error(
      "[create-admin] Provide a valid ADMIN_EMAIL environment variable.",
    );
    process.exit(1);
  }

  if (rawPassword.length < 12 || rawPassword.length > 72) {
    console.error(
      "[create-admin] Provide an operator-chosen ADMIN_PASSWORD between 12 and 72 characters. Never hardcode passwords.",
    );
    process.exit(1);
  }

  // Check if an active admin already exists
  const { data: existingAdmins, error: adminCheckError } = await supabase
    .from("app_users")
    .select("id, email, role, is_active")
    .eq("role", "admin")
    .eq("is_active", true);

  if (adminCheckError) {
    console.error(
      "[create-admin] Failed to query app_users:",
      adminCheckError.message,
    );
    process.exit(1);
  }

  const otherAdmin = (existingAdmins ?? []).find(
    (row) => row.email.toLowerCase() !== rawEmail,
  );
  if (otherAdmin) {
    console.error(
      `[create-admin] An active admin account already exists (${otherAdmin.email}). Aborting to prevent unintended extra admins.`,
    );
    process.exit(1);
  }

  // Check if the target email already exists in app_users
  const { data: existingUser, error: lookupError } = await supabase
    .from("app_users")
    .select("id, email, role, is_active")
    .eq("email", rawEmail)
    .maybeSingle();

  if (lookupError) {
    console.error(
      "[create-admin] Failed to look up target user:",
      lookupError.message,
    );
    process.exit(1);
  }

  if (existingUser) {
    if (existingUser.role === "admin" && existingUser.is_active) {
      console.log(
        `[create-admin] Account ${existingUser.email} is already an active admin.`,
      );
      return;
    }

    const { error: promoteError } = await supabase
      .from("app_users")
      .update({ role: "admin", is_active: true })
      .eq("id", existingUser.id);

    if (promoteError) {
      console.error(
        "[create-admin] Failed to promote existing account:",
        promoteError.message,
      );
      process.exit(1);
    }

    console.log(
      `[create-admin] Promoted existing account ${existingUser.email} to active admin.`,
    );
    return;
  }

  const passwordHash = await bcrypt.hash(rawPassword, 12);

  const { data: created, error: insertError } = await supabase
    .from("app_users")
    .insert({
      full_name: rawFullName,
      email: rawEmail,
      phone: rawPhone,
      password_hash: passwordHash,
      role: "admin",
      is_active: true,
    })
    .select("id, full_name, email, role, is_active")
    .single();

  if (insertError) {
    console.error(
      "[create-admin] Failed to insert admin account:",
      insertError.message,
    );
    process.exit(1);
  }

  console.log(
    `[create-admin] Created first admin account: ${created.email} (id: ${created.id}, role: ${created.role}).`,
  );
}

main().catch((err) => {
  console.error("[create-admin] Unexpected error:", err);
  process.exit(1);
});
