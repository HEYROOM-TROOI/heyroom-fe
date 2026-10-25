/* eslint-disable */
import type { ManagedPropertyListingListResponseData } from './managedPropertyListingListResponseData';
import type { Error } from './error';

export interface ManagedPropertyListingListResponse {
  success: boolean;
  /** @nullable */
  data?: ManagedPropertyListingListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
