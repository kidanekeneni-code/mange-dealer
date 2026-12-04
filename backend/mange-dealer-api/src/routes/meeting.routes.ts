import { Router } from "express";
import {
  getMeetings,
  createMeeting,
  rescheduleMeeting,
  updateMeetingStatus,
  replyToMeeting,
} from "../controllers/meeting.controller";
import { authenticate, requireAdmin } from "../middleware/authMiddleware";

const router = Router();

// Client: own meetings; Admin: all meetings
router.get("/", authenticate, getMeetings);

// Schedule a meeting linked to a request and/or listing
router.post("/", authenticate, createMeeting);

// Admin: guided reply (optional cancel + localized client notification)
router.post("/:id/reply", authenticate, requireAdmin, replyToMeeting);

// Update meeting status (scheduled / completed / cancelled)
router.patch("/:id/status", authenticate, updateMeetingStatus);

// Reschedule meeting date/time/details (admin or owner)
router.patch("/:id", authenticate, rescheduleMeeting);

export default router;
