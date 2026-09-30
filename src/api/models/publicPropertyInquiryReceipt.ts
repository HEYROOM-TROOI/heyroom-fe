/* eslint-disable */
import type { PublicPropertyInquiryReceiptData } from './publicPropertyInquiryReceiptData';
import type { Error } from './error';

export interface PublicPropertyInquiryReceipt {
  success: boolean;
  /** @nullable */
  data?: PublicPropertyInquiryReceiptData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
