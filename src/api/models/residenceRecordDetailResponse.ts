/* eslint-disable */
import type { ResidenceRecordDetail } from './residenceRecordDetail';
import type { Error } from './error';

export interface ResidenceRecordDetailResponse {
  success: boolean;
  data?: ResidenceRecordDetail;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
