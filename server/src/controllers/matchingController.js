
import User from "../models/User.js";
import Listing from "../models/Listing.js";

// Compare two users
const calculateMatch = (userA, userB) => {
  const weights = {
    location: 20,
    budget: 15,
    food: 15,
    sleep: 15,
    cleanliness: 15,
    personality: 10,
    duration: 10,
  };

  const areaA = userA.preferences?.preferredAreas || [];
  const areaB = userB.preferences?.preferredAreas || [];

  const locationMatch = areaA.some((a) =>
    areaB.some((b) => a.toLowerCase() === b.toLowerCase())
  );

  const budgetMatch =
    userA.preferences?.maxBudget >=
      (userB.preferences?.minBudget || 0) &&
    userB.preferences?.maxBudget >=
      (userA.preferences?.minBudget || 0);

  const matches = {
    location: locationMatch,
    budget: budgetMatch,
    food:
      userA.lifestyle?.foodPreference ===
      userB.lifestyle?.foodPreference,
    sleep:
      userA.lifestyle?.sleepSchedule ===
      userB.lifestyle?.sleepSchedule,
    cleanliness:
      userA.lifestyle?.cleanliness ===
      userB.lifestyle?.cleanliness,
    personality:
      userA.lifestyle?.personality ===
      userB.lifestyle?.personality,
    duration:
      userA.preferences?.stayDuration ===
      userB.preferences?.stayDuration,
  };

  let score = 0;

  for (const key of Object.keys(weights)) {
    if (matches[key]) {
      score += weights[key];
    }
  }

  return {
    percentage: score,
    matches,
  };
};

// FIND COMPATIBLE ROOMMATES
export const findMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);

    if (!currentUser || !currentUser.isProfileComplete) {
      return res.status(400).json({
        success: false,
        message: "Complete your profile to find matches",
      });
    }

    const requiredRole = currentUser.lookingFor.includes("ROOM")
      ? "ROOMMATE"
      : "ROOM";

    const candidates = await User.find({
      _id: { $ne: currentUser._id },
      lookingFor: requiredRole,
      isActive: true,
      isBlocked: false,
      isProfileComplete: true,
      "verification.emailVerified": true,
    }).select(
      "name age occupation profileImage lifestyle preferences aboutMe lookingFor"
    );

    const matches = candidates.map((candidate) => ({
      user: candidate,
      ...calculateMatch(currentUser, candidate),
    }));

    matches.sort(
      (a, b) => b.percentage - a.percentage
    );

    res.json({
      success: true,
      count: matches.length,
      matches,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to find matches",
    });
  }
};

// FIND MATCHING ROOM LISTINGS
export const findRoomMatches = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || !user.isProfileComplete) {
      return res.status(400).json({
        success: false,
        message: "Complete your profile first",
      });
    }

    const areas = user.preferences.preferredAreas || [];

    const query = {
      status: "ACTIVE",
      availableSpots: { $gt: 0 },
      rentPerPerson: {
        $lte: user.preferences.maxBudget,
      },
    };

    if (areas.length) {
      query["location.area"] = { $in: areas };
    }

    const listings = await Listing.find(query)
      .populate("owner", "name age occupation profileImage")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to find matching rooms",
    });
  }
};
