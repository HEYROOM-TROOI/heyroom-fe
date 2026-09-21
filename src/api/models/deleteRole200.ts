/* eslint-disable */
import type { DeleteRole200Data } from './deleteRole200Data';
import type { Error } from './error';

export type DeleteRole200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteRole200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
