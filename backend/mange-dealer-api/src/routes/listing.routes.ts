import { Router } from "express";

import {
  createListing,
  getPublicListings,
  getListingById,
  getAdminListings,
  updateListing,
  updateListingStatus,
} from "../controllers/listing.controller";

import { authenticate, requireAdmin } from "../middleware/authMiddleware";

const router = Router();

// Public: retrieve published listings
router.get("/", getPublicListings);

// Admin: retrieve all listings
router.get("/admin", authenticate, requireAdmin, getAdminListings);

// Public (or Admin for unpublished): retrieve a single listing by ID
router.get("/:id", getListingById);

// Admin: create a listing
router.post("/", authenticate, requireAdmin, createListing);

// Admin: update an existing listing
router.patch("/:id", authenticate, requireAdmin, updateListing);

// Admin: change listing status
router.patch("/:id/status", authenticate, requireAdmin, updateListingStatus);

export default router;
