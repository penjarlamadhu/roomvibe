import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  BedDouble,
  SlidersHorizontal,
  Heart,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../../components/common/Loader";
import { getPreviewListings } from "../../utils/previewListings";
import {
  getPreviewSavedListingIds,
  togglePreviewSavedListing,
} from "../../utils/previewSavedListings";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EMPTY_FILTERS = {
  city: "",
  minRent: "",
  maxRent: "",
  roomType: "",
  duration: "",
};

export default function FindRoom() {
  const { token, isDemoMode } = useAuth();

  const [rooms, setRooms] = useState([]);
  const [savedListingIds, setSavedListingIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");

  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);

  const fetchRooms = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (isDemoMode) {
        const city = appliedFilters.city.trim().toLowerCase();
        const listings = getPreviewListings().filter((room) => {
          const rent = Number(room.rent);
          const matchesCity =
            !city ||
            `${room.locality} ${room.city} ${room.state}`
              .toLowerCase()
              .includes(city);

          return (
            matchesCity &&
            (!appliedFilters.minRent ||
              rent >= Number(appliedFilters.minRent)) &&
            (!appliedFilters.maxRent ||
              rent <= Number(appliedFilters.maxRent)) &&
            (!appliedFilters.roomType ||
              room.roomType === appliedFilters.roomType) &&
            (!appliedFilters.duration ||
              room.duration === appliedFilters.duration)
          );
        });

        setSavedListingIds(getPreviewSavedListingIds());
        setRooms(listings);
        return;
      }

      const query = new URLSearchParams();

      Object.entries(appliedFilters).forEach(([key, value]) => {
        if (value !== "") query.append(key, value);
      });

      const response = await fetch(
        `${API_URL}/listings?${query.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load room listings.");
      }

      setRooms(data.listings || data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [appliedFilters, token, isDemoMode]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleChange = (e) => {
    setFilters((current) => ({
      ...current,
      [e.target.name]: e.target.value,
    }));
  };

  const clearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
  };

  const toggleSavedListing = (listingId) => {
    try {
      const isSaved = togglePreviewSavedListing(listingId);
      setSavedListingIds((current) =>
        isSaved
          ? [listingId, ...current.filter((id) => id !== listingId)]
          : current.filter((id) => id !== listingId)
      );
      setSaveError("");
    } catch (saveFailure) {
      setSaveError(
        saveFailure.message || "Unable to update saved room listings."
      );
    }
  };

  const formatMoney = (amount) =>
    Number(amount || 0).toLocaleString("en-IN");

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-semibold text-indigo-600">ROOMVIBE DISCOVERY</p>
            <h1 className="mt-2 text-3xl font-bold text-gray-900">
              Find your room
            </h1>
            <p className="mt-2 text-gray-500">
              Explore rooms that match your location and budget.
            </p>
            {isDemoMode && (
              <p className="mt-3 text-sm text-indigo-700">
                Preview listings are stored in this browser only.
              </p>
            )}
          </div>

          <Link
            to="/rooms/create"
            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
          >
            + Create listing
          </Link>
        </div>

        <section className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal size={20} className="text-indigo-600" />
            <h2 className="font-semibold">Filter rooms</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div>
              <label className="mb-2 block text-sm font-medium">City</label>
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
                Minimum rent
              </label>
              <input
                type="number"
                name="minRent"
                value={filters.minRent}
                onChange={handleChange}
                min="0"
                placeholder="₹ Minimum"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Maximum rent
              </label>
              <input
                type="number"
                name="maxRent"
                value={filters.maxRent}
                onChange={handleChange}
                min="0"
                placeholder="₹ Maximum"
                className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Room type
              </label>
              <select
                name="roomType"
                value={filters.roomType}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-indigo-500"
              >
                <option value="">All types</option>
                <option value="PRIVATE">Private room</option>
                <option value="SHARED">Shared room</option>
                <option value="APARTMENT">Apartment</option>
                <option value="PG">PG</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Duration
              </label>
              <select
                name="duration"
                value={filters.duration}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-3 outline-none focus:border-indigo-500"
              >
                <option value="">Any duration</option>
                <option value="SHORT_TERM">1–3 months</option>
                <option value="MEDIUM_TERM">3–6 months</option>
                <option value="LONG_TERM">6+ months</option>
                <option value="FLEXIBLE">Flexible</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setAppliedFilters({ ...filters })}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              <Search size={18} />
              Search rooms
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Clear filters
            </button>
          </div>
        </section>

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold">Available rooms</h2>
          <span className="text-sm text-gray-500">
            {rooms.length} listings
          </span>
        </div>

        {saveError && (
          <p className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {saveError}
          </p>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader />
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
            {error}
            <button
              type="button"
              onClick={fetchRooms}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : rooms.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            <BedDouble className="mx-auto text-gray-400" size={42} />
            <h3 className="mt-4 text-lg font-semibold">No rooms found</h3>
            <p className="mt-2 text-gray-500">
              Try changing your filters or check again later.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {rooms.map((room) => {
              const id = room._id || room.id;
              const image =
                room.roomImages?.[0] || room.images?.[0] || room.image;
              const location = room.location || {};
              const rent = room.rentPerPerson ?? room.rent;

              return (
                <article
                  key={id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  {image ? (
                    <img
                      src={image}
                      alt={room.title || "Room listing"}
                      className="h-48 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-indigo-50">
                      <BedDouble size={52} className="text-indigo-300" />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-gray-900">
                        {room.title || "Available room"}
                      </h3>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                          {room.isPreviewListing
                            ? "PREVIEW"
                            : room.status || "AVAILABLE"}
                        </span>
                        {isDemoMode && (
                          <button
                            type="button"
                            onClick={() => toggleSavedListing(id)}
                            aria-label={
                              savedListingIds.includes(id)
                                ? "Remove saved room"
                                : "Save room"
                            }
                            aria-pressed={savedListingIds.includes(id)}
                            title={
                              savedListingIds.includes(id)
                                ? "Remove from saved rooms"
                                : "Save room"
                            }
                            className={`rounded-full border p-2 transition ${
                              savedListingIds.includes(id)
                                ? "border-pink-200 bg-pink-50 text-pink-600"
                                : "border-gray-200 text-gray-500 hover:border-pink-200 hover:text-pink-600"
                            }`}
                          >
                            <Heart
                              size={18}
                              fill={
                                savedListingIds.includes(id)
                                  ? "currentColor"
                                  : "none"
                              }
                            />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="mt-2 flex items-center gap-1 text-sm text-gray-500">
                      <MapPin size={15} />
                      {[
                        location.area || room.locality,
                        location.city || room.city,
                        location.state || room.state,
                      ]
                        .filter(Boolean)
                        .join(", ") || "Location not specified"}
                    </p>

                    <div className="mt-5 flex items-end justify-between">
                      <div>
                        <p className="text-xs text-gray-500">Monthly rent</p>
                        <p className="text-2xl font-bold text-indigo-600">
                          ₹{formatMoney(rent)}
                          <span className="text-sm font-normal text-gray-500">
                            /month
                          </span>
                        </p>
                      </div>

                      <span className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-700">
                        {(room.roomType || "ROOM").replaceAll("_", " ")}
                      </span>
                    </div>

                    <p className="mt-4 line-clamp-2 text-sm text-gray-600">
                      {room.description || "No description provided."}
                    </p>

                    <Link
                      to={`/rooms/${id}`}
                      className="mt-5 block rounded-lg bg-indigo-600 py-3 text-center font-semibold text-white hover:bg-indigo-700"
                    >
                      View room details
                    </Link>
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