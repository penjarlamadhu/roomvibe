
import User from "../models/User.js";
import { syncProfileCompletion } from "../services/profileCompletionService.js";

// GET MY PROFILE
export const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("+phone");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await syncProfileCompletion(user);

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
    });
  }
};

// UPDATE MY PROFILE
export const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "gender",
      "city",
      "state",
      "age",
      "occupation",
      "profileImage",
      "lifestyle",
      "preferences",
      "aboutMe",
      "interests",
      "lookingFor",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.age !== undefined && (updates.age < 18 || updates.age > 100)) {
      return res.status(400).json({
        success: false,
        message: "Age must be between 18 and 100",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    await syncProfileCompletion(user);

    res.json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Profile update failed",
      error: error.message,
    });
  }
};

// GET PUBLIC PROFILE
export const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.userId,
      isActive: true,
      isBlocked: false,
    }).select(
      "name age occupation profileImage lifestyle preferences aboutMe lookingFor verification.emailVerified"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Profile not found",
      });
    }

    res.json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch profile",
    });
  }
};

// DISCOVER USERS
export const discoverUsers = async (req, res) => {
  try {
    const { area, minAge, maxAge, occupation, page = 1 } = req.query;

    const limit = 12;
    const currentPage = Math.max(1, Number(page) || 1);

    const query = {
      _id: { $ne: req.user.id },
      isActive: true,
      isBlocked: false,
      isProfileComplete: true,
      "verification.emailVerified": true,
    };

    if (area) {
      query["preferences.preferredAreas"] = {
        $regex: area,
        $options: "i",
      };
    }

    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = Number(minAge);
      if (maxAge) query.age.$lte = Number(maxAge);
    }

    if (occupation) {
      query.occupation = occupation;
    }

    const users = await User.find(query)
      .select(
        "name age occupation profileImage lifestyle preferences aboutMe lookingFor"
      )
      .skip((currentPage - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: users.length,
      page: currentPage,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "User discovery failed",
    });
  }
};

// PROFILE COMPLETION
export const getProfileCompletion = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const completion = await syncProfileCompletion(user);

    res.json({
      success: true,
      ...completion,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to calculate profile completion",
    });
  }
};
