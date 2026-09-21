/* eslint-disable */
import type { DeleteUserRole200Data } from './deleteUserRole200Data';
import type { Error } from './error';

export type DeleteUserRole200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteUserRole200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
