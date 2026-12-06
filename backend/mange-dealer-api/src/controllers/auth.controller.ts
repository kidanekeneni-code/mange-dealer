import crypto from "crypto";
import { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import jwt, { SignOptions } from "jsonwebtoken";
import { supabase } from "../config/supabase";
import { env } from "../config/env";
import {
  clearSessionCookie,
  getSessionCookieToken,
  setSessionCookie,
  verifyCookieCsrfOrigin,
} from "../utils/authCookie";
import {
  isMissingColumnError,
  isMissingRelationError,
  logSupabaseError,
} from "../utils/supabaseErrors";
import { normalizeSupportedLanguage } from "../utils/wantedMatching";
import { notifyActiveAdmins } from "../services/notification.service";
import { recordAuditLog } from "../services/audit.service";
import { sendPasswordResetEmail } from "../services/email.service";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_TOKEN_HEX_REGEX = /^[a-f0-9]{64}$/i;
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000; // 1 hour

function hashResetToken(rawToken: string): string {
  return crypto
    .createHash("sha256")
    .update(rawToken.trim().toLowerCase())
    .digest("hex");
}

// CLIENT REGISTRATION
export const register: RequestHandler = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, language } = req.body ?? {};

    // Validate required fields
    if (!fullName || !email || !password) {
      res.status(400).json({
        success: false,
        message: "Full name, email, and password are required.",
      });
      return;
    }

    // Validate input types
    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid input format.",
      });
      return;
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2 || cleanName.length > 150) {
      res.status(400).json({
        success: false,
        message: "Full name must contain between 2 and 150 characters.",
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    if (password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
      return;
    }

    if (password.length > 72) {
      res.status(400).json({
        success: false,
        message: "Password cannot exceed 72 characters.",
      });
      return;
    }

    let cleanPhone: string | null = null;
    if (phone !== undefined && phone !== null && phone !== "") {
      if (typeof phone !== "string" || phone.trim().length > 40) {
        res.status(400).json({
          success: false,
          message: "Phone number must be 40 characters or fewer.",
        });
        return;
      }
      cleanPhone = phone.trim() || null;
    }

    const preferredLanguage = normalizeSupportedLanguage(language);

    // Hash the password before saving it
    const passwordHash = await bcrypt.hash(password, 12);

    // Always create a client account (gracefully omit preferred_language if live DB has not run migration yet)
    let { data, error } = await supabase
      .from("app_users")
      .insert({
        full_name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password_hash: passwordHash,
        role: "client",
        preferred_language: preferredLanguage,
      })
      .select("id, full_name, email, phone, role, preferred_language, created_at")
      .single();

    if (error && isMissingColumnError(error)) {
      const retry = await supabase
        .from("app_users")
        .insert({
          full_name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          password_hash: passwordHash,
          role: "client",
        })
        .select("id, full_name, email, phone, role, created_at")
        .single();
      data = retry.data
        ? { ...retry.data, preferred_language: preferredLanguage }
        : null;
      error = retry.error;
    }

    if (error || !data) {
      if (error?.code === "23505") {
        res.status(409).json({
          success: false,
          message: "An account with this email already exists.",
        });
        return;
      }

      console.error("Registration database error:", error);
      res.status(500).json({
        success: false,
        message: "Unable to create your account.",
      });
      return;
    }

    // Generate JWT (pinned to HS256) and set HttpOnly cookie
    const token = jwt.sign({ role: data.role }, env.jwtSecret, {
      algorithm: "HS256",
      subject: data.id,
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    });

    setSessionCookie(res, token, req);

    try {
      await notifyActiveAdmins({
        excludeUserId: data.id,
        type: "new_member",
        priority: "medium",
        title: `New member joined: ${cleanName}, ${cleanEmail}`,
        message: `${cleanName} (${cleanEmail}) registered a new client account.`,
        actionHref: `/admin/clients/${encodeURIComponent(data.id)}`,
      });
    } catch (notifyErr) {
      console.error("New member admin notification error:", notifyErr);
    }

    try {
      await recordAuditLog({
        actorId: data.id,
        action: "user.registered",
        entityType: "app_user",
        entityId: data.id,
        details: {
          email: cleanEmail,
          role: data.role,
        },
        req,
      });
    } catch (auditErr) {
      console.error("Registration audit log error:", auditErr);
    }

    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      user: data,
    });
  } catch (error) {
    next(error);
  }
};

