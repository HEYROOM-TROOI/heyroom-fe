/* eslint-disable */
import type { ManagedPropertyListing } from './managedPropertyListing';

/**
 * @nullable
 */
export type ManagedPropertyListingListResponseData = {
  /** @minimum 0 */
  count: number;
  rows: ManagedPropertyListing[];
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  page: number;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  pageSize: number;
} | null;
