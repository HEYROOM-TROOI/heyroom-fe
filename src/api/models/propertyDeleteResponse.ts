/* eslint-disable */
import type { PropertyDeleteResponseErrorsItem } from './propertyDeleteResponseErrorsItem';

export interface PropertyDeleteResponse {
  success: boolean;
  /** @nullable */
  data?: string | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: PropertyDeleteResponseErrorsItem[] | null;
}
