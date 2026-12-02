import { useState } from "react";
import { Link } from "react-router-dom";
import { Lock, Mail, Trash2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AccountSettings() {
  const { user, token, logout } = useAuth();

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handlePasswordChange = (e) => {
    setPasswords((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (passwords.newPassword.length < 8) {
      setError("New password must contain at least 8 characters.");
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/auth/change-password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to change password.");
      }

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      setSuccess("Password changed successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your account? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeleting(true);
      setError("");

      const response = await fetch(`${API_URL}/users/account`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete account.");
      }

      await logout();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900">
          Account settings
        </h1>
        <p className="mt-2 text-gray-500">
          Manage your account security and access.
        </p>

        {error && (
          <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {success && (
          <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}

        <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <Mail className="text-indigo-600" size={23} />
            <h2 className="text-lg font-bold">Account information</h2>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <p className="text-sm text-gray-500">Registered email</p>
              <p className="mt-1 font-medium text-gray-900">
                {user?.email || "Email not available"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Email verification</p>
              <p className="mt-1 font-medium text-gray-900">
                {user?.verification?.emailVerified ? "Verified" : "Not verified"}
              </p>
            </div>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <Lock className="text-indigo-600" size={23} />
            <h2 className="text-lg font-bold">Change password</h2>
          </div>

          <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Current password
              </label>
              <input
                type="password"
                name="currentPassword"
                value={passwords.currentPassword}
                onChange={handlePasswordChange}
                autoComplete="current-password"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                New password
              </label>
              <input
                type="password"
                name="newPassword"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                minLength={8}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Confirm new password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={passwords.confirmPassword}
                onChange={handlePasswordChange}
                autoComplete="new-password"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? "Updating..." : "Update password"}
            </button>
          </form>
        </section>

        <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-indigo-600" size={23} />
            <h2 className="text-lg font-bold">Privacy and security</h2>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Manage who can see your profile and when contact information can
            be shared.
          </p>

          <Link
            to="/settings/privacy"
            className="mt-4 inline-block font-semibold text-indigo-600 hover:underline"
          >
            Open privacy settings
          </Link>
        </section>

        <section className="mt-6 rounded-2xl border border-red-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <Trash2 className="text-red-600" size={23} />
            <h2 className="text-lg font-bold text-red-700">
              Delete account
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Account deletion is permanent. Make sure you understand the
            consequences before proceeding.
          </p>

          <button
            type="button"
            onClick={handleDeleteAccount}
            disabled={deleting}
            className="mt-5 rounded-lg border border-red-300 px-5 py-3 font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete my account"}
          </button>
        </section>
      </div>
    </div>
  );
}