// CLIENT LOGIN
export const login: RequestHandler = async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    // Find the account (with preferred_language fallback if column not yet migrated)
    let { data: user, error } = await supabase
      .from("app_users")
      .select(
        "id, full_name, email, phone, password_hash, role, preferred_language, is_active, created_at",
      )
      .eq("email", cleanEmail)
      .maybeSingle();

    if (error && isMissingColumnError(error)) {
      const retry = await supabase
        .from("app_users")
        .select(
          "id, full_name, email, phone, password_hash, role, is_active, created_at",
        )
        .eq("email", cleanEmail)
        .maybeSingle();
      user = retry.data
        ? { ...retry.data, preferred_language: "English" }
        : null;
      error = retry.error;
    }

    if (error) {
      console.error("Login database error:", error);
      res.status(500).json({
        success: false,
        message: "Unable to process login.",
      });
      return;
    }

    // Use a generic message to avoid revealing whether an email exists
    if (!user || !user.is_active) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    // Compare entered password with stored password hash
    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
      return;
    }

    // Generate JWT (pinned to HS256) and set HttpOnly cookie
    const token = jwt.sign({ role: user.role }, env.jwtSecret, {
      algorithm: "HS256",
      subject: user.id,
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    });

    setSessionCookie(res, token, req);

    // Never send password_hash or raw JWT token to the frontend
    const safeUser = {
      id: user.id,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      preferred_language: normalizeSupportedLanguage(user.preferred_language),
      created_at: user.created_at,
    };

    res.status(200).json({
      success: true,
      message: "Login successful.",
      user: safeUser,
    });
  } catch (error) {
    next(error);
  }
};

// GET CURRENT LOGGED-IN USER
export const getCurrentUser: RequestHandler = async (_req, res, next) => {
  try {
    const userId = res.locals.auth?.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    let { data: user, error } = await supabase
      .from("app_users")
      .select(
        "id, full_name, email, phone, role, preferred_language, created_at",
      )
      .eq("id", userId)
      .maybeSingle();

    if (error && isMissingColumnError(error)) {
      const retry = await supabase
        .from("app_users")
        .select("id, full_name, email, phone, role, created_at")
        .eq("id", userId)
        .maybeSingle();
      user = retry.data
        ? { ...retry.data, preferred_language: "English" }
        : null;
      error = retry.error;
    }

    if (error) {
      console.error("Get current user error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to retrieve your account.",
      });
      return;
    }

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User account not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        ...user,
        preferred_language: normalizeSupportedLanguage(user.preferred_language),
      },
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE PREFERRED LANGUAGE FOR SIGNED-IN USER
export const updatePreferredLanguage: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const userId = res.locals.auth?.userId;
    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const { language } = req.body ?? {};
    const valid =
      language === "English" ||
      language === "Afaan Oromo" ||
      language === "አማርኛ";

    if (!valid) {
      res.status(400).json({
        success: false,
        message: "Language must be English, Afaan Oromo, or አማርኛ.",
      });
      return;
    }

    const { error } = await supabase
      .from("app_users")
      .update({ preferred_language: language })
      .eq("id", userId);

    if (error) {
      if (isMissingColumnError(error)) {
        res.status(200).json({
          success: true,
          message: "Language preference noted.",
          language,
          persisted: false,
        });
        return;
      }

      console.error("Update language error:", error);
      res.status(500).json({
        success: false,
        message: "Unable to update language preference.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Language preference saved.",
      language,
      persisted: true,
    });
  } catch (error) {
    next(error);
  }
};

// LOG OUT (clears HttpOnly session cookie)
export const logout: RequestHandler = (req, res) => {
  if (getSessionCookieToken(req) && !verifyCookieCsrfOrigin(req)) {
    res.status(403).json({
      success: false,
      message: "Cross-origin logout request rejected.",
    });
    return;
  }

  clearSessionCookie(res, req);
  res.status(200).json({
    success: true,
    message: "Signed out successfully.",
  });
};

