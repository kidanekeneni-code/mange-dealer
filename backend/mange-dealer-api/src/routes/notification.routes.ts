import { Router } from "express";
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  clearAllNotifications,
} from "../controllers/notification.controller";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

// Own notifications (newest first) with unreadCount
router.get("/", authenticate, getNotifications);

// Mark all own unread notifications as read (registered before /:id/read)
router.patch("/read-all", authenticate, markAllNotificationsRead);

// Mark one own notification as read
router.patch("/:id/read", authenticate, markNotificationRead);

// Clear all own notifications (strictly scoped to authenticated user)
router.delete("/", authenticate, clearAllNotifications);

// Delete one own notification (strictly scoped to authenticated user)
router.delete("/:id", authenticate, deleteNotification);

export default router;
