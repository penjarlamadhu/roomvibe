
import express from "express";

import {
  requestContactShare,
  acceptContactShare,
  rejectContactShare,
  getContactShareStatus,
  getSharedContact,
} from "../controllers/contactController.js";

import {
  protect,
  requireVerified,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, requireVerified);

// Request permission to share contact details
router.post("/:connectionId/request", requestContactShare);

// Respond to a contact-sharing request
router.patch("/:contactShareId/accept", acceptContactShare);
router.patch("/:contactShareId/reject", rejectContactShare);

// Check contact-sharing status
router.get("/:connectionId/status", getContactShareStatus);

// View contact details after mutual consent
router.get("/:connectionId/shared", getSharedContact);

export default router;
