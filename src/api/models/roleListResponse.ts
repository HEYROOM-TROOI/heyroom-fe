/* eslint-disable */
import type { RoleListData } from './roleListData';
import type { Error } from './error';

export interface RoleListResponse {
  success: boolean;
  data?: RoleListData;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
}
