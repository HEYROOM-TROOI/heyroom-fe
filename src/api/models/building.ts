/* eslint-disable */
import type { BuildingStatus } from './buildingStatus';

export interface Building {
  id: string;
  name: string;
  code: string;
  /** @nullable */
  address: string | null;
  /** @nullable */
  description: string | null;
  status: BuildingStatus;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
