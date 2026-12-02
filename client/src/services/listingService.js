import { apiRequest } from "./api";

export const getListings = (filters = {}, token) => {
  const query = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      query.append(key, value);
    }
  });

  return apiRequest(`/listings?${query.toString()}`, { token });
};

export const getListingById = (listingId, token) =>
  apiRequest(`/listings/${listingId}`, { token });

export const createListing = (listingData, token) =>
  apiRequest("/listings", {
    method: "POST",
    body: listingData,
    token,
  });

export const updateListing = (listingId, listingData, token) =>
  apiRequest(`/listings/${listingId}`, {
    method: "PATCH",
    body: listingData,
    token,
  });

export const deleteListing = (listingId, token) =>
  apiRequest(`/listings/${listingId}`, {
    method: "DELETE",
    token,
  });

export const getMyListings = (token) =>
  apiRequest("/listings/my-listings", { token });