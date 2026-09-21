/* eslint-disable */
import type { TechnicianResponseData } from './technicianResponseData';
import type { Error } from './error';

export interface TechnicianResponse {
  success: boolean;
  data?: TechnicianResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
