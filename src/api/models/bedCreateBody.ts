/* eslint-disable */
import type { BedStatus } from './bedStatus';

export interface BedCreateBody {
  room_id: string;
  /**
   * @minLength 1
   * @maxLength 200
   */
  name: string;
  /**
   * @minLength 1
   * @maxLength 50
   */
  code?: string;
  status?: BedStatus;
}
