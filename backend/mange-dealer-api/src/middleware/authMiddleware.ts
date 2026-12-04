import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { supabase } from "../config/supabase";
import { env } from "../config/env";
import {
  getSessionCookieToken,
  verifyCookieCsrfOrigin,
} from "../utils/authCookie";

type UserRole = "client" | "admin";

// Verify the user's JWT and check their current account status
export const authenticate: RequestHandler = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;
    let token: string | null = null;
    let usedCookieAuth = false;

    if (authorization && authorization.startsWith("Bearer ")) {
      token = authorization.slice("Bearer ".length).trim() || null;
    } else {
      token = getSessionCookieToken(req);
      usedCookieAuth = Boolean(token);
    }

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
      return;
    }

    if (usedCookieAuth && !verifyCookieCsrfOrigin(req)) {
      res.status(403).json({
        success: false,
        message: "Cross-origin request rejected.",
      });
      return;
    }

    // Verify the JWT signature (pinned to HS256) and expiration
    let decoded: string | jwt.JwtPayload;

    try {
      decoded = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
    } catch {
      res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
      return;
    }

    // Make sure the token contains a valid user ID
    if (typeof decoded === "string" || typeof decoded.sub !== "string") {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    const userId = decoded.sub;

    // Check the user's current status and role in the database
    const { data: user, error } = await supabase
      .from("app_users")
      .select("id, role, is_active")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("Authentication database error:", error);

      res.status(500).json({
        success: false,
        message: "Unable to verify your account.",
      });
      return;
    }

    if (!user || !user.is_active) {
      res.status(401).json({
        success: false,
        message: "Your account is unavailable. Please log in again.",
      });
      return;
    }

    if (user.role !== "client" && user.role !== "admin") {
      res.status(403).json({
        success: false,
        message: "Your account has an invalid role.",
      });
      return;
    }

    // Store verified user information for later middleware/controllers
    res.locals.auth = {
      userId: user.id,
      role: user.role as UserRole,
    };

    next();
  } catch (error) {
    next(error);
  }
};

// Allow access only to administrators
export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (!res.locals.auth || res.locals.auth.role !== "admin") {
    res.status(403).json({
      success: false,
      message: "Access denied. Administrator permission required.",
    });
    return;
  }

  next();
};
