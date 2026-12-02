import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  MapPin,
  Briefcase,
  Trash2,
  UserRound,
  Search,
  BedDouble,
  MapPin as LocationIcon,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../../components/common/Loader";
import { getPreviewListings } from "../../utils/previewListings";
import {
  getPreviewSavedListingIds,
  togglePreviewSavedListing,
} from "../../utils/previewSavedListings";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function SavedProfiles() {
  const { token, isDemoMode } = useAuth();

  const [profiles, setProfiles] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const [error, setError] = useState("");

  const fetchSavedProfiles = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (isDemoMode) {
        const savedIds = getPreviewSavedListingIds();
        const savedListings = getPreviewListings().filter((listing) =>
          savedIds.includes(listing.id)
        );
        setListings(savedListings);
        return;
      }

      const response = await fetch(`${API_URL}/saved-profiles`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load saved profiles.");
      }

      setProfiles(data.savedProfiles || data.profiles || data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token, isDemoMode]);

  useEffect(() => {
    fetchSavedProfiles();
  }, [fetchSavedProfiles]);

  const removeProfile = async (savedId) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove this saved ${
        isDemoMode ? "room" : "profile"
      }?`
    );

    if (!confirmed) return;

    try {
      setRemovingId(savedId);
      setError("");

      if (isDemoMode) {
        togglePreviewSavedListing(savedId);
        setListings((current) =>
          current.filter((listing) => listing.id !== savedId)
        );
        return;
      }

      const response = await fetch(
        `${API_URL}/saved-profiles/${savedId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove saved profile.");
      }

      setProfiles((current) =>
        current.filter((item) => item._id !== savedId)
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setRemovingId(null);
    }
  };

  const savedItems = isDemoMode ? listings : profiles;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-pink-100 text-pink-600">
              {isDemoMode ? <BedDouble size={25} /> : <Heart size={25} />}
            </div>

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {isDemoMode ? "Saved rooms" : "Saved profiles"}
              </h1>
              <p className="mt-1 text-gray-500">
                {isDemoMode
                  ? "Room listings you save are kept in this browser."
                  : "Keep track of roommates you are interested in."}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5">
          <div>
            <p className="text-sm text-gray-500">
              {isDemoMode ? "Your saved rooms" : "Your saved profiles"}
            </p>
            <p className="mt-1 text-2xl font-bold text-gray-900">
              {savedItems.length}
            </p>
          </div>

          {isDemoMode ? (
            <BedDouble className="text-indigo-500" size={30} />
          ) : (
            <Heart className="text-pink-500" size={30} />
          )}
        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={fetchSavedProfiles}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader />
          </div>
        ) : savedItems.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center">
            {isDemoMode ? (
              <BedDouble className="mx-auto text-gray-300" size={55} />
            ) : (
              <Heart className="mx-auto text-gray-300" size={55} />
            )}

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              {isDemoMode ? "No saved rooms yet" : "No saved profiles yet"}
            </h2>

            <p className="mt-2 text-gray-500">
              {isDemoMode
                ? "Save rooms from Find Rooms to keep them here."
                : "Save profiles that interest you so you can find them easily later."}
            </p>

            <Link
              to={isDemoMode ? "/rooms" : "/roommates"}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
            >
              <Search size={18} />
              {isDemoMode ? "Find rooms" : "Find roommates"}
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {savedItems.map((saved) => {
              if (isDemoMode) {
                const listing = saved;

                return (
                  <article
                    key={listing.id}
                    className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
                  >
                    {listing.images?.[0] || listing.image ? (
                      <img
                        src={listing.images?.[0] || listing.image}
                        alt={listing.title || "Saved room"}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-48 items-center justify-center bg-indigo-50">
                        <BedDouble size={52} className="text-indigo-300" />
                      </div>
                    )}
                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <h2 className="font-bold text-gray-900">
                          {listing.title || "Available room"}
                        </h2>
                        <button
                          type="button"
                          onClick={() => removeProfile(listing.id)}
                          disabled={removingId === listing.id}
                          title="Remove saved room"
                          aria-label="Remove saved room"
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                        >
                          {removingId === listing.id ? (
                            <Loader />
                          ) : (
                            <Trash2 size={19} />
                          )}
                        </button>
                      </div>
                      <p className="mt-3 flex items-center gap-2 text-sm text-gray-600">
                        <LocationIcon size={16} className="text-indigo-500" />
                        {[listing.locality, listing.city, listing.state]
                          .filter(Boolean)
                          .join(", ") || "Location not specified"}
                      </p>
                      <p className="mt-3 text-lg font-bold text-indigo-600">
                        ₹{Number(listing.rent || 0).toLocaleString("en-IN")}
                        <span className="text-sm font-normal text-gray-500">
                          /month
                        </span>
                      </p>
                      <Link
                        to={`/rooms/${listing.id}`}
                        className="mt-5 block rounded-lg bg-indigo-600 py-3 text-center text-sm font-semibold text-white hover:bg-indigo-700"
                      >
                        View room details
                      </Link>
                    </div>
                  </article>
                );
              }

              const person = saved.profile || saved.user || saved;
              const profileId =
                person._id || person.id || saved.profileId;
              const savedId = saved._id || saved.id;

              return (
                <article
                  key={savedId}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                        {person.profileImage ? (
                          <img
                            src={person.profileImage}
                            alt={person.fullName || "Saved profile"}
                            className="h-16 w-16 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-600">
                            {(person.fullName || person.name || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <div>
                          <h2 className="font-bold text-gray-900">
                            {person.fullName ||
                              person.name ||
                              "RoomVibe member"}
                          </h2>

                          <p className="mt-1 text-sm text-gray-500">
                            {person.occupation || "Member"}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeProfile(savedId)}
                        disabled={removingId === savedId}
                        title="Remove saved profile"
                        aria-label="Remove saved profile"
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                      >
                        {removingId === savedId ? (
                          <Loader />
                        ) : (
                          <Trash2 size={19} />
                        )}
                      </button>
                    </div>

                    <div className="mt-5 space-y-3">
                      <p className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin size={16} className="text-indigo-500" />
                        {person.city || "Location not specified"}
                      </p>

                      <p className="flex items-center gap-2 text-sm text-gray-600">
                        <Briefcase size={16} className="text-indigo-500" />
                        {person.occupation || "Occupation not specified"}
                      </p>

                      <p className="flex items-center gap-2 text-sm text-gray-600">
                        <UserRound size={16} className="text-indigo-500" />
                        {person.age
                          ? `${person.age} years old`
                          : "Age not shared"}
                      </p>
                    </div>

                    <div className="mt-5 rounded-xl bg-gray-50 p-4">
                      <p className="text-sm text-gray-500">About</p>
                      <p className="mt-1 line-clamp-3 text-sm text-gray-700">
                        {person.bio || "No introduction available."}
                      </p>
                    </div>

                    <div className="mt-5 flex gap-3">
                      <Link
                        to={`/roommates/${profileId}`}
                        className="flex-1 rounded-lg bg-indigo-600 px-3 py-3 text-center text-sm font-semibold text-white hover:bg-indigo-700"
                      >
                        View profile
                      </Link>

                      <button
                        type="button"
                        onClick={() => removeProfile(savedId)}
                        disabled={removingId === savedId}
                        className="rounded-lg border border-gray-300 px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                      >
                        Remove
                      </button>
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