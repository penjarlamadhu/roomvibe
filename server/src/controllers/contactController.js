
import ContactShare from "../models/ContactShare.js";
import Connection from "../models/Connection.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

// REQUEST CONTACT SHARING
export const requestContactShare = async (req, res) => {
  try {
    const { connectionId } = req.body;

    const connection = await Connection.findOne({
      _id: connectionId,
      status: "ACCEPTED",
      $or: [
        { sender: req.user.id },
        { receiver: req.user.id },
      ],
    });

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: "Accepted connection required",
      });
    }

    const receiverId =
      connection.sender.toString() === req.user.id
        ? connection.receiver
        : connection.sender;

    const existing = await ContactShare.findOne({
      connection: connectionId,
      status: { $in: ["PENDING", "SHARED"] },
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: "A contact-sharing request already exists",
      });
    }

    const contactShare = await ContactShare.create({
      connection: connectionId,
      requester: req.user.id,
      receiver: receiverId,
      requesterConsent: true,
      receiverConsent: false,
      status: "PENDING",
    });

    await Notification.create({
      recipient: receiverId,
      sender: req.user.id,
      type: "CONTACT_REQUEST",
      title: "Contact sharing request",
      message: "Someone wants to exchange contact details with you.",
      referenceId: contactShare._id,
    });

    res.status(201).json({
      success: true,
      message: "Contact request sent",
      contactShare,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to request contact sharing",
    });
  }
};

// ACCEPT CONTACT SHARING
export const acceptContactShare = async (req, res) => {
  try {
    const contactShare = await ContactShare.findOne({
      _id: req.params.id,
      receiver: req.user.id,
      status: "PENDING",
    });

    if (!contactShare) {
      return res.status(404).json({
        success: false,
        message: "Contact request not found",
      });
    }

    const connection = await Connection.findOne({
      _id: contactShare.connection,
      status: "ACCEPTED",
    });

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: "Connection is no longer active",
      });
    }

    contactShare.receiverConsent = true;
    contactShare.status = "SHARED";
    contactShare.respondedAt = new Date();

    await contactShare.save();

    await Notification.create({
      recipient: contactShare.requester,
      sender: req.user.id,
      type: "CONTACT_SHARED",
      title: "Contact details shared",
      message: "Your contact-sharing request was accepted.",
      referenceId: contactShare._id,
    });

    res.json({
      success: true,
      message: "Both users can now view shared contact details",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to accept contact request",
    });
  }
};

// REJECT CONTACT SHARING
export const rejectContactShare = async (req, res) => {
  try {
    const contactShare = await ContactShare.findOneAndUpdate(
      {
        _id: req.params.id,
        receiver: req.user.id,
        status: "PENDING",
      },
      {
        receiverConsent: false,
        status: "REJECTED",
        respondedAt: new Date(),
      },
      { new: true }
    );

    if (!contactShare) {
      return res.status(404).json({
        success: false,
        message: "Contact request not found",
      });
    }

    res.json({
      success: true,
      message: "Contact request rejected",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to reject contact request",
    });
  }
};

// GET CONTACT SHARING STATUS
export const getContactShareStatus = async (req, res) => {
  try {
    const contactShare = await ContactShare.findOne({
      _id: req.params.id,
      $or: [
        { requester: req.user.id },
        { receiver: req.user.id },
      ],
    });

    if (!contactShare) {
      return res.status(404).json({
        success: false,
        message: "Contact-sharing request not found",
      });
    }

    res.json({
      success: true,
      status: contactShare.status,
      requesterConsent: contactShare.requesterConsent,
      receiverConsent: contactShare.receiverConsent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve contact status",
    });
  }
};

// VIEW MUTUALLY SHARED CONTACT DETAILS
export const getSharedContact = async (req, res) => {
  try {
    const contactShare = await ContactShare.findOne({
      _id: req.params.id,
      status: "SHARED",
      requesterConsent: true,
      receiverConsent: true,
      $or: [
        { requester: req.user.id },
        { receiver: req.user.id },
      ],
    });

    if (!contactShare) {
      return res.status(403).json({
        success: false,
        message: "Contact details have not been mutually shared",
      });
    }

    const connection = await Connection.findOne({
      _id: contactShare.connection,
      status: "ACCEPTED",
    });

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: "Connection is no longer active",
      });
    }

    const otherUserId =
      contactShare.requester.toString() === req.user.id
        ? contactShare.receiver
        : contactShare.requester;

    const [currentUser, otherUser] = await Promise.all([
      User.findById(req.user.id).select("+phone"),
      User.findById(otherUserId).select("+phone"),
    ]);

    if (
      !currentUser.phone ||
      !otherUser.phone
    ) {
      return res.status(403).json({
        success: false,
        message: "Both users must have a phone number to share contact details.",
      });
    }

    res.json({
      success: true,
      contact: {
        name: otherUser.name,
        phone: otherUser.phone,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve shared contact",
    });
  }
};
