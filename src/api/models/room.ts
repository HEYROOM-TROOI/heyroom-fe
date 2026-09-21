/* eslint-disable */
import type { RoomStatus } from './roomStatus';

export interface Room {
  id: string;
  apartment_id: string;
  name: string;
  code: string;
  /** @nullable */
  floor: number | null;
  status: RoomStatus;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
