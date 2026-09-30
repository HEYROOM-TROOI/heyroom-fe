/* eslint-disable */
import type { ResidenceRecordListResponseData } from './residenceRecordListResponseData';
import type { Error } from './error';

export interface ResidenceRecordListResponse {
  success: boolean;
  /** @nullable */
  data?: ResidenceRecordListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
