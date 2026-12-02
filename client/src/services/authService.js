import { apiRequest } from "./api";

export const registerUser = (userData) =>
  apiRequest("/auth/register", {
    method: "POST",
    body: userData,
  });

export const loginUser = (credentials) =>
  apiRequest("/auth/login", {
    method: "POST",
    body: credentials,
  });

export const verifyEmail = (email, otp) =>
  apiRequest("/auth/verify-email", {
    method: "POST",
    body: { email, otp },
  });

export const resendEmailOTP = (email) =>
  apiRequest("/auth/resend-email-otp", {
    method: "POST",
    body: { email },
  });

export const forgotPassword = (email) =>
  apiRequest("/auth/forgot-password", {
    method: "POST",
    body: { email },
  });

export const resetPassword = (email, otp, newPassword) =>
  apiRequest("/auth/reset-password", {
    method: "POST",
    body: { email, otp, newPassword },
  });

export const changePassword = (passwordData, token) =>
  apiRequest("/auth/change-password", {
    method: "PATCH",
    body: passwordData,
    token,
  });

export const logoutUser = (token) =>
  apiRequest("/auth/logout", {
    method: "POST",
    token,
  });