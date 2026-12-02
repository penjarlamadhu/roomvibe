import User from "../models/User.js";

export const calculateProfileCompletion = (user) => {
  const preferences = user.preferences || {};
  const lifestyle = user.lifestyle || {};

  const checks = {
    name: Boolean(user.name?.trim()),
    age: Number(user.age) >= 18 && Number(user.age) <= 100,
    gender: Boolean(user.gender),
    city: Boolean(user.city?.trim()),
    state: Boolean(user.state?.trim()),
    occupation: Boolean(user.occupation),
    aboutMe: Boolean(user.aboutMe?.trim().length >= 20),
    foodPreference: Boolean(lifestyle.foodPreference),
    sleepSchedule: Boolean(lifestyle.sleepSchedule),
    cleanliness: Boolean(lifestyle.cleanliness),
    personality: Boolean(lifestyle.personality),
    smoking: Boolean(lifestyle.smoking),
    drinking: Boolean(lifestyle.drinking),
    preferredGender: Boolean(preferences.preferredGender),
    preferredAreas: Boolean(
      preferences.preferredAreas?.some(
        (area) => typeof area === "string" && area.trim()
      )
    ),
    minBudget: Number(preferences.minBudget) > 0,
    maxBudget:
      Number(preferences.maxBudget) > 0 &&
      Number(preferences.maxBudget) >= Number(preferences.minBudget),
    stayDuration: Boolean(preferences.stayDuration),
  };

  const completed = Object.values(checks).filter(Boolean).length;
  const percentage = Math.round((completed / Object.keys(checks).length) * 100);

  return {
    percentage,
    isComplete: percentage === 100,
    checks,
  };
};

export const syncProfileCompletion = async (user) => {
  const completion = calculateProfileCompletion(user);

  if (user.isProfileComplete !== completion.isComplete) {
    await User.updateOne(
      { _id: user._id },
      { $set: { isProfileComplete: completion.isComplete } }
    );
    user.isProfileComplete = completion.isComplete;
  }

  return completion;
};
