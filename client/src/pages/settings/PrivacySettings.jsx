import { useEffect, useState } from "react";
import { Eye, EyeOff, ShieldCheck, Phone, Save } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function PrivacySettings() {
  const { user, token, updateUser } = useAuth();

  const [settings, setSettings] = useState({
    profileVisibility: "PUBLIC",
    showAge: true,
    showOccupation: true,
    allowConnectionRequests: true,
    contactSharing: "AFTER_ACCEPTANCE",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (user?.privacySettings) {
      setSettings((current) => ({
        ...current,
        ...user.privacySettings,
      }));
    }
  }, [user]);

  const handleToggle = (name) => {
    setSettings((current) => ({
      ...current,
      [name]: !current[name],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/users/privacy-settings`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save privacy settings.");
      }

      if (data.user && updateUser) {
        updateUser(data.user);
      }

      setSuccess("Privacy settings saved successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const ToggleRow = ({ title, description, name }) => (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-5 last:border-0">
      <div>
        <p className="font-semibold text-gray-900">{title}</p>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={settings[name]}
        onClick={() => handleToggle(name)}
        className={`relative h-7 w-12 shrink-0 rounded-full transition ${
          settings[name] ? "bg-indigo-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white transition ${
            settings[name] ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-indigo-600" size={30} />
            <h1 className="text-3xl font-bold text-gray-900">
              Privacy settings
            </h1>
          </div>

          <p className="mt-2 text-gray-500">
            Control what other RoomVibe members can see.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <Eye className="text-indigo-600" size={22} />
              <h2 className="text-lg font-bold">Profile visibility</h2>
            </div>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold">
                Who can view your profile?
              </label>

              <select
                value={settings.profileVisibility}
                onChange={(e) =>
                  setSettings((current) => ({
                    ...current,
                    profileVisibility: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              >
                <option value="PUBLIC">
                  All eligible RoomVibe members
                </option>
                <option value="CONNECTED">Connected members only</option>
                <option value="PRIVATE">Private</option>
              </select>
            </div>

            <div className="mt-5">
              <ToggleRow
                title="Show age"
                description="Allow other members to see your age."
                name="showAge"
              />

              <ToggleRow
                title="Show occupation"
                description="Allow other members to see your occupation."
                name="showOccupation"
              />

              <ToggleRow
                title="Allow connection requests"
                description="Allow other members to send you connection requests."
                name="allowConnectionRequests"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-gray-200 bg-white p-6">
            <div className="flex items-center gap-3">
              <Phone className="text-indigo-600" size={22} />
              <h2 className="text-lg font-bold">Contact sharing</h2>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Your phone number should not be visible to other members by
              default.
            </p>

            <div className="mt-5">
              <label className="mb-2 block text-sm font-semibold">
                Contact-sharing preference
              </label>

              <select
                value={settings.contactSharing}
                onChange={(e) =>
                  setSettings((current) => ({
                    ...current,
                    contactSharing: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500"
              >
                <option value="AFTER_ACCEPTANCE">
                  Only after connection acceptance
                </option>
                <option value="MUTUAL_CONSENT">
                  Only with mutual consent
                </option>
                <option value="NEVER">Never share my contact</option>
              </select>
            </div>
          </section>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <div className="flex items-start gap-3">
              <EyeOff className="mt-0.5 shrink-0 text-blue-600" size={20} />
              <p className="text-sm leading-6 text-blue-800">
                These are your display preferences. RoomVibe's backend must
                independently enforce profile visibility and contact-sharing
                permissions on every relevant API request.
              </p>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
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
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Save size={18} />
            {loading ? "Saving..." : "Save privacy settings"}
          </button>
        </form>
      </div>
    </div>
  );
}