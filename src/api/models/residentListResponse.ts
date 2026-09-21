/* eslint-disable */
import type { ResidentListData } from './residentListData';
import type { Error } from './error';

export interface ResidentListResponse {
  success: boolean;
  data?: ResidentListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
