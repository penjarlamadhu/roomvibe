
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 60,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    phone: {
      type: String,
      required: true,
      select: false,
    },

    profileImage: {
      type: String,
      default: "",
    },

    gender: {
      type: String,
      enum: ["MALE", "FEMALE", "NON_BINARY", "PREFER_NOT_TO_SAY"],
    },

    city: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    state: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    age: {
      type: Number,
      min: 18,
      max: 100,
    },

    occupation: {
      type: String,
      enum: ["STUDENT", "EMPLOYEE", "FREELANCER", "OTHER"],
      default: "OTHER",
    },

    verification: {
      emailVerified: {
        type: Boolean,
        default: false,
      },
    },

    lifestyle: {
      foodPreference: {
        type: String,
        enum: ["VEGETARIAN", "NON_VEGETARIAN", "BOTH"],
      },

      sleepSchedule: {
        type: String,
        enum: ["EARLY_SLEEPER", "NIGHT_OWL", "FLEXIBLE"],
      },

      cleanliness: {
        type: String,
        enum: ["VERY_CLEAN", "MODERATE", "RELAXED"],
      },

      personality: {
        type: String,
        enum: ["INTROVERT", "EXTROVERT", "AMBIVERT"],
      },

      smoking: {
        type: String,
        enum: ["NO", "YES", "PREFER_NON_SMOKER"],
      },

      drinking: {
        type: String,
        enum: ["NO", "YES", "OCCASIONAL"],
      },

      dailyRoutine: {
        type: String,
        enum: ["WORKING", "STUDYING", "WORK_FROM_HOME", "OTHER"],
      },
    },

    preferences: {
      preferredGender: {
        type: String,
        enum: ["MALE", "FEMALE", "ANY"],
        default: "ANY",
      },

      preferredAreas: {
        type: [String],
        default: [],
      },

      minBudget: {
        type: Number,
        min: 0,
        default: 0,
      },

      maxBudget: {
        type: Number,
        min: 0,
        default: 0,
      },

      stayDuration: {
        type: String,
        enum: ["1_3_MONTHS", "3_6_MONTHS", "6_12_MONTHS", "12_PLUS_MONTHS", "FLEXIBLE"],
      },

      moveInDate: {
        type: Date,
      },
    },

    aboutMe: {
      type: String,
      maxlength: 500,
      default: "",
    },

    interests: {
      type: [{ type: String, trim: true, maxlength: 50 }],
      default: [],
    },

    lookingFor: {
      type: [
        {
          type: String,
          enum: ["ROOM", "ROOMMATE"],
        },
      ],
      default: ["ROOM"],
    },

    isProfileComplete: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    isBlocked: {
      type: Boolean,
      default: false,
    },

    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ "preferences.preferredAreas": 1 });
userSchema.index({ isActive: 1, isProfileComplete: 1 });

const User = mongoose.model("User", userSchema);

export default User;
