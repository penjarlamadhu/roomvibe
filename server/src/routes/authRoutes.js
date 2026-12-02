
import express from "express";

import {
  register,
  login,
  verifyOTP,
  resendOTP,
  forgotPassword,
  resetPassword,
} from "../controllers/authController.js";

import {
  generalLimiter,
  loginLimiter,
  otpLimiter,
} from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.post("/register", generalLimiter, register);
router.post("/login", loginLimiter, login);

router.post("/verify-email", otpLimiter, verifyOTP);
router.post("/resend-email-otp", otpLimiter, resendOTP);

router.post("/forgot-password", generalLimiter, forgotPassword);
router.post("/reset-password", generalLimiter, resetPassword);

export default router;
