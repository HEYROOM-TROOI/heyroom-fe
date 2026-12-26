import { isVideoMedia, type ManagedPropertyListing } from "@/lib/api/property-listings";

export const PHOTO_GOAL = 5;
const DESCRIPTION_GOAL = 100;
const AMENITY_GOAL = 3;

export type ListingStep = "photos" | "video" | "description" | "amenities" | "contact";

type ListingFacts = Pick<
  ManagedPropertyListing,
  "media" | "description" | "amenities" | "contact_phone" | "contact_zalo"
>;

/** What makes a listing complete. Only a suggestion: nothing here stops the landlord from publishing. */
export function listingSteps(listing: ListingFacts): { key: ListingStep; done: boolean }[] {
  const videos = listing.media.filter(isVideoMedia).length;
  return [
    { key: "photos", done: listing.media.length - videos >= PHOTO_GOAL },
    { key: "video", done: videos > 0 },
    {
      key: "description",
      done: (listing.description?.trim().length ?? 0) >= DESCRIPTION_GOAL,
    },
    { key: "amenities", done: listing.amenities.length >= AMENITY_GOAL },
    { key: "contact", done: Boolean(listing.contact_phone || listing.contact_zalo) },
  ];
}
