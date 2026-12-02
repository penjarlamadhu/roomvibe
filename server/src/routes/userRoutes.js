
import express from "express";

import {
  getMyProfile,
  updateProfile,
  getPublicProfile,
  discoverUsers,
  getProfileCompletion,
} from "../controllers/userController.js";

import { protect, requireVerified } from "../middleware/authMiddleware.js";
import { uploadProfileImage } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Logged-in user's profile
router.get("/me", protect, getMyProfile);
router.put("/me", protect, updateProfile);
router.get("/me/completion", protect, getProfileCompletion);

// Profile image upload
router.put(
  "/me/profile-image",
  protect,
  uploadProfileImage,
  updateProfile
);

// Discover potential roommates
router.get("/discover", protect, requireVerified, discoverUsers);

// View another user's public profile
router.get("/:userId", protect, requireVerified, getPublicProfile);

export default router;
