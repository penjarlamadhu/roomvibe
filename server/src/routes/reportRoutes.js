
import express from "express";

import {
  createReport,
  getMyReports,
} from "../controllers/reportController.js";

import {
  protect,
  requireVerified,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, requireVerified);

router.post("/", createReport);
router.get("/my-reports", getMyReports);

export default router;
