/* eslint-disable */
import type { DeleteRolePermission200Data } from './deleteRolePermission200Data';
import type { Error } from './error';

export type DeleteRolePermission200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteRolePermission200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
