/* eslint-disable */
import type { UserRole } from './userRole';
import type { RoleScope } from './roleScope';

export interface RoleCreateBody {
  name: UserRole;
  /** @maxLength 500 */
  description?: string;
  /** @nullable */
  tenant_id?: string | null;
  is_system_role?: boolean;
  scope?: RoleScope;
}
