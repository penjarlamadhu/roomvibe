import { apiRequest } from "./api";

export const getConversations = (token) =>
  apiRequest("/chat/conversations", { token });

export const getMessages = (conversationId, token) =>
  apiRequest(`/chat/${conversationId}/messages`, { token });

export const sendMessage = (conversationId, messageData, token) =>
  apiRequest(`/chat/${conversationId}/messages`, {
    method: "POST",
    body: messageData,
    token,
  });

export const markMessagesAsRead = (conversationId, token) =>
  apiRequest(`/chat/${conversationId}/read`, {
    method: "PATCH",
    token,
  });

export const deleteMessage = (messageId, token) =>
  apiRequest(`/chat/messages/${messageId}`, {
    method: "DELETE",
    token,
  });