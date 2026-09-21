/* eslint-disable */
import type { ApartmentStatus } from './apartmentStatus';

export interface Apartment {
  id: string;
  building_id: string;
  name: string;
  code: string;
  /** @nullable */
  floor: number | null;
  status: ApartmentStatus;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
