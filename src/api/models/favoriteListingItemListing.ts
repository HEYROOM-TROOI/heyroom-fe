/* eslint-disable */
import type { FavoriteListingItemListingPropertyType } from './favoriteListingItemListingPropertyType';
import type { PublicPropertyRoom } from './publicPropertyRoom';
import type { PublicListingMedia } from './publicListingMedia';

/**
 * @nullable
 */
export type FavoriteListingItemListing = {
  listing_id: string;
  slug: string;
  title: string;
  /** @nullable */
  seo_title: string | null;
  /** @nullable */
  seo_description: string | null;
  /** @nullable */
  description: string | null;
  /** @nullable */
  available_from: string | null;
  id: string;
  name: string;
  property_type: FavoriteListingItemListingPropertyType;
  address_line: string;
  city: string;
  /** @nullable */
  district: string | null;
  /** @nullable */
  ward: string | null;
  /** @nullable */
  latitude: number | null;
  /** @nullable */
  longitude: number | null;
  /** @nullable */
  monthly_rent: number | null;
  rooms: PublicPropertyRoom[];
  media: PublicListingMedia[];
} | null;
