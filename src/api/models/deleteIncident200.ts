/* eslint-disable */
import type { DeleteIncident200Data } from './deleteIncident200Data';
import type { Error } from './error';

export type DeleteIncident200 = {
  success: boolean;
  /** @nullable */
  data?: DeleteIncident200Data;
  /** @nullable */
  trace_id: string | null;
  timestamp: string;
  /** @nullable */
  errors: Error[] | null;
};
