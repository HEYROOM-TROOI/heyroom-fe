/* eslint-disable */
import type { PropertyInquiryListResponseData } from './propertyInquiryListResponseData';
import type { Error } from './error';

export interface PropertyInquiryListResponse {
  success: boolean;
  /** @nullable */
  data?: PropertyInquiryListResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
