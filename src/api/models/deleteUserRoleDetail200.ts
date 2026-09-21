/* eslint-disable */
import type { DeleteUserRoleDetail200Data } from './deleteUserRoleDetail200Data';
import type { Error } from './error';

export type DeleteUserRoleDetail200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteUserRoleDetail200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
