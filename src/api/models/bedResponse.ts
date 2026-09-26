/* eslint-disable */
import type { BedResponseData } from './bedResponseData';
import type { BedResponseErrorsItem } from './bedResponseErrorsItem';

export interface BedResponse {
  success: boolean;
  data?: BedResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: BedResponseErrorsItem[] | null;
}
