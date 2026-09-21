/* eslint-disable */
import type { DeleteFile200Data } from './deleteFile200Data';
import type { Error } from './error';

export type DeleteFile200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteFile200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
