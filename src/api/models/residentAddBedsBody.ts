/* eslint-disable */
import type { ResidentAddBedsBodyStayType } from './residentAddBedsBodyStayType';

export interface ResidentAddBedsBody {
  /** @minItems 1 */
  bed_ids: string[];
  move_in_at?: string;
  stay_type?: ResidentAddBedsBodyStayType;
}
