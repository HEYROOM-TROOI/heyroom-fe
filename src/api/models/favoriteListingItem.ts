/* eslint-disable */
import type { FavoriteAvailability } from './favoriteAvailability';
import type { FavoriteListingItemListing } from './favoriteListingItemListing';

export interface FavoriteListingItem {
  listing_id: string;
  created_at: string;
  availability: FavoriteAvailability;
  /** @nullable */
  listing: FavoriteListingItemListing;
}
