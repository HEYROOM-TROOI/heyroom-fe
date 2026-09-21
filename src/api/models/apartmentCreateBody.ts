/* eslint-disable */
import type { ApartmentCreateBodyStatus } from './apartmentCreateBodyStatus';

export interface ApartmentCreateBody {
  building_id: string;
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
  status?: ApartmentCreateBodyStatus;
}
