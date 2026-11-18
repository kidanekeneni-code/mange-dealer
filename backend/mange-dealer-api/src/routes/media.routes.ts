import { Router } from "express";

import {
  uploadListingMedia as uploadListingMediaController,
  getListingMedia,
  deleteListingMedia,
  setListingCover,
  reorderListingMedia,
} from "../controllers/media.controller";

import { uploadListingMedia as uploadListingMediaMiddleware } from "../middleware/uploadMiddleware";

import { authenticate, requireAdmin } from "../middleware/authMiddleware";

const router = Router();

// All media management operations require an administrator.
router.use(authenticate, requireAdmin);

// Retrieve all media belonging to a listing
router.get("/:id/media", getListingMedia);

// Upload one image or video
router.post(
  "/:id/media",
  uploadListingMediaMiddleware,
  uploadListingMediaController,
);

// Reorder listing media
router.patch("/:id/media/reorder", reorderListingMedia);

// Change the cover image
router.patch("/:id/media/:mediaId/cover", setListingCover);

// Delete a media file
router.delete("/:id/media/:mediaId", deleteListingMedia);

export default router;
