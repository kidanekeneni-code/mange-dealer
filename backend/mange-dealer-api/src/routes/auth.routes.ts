import { Router } from "express";

import {
  register,
  login,
  logout,
  getCurrentUser,
} from "../controllers/auth.controller";

import { authenticate } from "../middleware/authMiddleware";

import { authRateLimiter } from "../middleware/rateLimitMiddleware";

const router = Router();

// Register a new client
router.post("/register", authRateLimiter, register);

// Log in
router.post("/login", authRateLimiter, login);

// Log out (clears HttpOnly session cookie)
router.post("/logout", logout);

// Get the currently logged-in user's profile
router.get("/me", authenticate, getCurrentUser);

export default router;