// FORGOT PASSWORD (generates 1-hour one-time SHA-256 hashed reset token & emails link via Resend)
export const forgotPassword: RequestHandler = async (req, res, next) => {
  try {
    const { email, language } = req.body ?? {};

    if (typeof email !== "string") {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || cleanEmail.length > 254 || !EMAIL_REGEX.test(cleanEmail)) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
      return;
    }

    // If Resend is not configured on this server, never crash, never call Resend,
    // never pretend a live email was sent, and never reveal whether the email exists.
    if (!env.resendApiKey) {
      console.warn(
        "[auth] Password reset requested while RESEND_API_KEY is not configured.",
      );
      res.status(200).json({
        success: true,
        emailConfigured: false,
        message:
          "Password reset email delivery is not configured yet on this server.",
      });
      return;
    }

    // Generic response used for all outcomes (prevents account enumeration)
    const genericResponse = {
      success: true,
      emailConfigured: true,
      message: "If that email has an account, a reset link was sent.",
    };

    // Works for both client and admin active accounts
    let { data: user, error: userError } = await supabase
      .from("app_users")
      .select("id, full_name, email, role, preferred_language, is_active")
      .eq("email", cleanEmail)
      .maybeSingle();

    if (userError && isMissingColumnError(userError)) {
      const retry = await supabase
        .from("app_users")
        .select("id, full_name, email, role, is_active")
        .eq("email", cleanEmail)
        .maybeSingle();
      user = retry.data
        ? { ...retry.data, preferred_language: "English" }
        : null;
      userError = retry.error;
    }

    if (userError) {
      logSupabaseError("auth.forgot_password.lookup", userError);
      res.status(200).json(genericResponse);
      return;
    }

    if (!user || !user.is_active) {
      res.status(200).json(genericResponse);
      return;
    }

    const nowIso = new Date().toISOString();
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS).toISOString();
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashResetToken(rawToken);

    // Invalidate any previous unused tokens for this user
    const { error: invalidateError } = await supabase
      .from("password_reset_tokens")
      .update({ used_at: nowIso })
      .eq("user_id", user.id)
      .is("used_at", null);

    if (invalidateError) {
      if (isMissingRelationError(invalidateError)) {
        logSupabaseError("password_reset_tokens.missing", invalidateError);
        res.status(200).json(genericResponse);
        return;
      }
      logSupabaseError("password_reset_tokens.invalidate", invalidateError);
    }

    const { error: insertError } = await supabase
      .from("password_reset_tokens")
      .insert({
        user_id: user.id,
        token_hash: tokenHash,
        expires_at: expiresAt,
      });

    if (insertError) {
      logSupabaseError("password_reset_tokens.insert", insertError);
      res.status(200).json(genericResponse);
      return;
    }

    // Build reset URL strictly from server-configured FRONTEND_URL (never trust Host/Origin)
    const resetUrl = `${env.frontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
    const preferredLang =
      language === "English" ||
      language === "Afaan Oromo" ||
      language === "አማርኛ"
        ? language
        : normalizeSupportedLanguage(user.preferred_language);

    await sendPasswordResetEmail({
      to: user.email,
      fullName: user.full_name ?? "",
      resetUrl,
      language: preferredLang,
    });

    try {
      await recordAuditLog({
        actorId: user.id,
        action: "user.password_reset_requested",
        entityType: "app_user",
        entityId: user.id,
        details: {
          role: user.role,
        },
        req,
      });
    } catch (auditErr) {
      console.error("Password reset request audit log error:", auditErr);
    }

    res.status(200).json(genericResponse);
  } catch (error) {
    next(error);
  }
};

// RESET PASSWORD (consumes one-time 1-hour token atomically & replaces bcrypt password hash)
export const resetPassword: RequestHandler = async (req, res, next) => {
  try {
    const { token, password, confirmPassword } = req.body ?? {};

    if (typeof token !== "string" || !RESET_TOKEN_HEX_REGEX.test(token.trim())) {
      res.status(400).json({
        success: false,
        code: "invalid_or_expired_token",
        message:
          "This reset link is invalid or has expired. Please request a new one.",
      });
      return;
    }

    if (typeof password !== "string" || password.length < 8) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
      return;
    }

    if (password.length > 72) {
      res.status(400).json({
        success: false,
        message: "Password cannot exceed 72 characters.",
      });
      return;
    }

    if (
      confirmPassword !== undefined &&
      (typeof confirmPassword !== "string" || password !== confirmPassword)
    ) {
      res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
      return;
    }

    const tokenHash = hashResetToken(token);
    const nowIso = new Date().toISOString();

    // Atomically mark unused, unexpired token as used (prevents replay/race reuse)
    const { data: claimedToken, error: claimError } = await supabase
      .from("password_reset_tokens")
      .update({ used_at: nowIso })
      .eq("token_hash", tokenHash)
      .is("used_at", null)
      .gt("expires_at", nowIso)
      .select("id, user_id")
      .maybeSingle();

    if (claimError) {
      if (isMissingRelationError(claimError)) {
        logSupabaseError("password_reset_tokens.missing", claimError);
        res.status(503).json({
          success: false,
          message:
            "Password reset is not available right now. Please try again later.",
        });
        return;
      }
      logSupabaseError("password_reset_tokens.claim", claimError);
      res.status(500).json({
        success: false,
        message: "Unable to reset your password right now. Please try again.",
      });
      return;
    }

    if (!claimedToken) {
      res.status(400).json({
        success: false,
        code: "invalid_or_expired_token",
        message:
          "This reset link is invalid or has expired. Please request a new one.",
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const { data: updatedUser, error: updateError } = await supabase
      .from("app_users")
      .update({ password_hash: passwordHash })
      .eq("id", claimedToken.user_id)
      .eq("is_active", true)
      .select("id, role")
      .maybeSingle();

    if (updateError) {
      logSupabaseError("app_users.reset_password", updateError);
      res.status(500).json({
        success: false,
        message: "Unable to reset your password right now. Please try again.",
      });
      return;
    }

    if (!updatedUser) {
      res.status(400).json({
        success: false,
        code: "invalid_or_expired_token",
        message:
          "This reset link is invalid or has expired. Please request a new one.",
      });
      return;
    }

    // Invalidate any other unused tokens for this account
    await supabase
      .from("password_reset_tokens")
      .update({ used_at: nowIso })
      .eq("user_id", claimedToken.user_id)
      .is("used_at", null);

    // Clear any existing session cookie so user signs in fresh with the new password
    clearSessionCookie(res, req);

    try {
      await recordAuditLog({
        actorId: updatedUser.id,
        action: "user.password_reset",
        entityType: "app_user",
        entityId: updatedUser.id,
        details: {
          role: updatedUser.role,
        },
        req,
      });
    } catch (auditErr) {
      console.error("Password reset audit log error:", auditErr);
    }

    res.status(200).json({
      success: true,
      message: "Password changed, please log in.",
    });
  } catch (error) {
    next(error);
  }
};
