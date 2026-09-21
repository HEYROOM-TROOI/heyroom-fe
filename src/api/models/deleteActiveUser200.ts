/* eslint-disable */
import type { DeleteActiveUser200Data } from './deleteActiveUser200Data';
import type { Error } from './error';

export type DeleteActiveUser200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteActiveUser200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
