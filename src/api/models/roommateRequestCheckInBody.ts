/* eslint-disable */
import type { RoommateRequestCheckInBodyStayType } from './roommateRequestCheckInBodyStayType';

export interface RoommateRequestCheckInBody {
  bed_id?: string;
  room_id?: string;
  use_requester_current_bed?: boolean;
  move_in_at?: string;
  stay_type?: RoommateRequestCheckInBodyStayType;
}
