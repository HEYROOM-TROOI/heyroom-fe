/* eslint-disable */
import type { Logout200Data } from './logout200Data';
import type { Error } from './error';

export type Logout200 = {
  success: boolean;
  /** @nullable */
  data?: Logout200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
