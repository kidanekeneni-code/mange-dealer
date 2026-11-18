import dotenv from "dotenv";

dotenv.config();

function requireEnv(name: string, fallback?: string) {
  const value = process.env[name] ?? fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const env = {
  nodeEnv: requireEnv("NODE_ENV", "development"),
  port: Number(requireEnv("PORT", "5000")),
  frontendUrl: requireEnv("FRONTEND_URL", "http://localhost:3000"),

  jwtSecret: requireEnv("JWT_SECRET"),
  jwtExpiresIn: requireEnv("JWT_EXPIRES_IN", "7d"),

  maxImageSizeMb: Number(requireEnv("MAX_IMAGE_SIZE_MB", "5")),
  maxVideoSizeMb: Number(requireEnv("MAX_VIDEO_SIZE_MB", "100")),
  maxImagesPerListing: Number(requireEnv("MAX_IMAGES_PER_LISTING", "20")),
  maxVideosPerListing: Number(requireEnv("MAX_VIDEOS_PER_LISTING", "5")),
};