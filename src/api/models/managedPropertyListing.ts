/* eslint-disable */
import type { ManagedPropertyListingStatus } from './managedPropertyListingStatus';

export interface ManagedPropertyListing {
  id: string;
  property_id: string;
  slug: string;
  title: string;
  /** @nullable */
  description: string | null;
  /** @nullable */
  available_from: string | null;
  status: ManagedPropertyListingStatus;
  /** @nullable */
  published_at: string | null;
  /** @nullable */
  seo_title: string | null;
  /** @nullable */
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  property_name: string;
  address: string;
  /** @nullable */
  latitude: number | null;
  /** @nullable */
  longitude: number | null;
  /** @minimum 0 */
  vacant_room_count: number;
  /** @minimum 0 */
  public_room_count: number;
}
