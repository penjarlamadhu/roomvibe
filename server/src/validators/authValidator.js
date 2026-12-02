
import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must contain at least 8 characters.")
  .max(64, "Password cannot exceed 64 characters.")
  .regex(/[A-Z]/, "Password must contain an uppercase letter.")
  .regex(/[a-z]/, "Password must contain a lowercase letter.")
  .regex(/[0-9]/, "Password must contain a number.");

const otpSchema = z
  .string()
  .regex(/^\d{6}$/, "OTP must contain exactly 6 digits.");

export const registerSchema = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(50),
    email: z.string().trim().email().toLowerCase(),
    phone: z.string().trim().min(10).max(16),
    password: passwordSchema,
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1, "Password is required."),
  }),
});

export const verifyOTPSchema = z.object({
  body: z.object({
    userId: z.string().min(1),
    otp: otpSchema,
    channel: z.literal("EMAIL"),
    purpose: z.enum(["EMAIL_VERIFICATION", "PASSWORD_RESET"]),
  }),
});

export const resendOTPSchema = z.object({
  body: z.object({
    userId: z.string().min(1),
    channel: z.literal("EMAIL"),
    purpose: z.enum(["EMAIL_VERIFICATION", "PASSWORD_RESET"]),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    userId: z.string().min(1),
    otp: otpSchema,
    newPassword: passwordSchema,
  }),
});
