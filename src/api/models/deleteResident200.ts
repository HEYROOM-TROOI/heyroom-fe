/* eslint-disable */
import type { DeleteResident200Data } from './deleteResident200Data';
import type { Error } from './error';

export type DeleteResident200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteResident200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
