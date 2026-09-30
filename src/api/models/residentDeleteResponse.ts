/* eslint-disable */
import type { ResidentDeleteResponseErrorsItem } from './residentDeleteResponseErrorsItem';

export interface ResidentDeleteResponse {
  success: boolean;
  /** @nullable */
  data?: string | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: ResidentDeleteResponseErrorsItem[] | null;
}
