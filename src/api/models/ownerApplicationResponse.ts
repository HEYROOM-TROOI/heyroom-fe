/* eslint-disable */
import type { OwnerApplication } from './ownerApplication';
import type { Error } from './error';

export interface OwnerApplicationResponse {
  success: boolean;
  data?: OwnerApplication;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
