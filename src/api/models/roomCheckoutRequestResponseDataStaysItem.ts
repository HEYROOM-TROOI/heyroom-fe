/* eslint-disable */
import type { RoomCheckoutRequestResponseDataStaysItemLocationSnapshot } from './roomCheckoutRequestResponseDataStaysItemLocationSnapshot';

export type RoomCheckoutRequestResponseDataStaysItem = {
  resident_stay_id: string;
  resident_id: string;
  bed_id: string;
  move_in_at: string;
  /** @nullable */
  move_out_at: string | null;
  /** @nullable */
  move_out_reason: string | null;
  /** @nullable */
  move_out_notes: string | null;
  stay_type: string;
  created_by: string;
  updated_by: string;
  created_at: string;
  updated_at: string;
  location_snapshot: RoomCheckoutRequestResponseDataStaysItemLocationSnapshot;
};
