/* eslint-disable */
import type { ManagedPropertyListingResponseData } from './managedPropertyListingResponseData';
import type { Error } from './error';

export interface ManagedPropertyListingResponse {
  success: boolean;
  data?: ManagedPropertyListingResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
