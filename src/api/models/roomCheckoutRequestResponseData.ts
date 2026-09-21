/* eslint-disable */
import type { RoomCheckoutRequestResponseDataStatus } from './roomCheckoutRequestResponseDataStatus';
import type { RoomCheckoutRequestResponseDataResident } from './roomCheckoutRequestResponseDataResident';
import type { RoomCheckoutRequestResponseDataResidenceRecord } from './roomCheckoutRequestResponseDataResidenceRecord';
import type { RoomCheckoutRequestResponseDataStaysItem } from './roomCheckoutRequestResponseDataStaysItem';
import type { RoomCheckoutRequestResponseDataContractsItem } from './roomCheckoutRequestResponseDataContractsItem';

/**
 * @nullable
 */
export type RoomCheckoutRequestResponseData = {
  id: string;
  requester_user_id: string;
  resident_id: string;
  status: RoomCheckoutRequestResponseDataStatus;
  request_reason: string;
  /** @nullable */
  request_note: string | null;
  /** @nullable */
  requested_move_out_at: string | null;
  /** @nullable */
  actual_move_out_at: string | null;
  reviewed_by: string;
  /** @nullable */
  reviewed_at: string | null;
  /** @nullable */
  review_reason: string | null;
  resident: RoomCheckoutRequestResponseDataResident;
  /** @nullable */
  residence_record: RoomCheckoutRequestResponseDataResidenceRecord;
  stays: RoomCheckoutRequestResponseDataStaysItem[];
  contracts: RoomCheckoutRequestResponseDataContractsItem[];
  created_at: string;
  updated_at: string;
} | null;
