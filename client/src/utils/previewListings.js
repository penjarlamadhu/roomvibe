const STORAGE_KEY = "roomvibe_preview_listings";

export function getPreviewListings() {
  const storedListings = localStorage.getItem(STORAGE_KEY);

  if (!storedListings) {
    return [];
  }

  let listings;

  try {
    listings = JSON.parse(storedListings);
  } catch {
    throw new Error("Preview listings could not be read from this browser.");
  }

  if (
    !Array.isArray(listings) ||
    listings.some(
      (listing) =>
        !listing ||
        typeof listing !== "object" ||
        typeof listing.id !== "string"
    )
  ) {
    throw new Error("Preview listings have an invalid saved format.");
  }

  return listings;
}

export function savePreviewListing(listing) {
  const listings = getPreviewListings();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([listing, ...listings]));
}
