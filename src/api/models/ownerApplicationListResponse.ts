/* eslint-disable */
import type { OwnerApplicationListResponseData } from './ownerApplicationListResponseData';
import type { Error } from './error';

export interface OwnerApplicationListResponse {
  success: boolean;
  /** @nullable */
  data?: OwnerApplicationListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
