
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Connection from "../models/Connection.js";
import Notification from "../models/Notification.js";

// GET MY CONVERSATIONS
export const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id,
      isActive: true,
    })
      .populate("participants", "name profileImage lastSeen")
      .populate("lastMessage")
      .sort({ lastMessageAt: -1, updatedAt: -1 });

    res.json({
      success: true,
      conversations,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch conversations",
    });
  }
};

// GET CONVERSATION MESSAGES
export const getMessages = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.conversationId,
      participants: req.user.id,
      isActive: true,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = 30;

    const messages = await Message.find({
      conversation: conversation._id,
    })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("sender", "name profileImage");

    res.json({
      success: true,
      messages: messages.reverse(),
      page,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch messages",
    });
  }
};

// SEND MESSAGE
export const sendMessage = async (req, res) => {
  try {
    const { content, messageType = "TEXT" } = req.body;

    if (!content?.trim() || content.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Message must contain 1 to 5000 characters",
      });
    }

    if (!["TEXT", "IMAGE"].includes(messageType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid message type",
      });
    }

    const conversation = await Conversation.findOne({
      _id: req.params.conversationId,
      participants: req.user.id,
      isActive: true,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    const connection = await Connection.findOne({
      _id: conversation.connection,
      status: "ACCEPTED",
    });

    if (!connection) {
      return res.status(403).json({
        success: false,
        message: "This connection is no longer active",
      });
    }

    const message = await Message.create({
      conversation: conversation._id,
      sender: req.user.id,
      content: content.trim(),
      messageType,
      readBy: [req.user.id],
    });

    conversation.lastMessage = message._id;
    conversation.lastMessageAt = new Date();

    await conversation.save();

    const receiverId = conversation.participants.find(
      (id) => id.toString() !== req.user.id
    );

    await Notification.create({
      recipient: receiverId,
      sender: req.user.id,
      type: "NEW_MESSAGE",
      title: "New message",
      message: "You received a new message on RoomVibe.",
      referenceId: conversation._id,
    });

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to send message",
    });
  }
};

// MARK MESSAGE AS READ
export const markMessageRead = async (req, res) => {
  try {
    const message = await Message.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: "Message not found",
      });
    }

    const conversation = await Conversation.findOne({
      _id: message.conversation,
      participants: req.user.id,
      isActive: true,
    });

    if (!conversation) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this message",
      });
    }

    if (!message.readBy.some(
      (id) => id.toString() === req.user.id
    )) {
      message.readBy.push(req.user.id);
      await message.save();
    }

    res.json({
      success: true,
      message: "Message marked as read",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update read status",
    });
  }
};
