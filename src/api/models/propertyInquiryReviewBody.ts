/* eslint-disable */
import type { PropertyInquiryReviewBodyStatus } from './propertyInquiryReviewBodyStatus';

export interface PropertyInquiryReviewBody {
  status: PropertyInquiryReviewBodyStatus;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  /**
   * @maxLength 2000
   * @nullable
   */
  owner_note?: string | null;
}
