/* eslint-disable */
import type { TechnicianCreateBodyStatus } from './technicianCreateBodyStatus';

export interface TechnicianCreateBody {
  /**
   * @minLength 1
   * @maxLength 100
   */
  first_name: string;
  /**
   * @minLength 1
   * @maxLength 100
   */
  last_name?: string;
  /**
   * @minLength 1
   * @maxLength 20
   */
  phone: string;
  /** @nullable */
  email?: string | null;
  /**
   * @minLength 1
   * @maxLength 100
   */
  specialty: string;
  status?: TechnicianCreateBodyStatus;
  /** @nullable */
  avatar_id?: string | null;
  /** @nullable */
  notes?: string | null;
}
