import crypto from "crypto";
import dotenv from "dotenv";

dotenv.config();

function readEnv(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  return value ? value : fallback;
}

const configuredJwtSecret = process.env.JWT_SECRET?.trim();

if (!configuredJwtSecret) {
  console.warn(
    "[env] JWT_SECRET is not set. Using an ephemeral in-memory secret for this session only; set JWT_SECRET in your environment before issuing persistent tokens.",
  );
}

const jwtSecret =
  configuredJwtSecret || crypto.randomBytes(32).toString("hex");

function readPositiveNumber(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseAllowedOrigins(raw: string): string[] {
  const parsed = raw
    .split(",")
    .map((entry) => entry.trim().replace(/\/+$/, ""))
    .filter((entry) => {
      if (!entry || entry === "*") return false;
      try {
        const url = new URL(entry);
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    });

  return parsed.length > 0 ? parsed : ["http://localhost:3000"];
}

const allowedOrigins = parseAllowedOrigins(
  readEnv("FRONTEND_URL", "http://localhost:3000"),
);

export const env = {
  nodeEnv: readEnv("NODE_ENV", "development"),
  port: readPositiveNumber("PORT", 5000),
  frontendUrl: allowedOrigins[0],
  allowedOrigins,

  jwtSecret,
  isJwtSecretConfigured: Boolean(configuredJwtSecret),
  jwtExpiresIn: readEnv("JWT_EXPIRES_IN", "7d"),

  maxImageSizeMb: readPositiveNumber("MAX_IMAGE_SIZE_MB", 5),
  maxVideoSizeMb: readPositiveNumber("MAX_VIDEO_SIZE_MB", 50),
  maxImagesPerListing: readPositiveNumber("MAX_IMAGES_PER_LISTING", 20),
  maxVideosPerListing: readPositiveNumber("MAX_VIDEOS_PER_LISTING", 5),

  resendApiKey: process.env.RESEND_API_KEY?.trim() ?? "",
  resendFrom: readEnv(
    "RESEND_FROM",
    "Mengistu Dealer <onboarding@resend.dev>",
  ),
};