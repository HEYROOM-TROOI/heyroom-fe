/* eslint-disable */
import type { UserRole } from './userRole';
import type { UserPublicPrimaryRole } from './userPublicPrimaryRole';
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
  /** @nullable */
  phone?: string | null;
  /** @nullable */
  profile_address?: string | null;
  status: string;
  /** @nullable */
  avatar_id?: string | null;
  roles: UserRole[];
  primary_role?: UserPublicPrimaryRole;
  permissions: string[];
  dashboard_capabilities?: UserRole[];
  /** @nullable */
  last_login_at?: string | null;
  /** @nullable */
  resident_id?: string | null;
  /** @nullable */
  avatar_url?: string | null;
  resident?: ResidentProfile;
}
