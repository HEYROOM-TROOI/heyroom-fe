/* eslint-disable */
import type { ResidentStay } from './residentStay';
import type { ResidentStaysResponseErrorsItem } from './residentStaysResponseErrorsItem';

export interface ResidentStaysResponse {
  success: boolean;
  /** @nullable */
  data?: ResidentStay[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: ResidentStaysResponseErrorsItem[] | null;
}
