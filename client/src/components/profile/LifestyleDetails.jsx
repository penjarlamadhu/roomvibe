
import {
  Utensils,
  Moon,
  Sparkles,
  Smile,
  Cigarette,
  Wine,
  Clock,
} from "lucide-react";

const LifestyleDetails = ({ lifestyle = {} }) => {
  const details = [
    {
      label: "Food Preference",
      value: lifestyle.foodPreference,
      icon: Utensils,
    },
    {
      label: "Sleep Schedule",
      value: lifestyle.sleepSchedule,
      icon: Moon,
    },
    {
      label: "Cleanliness",
      value: lifestyle.cleanliness,
      icon: Sparkles,
    },
    {
      label: "Personality",
      value: lifestyle.personality,
      icon: Smile,
    },
    {
      label: "Smoking",
      value: lifestyle.smoking,
      icon: Cigarette,
    },
    {
      label: "Drinking",
      value: lifestyle.drinking,
      icon: Wine,
    },
    {
      label: "Daily Routine",
      value: lifestyle.dailyRoutine,
      icon: Clock,
    },
  ];

  return (
    <section className="bg-white border rounded-2xl p-6">
      <h2 className="text-lg font-bold text-gray-900 mb-5">
        Lifestyle Details
      </h2>

      <div className="grid sm:grid-cols-2 gap-4">
        {details.map((detail) => {
          const Icon = detail.icon;

          return (
            <div
              key={detail.label}
              className="flex items-start gap-3 bg-gray-50 rounded-xl p-4"
            >
              <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg">
                <Icon size={18} />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-gray-500">
                  {detail.label}
                </p>

                <p className="text-sm font-medium text-gray-800 mt-1 break-words">
                  {detail.value || "Not specified"}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default LifestyleDetails;
