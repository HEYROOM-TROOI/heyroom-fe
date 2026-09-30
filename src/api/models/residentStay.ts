/* eslint-disable */
import type { ResidentStayType } from './residentStayType';
import type { ResidentStayDerivedStatus } from './residentStayDerivedStatus';

export interface ResidentStay {
  id: string;
  resident_id: string;
  room_id: string;
  bed_id: string;
  move_in_at: string;
  /** @nullable */
  move_out_at: string | null;
  stay_type: ResidentStayType;
  derived_status: ResidentStayDerivedStatus;
  /** @nullable */
  move_out_reason: string | null;
  /** @nullable */
  move_out_notes: string | null;
}
