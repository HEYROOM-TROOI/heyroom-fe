/* eslint-disable */
import type { DeletePermission200Data } from './deletePermission200Data';
import type { Error } from './error';

export type DeletePermission200 = {
  success: boolean;
  /** @nullable */
  data?: DeletePermission200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
