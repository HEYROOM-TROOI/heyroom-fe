/* eslint-disable */
import type { BuildingStatus } from './buildingStatus';

export interface BuildingUpdateBody {
  /**
   * @minLength 1
   * @maxLength 200
   */
  name?: string;
  /**
   * @minimum 1
   * @maximum 300
   * @nullable
   */
  floor_count?: number | null;
  /**
   * @maxLength 500
   * @nullable
   */
  address_override?: string | null;
  status?: BuildingStatus;
}
