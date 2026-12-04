import { Router } from "express";
import {
  getPublicContactSettings,
  updateContactSettings,
} from "../controllers/settings.controller";
import { authenticate, requireAdmin } from "../middleware/authMiddleware";

const router = Router();

// Public contact settings (returns only admin-published fields)
router.get("/contact", getPublicContactSettings);

// Admin: update contact settings and published field visibility
router.patch("/contact", authenticate, requireAdmin, updateContactSettings);

export default router;
