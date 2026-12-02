
import env from "../config/env.js";
import verificationEmail from "../templates/verificationEmail.js";

export const sendVerificationEmail = async ({
  email,
  otp,
  name,
  purpose = "EMAIL_VERIFICATION",
}) => {
  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    throw new Error(
      "Email service is not configured. Add RESEND_API_KEY and EMAIL_FROM."
    );
  }

  const html = verificationEmail({
    name,
    otp,
    purpose,
  });

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: env.EMAIL_FROM,
      to: [email],
      subject:
        purpose === "PASSWORD_RESET"
          ? "Reset Your RoomVibe Password"
          : "Verify Your RoomVibe Email",
      html,
    }),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || "Failed to send verification email."
    );
  }

  return {
    success: true,
    messageId: result.id,
  };
};
