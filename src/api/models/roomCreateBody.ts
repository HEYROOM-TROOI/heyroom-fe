/* eslint-disable */
import type { RoomStatus } from './roomStatus';
import type { RoomVisibility } from './roomVisibility';

export interface RoomCreateBody {
  property_id: string;
  building_id?: string;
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
  /**
   * @minimum -10
   * @maximum 300
   * @nullable
   */
  floor?: number | null;
  /**
   * @minimum 0
   * @exclusiveMinimum
   * @nullable
   */
  area_m2?: number | null;
  /**
   * @minimum 1
   * @maximum 100
   */
  capacity?: number;
  /** @minimum 0 */
  monthly_rent?: number;
  status?: RoomStatus;
  public_visibility?: RoomVisibility;
}
