import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getCurrentUser, updateUserProfile } from "../../services/userService";

export default function BasicInfo() {
  const navigate = useNavigate();
  const { user, token, updateUser } = useAuth();

  const [form, setForm] = useState({
    fullName: user?.name || user?.fullName || "",
    age: user?.age || "",
    gender: user?.gender || "",
    occupation: user?.occupation || "",
    city: user?.city || "",
    state: user?.state || "",
  });

  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(Boolean(token));
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    if (!token) {
      setLoadingProfile(false);
      return () => {
        active = false;
      };
    }

    setLoadingProfile(true);
    getCurrentUser(token)
      .then(({ user: profile }) => {
        if (!profile) {
          throw new Error("Unable to load your profile.");
        }

        if (active) {
          setForm({
            fullName: profile.name || "",
            age: profile.age || "",
            gender: profile.gender || "",
            occupation: profile.occupation || "",
            city: profile.city || "",
            state: profile.state || "",
          });
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load your profile.");
        }
      })
      .finally(() => {
        if (active) {
          setLoadingProfile(false);
        }
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (Number(form.age) < 18 || Number(form.age) > 100) {
      setError("Age must be between 18 and 100.");
      return;
    }

    try {
      setLoading(true);

      const data = await updateUserProfile(
        {
          name: form.fullName.trim(),
          age: Number(form.age),
          gender: form.gender,
          occupation: form.occupation,
          city: form.city.trim(),
          state: form.state.trim(),
        },
        token
      );

      if (data.user) {
        updateUser(data.user);
      }

      navigate("/onboarding/about-me");
    } catch (err) {
      setError(err.message || "Unable to save your information.");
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
          STEP 1 OF 5
        </p>

        <h1 className="text-3xl font-bold text-gray-900">
          Basic information
        </h1>

        <p className="mt-2 text-gray-500">
          Tell us a little about yourself.
        </p>

        <div className="mt-6 h-2 rounded-full bg-gray-200">
          <div className="h-2 w-1/5 rounded-full bg-indigo-600" />
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block font-medium">Full name</label>
            <input
              className={inputClass}
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Age</label>
            <input
              className={inputClass}
              type="number"
              name="age"
              value={form.age}
              onChange={handleChange}
              min="18"
              max="100"
              placeholder="Enter your age"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Gender</label>
            <select
              className={inputClass}
              name="gender"
              value={form.gender}
              onChange={handleChange}
              required
            >
              <option value="">Select gender</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="NON_BINARY">Non-binary</option>
              <option value="PREFER_NOT_TO_SAY">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">Occupation</label>
            <select
              className={inputClass}
              name="occupation"
              value={form.occupation}
              onChange={handleChange}
              required
            >
              <option value="">Select occupation</option>
              <option value="STUDENT">Student</option>
              <option value="EMPLOYEE">Working professional</option>
              <option value="FREELANCER">Freelancer</option>
              <option value="OTHER">Other</option>
            </select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">City</label>
              <input
                className={inputClass}
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Hyderabad"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">State</label>
              <input
                className={inputClass}
                name="state"
                value={form.state}
                onChange={handleChange}
                placeholder="e.g. Telangana"
                required
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading || loadingProfile}
            className="w-full rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loadingProfile
              ? "Loading profile..."
              : loading
                ? "Saving..."
                : "Save and continue"}
          </button>
        </form>
      </div>
    </div>
  );
}