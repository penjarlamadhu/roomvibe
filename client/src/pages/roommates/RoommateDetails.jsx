import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  User,
  Heart,
  MessageCircle,
  CheckCircle,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../../components/common/Loader";
import MatchScore from "../../components/matching/MatchScore";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function RoommateDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();

  const [roommate, setRoommate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchRoommate = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/users/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load roommate profile.");
        }

        setRoommate(data.user || data.data || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRoommate();
  }, [id, token]);

  const sendConnectionRequest = async () => {
    try {
      setSending(true);
      setError("");
      setSuccess("");

      const response = await fetch(`${API_URL}/connections/${id}/request`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          message: "Hi! I would like to connect with you on RoomVibe.",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to send connection request."
        );
      }

      setSuccess("Connection request sent successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <Loader />
      </div>
    );
  }

  if (error && !roommate) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-16">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-bold">Unable to load profile</h2>
          <p className="mt-3 text-red-600">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-6 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  const lifestyle = roommate?.lifestyle || {};
  const interests = roommate?.interests || [];
  const isOwnProfile =
    String(user?._id || user?.id) === String(id);

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          to="/roommates"
          className="mb-6 inline-flex items-center gap-2 font-medium text-gray-600 hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to roommates
        </Link>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="h-36 bg-gradient-to-r from-indigo-600 to-purple-600" />

          <div className="px-6 pb-8 md:px-10">
            <div className="-mt-14 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-4">
                {roommate.profileImage ? (
                  <img
                    src={roommate.profileImage}
                    alt={roommate.fullName || "Roommate"}
                    className="h-28 w-28 rounded-2xl border-4 border-white bg-white object-cover"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-indigo-100 text-4xl font-bold text-indigo-600">
                    {(roommate.fullName || roommate.name || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </div>
                )}

                <div className="pb-2">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {roommate.fullName || roommate.name || "RoomVibe member"}
                  </h1>

                  {roommate.isVerified && (
                    <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-green-600">
                      <CheckCircle size={15} />
                      Verified member
                    </span>
                  )}
                </div>
              </div>

              {!isOwnProfile && (
                <button
                  onClick={sendConnectionRequest}
                  disabled={sending}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Heart size={18} />
                  {sending ? "Sending..." : "Connect"}
                </button>
              )}
            </div>

            {success && (
              <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                {success}
              </p>
            )}

            {error && (
              <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                <MapPin className="text-indigo-600" />
                <div>
                  <p className="text-xs text-gray-500">Location</p>
                  <p className="font-medium">
                    {[roommate.city, roommate.state].filter(Boolean).join(", ") ||
                      "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                <Briefcase className="text-indigo-600" />
                <div>
                  <p className="text-xs text-gray-500">Occupation</p>
                  <p className="font-medium">
                    {roommate.occupation || "Not specified"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                <User className="text-indigo-600" />
                <div>
                  <p className="text-xs text-gray-500">Age</p>
                  <p className="font-medium">
                    {roommate.age || "Not shared"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
                <MessageCircle className="text-indigo-600" />
                <div>
                  <p className="text-xs text-gray-500">Member type</p>
                  <p className="font-medium">
                    {roommate.role || "RoomVibe member"}
                  </p>
                </div>
              </div>
            </div>

            <section className="mt-9">
              <h2 className="text-xl font-bold">About</h2>
              <p className="mt-3 whitespace-pre-line leading-7 text-gray-600">
                {roommate.bio || "This member hasn't added an introduction yet."}
              </p>
            </section>

            <section className="mt-9">
              <h2 className="text-xl font-bold">Interests</h2>

              {interests.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-gray-500">
                  No interests added yet.
                </p>
              )}
            </section>

            <section className="mt-9">
              <h2 className="text-xl font-bold">Lifestyle</h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {[
                  ["Cleanliness", lifestyle.cleanliness],
                  ["Sleep schedule", lifestyle.sleepSchedule],
                  ["Smoking", lifestyle.smoking],
                  ["Drinking", lifestyle.drinking],
                  ["Social preference", lifestyle.socialPreference],
                  ["Food preference", lifestyle.foodPreference],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-gray-200 p-4"
                  >
                    <p className="text-sm text-gray-500">{label}</p>
                    <p className="mt-1 font-semibold text-gray-900">
                      {value
                        ? value.replaceAll("_", " ").toLowerCase()
                        : "Not specified"}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {roommate.score !== undefined && (
              <section className="mt-9">
                <h2 className="mb-4 text-xl font-bold">
                  Lifestyle compatibility
                </h2>
                <MatchScore
                  score={roommate.score}
                  breakdown={roommate.breakdown}
                />
              </section>
            )}

            <p className="mt-9 rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600">
              Your contact details are not displayed here. RoomVibe only
              supports contact sharing after the required consent process.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}