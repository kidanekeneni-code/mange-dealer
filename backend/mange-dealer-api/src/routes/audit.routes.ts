import { Router } from "express";
import { getAuditLogs } from "../controllers/audit.controller";
import { getAdminAllClients } from "../controllers/chat.controller";
import {
  createAdminNote,
  deleteAdminNote,
  getAdminNotes,
} from "../controllers/notes.controller";
import { authenticate, requireAdmin } from "../middleware/authMiddleware";

const router = Router();

// Admin-only client directory (includes newly registered clients before any requests/chats)
router.get("/clients", authenticate, requireAdmin, getAdminAllClients);

// Admin-only paginated audit log viewer
router.get("/audit-logs", authenticate, requireAdmin, getAuditLogs);

// Admin-only personal notes for the working day dashboard
router.get("/notes", authenticate, requireAdmin, getAdminNotes);
router.post("/notes", authenticate, requireAdmin, createAdminNote);
router.delete("/notes/:id", authenticate, requireAdmin, deleteAdminNote);

export default router;
