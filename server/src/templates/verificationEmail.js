
const escapeHtml = (value) => {
  return String(value || "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
};

const verificationEmail = ({ name, otp, purpose = "EMAIL_VERIFICATION" }) => {
  const isPasswordReset = purpose === "PASSWORD_RESET";

  const heading = isPasswordReset
    ? "Reset Your Password"
    : "Verify Your Email";

  const description = isPasswordReset
    ? "Use the OTP below to reset your RoomVibe account password."
    : "Thanks for joining RoomVibe. Use the OTP below to verify your email address.";

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>${heading} - RoomVibe</title>
      </head>

      <body style="margin:0;padding:30px;background:#f4f4f5;font-family:Arial,sans-serif;">
        <div style="max-width:500px;margin:auto;background:#ffffff;padding:35px;border-radius:12px;">

          <h1 style="text-align:center;color:#2563eb;">
            RoomVibe
          </h1>

          <h2 style="color:#18181b;">
            ${heading}
          </h2>

          <p style="color:#52525b;line-height:1.6;">
            Hello ${escapeHtml(name || "there")},
          </p>

          <p style="color:#52525b;line-height:1.6;">
            ${description}
          </p>

          <div style="background:#eff6ff;padding:20px;text-align:center;border-radius:8px;">
            <h1 style="letter-spacing:8px;color:#2563eb;">
              ${escapeHtml(otp)}
            </h1>
          </div>

          <p style="color:#71717a;text-align:center;">
            This code expires in 10 minutes.
          </p>

          <p style="color:#71717a;font-size:13px;">
            If you did not request this action, you can safely ignore this email.
          </p>

          <hr style="border:none;border-top:1px solid #e4e4e7;margin:25px 0;" />

          <p style="text-align:center;color:#a1a1aa;font-size:12px;">
            © ${new Date().getFullYear()} RoomVibe. All rights reserved.
          </p>

        </div>
      </body>
    </html>
  `;
};

export default verificationEmail;
