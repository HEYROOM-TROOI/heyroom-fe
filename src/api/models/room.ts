/* eslint-disable */
import type { RoomStatus } from './roomStatus';
import type { RoomVisibility } from './roomVisibility';
import type { RoomOccupancy } from './roomOccupancy';

export interface Room {
  id: string;
  /** @nullable */
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  property_id: string;
  building_id: string;
  name: string;
  code: string;
  /** @nullable */
  floor: number | null;
  /** @nullable */
  area_m2: number | null;
  capacity: number;
  monthly_rent: number;
  status: RoomStatus;
  public_visibility: RoomVisibility;
  occupancy?: RoomOccupancy;
}
