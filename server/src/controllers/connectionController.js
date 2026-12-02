
import Connection from "../models/Connection.js";
import Conversation from "../models/Conversation.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";
import Listing from "../models/Listing.js";

// SEND CONNECTION REQUEST
export const sendRequest = async (req, res) => {
  try {
    const { userId: receiverId } = req.params;
    const { listingId } = req.body;

    if (!receiverId || receiverId === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Invalid connection request",
      });
    }

    let listing = null;
    if (listingId) {
      listing = await Listing.findOne({
        _id: listingId,
        owner: receiverId,
        status: "ACTIVE",
      });

      if (!listing) {
        return res.status(404).json({
          success: false,
          message: "The active room listing was not found for this owner",
        });
      }
    }

    const receiver = await User.findOne({
      _id: receiverId,
      isActive: true,
      isBlocked: false,
      isProfileComplete: true,
      "verification.emailVerified": true,
    });

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "User not found or not eligible for connections",
      });
    }

    const ids = [req.user.id, receiverId].sort();
    const pairKey = ids.join("_");

    let connection = await Connection.findOne({ pairKey });

    if (connection) {
      if (connection.status === "PENDING") {
        return res.status(409).json({
          success: false,
          message: "A connection request already exists",
        });
      }

      if (connection.status === "ACCEPTED") {
        return res.status(409).json({
          success: false,
          message: "You are already connected",
        });
      }

      connection.sender = req.user.id;
      connection.receiver = receiverId;
      connection.listing = listing?._id || null;
      connection.status = "PENDING";
      connection.respondedAt = null;

      await connection.save();
    } else {
      connection = await Connection.create({
        sender: req.user.id,
        receiver: receiverId,
        listing: listing?._id || null,
        pairKey,
      });
    }

    await Notification.create({
      recipient: receiverId,
      sender: req.user.id,
      type: "CONNECTION_REQUEST",
      title: "New connection request",
      message: "Someone wants to connect with you on RoomVibe.",
      referenceId: connection._id,
    });

    res.status(201).json({
      success: true,
      message: "Connection request sent",
      connection,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to send connection request",
      error: error.message,
    });
  }
};

// GET RECEIVED REQUESTS
export const getReceivedRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      receiver: req.user.id,
      status: "PENDING",
    })
      .populate("sender", "name age occupation profileImage aboutMe")
      .populate("listing", "title location rentPerPerson");

    res.json({
      success: true,
      requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch received requests",
    });
  }
};

// GET SENT REQUESTS
export const getSentRequests = async (req, res) => {
  try {
    const requests = await Connection.find({
      sender: req.user.id,
      status: "PENDING",
    })
      .populate("receiver", "name age occupation profileImage aboutMe")
      .populate("listing", "title location rentPerPerson");

    res.json({
      success: true,
      requests,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch sent requests",
    });
  }
};

// ACCEPT REQUEST
export const acceptRequest = async (req, res) => {
  try {
    const connection = await Connection.findOne({
      _id: req.params.connectionId,
      receiver: req.user.id,
      status: "PENDING",
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: "Pending request not found",
      });
    }

    connection.status = "ACCEPTED";
    connection.respondedAt = new Date();
    await connection.save();

    let conversation = await Conversation.findOne({
      connection: connection._id,
    });

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [connection.sender, connection.receiver],
        connection: connection._id,
      });
    }

    await Notification.create({
      recipient: connection.sender,
      sender: req.user.id,
      type: "CONNECTION_ACCEPTED",
      title: "Connection accepted",
      message: "Your RoomVibe connection request was accepted.",
      referenceId: connection._id,
    });

    res.json({
      success: true,
      message: "Connection accepted",
      connection,
      conversation,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to accept request",
    });
  }
};

// REJECT REQUEST
export const rejectRequest = async (req, res) => {
  try {
    const connection = await Connection.findOne({
      _id: req.params.connectionId,
      receiver: req.user.id,
      status: "PENDING",
    });

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: "Pending request not found",
      });
    }

    connection.status = "REJECTED";
    connection.respondedAt = new Date();

    await connection.save();

    res.json({
      success: true,
      message: "Connection request rejected",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to reject request",
    });
  }
};

// CANCEL SENT REQUEST
export const cancelRequest = async (req, res) => {
  try {
    const connection = await Connection.findOneAndUpdate(
      {
        _id: req.params.connectionId,
        sender: req.user.id,
        status: "PENDING",
      },
      {
        status: "CANCELLED",
      },
      { new: true }
    );

    if (!connection) {
      return res.status(404).json({
        success: false,
        message: "Request not found",
      });
    }

    res.json({
      success: true,
      message: "Connection request cancelled",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to cancel request",
    });
  }
};
