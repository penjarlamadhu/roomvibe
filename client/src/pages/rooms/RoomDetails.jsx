import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  BedDouble,
  CalendarDays,
  Heart,
  MapPin,
  MessageCircle,
  Users,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Loader from "../../components/common/Loader";
import { getPreviewListings } from "../../utils/previewListings";
import {
  getPreviewSavedListingIds,
  togglePreviewSavedListing,
} from "../../utils/previewSavedListings";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function RoomDetails() {
  const { id } = useParams();
  const { token, isDemoMode, user } = useAuth();
  const [room, setRoom] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [connecting, setConnecting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("idle");
  const [connectionFeedback, setConnectionFeedback] = useState("");
  const [connectionFeedbackType, setConnectionFeedbackType] = useState("info");

  useEffect(() => {
    let cancelled = false;

    const fetchRoom = async () => {
      setLoading(true);
      setError("");

      try {
        if (isDemoMode) {
          const previewRoom = getPreviewListings().find(
            (listing) => listing.id === id
          );

          if (!previewRoom) {
            throw new Error("This preview listing could not be found.");
          }

          const isPreviewRoomSaved =
            getPreviewSavedListingIds().includes(id);

          if (!cancelled) {
            setRoom(previewRoom);
            setIsSaved(isPreviewRoomSaved);
          }
          return;
        }

        const response = await fetch(`${API_URL}/listings/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load room details.");
        }

        const listing = data.listing || data.data?.listing;
        if (!listing) {
          throw new Error("The room details were not included in the response.");
        }

        if (!cancelled) setRoom(listing);
      } catch (fetchError) {
        if (!cancelled) {
          setError(fetchError.message || "Unable to load room details.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchRoom();

    return () => {
      cancelled = true;
    };
  }, [id, token, isDemoMode]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-gray-900">
          Unable to load room
        </h1>
        <p className="mt-3 text-red-600">
          {error || "Room details are unavailable."}
        </p>
        <Link
          to="/rooms"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          <ArrowLeft size={18} />
          Back to rooms
        </Link>
      </div>
    );
  }

  const city = room.location?.city || room.city;
  const area = room.location?.area || room.locality;
  const rent = room.rentPerPerson ?? room.rent;
  const deposit = room.deposit;
  const availableFrom = room.availableFrom;
  const facilities = room.facilities || room.amenities || [];
  const image = room.roomImages?.[0] || room.images?.[0] || room.image;
  const ownerId =
    typeof room.owner === "object"
      ? room.owner?._id || room.owner?.id
      : room.owner;
  const currentUserId = user?._id || user?.id;
  const isOwnListing =
    ownerId && currentUserId && String(ownerId) === String(currentUserId);

  const toggleSaved = () => {
    try {
      setIsSaved(togglePreviewSavedListing(id));
      setSaveError("");
    } catch (saveFailure) {
      setSaveError(
        saveFailure.message || "Unable to update saved room listings."
      );
    }
  };

  const handleConnect = async () => {
    if (isDemoMode) {
      setConnectionFeedbackType("info");
      setConnectionFeedback(
        "Sign in and verify your account to send a connection request."
      );
      return;
    }

    if (!ownerId || isOwnListing) {
      setConnectionFeedbackType("error");
      setConnectionFeedback(
        isOwnListing
          ? "This is your room listing."
          : "The listing owner could not be identified."
      );
      return;
    }

    try {
      setConnecting(true);
      setConnectionFeedback("");

      const response = await fetch(
        `${API_URL}/connections/${ownerId}/request`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            listingId: room._id || room.id,
            message: `I'm interested in your room listing: ${room.title}`,
          }),
        }
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to send connection request.");
      }

      setConnectionStatus("pending");
      setConnectionFeedbackType("success");
      setConnectionFeedback(
        "Request sent. The room owner can accept it from Connections."
      );
    } catch (requestError) {
      setConnectionFeedbackType("error");
      setConnectionFeedback(
        requestError.message || "Unable to send connection request."
      );
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link
        to="/rooms"
        className="inline-flex items-center gap-2 font-medium text-gray-600 hover:text-indigo-600"
      >
        <ArrowLeft size={18} />
        Back to rooms
      </Link>

      <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {image ? (
          <img
            src={image}
            alt={room.title || "Room listing"}
            className="h-64 w-full object-cover sm:h-80"
          />
        ) : (
          <div className="flex h-64 items-center justify-center bg-indigo-50 sm:h-80">
            <BedDouble size={64} className="text-indigo-300" />
          </div>
        )}

        <div className="space-y-7 p-6 md:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-semibold text-indigo-600">ROOM DETAILS</p>
              <h1 className="mt-2 text-3xl font-bold text-gray-900">
                {room.title}
              </h1>
              <p className="mt-3 flex items-center gap-2 text-gray-600">
                <MapPin size={18} />
                {[area, city, room.location?.state || room.state]
                  .filter(Boolean)
                  .join(", ") || "Location not specified"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              {room.isPreviewListing && (
                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                  PREVIEW
                </span>
              )}
              <button
                type="button"
                onClick={handleConnect}
                disabled={
                  connecting ||
                  connectionStatus === "pending" ||
                  (!isDemoMode && isOwnListing)
                }
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <MessageCircle size={18} />
                {isOwnListing
                  ? "Your listing"
                  : connectionStatus === "pending"
                    ? "Request sent"
                    : connecting
                      ? "Sending..."
                      : "Connect"}
              </button>
              {isDemoMode && (
                <button
                  type="button"
                  onClick={toggleSaved}
                  aria-label={isSaved ? "Remove saved room" : "Save room"}
                  aria-pressed={isSaved}
                  className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 font-semibold transition ${
                    isSaved
                      ? "border-pink-200 bg-pink-50 text-pink-600"
                      : "border-gray-300 text-gray-600 hover:border-pink-200 hover:text-pink-600"
                  }`}
                >
                  <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
                  {isSaved ? "Saved" : "Save room"}
                </button>
              )}
            </div>
          </div>

          {saveError && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {saveError}
            </p>
          )}

          {connectionFeedback && (
            <p
              className={`rounded-lg border p-3 text-sm ${
                connectionFeedbackType === "success"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : connectionFeedbackType === "error"
                    ? "border-red-200 bg-red-50 text-red-700"
                    : "border-indigo-200 bg-indigo-50 text-indigo-700"
              }`}
            >
              {connectionFeedback}
            </p>
          )}

          {room.isPreviewListing && (
            <p className="rounded-lg bg-indigo-50 p-3 text-sm text-indigo-700">
              This listing is saved in this browser only.
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-gray-50 p-4">
              <Banknote className="text-indigo-600" size={20} />
              <p className="mt-3 text-sm text-gray-500">Monthly rent</p>
              <p className="text-xl font-bold text-gray-900">
                ₹{Number(rent || 0).toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <Banknote className="text-indigo-600" size={20} />
              <p className="mt-3 text-sm text-gray-500">Security deposit</p>
              <p className="text-xl font-bold text-gray-900">
                ₹{Number(deposit || 0).toLocaleString("en-IN")}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <CalendarDays className="text-indigo-600" size={20} />
              <p className="mt-3 text-sm text-gray-500">Available from</p>
              <p className="font-bold text-gray-900">
                {availableFrom
                  ? new Date(availableFrom).toLocaleDateString()
                  : "Not specified"}
              </p>
            </div>

            <div className="rounded-xl bg-gray-50 p-4">
              <Users className="text-indigo-600" size={20} />
              <p className="mt-3 text-sm text-gray-500">Available spots</p>
              <p className="font-bold text-gray-900">
                {room.availableSpots ?? "Not specified"}
              </p>
            </div>
          </div>

          <section>
            <h2 className="text-xl font-bold text-gray-900">About this room</h2>
            <p className="mt-3 whitespace-pre-line leading-7 text-gray-600">
              {room.description || "No description provided."}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">Room type</h2>
            <p className="mt-2 text-gray-600">
              {(room.roomType || "Room").replaceAll("_", " ")}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900">Amenities</h2>
            {facilities.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {facilities.map((facility) => (
                  <span
                    key={facility}
                    className="rounded-full bg-gray-100 px-3 py-2 text-sm text-gray-700"
                  >
                    {facility}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-gray-600">No amenities listed.</p>
            )}
          </section>
        </div>
      </article>
    </div>
  );
}
