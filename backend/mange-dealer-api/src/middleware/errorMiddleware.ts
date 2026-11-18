import type { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/apiError";
import { env } from "../config/env";

export function notFoundMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
}

export function errorMiddleware(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  const isApiError = error instanceof ApiError;

  const statusCode = isApiError ? error.statusCode : 500;

  const message =
    isApiError || env.nodeEnv === "development"
      ? error.message
      : "Something went wrong.";

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.nodeEnv === "development" && {
      stack: error.stack,
    }),
  });
}