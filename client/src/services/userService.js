import { apiRequest } from "./api";

export const getCurrentUser = (token) =>
  apiRequest("/users/me", { token });

export const getProfileCompletion = (token) =>
  apiRequest("/users/me/completion", { token });

export const getUserById = (userId, token) =>
  apiRequest(`/users/${userId}`, { token });

export const updateUserProfile = (profileData, token) =>
  apiRequest("/users/me", {
    method: "PUT",
    body: profileData,
    token,
  });

export const updateLifestyle = (lifestyleData, token) =>
  apiRequest("/users/me", {
    method: "PUT",
    body: { lifestyle: lifestyleData },
    token,
  });

export const updatePreferences = (preferences, token) =>
  apiRequest("/users/me", {
    method: "PUT",
    body: { preferences },
    token,
  });

export const updatePrivacySettings = (settings, token) =>
  apiRequest("/users/privacy-settings", {
    method: "PATCH",
    body: settings,
    token,
  });

export const deleteAccount = (token) =>
  apiRequest("/users/account", {
    method: "DELETE",
    token,
  });

// Saved profiles

export const getSavedProfiles = (token) =>
  apiRequest("/saved-profiles", { token });

export const saveProfile = (profileId, token) =>
  apiRequest("/saved-profiles", {
    method: "POST",
    body: { profileId },
    token,
  });

export const removeSavedProfile = (savedProfileId, token) =>
  apiRequest(`/saved-profiles/${savedProfileId}`, {
    method: "DELETE",
    token,
  });