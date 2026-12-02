import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, Mail, RefreshCw } from "lucide-react";
import { verifyEmail, resendEmailOTP } from "../../services/authService";
import { useAuth } from "../../hooks/useAuth";

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { completeAuthentication } = useAuth();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const data = await verifyEmail(email.trim().toLowerCase(), otp);

      if (!data.token || !data.user) {
        throw new Error("Email verification did not return an authenticated session.");
      }

      setSuccess(data.message || "Email verified successfully.");

      completeAuthentication(data);
      setTimeout(() => {
        navigate(
          data.user.isProfileComplete
            ? "/dashboard"
            : "/onboarding/basic-info",
          { replace: true }
        );
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setSuccess("");

    try {
      setResending(true);

      const data = await resendEmailOTP(email.trim().toLowerCase());

      setSuccess(data.message || "A new verification code has been requested.");
    } catch (err) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-sm">
        <Link to="/" className="flex items-center justify-center gap-2">
          <Home className="text-indigo-600" size={30} />
          <span className="text-2xl font-bold">RoomVibe</span>
        </Link>

        <div className="mt-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
            <Mail size={30} />
          </div>

          <h1 className="mt-5 text-3xl font-bold">Verify your email</h1>
          <p className="mt-2 text-gray-500">
            Enter the verification code sent to your email address.
          </p>
          {location.state?.emailSent === false && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
              The email service could not send your code. Check the email
              service configuration or use Resend verification code.
            </p>
          )}
        </div>

        <form onSubmit={handleVerify} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Verification code
            </label>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={(e) =>
                setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
              placeholder="Enter 6-digit code"
              maxLength={6}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-center text-xl tracking-[0.5em] outline-none focus:border-indigo-500"
            />
          </div>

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
            disabled={loading || otp.length !== 6}
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify email"}
          </button>
        </form>

        <button
          type="button"
          onClick={handleResend}
          disabled={resending || !email}
          className="mt-5 flex w-full items-center justify-center gap-2 text-sm font-semibold text-indigo-600 hover:underline disabled:opacity-50"
        >
          <RefreshCw size={16} />
          {resending ? "Requesting..." : "Resend verification code"}
        </button>

        <Link
          to="/register"
          className="mt-5 block text-center text-sm text-gray-500 hover:text-indigo-600"
        >
          Back to registration
        </Link>
      </div>
    </div>
  );
}