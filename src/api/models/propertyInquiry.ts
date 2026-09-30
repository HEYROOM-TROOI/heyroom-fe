/* eslint-disable */
import type { PropertyInquiryType } from './propertyInquiryType';
import type { PropertyInquiryStatus } from './propertyInquiryStatus';

export interface PropertyInquiry {
  id: string;
  property_id: string;
  room_id: string;
  user_id: string;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  request_type: PropertyInquiryType;
  /** @nullable */
  preferred_at: string | null;
  /** @nullable */
  message: string | null;
  status: PropertyInquiryStatus;
  /** @nullable */
  owner_note: string | null;
  responded_by: string;
  /** @nullable */
  responded_at: string | null;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  created_at: string;
  updated_at: string;
  property_name?: string;
  /** @nullable */
  room_name?: string | null;
}
