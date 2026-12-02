import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { updateLifestyle } from "../../services/userService";

export default function Lifestyle() {
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuth();

  const [form, setForm] = useState({
    cleanliness: user?.lifestyle?.cleanliness || "",
    sleepSchedule: user?.lifestyle?.sleepSchedule || "",
    smoking: user?.lifestyle?.smoking || "",
    drinking: user?.lifestyle?.drinking || "",
    personality: user?.lifestyle?.personality || "",
    foodPreference: user?.lifestyle?.foodPreference || "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const fields = [
    {
      name: "cleanliness",
      label: "How clean do you like your living space?",
      options: [
        ["VERY_CLEAN", "Very clean"],
        ["MODERATE", "Moderately clean"],
        ["RELAXED", "Relaxed about mess"],
      ],
    },
    {
      name: "sleepSchedule",
      label: "What is your usual sleep schedule?",
      options: [
        ["EARLY_SLEEPER", "Early sleeper"],
        ["NIGHT_OWL", "Night owl"],
        ["FLEXIBLE", "Flexible"],
      ],
    },
    {
      name: "smoking",
      label: "Do you smoke?",
      options: [
        ["NO", "No"],
        ["YES", "Yes"],
        ["PREFER_NON_SMOKER", "Prefer not to live with smokers"],
      ],
    },
    {
      name: "drinking",
      label: "Do you drink alcohol?",
      options: [
        ["NO", "No"],
        ["YES", "Yes"],
        ["OCCASIONAL", "Occasionally"],
      ],
    },
    {
      name: "personality",
      label: "What kind of social environment do you prefer?",
      options: [
        ["INTROVERT", "Quiet and private"],
        ["EXTROVERT", "Social and outgoing"],
        ["AMBIVERT", "A balance of both"],
      ],
    },
    {
      name: "foodPreference",
      label: "What is your food preference?",
      options: [
        ["VEGETARIAN", "Vegetarian"],
        ["NON_VEGETARIAN", "Non-vegetarian"],
        ["BOTH", "No preference"],
      ],
    },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const data = await updateLifestyle(form, token);
      if (data.user) {
        updateUser(data.user);
      }

      navigate("/onboarding/preferences");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-6 shadow-sm md:p-10">
        <p className="mb-2 text-sm font-semibold text-indigo-600">
          STEP 3 OF 5
        </p>

        <h1 className="text-3xl font-bold text-gray-900">
          Your lifestyle
        </h1>

        <p className="mt-2 text-gray-500">
          These details help us find roommates with compatible habits.
        </p>

        <div className="mt-6 h-2 rounded-full bg-gray-200">
          <div className="h-2 w-3/5 rounded-full bg-indigo-600" />
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {fields.map((field) => (
            <div key={field.name}>
              <label className="mb-2 block font-semibold">
                {field.label}
              </label>

              <select
                name={field.name}
                value={form[field.name]}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Choose an option</option>

                {field.options.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate("/onboarding/about-me")}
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