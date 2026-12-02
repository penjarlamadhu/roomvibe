
import { MapPin, IndianRupee, Users, Calendar } from "lucide-react";

const ListingCard = ({ listing, onView, onSave }) => {
  if (!listing) return null;

  const location = listing.location || {};
  const image = listing.roomImages?.[0]?.url || listing.roomImages?.[0];

  return (
    <article className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition">
      <div className="relative h-48 bg-gray-100">
        {image ? (
          <img
            src={image}
            alt={listing.title || "Room"}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="h-full flex items-center justify-center text-gray-400">
            No room image
          </div>
        )}

        <span className="absolute top-3 left-3 bg-white px-3 py-1 rounded-full text-xs font-semibold text-green-700">
          {listing.status || "ACTIVE"}
        </span>

        {onSave && (
          <button
            type="button"
            onClick={() => onSave(listing)}
            aria-label="Save listing"
            className="absolute top-3 right-3 bg-white rounded-full px-3 py-2 text-gray-600 hover:text-red-500"
          >
            ♡
          </button>
        )}
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
          {listing.title}
        </h3>

        <p className="flex items-center gap-1 text-sm text-gray-500 mt-2">
          <MapPin size={15} />
          {location.area}, {location.city}
        </p>

        <div className="flex items-center justify-between mt-4">
          <p className="flex items-center text-indigo-600 font-bold">
            <IndianRupee size={17} />
            {Number(listing.rentPerPerson || 0).toLocaleString("en-IN")}
            <span className="text-xs text-gray-500 font-normal ml-1">
              /person
            </span>
          </p>

          <p className="flex items-center gap-1 text-sm text-gray-500">
            <Users size={15} />
            {listing.availableSpots ?? 0} spots
          </p>
        </div>

        <p className="flex items-center gap-2 text-xs text-gray-500 mt-3">
          <Calendar size={14} />
          Available: {listing.availableFrom
            ? new Date(listing.availableFrom).toLocaleDateString("en-IN")
            : "Not specified"}
        </p>

        {listing.facilities?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {listing.facilities.slice(0, 3).map((facility) => (
              <span
                key={facility}
                className="bg-gray-100 text-gray-600 px-2 py-1 rounded-md text-xs"
              >
                {facility}
              </span>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => onView?.(listing)}
          className="w-full mt-5 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 transition"
        >
          View Details
        </button>
      </div>
    </article>
  );
};

export default ListingCard;
