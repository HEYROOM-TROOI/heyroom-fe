/* eslint-disable */

export interface Roommate {
  resident_id: string;
  full_name: string;
  /** @nullable */
  phone: string | null;
  bed_id: string;
  bed_name: string;
  bed_code: string;
  room_id: string;
  room_name: string;
  room_code: string;
}
