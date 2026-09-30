/* eslint-disable */
import type { PropertyInquiryStatus } from './propertyInquiryStatus';

/**
 * @nullable
 */
export type PublicPropertyInquiryReceiptData = {
  id: string;
  property_id: string;
  room_id: string;
  status: PropertyInquiryStatus;
  created_at: string;
} | null;
