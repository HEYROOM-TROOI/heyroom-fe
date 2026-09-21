/* eslint-disable */
import type { RolePermissionResponseData } from './rolePermissionResponseData';
import type { Error } from './error';

export interface RolePermissionResponse {
  success: boolean;
  data?: RolePermissionResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
