/* eslint-disable */
import type { PublicPropertyListingPropertyType } from './publicPropertyListingPropertyType';
import type { PublicPropertyRoom } from './publicPropertyRoom';
import type { PublicListingMedia } from './publicListingMedia';

export interface PublicPropertyListing {
  listing_id: string;
  slug: string;
  title: string;
  /** @nullable */
  description: string | null;
  /** @nullable */
  available_from: string | null;
  owner_name: string;
  contact_phone: string | null;
  contact_email: string | null;
  contact_zalo: string | null;
  id: string;
  name: string;
  property_type: PublicPropertyListingPropertyType;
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
}
