/* eslint-disable */
import type { PropertyInquiry } from './propertyInquiry';

/**
 * @nullable
 */
export type PropertyInquiryListResponseData = {
  count: number;
  rows: PropertyInquiry[];
  page: number;
  pageSize: number;
} | null;
