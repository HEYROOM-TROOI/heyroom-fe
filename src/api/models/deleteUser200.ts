/* eslint-disable */
import type { DeleteUser200Data } from './deleteUser200Data';
import type { Error } from './error';

export type DeleteUser200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteUser200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
