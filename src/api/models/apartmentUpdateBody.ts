/* eslint-disable */
import type { ApartmentUpdateBodyStatus } from './apartmentUpdateBodyStatus';

export interface ApartmentUpdateBody {
  building_id?: string;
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
  status?: ApartmentUpdateBodyStatus;
}
