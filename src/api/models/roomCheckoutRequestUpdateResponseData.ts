/* eslint-disable */
import type { RoomCheckoutRequestUpdateResponseDataStatus } from './roomCheckoutRequestUpdateResponseDataStatus';
import type { RoomCheckoutRequestUpdateResponseDataResident } from './roomCheckoutRequestUpdateResponseDataResident';

/**
 * @nullable
 */
export type RoomCheckoutRequestUpdateResponseData = {
  id: string;
  status: RoomCheckoutRequestUpdateResponseDataStatus;
  request_reason: string;
  /** @nullable */
  request_note: string | null;
  /** @nullable */
  requested_move_out_at: string | null;
  resident: RoomCheckoutRequestUpdateResponseDataResident;
  /** @minimum 0 */
  stay_count: number;
  created_at: string;
  updated_at: string;
} | null;
