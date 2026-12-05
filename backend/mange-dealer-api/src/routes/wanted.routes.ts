import { Router } from "express";
import {
  createWantedRequest,
  getAdminWantedRequests,
} from "../controllers/wanted.controller";
import { authenticate, requireAdmin } from "../middleware/authMiddleware";

const router = Router();

// Signed-in client (or admin): submit a "Can't find what you're looking for?" request
router.post("/", authenticate, createWantedRequest);

// Admin: view all client wanted requests
router.get("/", authenticate, requireAdmin, getAdminWantedRequests);

export default router;
