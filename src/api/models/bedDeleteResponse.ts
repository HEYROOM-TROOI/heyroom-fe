/* eslint-disable */
import type { BedDeleteResponseErrorsItem } from './bedDeleteResponseErrorsItem';

export interface BedDeleteResponse {
  success: boolean;
  /** @nullable */
  data?: string | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: BedDeleteResponseErrorsItem[] | null;
}
