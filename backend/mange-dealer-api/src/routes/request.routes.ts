import { Router } from "express";
import {
  getRequests,
  createRequest,
  getRequestById,
  updateRequestStatus,
  replyToRequest,
} from "../controllers/request.controller";
import { authenticate, requireAdmin } from "../middleware/authMiddleware";

const router = Router();

// Client: own requests; Admin: all requests
router.get("/", authenticate, getRequests);

// Create a request for a listing
router.post("/", authenticate, createRequest);

// View a single request (owner or admin)
router.get("/:id", authenticate, getRequestById);

// Admin: guided reply (status update + localized client notification)
router.post("/:id/reply", authenticate, requireAdmin, replyToRequest);

// Admin: update request status
router.patch("/:id/status", authenticate, requireAdmin, updateRequestStatus);

export default router;
