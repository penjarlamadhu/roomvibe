
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

import env from "../config/env.js";
import User from "../models/User.js";
import Conversation from "../models/Conversation.js";
import Connection from "../models/Connection.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";

const conversationRoom = (conversationId) =>
  `conversation:${conversationId}`;

const clientOrigin = new URL(env.CLIENT_URL);
const allowedOrigins = [clientOrigin.origin];

if (clientOrigin.hostname === "localhost") {
  clientOrigin.hostname = "127.0.0.1";
  allowedOrigins.push(clientOrigin.origin);
} else if (clientOrigin.hostname === "127.0.0.1") {
  clientOrigin.hostname = "localhost";
  allowedOrigins.push(clientOrigin.origin);
}

if (env.NODE_ENV !== "production") {
  allowedOrigins.push("http://localhost:5174", "http://127.0.0.1:5174");
}

// Verify socket authentication
const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required."));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, env.JWT_ACCESS_SECRET);
    } catch {
      return next(new Error("Invalid or expired authentication token."));
    }

    let user;
    try {
      user = await User.findById(decoded.id).select(
        "_id isActive isBlocked verification.emailVerified"
      );
    } catch (error) {
      console.error("Socket authentication lookup failed:", error.message);
      return next(new Error("Unable to authenticate socket connection."));
    }

    if (!user || !user.isActive || user.isBlocked) {
      return next(new Error("Account unavailable."));
    }

    if (!user.verification?.emailVerified) {
      return next(new Error("Verify your email before using chat."));
    }

    socket.user = { id: user._id.toString() };

    next();
  } catch (error) {
    next(error);
  }
};

// Check conversation access
const getAuthorizedConversation = async (conversationId, userId) => {
  const conversation = await Conversation.findOne({
    _id: conversationId,
    participants: userId,
    isActive: true,
  });

  if (!conversation) return null;

  const connection = await Connection.findOne({
    _id: conversation.connection,
    status: "ACCEPTED",
  });

  return connection ? conversation : null;
};

// Register chat events
const registerChatEvents = (io, socket) => {
  const userId = socket.user.id;

  socket.join(`user:${userId}`);

  // Join conversation
  socket.on("conversation:join", async (conversationId, callback) => {
    try {
      const conversation = await getAuthorizedConversation(
        conversationId,
        userId
      );

      if (!conversation) {
        return callback?.({
          success: false,
          message: "Conversation access denied.",
        });
      }

      await socket.join(conversationRoom(conversationId));

      callback?.({ success: true });
    } catch {
      callback?.({
        success: false,
        message: "Unable to join conversation.",
      });
    }
  });

  // Leave conversation
  socket.on("conversation:leave", async (conversationId) => {
    socket.leave(conversationRoom(conversationId));
  });

  // Send message
  socket.on("message:send", async (data, callback) => {
    try {
      const { conversationId, content } = data || {};

      if (
        !conversationId ||
        typeof content !== "string" ||
        !content.trim() ||
        content.trim().length > 5000
      ) {
        return callback?.({
          success: false,
          message: "Invalid message content.",
        });
      }

      const conversation = await getAuthorizedConversation(
        conversationId,
        userId
      );

      if (!conversation) {
        return callback?.({
          success: false,
          message: "Conversation access denied.",
        });
      }

      const receiverId = conversation.participants.find(
        (participant) => participant.toString() !== userId
      );

      if (!receiverId) {
        return callback?.({
          success: false,
          message: "Recipient not found.",
        });
      }

      const message = await Message.create({
        conversation: conversation._id,
        sender: userId,
        content: content.trim(),
        messageType: "TEXT",
        readBy: [userId],
      });

      await Conversation.findByIdAndUpdate(conversation._id, {
        lastMessage: message._id,
        lastMessageAt: new Date(),
      });

      await Notification.create({
        recipient: receiverId,
        sender: userId,
        type: "NEW_MESSAGE",
        title: "New message",
        message: "You received a new message.",
        referenceId: message._id,
      });

      const populatedMessage = await Message.findById(message._id)
        .populate("sender", "name profileImage");

      io.to(conversationRoom(conversationId)).emit(
        "message:new",
        populatedMessage
      );

      io.to(`user:${receiverId}`).emit("notification:new", {
        type: "NEW_MESSAGE",
        conversationId: conversationId.toString(),
        messageId: message._id.toString(),
      });

      callback?.({
        success: true,
        data: populatedMessage,
      });
    } catch (error) {
      console.error("Message error:", error.message);

      callback?.({
        success: false,
        message: "Unable to send message.",
      });
    }
  });

  // Typing indicator
  socket.on("typing:start", async (conversationId) => {
    const conversation = await getAuthorizedConversation(
      conversationId,
      userId
    );

    if (!conversation) return;

    socket.to(conversationRoom(conversationId)).emit("typing:update", {
      conversationId,
      userId,
      isTyping: true,
    });
  });

  socket.on("typing:stop", async (conversationId) => {
    const conversation = await getAuthorizedConversation(
      conversationId,
      userId
    );

    if (!conversation) return;

    socket.to(conversationRoom(conversationId)).emit("typing:update", {
      conversationId,
      userId,
      isTyping: false,
    });
  });

  // Read receipt
  socket.on("message:read", async (data, callback) => {
    try {
      const { conversationId, messageId } = data || {};

      if (!conversationId || !messageId) {
        return callback?.({
          success: false,
          message: "Missing message details.",
        });
      }

      const conversation = await getAuthorizedConversation(
        conversationId,
        userId
      );

      if (!conversation) {
        return callback?.({
          success: false,
          message: "Conversation access denied.",
        });
      }

      const message = await Message.findOneAndUpdate(
        {
          _id: messageId,
          conversation: conversation._id,
          sender: { $ne: userId },
        },
        {
          $addToSet: { readBy: userId },
        },
        { new: true }
      );

      if (!message) {
        return callback?.({
          success: false,
          message: "Message not found.",
        });
      }

      io.to(conversationRoom(conversationId)).emit(
        "message:read-update",
        {
          conversationId,
          messageId,
          readBy: userId,
        }
      );

      callback?.({ success: true });
    } catch {
      callback?.({
        success: false,
        message: "Unable to update read receipt.",
      });
    }
  });
};

// Initialize Socket.IO
const initializeSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST"],
    },
  });

  io.use(socketAuth);

  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.user.id}`);

    registerChatEvents(io, socket);

    socket.on("disconnect", () => {
      console.log(`User disconnected: ${socket.user.id}`);
    });
  });

  return io;
};

export default initializeSocket;
