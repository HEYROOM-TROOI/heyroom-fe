/* eslint-disable */
import type { RoomUpdateBodyStatus } from './roomUpdateBodyStatus';

export interface RoomUpdateBody {
  apartment_id?: string;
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
  floor?: number;
  status?: RoomUpdateBodyStatus;
}
