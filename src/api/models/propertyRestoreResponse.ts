/* eslint-disable */
import type { PropertyRestoreResponseErrorsItem } from './propertyRestoreResponseErrorsItem';

export interface PropertyRestoreResponse {
  success: boolean;
  /** @nullable */
  data?: string | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: PropertyRestoreResponseErrorsItem[] | null;
}
