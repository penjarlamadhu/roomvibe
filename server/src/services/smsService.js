
import env from "../config/env.js";

// Normalize phone numbers to international format.
export const normalizePhoneNumber = (phone) => {
  const value = String(phone || "")
    .trim()
    .replace(/[\s().-]/g, "");

  // Already in international format.
  if (/^\+[1-9]\d{7,14}$/.test(value)) {
    return value;
  }

  // Indian 10-digit number.
  if (/^\d{10}$/.test(value)) {
    return `+91${value}`;
  }

  // Indian number with country code.
  if (/^91\d{10}$/.test(value)) {
    return `+${value}`;
  }

  throw new Error(
    "Enter a valid phone number with its country code."
  );
};

// Send phone verification OTP.
export const sendVerificationSMS = async ({ phone, otp }) => {
  if (!phone || !otp) {
    throw new Error("Phone number and OTP are required.");
  }

  const recipient = normalizePhoneNumber(phone);
  const {
    TWILIO_ACCOUNT_SID,
    TWILIO_AUTH_TOKEN,
    TWILIO_PHONE_NUMBER,
  } = env;
  const sender = String(TWILIO_PHONE_NUMBER || "").trim();
  const twilioConfigured = Boolean(
    TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN && sender
  );

  if (env.NODE_ENV === "development" && !twilioConfigured) {
    console.log("\n----------------------------------");
    console.log("ROOMVIBE PHONE OTP - DEVELOPMENT");
    console.log("----------------------------------");
    console.log("Phone:", recipient);
    console.log("OTP:", otp);
    console.log("Expires in: 10 minutes");
    console.log("----------------------------------\n");

    return {
      success: true,
      skipped: true,
      message: "Development OTP generated successfully.",
    };
  }

  if (!twilioConfigured) {
    throw new Error("SMS service is not configured.");
  }

  if (!/^\+[1-9]\d{7,14}$/.test(sender)) {
    throw new Error(
      "SMS sender is misconfigured. Set TWILIO_PHONE_NUMBER to a Twilio-enabled sender in E.164 format; the recipient is the account's registered phone."
    );
  }

  const credentials = Buffer.from(
    `${TWILIO_ACCOUNT_SID}:${TWILIO_AUTH_TOKEN}`
  ).toString("base64");

  const body = new URLSearchParams({
    To: recipient,
    From: sender,
    Body: `Your RoomVibe verification code is ${otp}. It expires in 10 minutes.`,
  });

  try {
    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${TWILIO_ACCOUNT_SID}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body,
      }
    );

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (
        result.code === 21212 ||
        /invalid.*from|caller id/i.test(result.message || "")
      ) {
        throw new Error(
          "Twilio rejected the configured sender. Use a Twilio-enabled sender number in E.164 format."
        );
      }

      throw new Error(
        result.message || "Failed to send verification SMS."
      );
    }

    return {
      success: true,
      messageId: result.sid,
    };
  } catch (error) {
    console.error("SMS DELIVERY ERROR:", error.message);
    throw error;
  }
};
