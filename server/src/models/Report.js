
import mongoose from "mongoose";

const reportSchema = new mongoose.Schema(
  {
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reportedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    reason: {
      type: String,
      enum: [
        "FAKE_PROFILE",
        "HARASSMENT",
        "SCAM",
        "INAPPROPRIATE_CONTENT",
        "SPAM",
        "OTHER",
      ],
      required: true,
    },

    description: {
      type: String,
      maxlength: 1000,
      default: "",
    },

    status: {
      type: String,
      enum: ["PENDING", "UNDER_REVIEW", "RESOLVED", "DISMISSED"],
      default: "PENDING",
    },

    adminNotes: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({
  reportedUser: 1,
  status: 1,
});

reportSchema.index({
  reporter: 1,
  createdAt: -1,
});

const Report = mongoose.model("Report", reportSchema);

export default Report;
