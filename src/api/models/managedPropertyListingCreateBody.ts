/* eslint-disable */
import type { ManagedPropertyListingCreateBodyStatus } from './managedPropertyListingCreateBodyStatus';

export interface ManagedPropertyListingCreateBody {
  property_id: string;
  /**
   * @minLength 3
   * @maxLength 255
   */
  title: string;
  /**
   * @maxLength 5000
   * @nullable
   */
  description?: string | null;
  /** @nullable */
  available_from?: string | null;
  /**
   * @maxLength 255
   * @nullable
   */
  seo_title?: string | null;
  /**
   * @maxLength 500
   * @nullable
   */
  seo_description?: string | null;
  status?: ManagedPropertyListingCreateBodyStatus;
}
