/* eslint-disable */
import type { RoommateRequestDetailStatus } from './roommateRequestDetailStatus';
import type { RoommateRequestResident } from './roommateRequestResident';
import type { RoommateRequestStay } from './roommateRequestStay';

/**
 * @nullable
 */
export type RoommateRequestDetail = {
  id: string;
  requester_user_id: string;
  requester_resident_id: string;
  roommate_resident_id: string;
  /** @nullable */
  relationship: string | null;
  status: RoommateRequestDetailStatus;
  /** @nullable */
  rejection_reason: string | null;
  /** @nullable */
  reviewed_by: string | null;
  /** @nullable */
  reviewed_at: string | null;
  /** @nullable */
  resident_stay_id: string | null;
  /** @nullable */
  checked_in_by: string | null;
  /** @nullable */
  checked_in_at: string | null;
  created_at: string;
  updated_at: string;
  requester: RoommateRequestResident;
  roommate: RoommateRequestResident;
  stay: RoommateRequestStay;
} | null;
