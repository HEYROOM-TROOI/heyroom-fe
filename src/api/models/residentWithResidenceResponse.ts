/* eslint-disable */
import type { ResidentWithResidenceResponseData } from './residentWithResidenceResponseData';
import type { Error } from './error';

export interface ResidentWithResidenceResponse {
  success: boolean;
  data?: ResidentWithResidenceResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
