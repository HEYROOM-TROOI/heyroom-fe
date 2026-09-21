/* eslint-disable */
import type { DeleteFileVariant200Data } from './deleteFileVariant200Data';
import type { Error } from './error';

export type DeleteFileVariant200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteFileVariant200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
