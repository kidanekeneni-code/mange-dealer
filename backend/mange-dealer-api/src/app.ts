import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import mediaRoutes from "./routes/media.routes";

import healthRoutes from "./routes/health.routes";
import databaseRoutes from "./routes/database.routes";
import authRoutes from "./routes/auth.routes";
import listingRoutes from "./routes/listing.routes";
import savedRoutes from "./routes/saved.routes";
import requestRoutes from "./routes/request.routes";
import meetingRoutes from "./routes/meeting.routes";
import notificationRoutes from "./routes/notification.routes";
import settingsRoutes from "./routes/settings.routes";
import auditRoutes from "./routes/audit.routes";
import wantedRoutes from "./routes/wanted.routes";
import chatRoutes from "./routes/chat.routes";

import {
  errorMiddleware,
  notFoundMiddleware,
} from "./middleware/errorMiddleware";

import { globalRateLimiter } from "./middleware/rateLimitMiddleware";

export const app = express();

if (env.nodeEnv === "production") {
  app.set("trust proxy", 1);
}

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  }),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }
      const normalized = origin.trim().replace(/\/+$/, "");
      if (env.allowedOrigins.includes(normalized)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  }),
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));

app.use(globalRateLimiter);

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Mengistu Dealer Backend API.",
  });
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/database", databaseRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/listings", mediaRoutes);
app.use("/api/saved", savedRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/meetings", meetingRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/admin", auditRoutes);
app.use("/api/wanted-requests", wantedRoutes);
app.use("/api/chat", chatRoutes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);
