/* eslint-disable */
import type { ResidenceRecordResponseData } from './residenceRecordResponseData';
import type { Error } from './error';

export interface ResidenceRecordResponse {
  success: boolean;
  data?: ResidenceRecordResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
