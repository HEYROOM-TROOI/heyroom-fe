/* eslint-disable */
import type { UserInfo } from './userInfo';
import type { ResidentStatus } from './residentStatus';

export interface Resident {
  id: string;
  /** @nullable */
  user_id: string | null;
  user?: UserInfo;
  full_name: string;
  /** @nullable */
  email: string | null;
  /** @nullable */
  phone: string | null;
  /** @nullable */
  id_card: string | null;
  /** @nullable */
  date_of_birth: string | null;
  /** @nullable */
  nationality: string | null;
  /** @nullable */
  job: string | null;
  /** @nullable */
  emergency_contact_name: string | null;
  /** @nullable */
  emergency_contact_phone: string | null;
  /** @nullable */
  emergency_contact_relationship: string | null;
  status: ResidentStatus;
  /**
   * @minimum 0
   * @exclusiveMinimum
   */
  version: number;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
