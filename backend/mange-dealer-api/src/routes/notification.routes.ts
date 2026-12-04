import { Router } from "express";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from "../controllers/notification.controller";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

// Own notifications (newest first) with unreadCount
router.get("/", authenticate, getNotifications);

// Mark all own unread notifications as read (registered before /:id/read)
router.patch("/read-all", authenticate, markAllNotificationsRead);

// Mark one own notification as read
router.patch("/:id/read", authenticate, markNotificationRead);

export default router;
