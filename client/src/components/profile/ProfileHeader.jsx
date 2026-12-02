
import { MapPin, Briefcase, Camera, ShieldCheck } from "lucide-react";

const ProfileHeader = ({
  user,
  onEdit,
  onImageChange,
}) => {
  if (!user) return null;

  return (
    <div className="bg-white border rounded-2xl p-6">
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="relative">
          {user.profileImage ? (
            <img
              src={user.profileImage}
              alt={user.name}
              className="w-28 h-28 rounded-full object-cover border-4 border-indigo-50"
            />
          ) : (
            <div className="w-28 h-28 rounded-full bg-indigo-100 flex items-center justify-center text-4xl font-bold text-indigo-600">
              {user.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          )}

          {onImageChange && (
            <label
              className="absolute bottom-0 right-0 bg-indigo-600 text-white p-2 rounded-full cursor-pointer hover:bg-indigo-700"
              aria-label="Change profile picture"
            >
              <Camera size={16} />
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(event) =>
                  onImageChange(event.target.files?.[0])
                }
              />
            </label>
          )}
        </div>

        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-2xl font-bold text-gray-900">
              {user.name}
            </h2>

            {user.verification?.emailVerified && (
              <span className="flex items-center gap-1 text-xs bg-green-50 text-green-700 px-2 py-1 rounded-full">
                <ShieldCheck size={14} />
                Verified
              </span>
            )}
          </div>

          <p className="text-sm text-gray-500 mt-2">
            {user.age ? `${user.age} years old` : "Age not specified"}
          </p>

          <p className="flex items-center justify-center sm:justify-start gap-2 text-sm text-gray-600 mt-2">
            <Briefcase size={15} />
            {user.occupation || "Occupation not specified"}
          </p>

          <p className="flex items-center justify-center sm:justify-start gap-2 text-sm text-gray-600 mt-2">
            <MapPin size={15} />
            {user.preferences?.preferredAreas?.join(", ") ||
              "Location not specified"}
          </p>

          <div className="flex flex-wrap justify-center sm:justify-start gap-2 mt-3">
            {user.lookingFor?.map((role) => (
              <span
                key={role}
                className="bg-indigo-50 text-indigo-700 text-xs px-3 py-1 rounded-full"
              >
                {role === "ROOM" ? "Looking for a room" : "Offering a room"}
              </span>
            ))}
          </div>
        </div>

        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="px-5 py-2 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50"
          >
            Edit Profile
          </button>
        )}
      </div>
    </div>
  );
};

export default ProfileHeader;
