
const MatchScore = ({ score = 0, breakdown = {} }) => {
  const safeScore = Math.min(100, Math.max(0, Number(score) || 0));

  const categories = [
    { label: "Location", key: "location" },
    { label: "Budget", key: "budget" },
    { label: "Food Preference", key: "food" },
    { label: "Sleep Schedule", key: "sleep" },
    { label: "Cleanliness", key: "cleanliness" },
    { label: "Personality", key: "personality" },
    { label: "Stay Duration", key: "duration" },
  ];

  return (
    <div className="bg-white border rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">
            Compatibility Score
          </h3>
          <p className="text-xs text-gray-500 mt-1">
            Based on shared preferences
          </p>
        </div>

        <span className="text-2xl font-bold text-indigo-600">
          {safeScore}%
        </span>
      </div>

      <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-indigo-600 rounded-full transition-all"
          style={{ width: `${safeScore}%` }}
        />
      </div>

      <div className="mt-5 space-y-4">
        {categories.map((category) => {
          const value = Math.min(
            100,
            Math.max(0, Number(breakdown[category.key]) || 0)
          );

          return (
            <div key={category.key}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-600">
                  {category.label}
                </span>
                <span className="font-medium text-gray-800">
                  {value}%
                </span>
              </div>

              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-400 rounded-full"
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-gray-400 mt-5">
        This score is an estimate based on available profile information,
        not a guarantee of compatibility.
      </p>
    </div>
  );
};

export default MatchScore;
