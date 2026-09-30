/* eslint-disable */
import type { UserRole } from './userRole';
import type { RoleScope } from './roleScope';

export interface Role {
  id: string;
  name: UserRole;
  /**
   * @maxLength 500
   * @nullable
   */
  description: string | null;
  /** @nullable */
  tenant_id: string | null;
  is_system_role: boolean;
  scope: RoleScope;
  created_at: string;
  /** @nullable */
  updated_at: string | null;
  /** @nullable */
  deleted_at: string | null;
}
