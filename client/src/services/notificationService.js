import { apiRequest } from "./api";

export const getNotifications = (token) =>
  apiRequest("/notifications", { token });

export const markNotificationAsRead = (notificationId, token) =>
  apiRequest(`/notifications/${notificationId}/read`, {
    method: "PATCH",
    token,
  });

export const markAllNotificationsAsRead = (token) =>
  apiRequest("/notifications/read-all", {
    method: "PATCH",
    token,
  });

export const deleteNotification = (notificationId, token) =>
  apiRequest(`/notifications/${notificationId}/delete`, {
    method: "DELETE",
    token,
  });