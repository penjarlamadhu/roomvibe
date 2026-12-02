
import express from "express";

import {
  getConversations,
  getMessages,
  sendMessage,
  markMessageRead,
} from "../controllers/chatController.js";

import {
  protect,
  requireVerified,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, requireVerified);

// List conversations
router.get("/conversations", getConversations);

// Messages in a conversation
router.get("/:conversationId/messages", getMessages);

// Send a message
router.post("/:conversationId/messages", sendMessage);

// Mark a message as read
router.patch("/messages/:messageId/read", markMessageRead);

export default router;
