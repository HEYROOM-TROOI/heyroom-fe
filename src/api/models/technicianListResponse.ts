/* eslint-disable */
import type { TechnicianListData } from './technicianListData';
import type { Error } from './error';

export interface TechnicianListResponse {
  success: boolean;
  data?: TechnicianListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
