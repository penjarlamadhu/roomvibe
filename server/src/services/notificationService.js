
import Notification from "../models/Notification.js";

export const createNotification = async ({
  recipient,
  sender = null,
  type,
  title,
  message,
  referenceId = null,
}) => {
  if (!recipient || !type || !title || !message) {
    throw new Error("Recipient, type, title and message are required.");
  }

  return Notification.create({
    recipient,
    sender,
    type,
    title,
    message,
    referenceId,
  });
};

export const createBulkNotifications = async (notifications = []) => {
  if (!Array.isArray(notifications) || notifications.length === 0) {
    return [];
  }

  return Notification.insertMany(notifications, {
    ordered: false,
  });
};

export const getUnreadNotificationCount = async (userId) => {
  return Notification.countDocuments({
    recipient: userId,
    isRead: false,
  });
};
