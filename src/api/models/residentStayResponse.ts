/* eslint-disable */
import type { ResidentStayResponseData } from './residentStayResponseData';
import type { Error } from './error';

export interface ResidentStayResponse {
  success: boolean;
  data?: ResidentStayResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
