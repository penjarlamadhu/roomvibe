import { apiRequest } from "./api";

export const getReceivedRequests = (token) =>
  apiRequest("/connections/received", { token });

export const getSentRequests = (token) =>
  apiRequest("/connections/sent", { token });

export const sendConnectionRequest = (requestData, token) =>
  apiRequest(`/connections/${requestData.receiverId}/request`, {
    method: "POST",
    body: { message: requestData.message },
    token,
  });

export const acceptConnectionRequest = (connectionId, token) =>
  apiRequest(`/connections/${connectionId}/accept`, {
    method: "PATCH",
    token,
  });

export const rejectConnectionRequest = (connectionId, token) =>
  apiRequest(`/connections/${connectionId}/reject`, {
    method: "PATCH",
    token,
  });

export const cancelConnectionRequest = (connectionId, token) =>
  apiRequest(`/connections/${connectionId}/cancel`, {
    method: "PATCH",
    token,
  });

export const getRoommateMatches = (filters = {}, token) => {
  const query = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      query.append(key, value);
    }
  });

  return apiRequest(`/matching/roommates?${query.toString()}`, {
    token,
  });
};