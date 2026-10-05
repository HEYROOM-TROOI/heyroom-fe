/* eslint-disable */

export interface PublicPropertyRoom {
  id: string;
  name: string;
  capacity: number;
  monthly_rent: number;
  /** @nullable */
  area_m2: number | null;
}
