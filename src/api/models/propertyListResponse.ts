/* eslint-disable */
import type { PropertyListResponseData } from './propertyListResponseData';
import type { Error } from './error';

export interface PropertyListResponse {
  success: boolean;
  /** @nullable */
  data?: PropertyListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
