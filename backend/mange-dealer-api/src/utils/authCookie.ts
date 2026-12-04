import type { Request, Response } from "express";
import { env } from "../config/env";

export const SESSION_COOKIE_NAME = "mengistu_session";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * Parses a Cookie header into key/value pairs without external dependencies.
 */
export function parseCookieHeader(
  header: string | undefined,
): Record<string, string> {
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(";")) {
    const eqIndex = part.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const rawValue = part.slice(eqIndex + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawValue);
    } catch {
      result[key] = rawValue;
    }
  }
  return result;
}

export function getSessionCookieToken(req: Request): string | null {
  const cookies = parseCookieHeader(req.headers.cookie);
  const value = cookies[SESSION_COOKIE_NAME]?.trim();
  return value || null;
}

/**
 * Converts JWT_EXPIRES_IN (e.g. "7d", "24h", "3600") to seconds for cookie Max-Age.
 * Falls back to 7 days if parsing fails.
 */
function resolveCookieMaxAgeSeconds(): number {
  const raw = env.jwtExpiresIn.trim();
  const match = /^(\d+)\s*([smhd])?$/i.exec(raw);
  if (!match) return 7 * 24 * 60 * 60;
  const amount = Number(match[1]);
  const unit = (match[2] || "s").toLowerCase();
  if (!Number.isFinite(amount) || amount <= 0) return 7 * 24 * 60 * 60;
  switch (unit) {
    case "d":
      return amount * 24 * 60 * 60;
    case "h":
      return amount * 60 * 60;
    case "m":
      return amount * 60;
    default:
      return amount;
  }
}

function shouldUseSecureCrossSiteCookie(req?: Request): boolean {
  if (env.nodeEnv === "production") {
    return true;
  }
  if (!req) {
    return false;
  }
  const forwardedProto = req.headers["x-forwarded-proto"];
  const protoValue = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : forwardedProto;
  return Boolean(req.secure || protoValue?.split(",")[0]?.trim() === "https");
}

export function setSessionCookie(
  res: Response,
  token: string,
  req?: Request,
): void {
  const useSecure = shouldUseSecureCrossSiteCookie(req);
  const maxAge = resolveCookieMaxAgeSeconds();
  const segments = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    `Max-Age=${maxAge}`,
  ];

  if (useSecure) {
    segments.push("SameSite=None", "Secure", "Partitioned");
  } else {
    segments.push("SameSite=Lax");
  }

  res.append("Set-Cookie", segments.join("; "));
}

export function clearSessionCookie(res: Response, req?: Request): void {
  const useSecure = shouldUseSecureCrossSiteCookie(req);
  const segments = [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    "HttpOnly",
    "Max-Age=0",
  ];

  if (useSecure) {
    segments.push("SameSite=None", "Secure", "Partitioned");
  } else {
    segments.push("SameSite=Lax");
  }

  res.append("Set-Cookie", segments.join("; "));
}

/**
 * Guards cookie-authenticated mutating requests against cross-site request forgery
 * by requiring an Origin header matching the configured FRONTEND_URL allowlist.
 */
export function verifyCookieCsrfOrigin(req: Request): boolean {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    return true;
  }
  const origin = req.headers.origin;
  if (!origin || typeof origin !== "string") {
    return false;
  }
  return env.allowedOrigins.includes(origin.trim().replace(/\/+$/, ""));
}
