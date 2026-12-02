import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, UserRound, Save } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function MyProfile() {
  const { user, token, updateUser, isDemoMode } = useAuth();

  const [form, setForm] = useState({
    fullName: "",
    age: "",
    gender: "",
    occupation: "",
    city: "",
    state: "",
    bio: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setForm({
      fullName: user?.name || user?.fullName || "",
      age: user?.age || "",
      gender: user?.gender || "",
      occupation: user?.occupation || "",
      city: user?.city || "",
      state: user?.state || "",
      bio: user?.aboutMe || user?.bio || "",
    });
  }, [user]);

  const handleChange = (e) => {
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.age && (Number(form.age) < 18 || Number(form.age) > 100)) {
      setError("Age must be between 18 and 100.");
      return;
    }

    if (isDemoMode) {
      setSuccess("Profile changes are disabled in preview mode.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/users/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: form.fullName.trim(),
          age: form.age ? Number(form.age) : undefined,
          gender: form.gender || undefined,
          occupation: form.occupation || undefined,
          city: form.city.trim(),
          state: form.state.trim(),
          aboutMe: form.bio,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      const updatedUser = data.user || data.data;

      if (updatedUser && updateUser) {
        updateUser(updatedUser);
      }

      setSuccess("Profile updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My profile</h1>
          <p className="mt-2 text-gray-500">
            Keep your personal information up to date.
          </p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <div className="mb-8 flex items-center gap-4">
            {user?.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.fullName || "Profile"}
                className="h-20 w-20 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                <UserRound size={36} />
              </div>
            )}

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {user?.name || user?.fullName || "Your profile"}
              </h2>
              <p className="text-sm text-gray-500">{user?.email}</p>
              <p className="mt-1 text-xs text-gray-400">
                Profile photo upload can be connected to Cloudinary later.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Full name
                </label>
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Age
                </label>
                <input
                  type="number"
                  name="age"
                  value={form.age}
                  onChange={handleChange}
                  min="18"
                  max="100"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Gender
                </label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="NON_BINARY">Non-binary</option>
                  <option value="PREFER_NOT_TO_SAY">
                    Prefer not to say
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Occupation
                </label>
                <select
                  name="occupation"
                  value={form.occupation}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="">Select occupation</option>
                  <option value="STUDENT">Student</option>
                  <option value="EMPLOYEE">
                    Working professional
                  </option>
                  <option value="FREELANCER">Freelancer</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  City
                </label>
                <input
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  State
                </label>
                <input
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                About me
              </label>
              <textarea
                name="bio"
                value={form.bio}
                onChange={handleChange}
                rows={5}
                maxLength={500}
                placeholder="Tell people about yourself..."
                className={inputClass}
              />
              <p className="mt-1 text-right text-xs text-gray-400">
                {form.bio.length}/500 characters
              </p>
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
              {loading ? "Saving..." : "Save profile"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}