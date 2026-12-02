
import mongoose from "mongoose";

const contactShareSchema = new mongoose.Schema(
  {
    connection: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Connection",
      required: true,
    },

    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    requesterConsent: {
      type: Boolean,
      default: true,
    },

    receiverConsent: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["PENDING", "SHARED", "REJECTED", "REVOKED"],
      default: "PENDING",
    },

    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

contactShareSchema.index({
  connection: 1,
  status: 1,
});

const ContactShare = mongoose.model(
  "ContactShare",
  contactShareSchema
);

export default ContactShare;
