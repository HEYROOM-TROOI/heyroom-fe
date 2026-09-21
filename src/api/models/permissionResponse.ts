/* eslint-disable */
import type { PermissionResponseData } from './permissionResponseData';
import type { Error } from './error';

export interface PermissionResponse {
  success: boolean;
  data?: PermissionResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
