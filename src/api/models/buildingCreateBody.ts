/* eslint-disable */
import type { BuildingCreateBodyStatus } from './buildingCreateBodyStatus';

export interface BuildingCreateBody {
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
  address?: string;
  description?: string;
  status?: BuildingCreateBodyStatus;
}
