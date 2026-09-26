/* eslint-disable */
import type { BedStatus } from './bedStatus';

export interface Bed {
  id: string;
  /** @nullable */
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  room_id: string;
  name: string;
  code: string;
  status: BedStatus;
}
