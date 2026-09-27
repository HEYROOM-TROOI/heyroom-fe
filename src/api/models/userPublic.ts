/* eslint-disable */
import type { ResidentProfile } from './residentProfile';

export interface UserPublic {
  id: string;
  email: string;
  /** @nullable */
  username: string | null;
  /** @nullable */
  first_name: string | null;
  /** @nullable */
  last_name: string | null;
  status: string;
  /** @nullable */
  avatar_id?: string | null;
  roles: string[];
  /** @nullable */
  primary_role?: string | null;
  permissions: string[];
  /** @nullable */
  last_login_at?: string | null;
  /** @nullable */
  resident_id?: string | null;
  /** @nullable */
  avatar_url?: string | null;
  resident?: ResidentProfile;
}
