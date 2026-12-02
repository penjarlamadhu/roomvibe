
import express from "express";

import {
  createListing,
  getListings,
  getListingById,
  updateListing,
  deleteListing,
  getMyListings,
} from "../controllers/listingController.js";

import {
  protect,
  requireVerified,
  requireCompleteProfile,
} from "../middleware/authMiddleware.js";

import { uploadRoomImages } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Browse available rooms
router.get("/", getListings);

// Logged-in user's listings
router.get("/my-listings", protect, getMyListings);

// Create a room listing
router.post(
  "/",
  protect,
  requireVerified,
  requireCompleteProfile,
  uploadRoomImages,
  createListing
);

// View one listing
router.get("/:listingId", getListingById);

// Update a listing
router.put(
  "/:listingId",
  protect,
  requireVerified,
  uploadRoomImages,
  updateListing
);

// Delete a listing
router.delete("/:listingId", protect, deleteListing);

export default router;
