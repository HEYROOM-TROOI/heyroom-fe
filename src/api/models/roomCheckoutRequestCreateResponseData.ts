/* eslint-disable */
import type { RoomCheckoutRequestCreateResponseDataStatus } from './roomCheckoutRequestCreateResponseDataStatus';
import type { RoomCheckoutRequestCreateResponseDataResident } from './roomCheckoutRequestCreateResponseDataResident';

/**
 * @nullable
 */
export type RoomCheckoutRequestCreateResponseData = {
  id: string;
  status: RoomCheckoutRequestCreateResponseDataStatus;
  request_reason: string;
  /** @nullable */
  request_note: string | null;
  /** @nullable */
  requested_move_out_at: string | null;
  resident: RoomCheckoutRequestCreateResponseDataResident;
  /** @minimum 0 */
  stay_count: number;
  created_at: string;
} | null;
