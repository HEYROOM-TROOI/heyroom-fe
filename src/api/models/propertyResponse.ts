/* eslint-disable */
import type { PropertyResponseData } from './propertyResponseData';
import type { PropertyResponseErrorsItem } from './propertyResponseErrorsItem';

export interface PropertyResponse {
  success: boolean;
  data?: PropertyResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: PropertyResponseErrorsItem[] | null;
}
