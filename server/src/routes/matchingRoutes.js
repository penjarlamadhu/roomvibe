
import express from "express";

import {
  findMatches,
  findRoomMatches,
} from "../controllers/matchingController.js";

import {
  protect,
  requireVerified,
  requireCompleteProfile,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, requireVerified, requireCompleteProfile);

// Find compatible roommate profiles
router.get("/roommates", findMatches);

// Find available rooms
router.get("/rooms", findRoomMatches);

export default router;
