/* eslint-disable */
import type { DeleteUserPasswordHistory200Data } from './deleteUserPasswordHistory200Data';
import type { Error } from './error';

export type DeleteUserPasswordHistory200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteUserPasswordHistory200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
