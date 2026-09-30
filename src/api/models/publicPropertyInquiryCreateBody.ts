/* eslint-disable */
import type { PropertyInquiryType } from './propertyInquiryType';

export interface PublicPropertyInquiryCreateBody {
  property_id: string;
  room_id: string;
  request_type: PropertyInquiryType;
  /**
   * @minLength 1
   * @maxLength 200
   */
  contact_name: string;
  /** @maxLength 255 */
  contact_email: string;
  /**
   * @minLength 8
   * @maxLength 25
   */
  contact_phone: string;
  preferred_at?: string;
  /**
   * @maxLength 3000
   * @nullable
   */
  message?: string | null;
}
