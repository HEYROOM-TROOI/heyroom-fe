/* eslint-disable */
import type { OwnerApplicationStatus } from './ownerApplicationStatus';

/**
 * @nullable
 */
export type OwnerApplication = {
  id: string;
  user_id: string;
  contact_phone: string;
  /** @nullable */
  city: string | null;
  /** @nullable */
  property_count: number | null;
  /** @nullable */
  message: string | null;
  status: OwnerApplicationStatus;
  /** @nullable */
  review_note: string | null;
  reviewed_by: string;
  /** @nullable */
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
} | null;
