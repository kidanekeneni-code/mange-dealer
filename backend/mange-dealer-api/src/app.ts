import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env";
import mediaRoutes from "./routes/media.routes";

import healthRoutes from "./routes/health.routes";
import databaseRoutes from "./routes/database.routes";
import authRoutes from "./routes/auth.routes";
import listingRoutes from "./routes/listing.routes";

import {
  errorMiddleware,
  notFoundMiddleware,
} from "./middleware/errorMiddleware";

import { globalRateLimiter } from "./middleware/rateLimitMiddleware";

export const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  }),
);

app.use(
  cors({
    origin: env.frontendUrl,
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

app.use(notFoundMiddleware);
app.use(errorMiddleware);
