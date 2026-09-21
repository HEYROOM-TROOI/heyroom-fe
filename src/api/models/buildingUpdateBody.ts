/* eslint-disable */
import type { BuildingUpdateBodyStatus } from './buildingUpdateBodyStatus';

export interface BuildingUpdateBody {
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
  address?: string;
  description?: string;
  status?: BuildingUpdateBodyStatus;
}
