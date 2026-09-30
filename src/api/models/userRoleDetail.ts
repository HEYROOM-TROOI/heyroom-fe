/* eslint-disable */
import type { UserRole } from './userRole';
import type { ScopeType } from './scopeType';

export interface UserRoleDetail {
  id: string;
  user_id: string;
  /** @nullable */
  email: string | null;
  /** @nullable */
  username: string | null;
  role_id: string;
  role_name: UserRole;
  /** @nullable */
  role_description: string | null;
  /** @nullable */
  is_primary: boolean | null;
  /** @nullable */
  assigned_at: string | null;
  /** @nullable */
  assigned_by: string | null;
  /** @nullable */
  assigned_by_email: string | null;
  scope_type: ScopeType;
  /** @nullable */
  property_id: string | null;
  /** @nullable */
  building_id: string | null;
  /** @nullable */
  created_at: string | null;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
