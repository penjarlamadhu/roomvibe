
import express from "express";

import {
  sendRequest,
  getReceivedRequests,
  getSentRequests,
  acceptRequest,
  rejectRequest,
  cancelRequest,
} from "../controllers/connectionController.js";

import {
  protect,
  requireVerified,
  requireCompleteProfile,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, requireVerified);

router.get("/received", getReceivedRequests);
router.get("/sent", getSentRequests);

router.post(
  "/:userId/request",
  requireCompleteProfile,
  sendRequest
);

router.patch("/:connectionId/accept", acceptRequest);
router.patch("/:connectionId/reject", rejectRequest);
router.patch("/:connectionId/cancel", cancelRequest);

export default router;
