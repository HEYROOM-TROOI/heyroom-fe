/* eslint-disable */
import type { RoomCreateBodyStatus } from './roomCreateBodyStatus';

export interface RoomCreateBody {
  apartment_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  name: string;
  /**
   * @minLength 1
   * @maxLength 50
   */
  code: string;
  floor?: number;
  status?: RoomCreateBodyStatus;
}
