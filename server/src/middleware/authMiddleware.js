
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import env from "../config/env.js";

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication required. Please login.",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET
    );

    const user = await User.findById(decoded.id).select("_id isActive isBlocked");

    if (!user || !user.isActive || user.isBlocked) {
      return res.status(401).json({
        success: false,
        message: "User account is unavailable.",
      });
    }

    req.user = {
      id: user._id.toString(),
    };

    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Access token expired. Please refresh your session.",
      });
    }

    return res.status(401).json({
      success: false,
      message: "Invalid authentication token.",
    });
  }
};

// EMAIL VERIFICATION REQUIRED
export const requireVerified = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select(
      "verification.emailVerified"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!user.verification?.emailVerified) {
      return res.status(403).json({
        success: false,
        message: "Verify your email before accessing connections and chat.",
        pendingVerifications: ["email"],
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};

// PROFILE COMPLETION REQUIRED
export const requireCompleteProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select("isProfileComplete");

    if (!user || !user.isProfileComplete) {
      return res.status(403).json({
        success: false,
        message: "Please complete your profile first.",
      });
    }

    next();
  } catch (error) {
    next(error);
  }
};
