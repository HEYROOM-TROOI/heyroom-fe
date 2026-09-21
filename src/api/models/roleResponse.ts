/* eslint-disable */
import type { RoleResponseData } from './roleResponseData';
import type { Error } from './error';

export interface RoleResponse {
  success: boolean;
  data?: RoleResponseData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
