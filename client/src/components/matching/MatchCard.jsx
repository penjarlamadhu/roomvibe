
import { MapPin, Briefcase, Heart, UserRound } from "lucide-react";
import MatchScore from "./MatchScore";

const MatchCard = ({
  user,
  currentUserId,
  onConnect,
  onViewProfile,
  onSave,
  loading = false,
}) => {
  if (!user) return null;

  const score = user.matchScore ?? user.score ?? 0;
  const location = user.preferences?.preferredAreas || [];
  const lifestyle = user.lifestyle || {};

  const image = user.profileImage;

  return (
    <article className="bg-white border rounded-2xl p-5 hover:shadow-lg transition">
      <div className="flex items-start gap-4">
        {image ? (
          <img
            src={image}
            alt={user.name}
            className="w-16 h-16 rounded-full object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
            <UserRound size={28} />
          </div>
        )}

        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-gray-900">
            {user.name}
            {user.age ? `, ${user.age}` : ""}
          </h3>

          <p className="flex items-center gap-1 text-sm text-gray-500 mt-1">
            <Briefcase size={14} />
            {user.occupation || "Occupation not specified"}
          </p>

          <p className="flex items-center gap-1 text-sm text-gray-500 mt-1">
            <MapPin size={14} />
            {location.length > 0
              ? location.join(", ")
              : "Location not specified"}
          </p>
        </div>

        {onSave && (
          <button
            type="button"
            onClick={() => onSave(user)}
            aria-label="Save profile"
            className="text-gray-400 hover:text-red-500"
          >
            <Heart size={21} />
          </button>
        )}
      </div>

      {user.aboutMe && (
        <p className="text-sm text-gray-600 mt-4 line-clamp-2">
          {user.aboutMe}
        </p>
      )}

      <div className="flex flex-wrap gap-2 mt-4">
        {lifestyle.foodPreference && (
          <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs">
            {lifestyle.foodPreference}
          </span>
        )}

        {lifestyle.sleepSchedule && (
          <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs">
            {lifestyle.sleepSchedule}
          </span>
        )}

        {lifestyle.cleanliness && (
          <span className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-xs">
            {lifestyle.cleanliness}
          </span>
        )}
      </div>

      <div className="mt-5">
        <MatchScore
          score={score}
          breakdown={user.matchBreakdown || user.breakdown || {}}
        />
      </div>

      <div className="flex gap-3 mt-5">
        <button
          type="button"
          onClick={() => onViewProfile?.(user)}
          className="flex-1 border border-indigo-600 text-indigo-600 py-3 rounded-lg font-medium hover:bg-indigo-50"
        >
          View Profile
        </button>

        <button
          type="button"
          disabled={loading || !currentUserId}
          onClick={() => onConnect?.(user)}
          className="flex-1 bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? "Sending..." : "Connect"}
        </button>
      </div>
    </article>
  );
};

export default MatchCard;
