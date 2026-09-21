/* eslint-disable */
import type { DeletePost200Data } from './deletePost200Data';
import type { Error } from './error';

export type DeletePost200 = {
  success: boolean;
  /** @nullable */
  data?: DeletePost200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
