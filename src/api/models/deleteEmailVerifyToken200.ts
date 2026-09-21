/* eslint-disable */
import type { DeleteEmailVerifyToken200Data } from './deleteEmailVerifyToken200Data';
import type { Error } from './error';

export type DeleteEmailVerifyToken200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteEmailVerifyToken200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
