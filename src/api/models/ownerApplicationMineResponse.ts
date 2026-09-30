/* eslint-disable */
import type { OwnerApplication } from './ownerApplication';
import type { Error } from './error';

export interface OwnerApplicationMineResponse {
  success: boolean;
  data?: OwnerApplication;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
