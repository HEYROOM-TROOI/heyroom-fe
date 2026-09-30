/* eslint-disable */
import type { ResidentAccessStatus } from './residentAccessStatus';

export interface ResidentPropertyAccess {
  id: string;
  property_id: string;
  status: ResidentAccessStatus;
  /** @nullable */
  started_at: string | null;
  /** @nullable */
  ended_at: string | null;
}
