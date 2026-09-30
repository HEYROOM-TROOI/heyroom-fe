/* eslint-disable */
import type { ResidentStayType } from './residentStayType';

export interface ResidentInitialStayCreateBody {
  room_id: string;
  bed_id?: string;
  move_in_at?: string;
  stay_type?: ResidentStayType;
}
