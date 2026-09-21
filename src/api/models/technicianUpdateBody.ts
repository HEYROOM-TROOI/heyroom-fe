/* eslint-disable */
import type { TechnicianUpdateBodyStatus } from './technicianUpdateBodyStatus';

export interface TechnicianUpdateBody {
  /**
   * @minLength 1
   * @maxLength 100
   */
  specialty?: string;
  status?: TechnicianUpdateBodyStatus;
  /** @nullable */
  avatar_id?: string | null;
  /** @nullable */
  notes?: string | null;
}
