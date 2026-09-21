/* eslint-disable */
import type { RoommateRequestStayStayType } from './roommateRequestStayStayType';

/**
 * @nullable
 */
export type RoommateRequestStay = {
  id: string;
  resident_id: string;
  bed_id: string;
  move_in_at: string;
  /** @nullable */
  move_out_at: string | null;
  stay_type: RoommateRequestStayStayType;
  created_at: string;
  updated_at: string;
} | null;
