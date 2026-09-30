/* eslint-disable */
import type { PropertyInquiryResponseData } from './propertyInquiryResponseData';
import type { Error } from './error';

export interface PropertyInquiryResponse {
  success: boolean;
  data?: PropertyInquiryResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
