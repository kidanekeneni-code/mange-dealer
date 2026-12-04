import { Router } from "express";
import {
  getSavedListings,
  saveListing,
  unsaveListing,
} from "../controllers/saved.controller";
import { authenticate } from "../middleware/authMiddleware";

const router = Router();

// Own saved listings
router.get("/", authenticate, getSavedListings);

// Save a listing
router.post("/", authenticate, saveListing);

// Unsave a listing by listingId
router.delete("/:listingId", authenticate, unsaveListing);

export default router;
