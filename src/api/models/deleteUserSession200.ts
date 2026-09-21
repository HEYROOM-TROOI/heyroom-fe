/* eslint-disable */
import type { DeleteUserSession200Data } from './deleteUserSession200Data';
import type { Error } from './error';

export type DeleteUserSession200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteUserSession200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
