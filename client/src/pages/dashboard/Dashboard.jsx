
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Home,
  Users,
  MessageCircle,
  Heart,
  Search,
  PlusCircle,
  ArrowRight,
  UserRound,
  RefreshCw,
} from "lucide-react";

import useAuth from "../../hooks/useAuth";
import { getProfileCompletion } from "../../services/userService";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const Dashboard = () => {
  const { user, token, updateUser } = useAuth();
  const emailVerified = user?.verification?.emailVerified === true;
  const isVerified = emailVerified;

  const [stats, setStats] = useState({
    listings: 0,
    receivedRequests: 0,
    sentRequests: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [profilePercentage, setProfilePercentage] = useState(
    user?.isProfileComplete ? 100 : 0
  );

  const fetchDashboardData = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const endpoints = [
        `${API_URL}/listings/my-listings`,
      ];
      if (isVerified) {
        endpoints.push(
          `${API_URL}/connections/received`,
          `${API_URL}/connections/sent`
        );
      }

      const responses = await Promise.all(
        endpoints.map((url) =>
          fetch(url, { headers }).then(async (response) => {
            const result = await response.json();

            if (!response.ok) {
              throw new Error(
                result.message || "Unable to load dashboard data."
              );
            }

            return result;
          })
        )
      );

      const extractArray = (result, keys) => {
        let data = result.data ?? result;

        for (const key of keys) {
          if (Array.isArray(data)) return data;
          data = data?.[key];
        }

        return Array.isArray(data) ? data : [];
      };

      const listings = extractArray(responses[0], [
        "listings",
      ]);

      const received = isVerified
        ? extractArray(responses[1], ["connections", "requests"])
        : [];
      const sent = isVerified
        ? extractArray(responses[2], ["connections", "requests"])
        : [];

      setStats({
        listings: listings.length,
        receivedRequests: received.filter(
          (item) => item.status === "PENDING"
        ).length,
        sentRequests: sent.length,
      });
    } catch (err) {
      setError(err.message || "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, [token, isVerified]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  useEffect(() => {
    let active = true;

    if (!token) return undefined;

    getProfileCompletion(token)
      .then((completion) => {
        if (!active) return;
        setProfilePercentage(completion.percentage);
        updateUser({ isProfileComplete: completion.isComplete });
      })
      .catch((err) => {
        if (active) {
          setError(err.message || "Unable to load profile completion.");
        }
      });

    return () => {
      active = false;
    };
  }, [token, updateUser]);

  const statCards = [
    {
      title: "My Listings",
      value: stats.listings,
      icon: Home,
      color: "bg-blue-50 text-blue-600",
      link: "/rooms",
    },
    {
      title: "Received Requests",
      value: stats.receivedRequests,
      icon: Users,
      color: "bg-green-50 text-green-600",
      link: "/connections",
    },
    {
      title: "Sent Requests",
      value: stats.sentRequests,
      icon: MessageCircle,
      color: "bg-purple-50 text-purple-600",
      link: "/connections",
    },
  ];

  const quickActions = [
    {
      title: "Find a Room",
      description: "Discover rooms that match your budget.",
      icon: Search,
      link: "/rooms",
    },
    {
      title: "Find Roommates",
      description: "Discover people with compatible lifestyles.",
      icon: Users,
      link: "/roommates",
    },
    {
      title: "Create Listing",
      description: "Share your available room with others.",
      icon: PlusCircle,
      link: "/rooms/create",
    },
    {
      title: "View Messages",
      description: "Chat with your accepted connections.",
      icon: MessageCircle,
      link: "/chat",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">

      {/* Welcome Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-6 md:p-8 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div>
            <p className="text-indigo-100 text-sm">
              Welcome back,
            </p>

            <h1 className="text-2xl md:text-3xl font-bold mt-1">
              {user?.name || "RoomVibe Member"}!
            </h1>

            <p className="text-indigo-100 text-sm mt-3">
              Find your perfect room and compatible roommate.
            </p>
          </div>

          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
            <UserRound size={34} />
          </div>
        </div>
      </section>

      {user?.verification && !isVerified && (
        <section
          role="status"
          className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="font-semibold text-amber-900">
              Verify your account
            </h2>
            <p className="mt-1 text-sm text-amber-800">
              Verify your email address to use connections and chat.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {!emailVerified && (
              <Link
                to="/verify-email"
                state={{
                  email: user.email,
                  userId: user.id || user._id,
                }}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Verify Email
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Error Message */}
      {error && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-red-50 border border-red-200 text-red-700 rounded-lg p-4">
          <p className="text-sm">{error}</p>

          <button
            type="button"
            onClick={fetchDashboardData}
            className="text-sm font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Profile Status */}
      <section className="bg-white border rounded-2xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Your Profile
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {profilePercentage === 100
                ? "Your profile is complete."
                : `Your profile is ${profilePercentage}% complete. Complete it to improve your roommate discovery experience.`}
            </p>
          </div>

          <Link
            to="/settings/profile"
            className="inline-flex items-center gap-2 text-indigo-600 font-medium text-sm hover:text-indigo-700"
          >
            {user?.isProfileComplete
              ? "View Profile"
              : "Complete Profile"}
            <ArrowRight size={16} />
          </Link>
        </div>

        <div
          className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden"
          role="progressbar"
          aria-label="Profile completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={profilePercentage}
        >
          <div
            className={`h-full rounded-full transition-all ${
              profilePercentage === 100 ? "bg-green-500" : "bg-indigo-500"
            }`}
            style={{ width: `${profilePercentage}%` }}
          />
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            Your Activity
          </h2>

          <button
            type="button"
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;

            return (
              <Link
                to={card.link}
                key={card.title}
                className="bg-white border rounded-2xl p-5 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-xl ${card.color}`}>
                    <Icon size={23} />
                  </div>

                  <ArrowRight
                    size={18}
                    className="text-gray-400"
                  />
                </div>

                <p className="text-sm text-gray-500 mt-4">
                  {card.title}
                </p>

                <h3 className="text-3xl font-bold text-gray-900 mt-1">
                  {loading ? "..." : card.value}
                </h3>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="text-lg font-bold text-gray-900 mb-4">
          Quick Actions
        </h2>

        <div className="grid sm:grid-cols-2 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <Link
                to={action.link}
                key={action.title}
                className="flex items-center gap-4 bg-white border rounded-2xl p-5 hover:border-indigo-300 hover:shadow-md transition"
              >
                <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Icon size={23} />
                </div>

                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {action.title}
                  </h3>

                  <p className="text-xs text-gray-500 mt-1">
                    {action.description}
                  </p>
                </div>

                <ArrowRight
                  size={18}
                  className="text-gray-400"
                />
              </Link>
            );
          })}
        </div>
      </section>

      {/* Saved Profiles */}
      <section className="bg-white border rounded-2xl p-5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-pink-50 text-pink-600 rounded-xl">
            <Heart size={22} />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900">
              Saved Profiles
            </h3>

            <p className="text-sm text-gray-500 mt-1">
              View your favorite roommates and rooms.
            </p>
          </div>
        </div>

        <Link
          to="/saved"
          className="text-indigo-600 text-sm font-medium whitespace-nowrap"
        >
          View Saved
        </Link>
      </section>

    </div>
  );
};

export default Dashboard;
