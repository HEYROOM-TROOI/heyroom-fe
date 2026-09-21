/* eslint-disable */
import type { DeleteUserAuth200Data } from './deleteUserAuth200Data';
import type { Error } from './error';

export type DeleteUserAuth200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteUserAuth200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
