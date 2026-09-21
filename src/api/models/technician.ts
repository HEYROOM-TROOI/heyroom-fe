/* eslint-disable */
import type { TechnicianStatus } from './technicianStatus';

export interface Technician {
  id: string;
  /** @nullable */
  user_id?: string | null;
  /** @nullable */
  full_name?: string | null;
  /** @nullable */
  phone?: string | null;
  /** @nullable */
  email?: string | null;
  specialty: string;
  status: TechnicianStatus;
  /** @nullable */
  avatar_id?: string | null;
  /** @nullable */
  notes?: string | null;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
