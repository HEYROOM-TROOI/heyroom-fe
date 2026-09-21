/* eslint-disable */
import type { BedUpdateBodyStatus } from './bedUpdateBodyStatus';

export interface BedUpdateBody {
  room_id?: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  name?: string;
  /**
   * @minLength 1
   * @maxLength 50
   */
  code?: string;
  status?: BedUpdateBodyStatus;
}
