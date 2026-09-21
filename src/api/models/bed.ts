/* eslint-disable */
import type { BedStatus } from './bedStatus';

export interface Bed {
  id: string;
  room_id: string;
  name: string;
  code: string;
  status: BedStatus;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
