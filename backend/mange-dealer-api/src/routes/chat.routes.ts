import { Router } from "express";
import {
  getAdminChatConversations,
  getClientChatMessages,
  replyToClientChat,
  sendClientChatMessage,
} from "../controllers/chat.controller";
import { authenticate, requireAdmin } from "../middleware/authMiddleware";

const router = Router();

// Signed-in user: get own chat history and send help/contact messages
router.get("/messages", authenticate, getClientChatMessages);
router.post("/messages", authenticate, sendClientChatMessage);

// Admin only: view conversations grouped by client and send replies
router.get(
  "/admin/conversations",
  authenticate,
  requireAdmin,
  getAdminChatConversations,
);
router.post(
  "/admin/conversations/:clientId/reply",
  authenticate,
  requireAdmin,
  replyToClientChat,
);

export default router;
