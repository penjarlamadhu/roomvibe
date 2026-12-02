
import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: true,
      maxlength: 1000,
    },

    location: {
      city: {
        type: String,
        required: true,
      },

      state: {
        type: String,
        default: "",
      },

      area: {
        type: String,
        required: true,
      },

      landmark: {
        type: String,
        default: "",
      },
    },

    rentPerPerson: {
      type: Number,
      required: true,
      min: 0,
    },

    deposit: {
      type: Number,
      default: 0,
      min: 0,
    },

    availableFrom: {
      type: Date,
      required: true,
    },

    stayDuration: {
      type: String,
      enum: ["1_3_MONTHS", "3_6_MONTHS", "6_12_MONTHS", "12_PLUS_MONTHS", "FLEXIBLE"],
      required: true,
    },

    roomType: {
      type: String,
      enum: ["PRIVATE", "SHARED", "APARTMENT", "PG"],
      default: "PRIVATE",
    },

    totalOccupants: {
      type: Number,
      required: true,
      min: 1,
    },

    availableSpots: {
      type: Number,
      required: true,
      min: 0,
    },

    facilities: {
      type: [String],
      default: [],
    },

    roomImages: {
      type: [String],
      default: [],
    },

    status: {
      type: String,
      enum: ["ACTIVE", "FULL", "CLOSED"],
      default: "ACTIVE",
    },
  },
  {
    timestamps: true,
  }
);

listingSchema.index({
  "location.city": 1,
  "location.area": 1,
  rentPerPerson: 1,
  status: 1,
});

listingSchema.index({ owner: 1, status: 1 });

const Listing = mongoose.model("Listing", listingSchema);

export default Listing;
