import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { updateUserProfile } from "../../services/userService";

const INTERESTS = [
  "Reading",
  "Music",
  "Sports",
  "Cooking",
  "Travel",
  "Movies",
  "Fitness",
  "Gaming",
  "Technology",
  "Photography",
];

export default function AboutMe() {
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuth();

  const [bio, setBio] = useState(user?.aboutMe || user?.bio || "");
  const [interests, setInterests] = useState(user?.interests || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const toggleInterest = (interest) => {
    setInterests((current) =>
      current.includes(interest)
        ? current.filter((item) => item !== interest)
        : [...current, interest]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (bio.trim().length < 20) {
      setError("Please write at least 20 characters about yourself.");
      return;
    }

    try {
      setLoading(true);

      const data = await updateUserProfile({ aboutMe: bio, interests }, token);
      if (data.user) {
        updateUser(data.user);
      }

      navigate("/onboarding/lifestyle");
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
          STEP 2 OF 5
        </p>

        <h1 className="text-3xl font-bold text-gray-900">About yourself</h1>

        <p className="mt-2 text-gray-500">
          Help potential roommates understand your personality.
        </p>

        <div className="mt-6 h-2 rounded-full bg-gray-200">
          <div className="h-2 w-2/5 rounded-full bg-indigo-600" />
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-7">
          <div>
            <label className="mb-2 block font-semibold">
              Introduce yourself
            </label>

            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={5}
              maxLength={500}
              placeholder="Tell us about your personality, work or studies, and what kind of living environment you prefer..."
              className="w-full rounded-lg border border-gray-300 p-4 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              required
            />

            <p className="mt-1 text-right text-sm text-gray-400">
              {bio.length}/500 characters
            </p>
          </div>

          <div>
            <label className="mb-3 block font-semibold">
              Select your interests
            </label>

            <div className="flex flex-wrap gap-3">
              {INTERESTS.map((interest) => {
                const selected = interests.includes(interest);

                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                      selected
                        ? "border-indigo-600 bg-indigo-600 text-white"
                        : "border-gray-300 text-gray-700 hover:border-indigo-500"
                    }`}
                  >
                    {interest}
                  </button>
                );
              })}
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => navigate("/onboarding/basic-info")}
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