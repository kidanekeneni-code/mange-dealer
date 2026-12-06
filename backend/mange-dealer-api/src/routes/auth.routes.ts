import { Router } from "express";

import {
  register,
  login,
  logout,
  getCurrentUser,
  updatePreferredLanguage,
  forgotPassword,
  resetPassword,
} from "../controllers/auth.controller";

import { authenticate } from "../middleware/authMiddleware";

import { authRateLimiter } from "../middleware/rateLimitMiddleware";

const router = Router();

// Register a new client
router.post("/register", authRateLimiter, register);

// Log in
router.post("/login", authRateLimiter, login);

// Request a password reset email (rate-limited, anti-enumeration)
router.post("/forgot-password", authRateLimiter, forgotPassword);

// Complete a password reset using a one-time token (rate-limited)
router.post("/reset-password", authRateLimiter, resetPassword);

// Log out (clears HttpOnly session cookie)
router.post("/logout", logout);

// Get the currently logged-in user's profile
router.get("/me", authenticate, getCurrentUser);

// Update preferred notification/app language for the signed-in user
router.patch("/language", authenticate, updatePreferredLanguage);

export default router;
