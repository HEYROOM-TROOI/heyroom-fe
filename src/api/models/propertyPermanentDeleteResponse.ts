/* eslint-disable */
import type { PropertyPermanentDeleteResponseErrorsItem } from './propertyPermanentDeleteResponseErrorsItem';

export interface PropertyPermanentDeleteResponse {
  success: boolean;
  /** @nullable */
  data?: string | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: PropertyPermanentDeleteResponseErrorsItem[] | null;
}
