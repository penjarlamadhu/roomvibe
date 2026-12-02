import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { updatePreferences } from "../../services/userService";

export default function Preferences() {
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuth();

  const [form, setForm] = useState({
    preferredGender: user?.preferences?.preferredGender || "ANY",
    minBudget: user?.preferences?.minBudget || "",
    maxBudget: user?.preferences?.maxBudget || "",
    stayDuration: user?.preferences?.stayDuration || "",
    preferredCity: user?.preferences?.preferredAreas?.[0] || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const minBudget = Number(form.minBudget);
    const maxBudget = Number(form.maxBudget);

    if (minBudget <= 0 || maxBudget <= 0 || maxBudget < minBudget) {
      setError("Enter a valid budget range.");
      return;
    }

    try {
      setLoading(true);

      const data = await updatePreferences(
        {
          preferredGender: form.preferredGender,
          preferredAreas: [form.preferredCity.trim()],
          minBudget,
          maxBudget,
          stayDuration: form.stayDuration,
        },
        token
      );
      if (data.user) {
        updateUser(data.user);
      }

      navigate("/onboarding/complete-profile");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm md:p-10">
        <p className="mb-2 text-sm font-semibold text-indigo-600">
          STEP 4 OF 5
        </p>

        <h1 className="text-3xl font-bold text-gray-900">
          Roommate preferences
        </h1>

        <p className="mt-2 text-gray-500">
          Tell us what you are looking for in a roommate and living arrangement.
        </p>

        <div className="mt-6 h-2 rounded-full bg-gray-200">
          <div className="h-2 w-4/5 rounded-full bg-indigo-600" />
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div>
            <label className="mb-2 block font-semibold">
              Preferred roommate gender
            </label>

            <select
              className={inputClass}
              name="preferredGender"
              value={form.preferredGender}
              onChange={handleChange}
              required
            >
              <option value="ANY">No preference</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              Monthly budget (₹)
            </label>

            <div className="grid grid-cols-2 gap-4">
              <input
                className={inputClass}
                type="number"
                name="minBudget"
                value={form.minBudget}
                onChange={handleChange}
                placeholder="Minimum"
                min="1"
                required
              />

              <input
                className={inputClass}
                type="number"
                name="maxBudget"
                value={form.maxBudget}
                onChange={handleChange}
                placeholder="Maximum"
                min="1"
                required
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              Preferred stay duration
            </label>

            <select
              className={inputClass}
              name="stayDuration"
              value={form.stayDuration}
              onChange={handleChange}
              required
            >
              <option value="">Select duration</option>
              <option value="1_3_MONTHS">Short term (1–3 months)</option>
              <option value="3_6_MONTHS">Medium term (3–6 months)</option>
              <option value="6_12_MONTHS">Long term (6–12 months)</option>
              <option value="12_PLUS_MONTHS">12+ months</option>
              <option value="FLEXIBLE">Flexible</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-semibold">
              Preferred city
            </label>

            <input
              className={inputClass}
              name="preferredCity"
              value={form.preferredCity}
              onChange={handleChange}
              placeholder="e.g. Hyderabad"
              required
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate("/onboarding/lifestyle")}
              className="w-1/3 rounded-lg border border-gray-300 px-4 py-3 font-semibold text-gray-700"
            >
              Back
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? "Saving..." : "Save and continue"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}