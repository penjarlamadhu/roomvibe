import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, SlidersHorizontal, Users } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import MatchScore from "../../components/matching/MatchScore";
import Loader from "../../components/common/Loader";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function FindRoommate() {
  const { token, isDemoMode } = useAuth();

  const [roommates, setRoommates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    city: "",
    minBudget: "",
    maxBudget: "",
    gender: "",
  });

  const fetchRoommates = useCallback(async () => {
    if (isDemoMode) {
      setRoommates([]);
      setError("");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const query = new URLSearchParams();

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== "") query.append(key, value);
      });

      const response = await fetch(
        `${API_URL}/matching/roommates?${query.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load roommates.");
      }

      setRoommates(data.roommates || data.matches || data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters, token, isDemoMode]);

  useEffect(() => {
    fetchRoommates();
  }, [fetchRoommates]);

  const handleChange = (e) => {
    setFilters((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      city: "",
      minBudget: "",
      maxBudget: "",
      gender: "",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <p className="font-semibold text-indigo-600">ROOMVIBE DISCOVERY</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900">
            Find your roommate
          </h1>
          <p className="mt-2 text-gray-500">
            Discover people whose lifestyle and living preferences match yours.
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal size={20} className="text-indigo-600" />
            <h2 className="font-semibold text-gray-900">Search filters</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                City
              </label>
              <input
                name="city"
                value={filters.city}
                onChange={handleChange}
                placeholder="Enter city"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Minimum budget (₹)
              </label>
              <input
                type="number"
                name="minBudget"
                value={filters.minBudget}
                onChange={handleChange}
                min="0"
                placeholder="Minimum"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Maximum budget (₹)
              </label>
              <input
                type="number"
                name="maxBudget"
                value={filters.maxBudget}
                onChange={handleChange}
                min="0"
                placeholder="Maximum"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Gender preference
              </label>
              <select
                name="gender"
                value={filters.gender}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-indigo-500"
              >
                <option value="">Any</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={fetchRoommates}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              <Search size={18} />
              Apply filters
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Clear filters
            </button>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            Potential roommates
          </h2>
          <span className="text-sm text-gray-500">
            {roommates.length} results
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            {error}
            <button
              onClick={fetchRoommates}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : roommates.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <Users className="mx-auto text-gray-400" size={42} />
            <h3 className="mt-4 text-lg font-semibold">
              No roommates found
            </h3>
            <p className="mt-2 text-gray-500">
              {isDemoMode
                ? "Roommate profiles aren't available in preview mode. Room listings you create appear under Find Rooms."
                : "Try changing your search filters."}
            </p>
            {isDemoMode && (
              <Link
                to="/rooms"
                className="mt-5 inline-flex rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
              >
                Browse room listings
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {roommates.map((roommate) => {
              const person = roommate.user || roommate;
              const id = person._id || person.id;

              return (
                <article
                  key={id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="p-5">
                    <div className="flex items-center gap-4">
                      {person.profileImage ? (
                        <img
                          src={person.profileImage}
                          alt={person.fullName || "Roommate"}
                          className="h-16 w-16 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-600">
                          {(person.fullName || person.name || "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h3 className="truncate text-lg font-bold text-gray-900">
                          {person.fullName || person.name || "RoomVibe member"}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {person.occupation || "Member"}
                        </p>
                        <p className="mt-1 flex items-center gap-1 text-sm text-gray-500">
                          <MapPin size={14} />
                          {person.city || "Location not specified"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">About</p>
                      <p className="mt-1 line-clamp-3 text-sm text-gray-700">
                        {person.bio || "This member hasn't added a bio yet."}
                      </p>
                    </div>

                    {roommate.score !== undefined && (
                      <div className="mt-4">
                        <MatchScore
                          score={roommate.score}
                          breakdown={roommate.breakdown}
                        />
                      </div>
                    )}

                    <div className="mt-5 flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {person.age ? `${person.age} years old` : "Age not shared"}
                      </span>

                      <Link
                        to={`/roommates/${id}`}
                        className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                      >
                        View profile
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}