import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Home, ArrowLeft, RefreshCw } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import {
  forgotPassword,
  resetPassword,
} from "../../services/authService";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState("email");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (step === "email") {
        const data = await forgotPassword(normalizedEmail);
        setEmail(normalizedEmail);
        setStep("reset");
        setSuccess(
          `${data.message || "If the account exists, a reset OTP will be sent."} Check your inbox and enter the 6-digit code below.`
        );
        return;
      }

      await resetPassword(
        normalizedEmail,
        otp,
        newPassword
      );

      try {
        await login({
          email: normalizedEmail,
          password: newPassword,
        });
        navigate("/dashboard", { replace: true });
      } catch (loginError) {
        setStep("complete");
        setError(
          `Your password was reset, but automatic sign-in failed: ${loginError.message} Please sign in with your new password.`
        );
      }
    } catch (err) {
      setError(err.message || "Unable to process your request.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setSuccess("");

    try {
      setLoading(true);
      const data = await forgotPassword(email.trim().toLowerCase());
      setSuccess(
        data.message ||
          "If the account exists, a new reset OTP will be sent."
      );
    } catch (err) {
      setError(err.message || "Unable to send a new code.");
    } finally {
      setLoading(false);
    }
  };

  const useDifferentEmail = () => {
    setStep("email");
    setOtp("");
    setNewPassword("");
    setError("");
    setSuccess("");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <Link to="/" className="flex items-center justify-center gap-2">
          <Home className="text-indigo-600" size={30} />
          <span className="text-2xl font-bold">RoomVibe</span>
        </Link>

        <div className="mt-8 text-center">
          <h1 className="text-3xl font-bold">
            {step === "complete" ? "Password updated" : "Forgot password?"}
          </h1>
          <p className="mt-2 text-gray-500">
            {step === "email"
              ? "Enter your registered email to request a password reset code."
              : step === "reset"
                ? "Enter the code from your email and choose a new password."
                : "Your password has been updated. Sign in to continue."}
          </p>
        </div>

        {step !== "complete" && (
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                readOnly={step === "reset"}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 read-only:bg-gray-50"
              />
            </div>

            {step === "reset" && (
              <>
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Email verification code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    placeholder="Enter 6-digit code"
                    maxLength={6}
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-xl tracking-[0.5em] outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    New password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </>
            )}

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            {success && (
              <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {success}
              </p>
            )}

            <button
              type="submit"
              disabled={
                loading ||
                (step === "reset" &&
                  (otp.length !== 6 || newPassword.length < 8))
              }
              className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading
                ? step === "email"
                  ? "Sending code..."
                  : "Resetting password..."
                : step === "email"
                  ? "Send reset code"
                  : "Reset password and sign in"}
            </button>

            {step === "reset" && (
              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={loading}
                  className="flex items-center gap-2 font-semibold text-indigo-600 hover:underline disabled:opacity-50"
                >
                  <RefreshCw size={15} />
                  Resend code
                </button>
                <button
                  type="button"
                  onClick={useDifferentEmail}
                  disabled={loading}
                  className="font-semibold text-gray-500 hover:text-indigo-600"
                >
                  Change email
                </button>
              </div>
            )}
          </form>
        )}

        {step === "complete" && error && (
          <p className="mt-6 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            {error}
          </p>
        )}

        {step === "complete" && !error && (
          <p className="mt-6 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            Password reset successfully.
          </p>
        )}

        <Link
          to="/login"
          className="mt-7 flex items-center justify-center gap-2 text-sm font-semibold text-indigo-600 hover:underline"
        >
          <ArrowLeft size={16} />
          Back to login
        </Link>
      </div>
    </div>
  );
}