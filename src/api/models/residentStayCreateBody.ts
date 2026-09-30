/* eslint-disable */
import type { ResidentStayType } from './residentStayType';

export interface ResidentStayCreateBody {
  property_id: string;
  room_id: string;
  bed_id?: string;
  move_in_at?: string;
  stay_type?: ResidentStayType;
}
