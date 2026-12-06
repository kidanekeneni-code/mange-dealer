import { Router } from "express";
import {
  getAdminAllClients,
  getAdminChatConversations,
  getAdminClientChatThread,
  getAdminPresence,
  getClientChatMessages,
  getMyPresenceSettings,
  markChatThreadRead,
  recordPresenceHeartbeat,
  replyToClientChat,
  sendClientChatMessage,
  updateAdminVisibility,
  updateTypingStatus,
  uploadChatMedia,
} from "../controllers/chat.controller";
import { authenticate, requireAdmin } from "../middleware/authMiddleware";
import { uploadChatMediaMiddleware } from "../middleware/chatUploadMiddleware";

const router = Router();

// Presence & visibility
router.post("/presence/heartbeat", authenticate, recordPresenceHeartbeat);
router.get("/presence/admin", authenticate, getAdminPresence);
router.get("/presence/me", authenticate, requireAdmin, getMyPresenceSettings);
router.patch(
  "/presence/visibility",
  authenticate,
  requireAdmin,
  updateAdminVisibility,
);

// Typing indicator & read receipts
router.post("/typing", authenticate, updateTypingStatus);
router.post("/messages/read", authenticate, markChatThreadRead);

// Chat media upload (images, short videos, voice recordings)
router.post("/media", authenticate, uploadChatMediaMiddleware, uploadChatMedia);

// Signed-in user: get own chat history and send help/contact messages
router.get("/messages", authenticate, getClientChatMessages);
router.post("/messages", authenticate, sendClientChatMessage);

// Admin only: list all clients, view conversations, open any client thread, and start or reply
router.get(
  "/admin/clients",
  authenticate,
  requireAdmin,
  getAdminAllClients,
);
router.get(
  "/admin/conversations",
  authenticate,
  requireAdmin,
  getAdminChatConversations,
);
router.get(
  "/admin/conversations/:clientId",
  authenticate,
  requireAdmin,
  getAdminClientChatThread,
);
router.post(
  "/admin/conversations/:clientId/reply",
  authenticate,
  requireAdmin,
  replyToClientChat,
);
router.post(
  "/admin/conversations/:clientId/message",
  authenticate,
  requireAdmin,
  replyToClientChat,
);

export default router;
