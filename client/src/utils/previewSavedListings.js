const STORAGE_KEY = "roomvibe_preview_saved_listings";

export function getPreviewSavedListingIds() {
  const storedIds = localStorage.getItem(STORAGE_KEY);

  if (!storedIds) {
    return [];
  }

  let ids;

  try {
    ids = JSON.parse(storedIds);
  } catch {
    throw new Error("Saved preview listings could not be read from this browser.");
  }

  if (!Array.isArray(ids) || ids.some((id) => typeof id !== "string")) {
    throw new Error("Saved preview listings have an invalid saved format.");
  }

  return ids;
}

export function togglePreviewSavedListing(listingId) {
  if (typeof listingId !== "string" || listingId.length === 0) {
    throw new Error("A valid listing is required to save it.");
  }

  const savedIds = getPreviewSavedListingIds();
  const isSaved = savedIds.includes(listingId);
  const updatedIds = isSaved
    ? savedIds.filter((id) => id !== listingId)
    : [listingId, ...savedIds];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedIds));

  return !isSaved;
}
