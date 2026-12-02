
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import Button from "../../components/common/Button";
import { getProfileCompletion } from "../../services/userService";

function CompleteProfile() {
  const navigate = useNavigate();
  const { token, updateUser } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleComplete = async () => {
    setLoading(true);
    setError("");

    try {
      const completion = await getProfileCompletion(token);
      updateUser({ isProfileComplete: completion.isComplete });

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mb-5 text-6xl">🎉</div>

        <h1 className="mb-3 text-3xl font-bold text-slate-900">
          You're All Set!
        </h1>

        <p className="mb-8 text-slate-600">
          Your RoomVibe profile is ready. Start discovering rooms and
          compatible roommates.
        </p>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </p>
        )}

        <Button onClick={handleComplete} disabled={loading}>
          {loading ? "Completing..." : "Go to Dashboard"}
        </Button>
      </div>
    </div>
  );
}

export default CompleteProfile;
