/* eslint-disable */
import type { TechnicianListResponseData } from './technicianListResponseData';
import type { Error } from './error';

export interface TechnicianListResponse {
  success: boolean;
  /** @nullable */
  data?: TechnicianListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
