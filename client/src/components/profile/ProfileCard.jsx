
import { MapPin, Briefcase, UserRound } from "lucide-react";

const ProfileCard = ({
  user,
  onViewProfile,
}) => {
  if (!user) return null;

  return (
    <article className="bg-white border rounded-2xl p-5 hover:shadow-lg transition">
      <div className="flex items-center gap-4">
        {user.profileImage ? (
          <img
            src={user.profileImage}
            alt={user.name}
            className="w-16 h-16 rounded-full object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
            <UserRound size={28} />
          </div>
        )}

        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">
            {user.name}
          </h3>

          <p className="text-sm text-gray-500">
            {user.age ? `${user.age} years` : "Age not specified"}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <p className="flex items-center gap-2 text-sm text-gray-600">
          <Briefcase size={15} />
          {user.occupation || "Not specified"}
        </p>

        <p className="flex items-center gap-2 text-sm text-gray-600">
          <MapPin size={15} />
          {user.preferences?.preferredAreas?.join(", ") ||
            "Location not specified"}
        </p>
      </div>

      {user.aboutMe && (
        <p className="text-sm text-gray-500 mt-4 line-clamp-3">
          {user.aboutMe}
        </p>
      )}

      <button
        type="button"
        onClick={() => onViewProfile?.(user)}
        className="w-full mt-5 py-3 border border-indigo-600 text-indigo-600 rounded-lg font-medium hover:bg-indigo-50"
      >
        View Profile
      </button>
    </article>
  );
};

export default ProfileCard;
