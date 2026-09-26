/* eslint-disable */
import type { BuildingStatus } from './buildingStatus';

export interface Building {
  id: string;
  /** @nullable */
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  property_id: string;
  name: string;
  code: string;
  /** @nullable */
  floor_count: number | null;
  /** @nullable */
  address_override: string | null;
  status: BuildingStatus;
}
