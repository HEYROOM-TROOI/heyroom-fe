/* eslint-disable */
import type { RolePermission } from './rolePermission';
import type { Error } from './error';

export interface RolePermissionArrayResponse {
  success: boolean;
  /** @nullable */
  data?: RolePermission[] | null;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
