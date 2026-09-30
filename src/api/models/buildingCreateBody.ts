/* eslint-disable */
import type { BuildingStatus } from './buildingStatus';

export interface BuildingCreateBody {
  property_id: string;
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
