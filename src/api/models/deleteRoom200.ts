/* eslint-disable */
import type { DeleteRoom200Data } from './deleteRoom200Data';
import type { Error } from './error';

export type DeleteRoom200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteRoom200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
