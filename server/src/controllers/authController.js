
import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import OTPVerification from "../models/OTPVerification.js";
import env from "../config/env.js";
import { syncProfileCompletion } from "../services/profileCompletionService.js";

import {
  sendVerificationEmail,
} from "../services/emailService.js";

const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" }
  );
};

const createOTP = () => randomInt(100000, 1000000).toString();

const createOTPRecord = async (user, channel, purpose, target) => {
  const otp = createOTP();
  const otpHash = await bcrypt.hash(otp, 10);

  const record = await OTPVerification.create({
    user: user._id,
    channel,
    purpose,
    target,
    otpHash,
    expiresAt: new Date(Date.now() + 10 * 60 * 1000),
  });

  return { otp, record };
};

// REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters",
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: email.toLowerCase().trim() },
        { phone: phone.trim() },
      ],
    }).select("+phone");

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email or phone number already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
    });

    const { otp: emailOTP, record: emailOTPRecord } = await createOTPRecord(
      user,
      "EMAIL",
      "EMAIL_VERIFICATION",
      user.email
    );

    let emailSent = true;
    try {
      const delivery = await sendVerificationEmail({
        email: user.email,
        otp: emailOTP,
        name: user.name,
        purpose: "EMAIL_VERIFICATION",
      });
      emailSent = delivery?.success !== false;
    } catch (deliveryError) {
      console.error("VERIFICATION DELIVERY ERROR:", deliveryError);
      emailSent = false;
    }

    if (!emailSent) {
      await OTPVerification.deleteOne({ _id: emailOTPRecord._id });
    }

    res.status(201).json({
      success: true,
      message: "Account created. Verify your email.",
      userId: user._id,
      emailSent,
    });
  }  catch (error) {
  console.error("REGISTRATION ERROR:", error);

  res.status(500).json({
    success: false,
    message: "Registration failed",
    error: error.message,
  });
}
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      email: email?.toLowerCase().trim(),
    }).select("+password");

    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (!user.isActive || user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: "Your account is unavailable",
      });
    }

    await syncProfileCompletion(user);

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        isProfileComplete: user.isProfileComplete,
        verification: user.verification,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};

// VERIFY EMAIL OTP
export const verifyOTP = async (req, res) => {
  try {
    const { userId, otp, channel, email } = req.body;
    const resolvedChannel = channel || (email ? "EMAIL" : undefined);

    if (!otp || resolvedChannel !== "EMAIL" || (!userId && !email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification details",
      });
    }

    const resolvedUser = userId
      ? await User.findById(userId)
      : await User.findOne({ email: email.toLowerCase().trim() });

    if (!resolvedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const resolvedUserId = resolvedUser?._id;

    const record = await OTPVerification.findOne({
      user: resolvedUserId,
      channel: "EMAIL",
      purpose: "EMAIL_VERIFICATION",
      isUsed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 }).select("+otpHash");

    if (!record) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or not found",
      });
    }

    if (record.attempts >= 5) {
      return res.status(429).json({
        success: false,
        message: "Maximum OTP attempts exceeded",
      });
    }

    const isValid = await bcrypt.compare(otp, record.otpHash);

    if (!isValid) {
      record.attempts += 1;
      await record.save();

      return res.status(400).json({
        success: false,
        message: "Incorrect OTP",
      });
    }

    const verifiedUser = await User.findByIdAndUpdate(
      resolvedUserId,
      { "verification.emailVerified": true },
      { new: true, runValidators: true }
    ).select("name email profileImage isProfileComplete verification");

    if (!verifiedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    record.isUsed = true;
    record.verifiedAt = new Date();
    await record.save();

    res.status(200).json({
      success: true,
      message: "EMAIL verified successfully",
      token: generateToken(verifiedUser._id),
      user: {
        id: verifiedUser._id,
        name: verifiedUser.name,
        email: verifiedUser.email,
        profileImage: verifiedUser.profileImage,
        isProfileComplete: verifiedUser.isProfileComplete,
        verification: verifiedUser.verification,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "OTP verification failed",
      error: error.message,
    });
  }
};

// RESEND OTP
export const resendOTP = async (req, res) => {
  try {
    const { email, channel } = req.body;
    if (!email || (channel && channel !== "EMAIL")) {
      return res.status(400).json({
        success: false,
        message: "A valid email address is required",
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.verification.emailVerified) {
      return res.status(400).json({
        success: false,
        message: "This email is already verified",
      });
    }

    const target = user.email;
    const purpose = "EMAIL_VERIFICATION";

    const recent = await OTPVerification.findOne({
      user: user._id,
      channel: "EMAIL",
      purpose,
      createdAt: { $gt: new Date(Date.now() - 60 * 1000) },
    });

    if (recent) {
      return res.status(429).json({
        success: false,
        message: "Please wait before requesting another OTP",
      });
    }

    const { otp, record } = await createOTPRecord(
      user,
      "EMAIL",
      purpose,
      target
    );

    try {
      const delivery = await sendVerificationEmail({
        email: target,
        otp,
        name: user.name,
        purpose,
      });
      if (delivery?.success === false) {
        await OTPVerification.deleteOne({ _id: record._id });
        return res.status(503).json({
          success: false,
          message:
            delivery.message || "Verification code delivery is unavailable.",
        });
      }
    } catch (deliveryError) {
      await OTPVerification.deleteOne({ _id: record._id });
      throw deliveryError;
    }

    res.json({
      success: true,
      message: "A new verification code has been sent to your email.",
    });
  } catch (error) {
    console.error("VERIFICATION RESEND ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Unable to resend verification code.",
    });
  }
};

// FORGOT PASSWORD
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({
      email: email?.toLowerCase().trim(),
    });

    // Use the same response to avoid exposing registered emails.
    if (!user) {
      return res.json({
        success: true,
        message: "If the account exists, a reset OTP will be sent",
      });
    }

    const { otp } = await createOTPRecord(
      user,
      "EMAIL",
      "PASSWORD_RESET",
      user.email
    );

    await sendVerificationEmail({
      email: user.email,
      otp,
      name: user.name,
      purpose: "PASSWORD_RESET",
    });

    res.json({
      success: true,
      message: "If the account exists, a reset OTP will be sent",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Password recovery failed",
    });
  }
};

// RESET PASSWORD
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword || newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Valid email, OTP and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification details",
      });
    }

    const record = await OTPVerification.findOne({
      user: user._id,
      channel: "EMAIL",
      purpose: "PASSWORD_RESET",
      isUsed: false,
      expiresAt: { $gt: new Date() },
    }).sort({ createdAt: -1 }).select("+otpHash");

    if (!record || record.attempts >= 5) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or invalid",
      });
    }

    if (!(await bcrypt.compare(otp, record.otpHash))) {
      record.attempts += 1;
      await record.save();

      return res.status(400).json({
        success: false,
        message: "Incorrect OTP",
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    record.isUsed = true;
    record.verifiedAt = new Date();
    await record.save();

    res.json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Password reset failed",
    });
  }
};
