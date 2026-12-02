
import Listing from "../models/Listing.js";
import { deleteImage, uploadImageBuffer } from "../services/uploadService.js";

// CREATE LISTING
export const createListing = async (req, res) => {
  const uploadedImages = [];

  try {
    const {
      title,
      description,
      rentPerPerson,
      deposit,
      availableFrom,
      stayDuration,
      roomType,
      totalOccupants,
      availableSpots,
    } = req.body;
    let location = req.body.location;

    if (typeof location === "string") {
      try {
        location = JSON.parse(location);
      } catch {
        return res.status(400).json({
          success: false,
          message: "Invalid room location.",
        });
      }
    }

    const submittedFacilities = req.body.facilities;
    const facilities = Array.isArray(submittedFacilities)
      ? submittedFacilities
      : submittedFacilities
        ? [submittedFacilities]
        : [];

    if (
      !title ||
      !description ||
      !location?.city ||
      !location?.area ||
      rentPerPerson === undefined ||
      !availableFrom ||
      !stayDuration ||
      totalOccupants === undefined ||
      availableSpots === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required listing details",
      });
    }

    if (
      !Number.isInteger(Number(totalOccupants)) ||
      !Number.isInteger(Number(availableSpots)) ||
      Number(totalOccupants) < 1 ||
      Number(availableSpots) < 0 ||
      Number(availableSpots) > Number(totalOccupants) ||
      Number(rentPerPerson) < 0 ||
      Number(deposit || 0) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid rent, deposit or occupant information",
      });
    }

    for (const file of req.files || []) {
      uploadedImages.push(
        await uploadImageBuffer(file, "roomvibe/listings")
      );
    }

    const listing = await Listing.create({
      owner: req.user.id,
      title,
      description,
      location,
      rentPerPerson,
      deposit,
      availableFrom,
      stayDuration,
      roomType,
      totalOccupants,
      availableSpots,
      facilities,
      roomImages: uploadedImages.map((image) => image.url),
      status: Number(availableSpots) === 0 ? "FULL" : "ACTIVE",
    });

    res.status(201).json({
      success: true,
      message: "Room listing created successfully",
      listing,
    });
  } catch (error) {
    const cleanupResults = await Promise.allSettled(
      uploadedImages.map((image) => deleteImage(image.publicId))
    );
    cleanupResults.forEach((result) => {
      if (result.status === "rejected") {
        console.error("Failed to clean up an uploaded listing image:", result.reason);
      }
    });

    res.status(400).json({
      success: false,
      message: "Unable to create listing",
      error: error.message,
    });
  }
};

// GET ALL LISTINGS
export const getListings = async (req, res) => {
  try {
    const {
      city,
      area,
      maxRent,
      minRent,
      status = "ACTIVE",
      page = 1,
    } = req.query;

    const limit = 12;
    const currentPage = Math.max(1, Number(page) || 1);

    const query = { status };

    if (city) {
      query["location.city"] = {
        $regex: city,
        $options: "i",
      };
    }

    if (area) {
      query["location.area"] = {
        $regex: area,
        $options: "i",
      };
    }

    if (minRent || maxRent) {
      query.rentPerPerson = {};

      if (minRent) query.rentPerPerson.$gte = Number(minRent);
      if (maxRent) query.rentPerPerson.$lte = Number(maxRent);
    }

    const listings = await Listing.find(query)
      .populate("owner", "name profileImage age occupation")
      .skip((currentPage - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: listings.length,
      page: currentPage,
      listings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch listings",
    });
  }
};

// GET SINGLE LISTING
export const getListingById = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.listingId)
      .populate("owner", "name profileImage age occupation aboutMe lifestyle");

    if (!listing || listing.status === "CLOSED") {
      return res.status(404).json({
        success: false,
        message: "Listing not found",
      });
    }

    res.json({
      success: true,
      listing,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid listing ID",
    });
  }
};

// UPDATE LISTING
export const updateListing = async (req, res) => {
  try {
    const allowedFields = [
      "title",
      "description",
      "location",
      "rentPerPerson",
      "deposit",
      "availableFrom",
      "stayDuration",
      "totalOccupants",
      "availableSpots",
      "facilities",
      "roomImages",
      "status",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const listing = await Listing.findOne({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found or unauthorized",
      });
    }

    Object.assign(listing, updates);

    if (listing.availableSpots === 0) {
      listing.status = "FULL";
    } else if (listing.status === "FULL") {
      listing.status = "ACTIVE";
    }

    await listing.save();

    res.json({
      success: true,
      message: "Listing updated successfully",
      listing,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Listing update failed",
      error: error.message,
    });
  }
};

// DELETE LISTING
export const deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found or unauthorized",
      });
    }

    res.json({
      success: true,
      message: "Listing deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Unable to delete listing",
    });
  }
};

// GET MY LISTINGS
export const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({
      owner: req.user.id,
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: listings.length,
      listings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch your listings",
    });
  }
};
