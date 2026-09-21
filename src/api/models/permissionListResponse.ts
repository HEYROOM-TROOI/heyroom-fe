/* eslint-disable */
import type { PermissionListData } from './permissionListData';
import type { Error } from './error';

export interface PermissionListResponse {
  success: boolean;
  data?: PermissionListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
