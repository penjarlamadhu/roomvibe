
const WEIGHTS = {
  location: 20,
  budget: 15,
  food: 15,
  sleep: 15,
  cleanliness: 15,
  personality: 10,
  duration: 10,
};

const normalize = (value) =>
  typeof value === "string" ? value.trim().toLowerCase() : "";

const compareExact = (first, second) => {
  const a = normalize(first);
  const b = normalize(second);

  if (!a || !b) return 0;
  return a === b ? 1 : 0;
};

const compareLocation = (firstAreas = [], secondAreas = []) => {
  if (!firstAreas.length || !secondAreas.length) return 0;

  const first = firstAreas.map(normalize);
  const second = secondAreas.map(normalize);

  return first.some((area) => second.includes(area)) ? 1 : 0;
};

const compareBudget = (first, second) => {
  const firstMin = Number(first?.minBudget);
  const firstMax = Number(first?.maxBudget);
  const secondMin = Number(second?.minBudget);
  const secondMax = Number(second?.maxBudget);

  if (
    !Number.isFinite(firstMin) ||
    !Number.isFinite(firstMax) ||
    !Number.isFinite(secondMin) ||
    !Number.isFinite(secondMax)
  ) {
    return 0;
  }

  const overlap = Math.max(
    0,
    Math.min(firstMax, secondMax) - Math.max(firstMin, secondMin)
  );

  const smallerRange = Math.min(
    firstMax - firstMin,
    secondMax - secondMin
  );

  if (overlap === 0) return 0;
  if (smallerRange <= 0) return 1;

  return Math.min(1, overlap / smallerRange);
};

export const calculateCompatibility = (firstUser, secondUser) => {
  const firstLifestyle = firstUser.lifestyle || {};
  const secondLifestyle = secondUser.lifestyle || {};

  const firstPreferences = firstUser.preferences || {};
  const secondPreferences = secondUser.preferences || {};

  const scores = {
    location: compareLocation(
      firstPreferences.preferredAreas,
      secondPreferences.preferredAreas
    ),
    budget: compareBudget(firstPreferences, secondPreferences),
    food: compareExact(
      firstLifestyle.foodPreference,
      secondLifestyle.foodPreference
    ),
    sleep: compareExact(
      firstLifestyle.sleepSchedule,
      secondLifestyle.sleepSchedule
    ),
    cleanliness: compareExact(
      firstLifestyle.cleanliness,
      secondLifestyle.cleanliness
    ),
    personality: compareExact(
      firstLifestyle.personality,
      secondLifestyle.personality
    ),
    duration: compareExact(
      firstPreferences.stayDuration,
      secondPreferences.stayDuration
    ),
  };

  const totalWeight = Object.values(WEIGHTS).reduce(
    (total, weight) => total + weight,
    0
  );

  const weightedScore = Object.entries(WEIGHTS).reduce(
    (total, [category, weight]) =>
      total + scores[category] * weight,
    0
  );

  return {
    score: Math.round((weightedScore / totalWeight) * 100),
    breakdown: Object.fromEntries(
      Object.entries(scores).map(([category, score]) => [
        category,
        Math.round(score * 100),
      ])
    ),
  };
};
