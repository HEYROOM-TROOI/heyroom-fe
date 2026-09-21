/* eslint-disable */
import type { RolePermissionListData } from './rolePermissionListData';
import type { Error } from './error';

export interface RolePermissionListResponse {
  success: boolean;
  data?: RolePermissionListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
